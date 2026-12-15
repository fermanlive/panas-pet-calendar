const crypto = require('crypto');
const { pool, isDbConnected, memoryStore } = require('../config/db');
const { successResponse, errorResponse } = require('../utils/responseHelper');

// Helper para sincronizar recordatorios automáticos al crear/editar un evento
async function syncReminderFromEvent(event, petName, isPostgres) {
  const { id: eventId, pet_id, user_id, type, payload } = event;
  if (!payload) return;

  let dueDate = null;
  let reminderType = 'custom';
  let title = '';
  let description = '';
  let metadata = {};

  if (type === 'vaccine' && payload.next_booster_date) {
    dueDate = payload.next_booster_date;
    reminderType = 'vaccine_booster';
    title = `Refuerzo: ${payload.vaccine_name || 'Vacuna'} para ${petName}`;
    description = `Próxima dosis recomendada por ${payload.clinic_vet || 'veterinario'}`;
    metadata = { vaccine_name: payload.vaccine_name, dose_type: payload.dose_type };
  } else if (type === 'tick' && payload.next_dose_date) {
    dueDate = payload.next_dose_date;
    reminderType = 'tick_treatment';
    title = `Antipulgas: ${payload.product_name || 'Dosis'} para ${petName}`;
    description = `Renovación de protección antipulgas y garrapatas (${payload.duration_months || 1} meses)`;
    metadata = { product_name: payload.product_name };
  } else if (type === 'dewormer' && payload.next_dose_date) {
    dueDate = payload.next_dose_date;
    reminderType = 'deworming';
    title = `Desparasitante: ${payload.product_name || 'Dosis'} para ${petName}`;
    description = `Dosis interna programada: ${payload.dose_amount || '1 dosis'}`;
    metadata = { product_name: payload.product_name };
  } else if (type === 'food' && payload.estimated_empty_date) {
    dueDate = payload.estimated_empty_date;
    reminderType = 'food_reorder';
    title = `Comprar Comida: ${payload.brand || 'Alimento'} para ${petName}`;
    description = `Se estima que el paquete de ${payload.weight_kg || ''} kg se terminará pronto`;
    metadata = { brand: payload.brand };
  }

  if (!dueDate) return;

  if (isPostgres && pool) {
    // Eliminar previo recordatorio vinculado si existía y crear nuevo
    await pool.query('DELETE FROM reminders WHERE event_id = $1', [eventId]);
    const insertQuery = `
      INSERT INTO reminders (pet_id, user_id, event_id, type, title, description, due_date, status, alert_metadata)
      VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending', $8)
    `;
    await pool.query(insertQuery, [pet_id, user_id, eventId, reminderType, title, description, dueDate, JSON.stringify(metadata)]);
  } else {
    memoryStore.reminders = memoryStore.reminders.filter(r => r.event_id !== eventId);
    memoryStore.reminders.push({
      id: crypto.randomUUID(),
      pet_id,
      user_id,
      event_id: eventId,
      type: reminderType,
      title,
      description,
      due_date: dueDate,
      status: 'pending',
      snoozed_until: null,
      alert_metadata: metadata,
      created_at: new Date(),
      updated_at: new Date()
    });
  }
}

// GET /api/pets/:pet_id/events OR GET /api/events
async function getEvents(req, res, next) {
  try {
    const userId = req.user.id;
    const petId = req.params.pet_id || req.query.pet_id;
    const { type, month, year, search, limit = 50, offset = 0 } = req.query;

    if (isDbConnected() && pool) {
      let query = `
        SELECT e.*, p.name AS pet_name, p.color AS pet_color, p.species AS pet_species
        FROM events e
        JOIN pets p ON e.pet_id = p.id
        WHERE e.user_id = $1
      `;
      const params = [userId];
      let paramIdx = 2;

      if (petId) {
        query += ` AND e.pet_id = $${paramIdx++}`;
        params.push(petId);
      }
      if (type) {
        query += ` AND e.type = $${paramIdx++}`;
        params.push(type);
      }
      if (month) {
        query += ` AND TO_CHAR(e.event_date, 'YYYY-MM') = $${paramIdx++}`;
        params.push(month);
      }
      if (year) {
        query += ` AND EXTRACT(YEAR FROM e.event_date) = $${paramIdx++}`;
        params.push(year);
      }
      if (search) {
        query += ` AND (e.notes ILIKE $${paramIdx} OR e.payload::text ILIKE $${paramIdx})`;
        params.push(`%${search}%`);
        paramIdx++;
      }

      query += ` ORDER BY e.event_date DESC LIMIT $${paramIdx++} OFFSET $${paramIdx++}`;
      params.push(Number(limit), Number(offset));

      const result = await pool.query(query, params);
      return successResponse(res, { events: result.rows, total: result.rows.length }, 'Historial de eventos obtenido');
    } else {
      let filtered = memoryStore.events.filter(e => e.user_id === userId);

      if (petId) filtered = filtered.filter(e => e.pet_id === petId);
      if (type) filtered = filtered.filter(e => e.type === type);
      if (month) filtered = filtered.filter(e => e.event_date.startsWith(month));
      if (year) filtered = filtered.filter(e => e.event_date.startsWith(String(year)));
      if (search) {
        const s = search.toLowerCase();
        filtered = filtered.filter(e => 
          (e.notes && e.notes.toLowerCase().includes(s)) ||
          JSON.stringify(e.payload).toLowerCase().includes(s)
        );
      }

      filtered.sort((a, b) => new Date(b.event_date) - new Date(a.event_date));

      const enriched = filtered.slice(Number(offset), Number(offset) + Number(limit)).map(e => {
        const pet = memoryStore.pets.find(p => p.id === e.pet_id);
        return {
          ...e,
          pet_name: pet ? pet.name : 'Desconocido',
          pet_color: pet ? pet.color : '#f59e0b',
          pet_species: pet ? pet.species : 'dog'
        };
      });

      return successResponse(res, { events: enriched, total: filtered.length }, 'Historial de eventos obtenido');
    }
  } catch (err) {
    next(err);
  }
}

