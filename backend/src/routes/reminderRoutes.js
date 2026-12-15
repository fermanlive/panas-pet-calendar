const express = require('express');
const { z } = require('zod');
const { validate } = require('../middlewares/validateMiddleware');
const { authenticateToken } = require('../middlewares/authMiddleware');
const reminderController = require('../controllers/reminderController');

const router = express.Router();

const snoozeSchema = z.object({
  params: z.object({
    id: z.string().min(1)
  }),
  body: z.object({
    days: z.number().int().positive().optional().default(7)
  })
});

const customReminderSchema = z.object({
  body: z.object({
    pet_id: z.string().min(1, 'El ID de la mascota es requerido'),
    title: z.string().min(1, 'El título del recordatorio es requerido'),
    description: z.string().optional(),
    due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato de fecha debe ser YYYY-MM-DD'),
    type: z.enum(['vaccine_booster', 'tick_treatment', 'deworming', 'food_reorder', 'medication', 'custom']).optional()
  })
});

router.use(authenticateToken);

router.get('/', reminderController.getReminders);
router.post('/', validate(customReminderSchema), reminderController.createCustomReminder);
router.post('/:id/snooze', validate(snoozeSchema), reminderController.snoozeReminder);
router.post('/:id/complete', reminderController.completeReminder);

module.exports = router;
