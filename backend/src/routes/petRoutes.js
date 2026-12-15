const express = require('express');
const { z } = require('zod');
const { validate } = require('../middlewares/validateMiddleware');
const { authenticateToken } = require('../middlewares/authMiddleware');
const petController = require('../controllers/petController');
const eventController = require('../controllers/eventController');

const router = express.Router();

const emptyToUndefined = (val) => (val === '' || val === null ? undefined : val);

const petBodySchema = z.object({
  name: z.string().min(1, 'El nombre de la mascota es requerido'),
  species: z.enum(['dog', 'cat', 'rabbit', 'bird', 'other']).optional(),
  breed: z.preprocess(emptyToUndefined, z.string().optional()),
  birthdate: z.preprocess(
    emptyToUndefined,
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato de fecha debe ser YYYY-MM-DD').optional()
  ),
  weight_kg: z.preprocess(
    emptyToUndefined,
    z.number().positive('El peso debe ser mayor a 0').or(z.string().transform(v => Number(v))).optional()
  ),
  color: z.string().regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, 'El color debe ser un código HEX válido (ej. #f59e0b)').optional(),
  photo_url: z.preprocess(emptyToUndefined, z.string().optional()),
  microchip_id: z.preprocess(emptyToUndefined, z.string().optional()),
  is_sterilized: z.boolean().optional(),
  notes: z.preprocess(emptyToUndefined, z.string().optional())
});

const createPetSchema = z.object({
  body: petBodySchema
});

const updatePetSchema = z.object({
  params: z.object({
    id: z.string().min(1)
  }),
  body: petBodySchema.partial()
});

// Rutas protegidas por JWT
router.use(authenticateToken);

router.get('/', petController.getPets);
router.post('/', validate(createPetSchema), petController.createPet);
router.get('/:id', petController.getPetById);
router.put('/:id', validate(updatePetSchema), petController.updatePet);
router.delete('/:id', petController.deletePet);

// Rutas anidadas de eventos de la mascota
router.get('/:pet_id/events', eventController.getEvents);
router.post('/:pet_id/events', eventController.createEvent);

module.exports = router;
