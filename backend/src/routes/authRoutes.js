const express = require('express');
const { z } = require('zod');
const { validate } = require('../middlewares/validateMiddleware');
const { authenticateToken } = require('../middlewares/authMiddleware');
const authController = require('../controllers/authController');

const router = express.Router();

// Validation Schemas
const registerSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
    email: z.string().email('Correo electrónico no válido'),
    password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
    plan: z.enum(['free', 'pro', 'ai']).optional(),
    phone: z.string().optional()
  })
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Correo electrónico no válido'),
    password: z.string().min(1, 'La contraseña es requerida')
  })
});

const updateProfileSchema = z.object({
  body: z.object({
    name: z.string().min(2).optional(),
    phone: z.string().optional(),
    notification_preferences: z.object({
      email: z.boolean().optional(),
      push: z.boolean().optional(),
      whatsapp: z.boolean().optional()
    }).optional()
  })
});

const upgradePlanSchema = z.object({
  body: z.object({
    plan: z.enum(['free', 'pro', 'ai'], { errorMap: () => ({ message: 'Plan no válido (free, pro, ai)' }) })
  })
});

const googleLoginSchema = z.object({
  body: z.object({
    access_token: z.string().min(1).optional(),
    demo_profile: z.object({
      id: z.string().optional(),
      name: z.string().min(1),
      email: z.string().email('Correo electrónico no válido'),
      avatar: z.string().nullable().optional()
    }).optional(),
    plan: z.enum(['free', 'pro', 'ai']).optional()
  })
});

router.post('/register', validate(registerSchema), authController.register);
router.post('/login', validate(loginSchema), authController.login);
router.post('/google', validate(googleLoginSchema), authController.googleLogin);
router.get('/me', authenticateToken, authController.getMe);
router.put('/profile', authenticateToken, validate(updateProfileSchema), authController.updateProfile);
router.post('/upgrade-plan', authenticateToken, validate(upgradePlanSchema), authController.upgradePlan);

module.exports = router;
