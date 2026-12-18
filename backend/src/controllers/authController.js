const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const env = require('../config/env');
const { pool, isDbConnected, memoryStore } = require('../config/db');
const { successResponse, errorResponse } = require('../utils/responseHelper');

const GOOGLE_TOKENINFO_URL = 'https://oauth2.googleapis.com/tokeninfo';
const GOOGLE_USERINFO_URL = 'https://www.googleapis.com/oauth2/v3/userinfo';

function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, plan: user.plan },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );
}

function formatUser(user) {
  const { password_hash: _pw, ...rest } = user;
  return {
    ...rest,
    avatar: rest.avatar ?? rest.avatar_url ?? null,
    provider: rest.provider ?? rest.auth_provider ?? 'local',
  };
}

// POST /api/auth/register
async function register(req, res, next) {
  try {
    const { name, email, password, plan = 'free', phone } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    if (isDbConnected() && pool) {
      const existing = await pool.query('SELECT id FROM users WHERE email = $1', [normalizedEmail]);
      if (existing.rows.length > 0) {
        return errorResponse(res, 'Ya existe una cuenta registrada con este correo electrónico', 400);
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const query = `
        INSERT INTO users (name, email, password_hash, auth_provider, plan, phone)
        VALUES ($1, $2, $3, 'local', $4, $5)
        RETURNING id, name, email, avatar_url, auth_provider, plan, phone, notification_preferences, created_at
      `;
      const result = await pool.query(query, [name, normalizedEmail, passwordHash, plan, phone || null]);
      const user = formatUser(result.rows[0]);
      const token = generateToken(user);

      return successResponse(res, { user, token }, 'Cuenta creada exitosamente', 201);
    }

    const existing = memoryStore.users.find(u => u.email.toLowerCase() === normalizedEmail);
    if (existing) {
      return errorResponse(res, 'Ya existe una cuenta registrada con este correo electrónico', 400);
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const newUser = {
      id: crypto.randomUUID(),
      name,
      email: normalizedEmail,
      password_hash: passwordHash,
      avatar_url: null,
      auth_provider: 'local',
      plan,
      phone: phone || null,
      notification_preferences: { email: true, push: true, whatsapp: false },
      created_at: new Date(),
      updated_at: new Date()
    };
    memoryStore.users.push(newUser);

    const safeUser = formatUser(newUser);
    const token = generateToken(safeUser);

    return successResponse(res, { user: safeUser, token }, 'Cuenta creada exitosamente', 201);
  } catch (err) {
    next(err);
  }
}

// POST /api/auth/login
async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    let user = null;

    if (isDbConnected() && pool) {
      const result = await pool.query('SELECT * FROM users WHERE email = $1', [normalizedEmail]);
      if (result.rows.length === 0) {
        return errorResponse(res, 'Credenciales incorrectas', 401);
      }
      user = result.rows[0];
    } else {
      user = memoryStore.users.find(u => u.email.toLowerCase() === normalizedEmail);
      if (!user) {
        return errorResponse(res, 'Credenciales incorrectas', 401);
      }
    }

    if (!user.password_hash) {
      return errorResponse(res, 'Esta cuenta usa acceso con Google. Pulsa "Continuar con Google".', 401);
    }

    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      return errorResponse(res, 'Credenciales incorrectas', 401);
    }

    const safeUser = formatUser(user);
    const token = generateToken(safeUser);

    return successResponse(res, { user: safeUser, token }, 'Inicio de sesión exitoso');
  } catch (err) {
    next(err);
  }
}

