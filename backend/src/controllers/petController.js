const crypto = require('crypto');
const { pool, isDbConnected, memoryStore } = require('../config/db');
const { successResponse, errorResponse } = require('../utils/responseHelper');

// GET /api/pets
async function getPets(req, res, next) {
  try {
    const userId = req.user.id;

    if (isDbConnected() && pool) {
      const query = `
        SELECT p.*,
          COALESCE(json_agg(
            json_build_object(
              'id', e.id,
              'type', e.type,
              'event_date', e.event_date,
              'payload', e.payload,
              'notes', e.notes
            ) ORDER BY e.event_date DESC
          ) FILTER (WHERE e.id IS NOT NULL), '[]'::json) AS events
        FROM pets p
        LEFT JOIN events e ON p.id = e.pet_id
        WHERE p.user_id = $1
        GROUP BY p.id
        ORDER BY p.created_at ASC
      `;
      const result = await pool.query(query, [userId]);
      return successResponse(res, { pets: result.rows, total: result.rows.length }, 'Listado de mascotas obtenido');
    } else {
      const userPets = memoryStore.pets.filter(p => p.user_id === userId);
      const enrichedPets = userPets.map(pet => {
        const petEvents = memoryStore.events
          .filter(e => e.pet_id === pet.id)
          .sort((a, b) => new Date(b.event_date) - new Date(a.event_date));
        return {
          ...pet,
          events: petEvents
        };
      });

      return successResponse(res, { pets: enrichedPets, total: enrichedPets.length }, 'Listado de mascotas obtenido');
    }
  } catch (err) {
    next(err);
  }
}

// GET /api/pets/:id
async function getPetById(req, res, next) {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    if (isDbConnected() && pool) {
      const result = await pool.query('SELECT * FROM pets WHERE id = $1 AND user_id = $2', [id, userId]);
      if (result.rows.length === 0) {
        return errorResponse(res, 'Mascota no encontrada', 404);
      }
      const pet = result.rows[0];
      const eventsRes = await pool.query('SELECT * FROM events WHERE pet_id = $1 ORDER BY event_date DESC', [id]);
      pet.events = eventsRes.rows;

      return successResponse(res, { pet }, 'Detalle de mascota obtenido');
    } else {
      const pet = memoryStore.pets.find(p => p.id === id && p.user_id === userId);
      if (!pet) return errorResponse(res, 'Mascota no encontrada', 404);

      const petEvents = memoryStore.events
        .filter(e => e.pet_id === id)
        .sort((a, b) => new Date(b.event_date) - new Date(a.event_date));

      return successResponse(res, { pet: { ...pet, events: petEvents } }, 'Detalle de mascota obtenido');
    }
  } catch (err) {
    next(err);
  }
}

// POST /api/pets
async function createPet(req, res, next) {
  try {
    const userId = req.user.id;
    const {
      name,
      species = 'dog',
      breed,
      birthdate,
      weight_kg,
      color = '#f59e0b',
      photo_url,
      microchip_id,
      is_sterilized = false,
      notes
    } = req.body;

    if (isDbConnected() && pool) {
      const query = `
        INSERT INTO pets (user_id, name, species, breed, birthdate, weight_kg, color, photo_url, microchip_id, is_sterilized, notes)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING *
      `;
      const values = [userId, name, species, breed || null, birthdate || null, weight_kg || null, color, photo_url || null, microchip_id || null, is_sterilized, notes || null];
      const result = await pool.query(query, values);
      const newPet = { ...result.rows[0], events: [] };
      return successResponse(res, { pet: newPet }, 'Mascota registrada exitosamente', 201);
    } else {
      const newPet = {
        id: crypto.randomUUID(),
        user_id: userId,
        name,
        species,
        breed: breed || null,
        birthdate: birthdate || null,
        weight_kg: weight_kg ? Number(weight_kg) : null,
        color,
        photo_url: photo_url || null,
        microchip_id: microchip_id || null,
        is_sterilized: Boolean(is_sterilized),
        notes: notes || null,
        created_at: new Date(),
        updated_at: new Date(),
        events: []
      };
      memoryStore.pets.push(newPet);
      return successResponse(res, { pet: newPet }, 'Mascota registrada exitosamente', 201);
    }
  } catch (err) {
    next(err);
  }
}

// PUT /api/pets/:id
async function updatePet(req, res, next) {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const {
      name,
      species,
      breed,
      birthdate,
      weight_kg,
      color,
      photo_url,
      microchip_id,
      is_sterilized,
      notes
    } = req.body;

    if (isDbConnected() && pool) {
      const query = `
        UPDATE pets
        SET name = COALESCE($1, name),
            species = COALESCE($2, species),
            breed = COALESCE($3, breed),
            birthdate = COALESCE($4, birthdate),
            weight_kg = COALESCE($5, weight_kg),
            color = COALESCE($6, color),
            photo_url = COALESCE($7, photo_url),
            microchip_id = COALESCE($8, microchip_id),
            is_sterilized = COALESCE($9, is_sterilized),
            notes = COALESCE($10, notes),
            updated_at = NOW()
        WHERE id = $11 AND user_id = $12
        RETURNING *
      `;
      const values = [name, species, breed, birthdate, weight_kg, color, photo_url, microchip_id, is_sterilized, notes, id, userId];
      const result = await pool.query(query, values);
      if (result.rows.length === 0) return errorResponse(res, 'Mascota no encontrada', 404);
      return successResponse(res, { pet: result.rows[0] }, 'Ficha de mascota actualizada');
    } else {
      const pet = memoryStore.pets.find(p => p.id === id && p.user_id === userId);
      if (!pet) return errorResponse(res, 'Mascota no encontrada', 404);

      if (name !== undefined) pet.name = name;
      if (species !== undefined) pet.species = species;
      if (breed !== undefined) pet.breed = breed;
      if (birthdate !== undefined) pet.birthdate = birthdate;
      if (weight_kg !== undefined) pet.weight_kg = weight_kg;
      if (color !== undefined) pet.color = color;
      if (photo_url !== undefined) pet.photo_url = photo_url;
      if (microchip_id !== undefined) pet.microchip_id = microchip_id;
      if (is_sterilized !== undefined) pet.is_sterilized = is_sterilized;
      if (notes !== undefined) pet.notes = notes;
      pet.updated_at = new Date();

      return successResponse(res, { pet }, 'Ficha de mascota actualizada');
    }
  } catch (err) {
    next(err);
  }
}

// DELETE /api/pets/:id
async function deletePet(req, res, next) {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    if (isDbConnected() && pool) {
      const result = await pool.query('DELETE FROM pets WHERE id = $1 AND user_id = $2 RETURNING id', [id, userId]);
      if (result.rows.length === 0) return errorResponse(res, 'Mascota no encontrada', 404);
      return successResponse(res, null, 'Mascota y registros asociados eliminados correctamente');
    } else {
      const index = memoryStore.pets.findIndex(p => p.id === id && p.user_id === userId);
      if (index === -1) return errorResponse(res, 'Mascota no encontrada', 404);

      memoryStore.pets.splice(index, 1);
      memoryStore.events = memoryStore.events.filter(e => e.pet_id !== id);
      memoryStore.reminders = memoryStore.reminders.filter(r => r.pet_id !== id);

      return successResponse(res, null, 'Mascota y registros asociados eliminados correctamente');
    }
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getPets,
  getPetById,
  createPet,
  updatePet,
  deletePet
};
