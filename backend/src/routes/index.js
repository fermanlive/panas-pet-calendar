const express = require('express');
const authRoutes = require('./authRoutes');
const petRoutes = require('./petRoutes');
const eventRoutes = require('./eventRoutes');
const reminderRoutes = require('./reminderRoutes');
const aiRoutes = require('./aiRoutes');
const { isDbConnected } = require('../config/db');

const router = express.Router();

// Estado y Health Check de la API
router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    database: isDbConnected() ? 'postgresql' : 'memory',
    timestamp: new Date().toISOString(),
    service: 'Panas Pet Calendar REST API',
    version: '1.0.0'
  });
});

// Módulos
router.use('/auth', authRoutes);
router.use('/pets', petRoutes);
router.use('/events', eventRoutes);
router.use('/reminders', reminderRoutes);
router.use('/ai', aiRoutes);

module.exports = router;
