const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { errorResponse } = require('../utils/responseHelper');
const { pool, isDbConnected, memoryStore } = require('../config/db');

async function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

  if (!token) {
    return errorResponse(res, 'Token de autenticación no proporcionado', 401);
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    
    // Buscar usuario en PostgreSQL o fallback en memoria
    if (isDbConnected() && pool) {
      const result = await pool.query(
        'SELECT id, name, email, avatar_url, auth_provider, plan, phone, notification_preferences FROM users WHERE id = $1',
        [decoded.id]
      );
      if (result.rows.length === 0) {
        return errorResponse(res, 'Usuario no encontrado o sesión inválida', 401);
      }
      const row = result.rows[0];
      req.user = {
        ...row,
        avatar: row.avatar_url || null,
        provider: row.auth_provider || 'local',
      };
    } else {
      const user = memoryStore.users.find(u => u.id === decoded.id);
      if (!user) {
        return errorResponse(res, 'Usuario no encontrado o sesión inválida', 401);
      }
      req.user = {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar_url || null,
        provider: user.auth_provider || 'local',
        plan: user.plan,
        phone: user.phone,
        notification_preferences: user.notification_preferences
      };
    }

    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return errorResponse(res, 'La sesión ha expirado, por favor ingresa nuevamente', 401);
    }
    return errorResponse(res, 'Token de autenticación inválido', 403);
  }
}

module.exports = {
  authenticateToken
};
