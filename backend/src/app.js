const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const env = require('./config/env');
const apiRoutes = require('./routes/index');
const { notFoundHandler, errorHandler } = require('./middlewares/errorMiddleware');

const app = express();

// Allowed CORS origins (supports Cloudflare Pages production + preview deployments + local dev)
const explicitOrigins = (env.CORS_ORIGIN || '')
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || env.CORS_ORIGIN === '*') {
      return callback(null, true);
    }
    const isPagesPreview = /^https:\/\/([a-z0-9-]+\.)?panas-pet-calendar\.pages\.dev$/i.test(origin);
    const isLocalhost = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
    if (isPagesPreview || isLocalhost || explicitOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`Origin not allowed by CORS: ${origin}`));
  },
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Servir archivos estáticos subidos (ej. fotos de cartillas o avatares)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Endpoint raíz de bienvenida
app.get('/', (_req, res) => {
  res.json({
    message: '🐾 Bienvenido a la API REST de Panas Pet Calendar',
    version: '1.0.0',
    documentation: '/api/health'
  });
});

// Rutas de la API
app.use('/api', apiRoutes);

// Manejo de errores 404 y global
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