// POST /api/auth/google
async function googleLogin(req, res, next) {
  try {
    const { access_token, demo_profile, plan } = req.body;
    let googleId = null;
    let name = '';
    let email = '';
    let avatarUrl = null;

    if (access_token) {
      const configuredClientId = (process.env.GOOGLE_CLIENT_ID || '').trim();
      if (configuredClientId) {
        const tokenInfoRes = await fetch(
          `${GOOGLE_TOKENINFO_URL}?access_token=${encodeURIComponent(access_token)}`
        );
        const tokenInfo = await tokenInfoRes.json().catch(() => null);
        const audienceMatches =
          tokenInfo && (tokenInfo.aud === configuredClientId || tokenInfo.azp === configuredClientId);
        if (!tokenInfoRes.ok || !audienceMatches) {
          return errorResponse(res, 'Token de Google no autorizado para esta aplicación', 401);
        }
      }

      const gRes = await fetch(GOOGLE_USERINFO_URL, {
        headers: { Authorization: `Bearer ${access_token}` },
      });
      if (!gRes.ok) {
        return errorResponse(res, 'Token de Google inválido o expirado', 401);
      }
      const profile = await gRes.json();
      if (!profile.email || profile.email_verified === false) {
        return errorResponse(res, 'La cuenta de Google no tiene un correo verificado', 400);
      }
      googleId = profile.sub || null;
      name = profile.name || profile.email.split('@')[0];
      email = profile.email.toLowerCase().trim();
      avatarUrl = profile.picture || null;
    } else if (demo_profile && process.env.ALLOW_GOOGLE_DEMO !== 'false') {
      email = String(demo_profile.email || '').toLowerCase().trim();
      name = String(demo_profile.name || email.split('@')[0]).trim();
      googleId = demo_profile.id || `demo-${email}`;
      avatarUrl = demo_profile.avatar || null;
      if (!email) {
        return errorResponse(res, 'Correo requerido para acceso demo con Google', 400);
      }
    } else {
      return errorResponse(res, 'Se requiere access_token de Google', 400);
    }

    const requestedPlan = ['free', 'pro', 'ai'].includes(plan) ? plan : null;

    if (isDbConnected() && pool) {
      const existingRes = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
      let row;

      if (existingRes.rows.length > 0) {
        const current = existingRes.rows[0];
        const nextPlan = requestedPlan && current.plan === 'free' ? requestedPlan : current.plan;
        const updateRes = await pool.query(
          `UPDATE users
           SET name = COALESCE($1, name),
               google_id = COALESCE($2, google_id),
               avatar_url = COALESCE($3, avatar_url),
               plan = $4,
               updated_at = NOW()
           WHERE id = $5
           RETURNING id, name, email, avatar_url, auth_provider, plan, phone, notification_preferences, created_at`,
          [name || null, googleId, avatarUrl, nextPlan, current.id]
        );
        row = updateRes.rows[0];
      } else {
        const insertRes = await pool.query(
          `INSERT INTO users (name, email, google_id, avatar_url, auth_provider, plan)
           VALUES ($1, $2, $3, $4, 'google', $5)
           RETURNING id, name, email, avatar_url, auth_provider, plan, phone, notification_preferences, created_at`,
          [name, email, googleId, avatarUrl, requestedPlan || 'free']
        );
        row = insertRes.rows[0];
      }

      const safeUser = formatUser(row);
      const token = generateToken(safeUser);
      return successResponse(res, { user: safeUser, token }, 'Acceso con Google exitoso');
    }

    let user = memoryStore.users.find(u => u.email.toLowerCase() === email);
    if (user) {
      user.name = name || user.name;
      user.google_id = googleId || user.google_id;
      user.avatar_url = avatarUrl || user.avatar_url;
      if (requestedPlan && user.plan === 'free') user.plan = requestedPlan;
      user.updated_at = new Date();
    } else {
      user = {
        id: crypto.randomUUID(),
        name,
        email,
        password_hash: null,
        google_id: googleId,
        avatar_url: avatarUrl,
        auth_provider: 'google',
        plan: requestedPlan || 'free',
        phone: null,
        notification_preferences: { email: true, push: true, whatsapp: false },
        created_at: new Date(),
        updated_at: new Date(),
      };
      memoryStore.users.push(user);
    }

    const safeUser = formatUser(user);
    const token = generateToken(safeUser);
    return successResponse(res, { user: safeUser, token }, 'Acceso con Google exitoso');
  } catch (err) {
    next(err);
  }
}

// GET /api/auth/me
async function getMe(req, res) {
  return successResponse(res, { user: formatUser(req.user) }, 'Perfil de usuario obtenido');
}

// PUT /api/auth/profile
async function updateProfile(req, res, next) {
  try {
    const { name, phone, notification_preferences } = req.body;
    const userId = req.user.id;

    if (isDbConnected() && pool) {
      const query = `
        UPDATE users 
        SET name = COALESCE($1, name),
            phone = COALESCE($2, phone),
            notification_preferences = COALESCE($3, notification_preferences),
            updated_at = NOW()
        WHERE id = $4
        RETURNING id, name, email, avatar_url, auth_provider, plan, phone, notification_preferences, updated_at
      `;
      const result = await pool.query(query, [
        name,
        phone,
        notification_preferences ? JSON.stringify(notification_preferences) : null,
        userId
      ]);
      return successResponse(res, { user: formatUser(result.rows[0]) }, 'Perfil actualizado correctamente');
    }

    const user = memoryStore.users.find(u => u.id === userId);
    if (!user) return errorResponse(res, 'Usuario no encontrado', 404);

    if (name !== undefined) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (notification_preferences !== undefined) user.notification_preferences = notification_preferences;
    user.updated_at = new Date();

    return successResponse(res, { user: formatUser(user) }, 'Perfil actualizado correctamente');
  } catch (err) {
    next(err);
  }
}

// POST /api/auth/upgrade-plan
async function upgradePlan(req, res, next) {
  try {
    const { plan } = req.body;
    const userId = req.user.id;

    if (!['free', 'pro', 'ai'].includes(plan)) {
      return errorResponse(res, 'Plan no válido (free, pro, ai)', 400);
    }

    if (isDbConnected() && pool) {
      const result = await pool.query(
        'UPDATE users SET plan = $1, updated_at = NOW() WHERE id = $2 RETURNING id, name, email, avatar_url, auth_provider, plan, phone, notification_preferences',
        [plan, userId]
      );
      return successResponse(res, { user: formatUser(result.rows[0]) }, `Plan actualizado a ${plan.toUpperCase()}`);
    }

    const user = memoryStore.users.find(u => u.id === userId);
    if (!user) return errorResponse(res, 'Usuario no encontrado', 404);

    user.plan = plan;
    user.updated_at = new Date();

    return successResponse(res, { user: formatUser(user) }, `Plan actualizado a ${plan.toUpperCase()}`);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  register,
  login,
  googleLogin,
  getMe,
  updateProfile,
  upgradePlan
};
