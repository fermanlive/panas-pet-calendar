const express = require('express');
const { z } = require('zod');
const { validate } = require('../middlewares/validateMiddleware');
const { authenticateToken } = require('../middlewares/authMiddleware');
const eventController = require('../controllers/eventController');

const router = express.Router();

const createEventSchema = z.object({
  body: z.object({
    pet_id: z.string().min(1, 'El ID de la mascota es requerido'),
    type: z.enum(['vaccine', 'tick', 'dewormer', 'food', 'illness', 'treatment']),
    event_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato de fecha debe ser YYYY-MM-DD'),
    payload: z.record(z.any()).optional().default({}),
    notes: z.string().optional()
  })
});

const updateEventSchema = z.object({
  params: z.object({
    id: z.string().min(1)
  }),
  body: z.object({
    type: z.enum(['vaccine', 'tick', 'dewormer', 'food', 'illness', 'treatment']).optional(),
    event_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato de fecha debe ser YYYY-MM-DD').optional(),
    payload: z.record(z.any()).optional(),
    notes: z.string().optional()
  })
});

router.use(authenticateToken);

router.get('/', eventController.getEvents);
router.post('/', validate(createEventSchema), eventController.createEvent);
router.put('/:id', validate(updateEventSchema), eventController.updateEvent);
router.delete('/:id', eventController.deleteEvent);

module.exports = router;