// POST /api/pets/:pet_id/events OR POST /api/events
async function createEvent(req, res, next) {
  try {
    const userId = req.user.id;
    const petId = req.params.pet_id || req.body.pet_id;
    const { type, event_date, payload = {}, notes } = req.body;

    if (!petId) {
      return errorResponse(res, 'Debe especificar el ID de la mascota (pet_id)', 400);
    }

    let petName = 'Mascota';

    if (isDbConnected() && pool) {
      const petCheck = await pool.query('SELECT name FROM pets WHERE id = $1 AND user_id = $2', [petId, userId]);
      if (petCheck.rows.length === 0) {
        return errorResponse(res, 'Mascota no encontrada o no pertenece al usuario', 404);
      }
      petName = petCheck.rows[0].name;

      const query = `
        INSERT INTO events (pet_id, user_id, type, event_date, payload, notes)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
      `;
      const result = await pool.query(query, [petId, userId, type, event_date, JSON.stringify(payload), notes || null]);
      const newEvent = result.rows[0];

      await syncReminderFromEvent(newEvent, petName, true);

      return successResponse(res, { event: newEvent }, 'Evento registrado exitosamente', 201);
    } else {
      const pet = memoryStore.pets.find(p => p.id === petId && p.user_id === userId);
      if (!pet) return errorResponse(res, 'Mascota no encontrada o no pertenece al usuario', 404);
      petName = pet.name;

      const newEvent = {
        id: crypto.randomUUID(),
        pet_id: petId,
        user_id: userId,
        type,
        event_date,
        payload,
        notes: notes || null,
        created_at: new Date(),
        updated_at: new Date()
      };
      memoryStore.events.push(newEvent);

      await syncReminderFromEvent(newEvent, petName, false);

      return successResponse(res, { event: newEvent }, 'Evento registrado exitosamente', 201);
    }
  } catch (err) {
    next(err);
  }
}

// PUT /api/events/:id
async function updateEvent(req, res, next) {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { type, event_date, payload, notes } = req.body;

    if (isDbConnected() && pool) {
      const query = `
        UPDATE events
        SET type = COALESCE($1, type),
            event_date = COALESCE($2, event_date),
            payload = COALESCE($3, payload),
            notes = COALESCE($4, notes),
            updated_at = NOW()
        WHERE id = $5 AND user_id = $6
        RETURNING *
      `;
      const result = await pool.query(query, [type, event_date, payload ? JSON.stringify(payload) : null, notes, id, userId]);
      if (result.rows.length === 0) return errorResponse(res, 'Evento no encontrado', 404);
      
      const updatedEvent = result.rows[0];
      const petRes = await pool.query('SELECT name FROM pets WHERE id = $1', [updatedEvent.pet_id]);
      const petName = petRes.rows.length > 0 ? petRes.rows[0].name : 'Mascota';
      
      await syncReminderFromEvent(updatedEvent, petName, true);

      return successResponse(res, { event: updatedEvent }, 'Evento actualizado correctamente');
    } else {
      const event = memoryStore.events.find(e => e.id === id && e.user_id === userId);
      if (!event) return errorResponse(res, 'Evento no encontrado', 404);

      if (type !== undefined) event.type = type;
      if (event_date !== undefined) event.event_date = event_date;
      if (payload !== undefined) event.payload = payload;
      if (notes !== undefined) event.notes = notes;
      event.updated_at = new Date();

      const pet = memoryStore.pets.find(p => p.id === event.pet_id);
      const petName = pet ? pet.name : 'Mascota';
      await syncReminderFromEvent(event, petName, false);

      return successResponse(res, { event }, 'Evento actualizado correctamente');
    }
  } catch (err) {
    next(err);
  }
}

// DELETE /api/events/:id
async function deleteEvent(req, res, next) {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    if (isDbConnected() && pool) {
      const result = await pool.query('DELETE FROM events WHERE id = $1 AND user_id = $2 RETURNING id', [id, userId]);
      if (result.rows.length === 0) return errorResponse(res, 'Evento no encontrado', 404);
      await pool.query('DELETE FROM reminders WHERE event_id = $1', [id]);
      return successResponse(res, null, 'Evento eliminado correctamente');
    } else {
      const index = memoryStore.events.findIndex(e => e.id === id && e.user_id === userId);
      if (index === -1) return errorResponse(res, 'Evento no encontrado', 404);

      memoryStore.events.splice(index, 1);
      memoryStore.reminders = memoryStore.reminders.filter(r => r.event_id !== id);

      return successResponse(res, null, 'Evento eliminado correctamente');
    }
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getEvents,
  createEvent,
  updateEvent,
  deleteEvent
};
