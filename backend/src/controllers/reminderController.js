const crypto = require('crypto');
const { pool, isDbConnected, memoryStore } = require('../config/db');
const { successResponse, errorResponse } = require('../utils/responseHelper');

function calculateUrgency(dueDate) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dueDate);
  target.setHours(0, 0, 0, 0);

  const diffTime = target - today;
  const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  let urgency = 'future';
  if (daysRemaining < 0) urgency = 'overdue';
  else if (daysRemaining <= 7) urgency = 'imminent';
  else if (daysRemaining <= 30) urgency = 'upcoming';

  return { daysRemaining, urgency };
}

// GET /api/reminders
async function getReminders(req, res, next) {
  try {
    const userId = req.user.id;
    const { status = 'active', pet_id } = req.query;

    if (isDbConnected() && pool) {
      let query = `
        SELECT 
          r.*,
          p.name AS pet_name,
          p.species AS pet_species,
          p.color AS pet_color,
          p.photo_url AS pet_photo_url,
          (r.due_date - CURRENT_DATE) AS days_remaining,
          CASE 
            WHEN r.due_date < CURRENT_DATE THEN 'overdue'
            WHEN (r.due_date - CURRENT_DATE) <= 7 THEN 'imminent'
            WHEN (r.due_date - CURRENT_DATE) <= 30 THEN 'upcoming'
            ELSE 'future'
          END AS urgency_level
        FROM reminders r
        JOIN pets p ON r.pet_id = p.id
        WHERE r.user_id = $1
      `;
      const params = [userId];
      let paramIdx = 2;

      if (status === 'active') {
        query += ` AND r.status IN ('pending', 'snoozed')`;
      } else if (status !== 'all') {
        query += ` AND r.status = $${paramIdx++}`;
        params.push(status);
      }

      if (pet_id) {
        query += ` AND r.pet_id = $${paramIdx++}`;
        params.push(pet_id);
      }

      query += ` ORDER BY r.due_date ASC`;

      const result = await pool.query(query, params);
      return successResponse(res, { reminders: result.rows, total: result.rows.length }, 'Listado de recordatorios obtenido');
    } else {
      let list = memoryStore.reminders.filter(r => r.user_id === userId);

      if (status === 'active') {
        list = list.filter(r => r.status === 'pending' || r.status === 'snoozed');
      } else if (status !== 'all') {
        list = list.filter(r => r.status === status);
      }

      if (pet_id) {
        list = list.filter(r => r.pet_id === pet_id);
      }

      const enriched = list.map(r => {
        const pet = memoryStore.pets.find(p => p.id === r.pet_id);
        const { daysRemaining, urgency } = calculateUrgency(r.due_date);
        return {
          ...r,
          pet_name: pet ? pet.name : 'Mascota',
          pet_species: pet ? pet.species : 'dog',
          pet_color: pet ? pet.color : '#f59e0b',
          pet_photo_url: pet ? pet.photo_url : null,
          days_remaining: daysRemaining,
          urgency_level: urgency
        };
      });

      enriched.sort((a, b) => new Date(a.due_date) - new Date(b.due_date));

      return successResponse(res, { reminders: enriched, total: enriched.length }, 'Listado de recordatorios obtenido');
    }
  } catch (err) {
    next(err);
  }
}

// POST /api/reminders/:id/snooze
async function snoozeReminder(req, res, next) {
  try {
    const { id } = req.params;
    const { days = 7 } = req.body;
    const userId = req.user.id;

    const newDueDate = new Date();
    newDueDate.setDate(newDueDate.getDate() + Number(days));
    const formattedDate = newDueDate.toISOString().slice(0, 10);

    if (isDbConnected() && pool) {
      const query = `
        UPDATE reminders
        SET status = 'snoozed',
            snoozed_until = $1,
            due_date = $1,
            updated_at = NOW()
        WHERE id = $2 AND user_id = $3
        RETURNING *
      `;
      const result = await pool.query(query, [formattedDate, id, userId]);
      if (result.rows.length === 0) return errorResponse(res, 'Recordatorio no encontrado', 404);
      return successResponse(res, { reminder: result.rows[0] }, `Recordatorio pospuesto por ${days} días`);
    } else {
      const reminder = memoryStore.reminders.find(r => r.id === id && r.user_id === userId);
      if (!reminder) return errorResponse(res, 'Recordatorio no encontrado', 404);

      reminder.status = 'snoozed';
      reminder.snoozed_until = formattedDate;
      reminder.due_date = formattedDate;
      reminder.updated_at = new Date();

      return successResponse(res, { reminder }, `Recordatorio pospuesto por ${days} días`);
    }
  } catch (err) {
    next(err);
  }
}

// POST /api/reminders/:id/complete
async function completeReminder(req, res, next) {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    if (isDbConnected() && pool) {
      const query = `
        UPDATE reminders
        SET status = 'completed', updated_at = NOW()
        WHERE id = $1 AND user_id = $2
        RETURNING *
      `;
      const result = await pool.query(query, [id, userId]);
      if (result.rows.length === 0) return errorResponse(res, 'Recordatorio no encontrado', 404);
      return successResponse(res, { reminder: result.rows[0] }, 'Recordatorio marcado como completado');
    } else {
      const reminder = memoryStore.reminders.find(r => r.id === id && r.user_id === userId);
      if (!reminder) return errorResponse(res, 'Recordatorio no encontrado', 404);

      reminder.status = 'completed';
      reminder.updated_at = new Date();

      return successResponse(res, { reminder }, 'Recordatorio marcado como completado');
    }
  } catch (err) {
    next(err);
  }
}

// POST /api/reminders (Manual)
async function createCustomReminder(req, res, next) {
  try {
    const userId = req.user.id;
    const { pet_id, title, description, due_date, type = 'custom' } = req.body;

    if (isDbConnected() && pool) {
      const query = `
        INSERT INTO reminders (pet_id, user_id, title, description, due_date, type, status)
        VALUES ($1, $2, $3, $4, $5, $6, 'pending')
        RETURNING *
      `;
      const result = await pool.query(query, [pet_id, userId, title, description || null, due_date, type]);
      return successResponse(res, { reminder: result.rows[0] }, 'Recordatorio creado exitosamente', 201);
    } else {
      const newReminder = {
        id: crypto.randomUUID(),
        pet_id,
        user_id: userId,
        event_id: null,
        type,
        title,
        description: description || null,
        due_date,
        status: 'pending',
        snoozed_until: null,
        alert_metadata: {},
        created_at: new Date(),
        updated_at: new Date()
      };
      memoryStore.reminders.push(newReminder);
      return successResponse(res, { reminder: newReminder }, 'Recordatorio creado exitosamente', 201);
    }
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getReminders,
  snoozeReminder,
  completeReminder,
  createCustomReminder
};
