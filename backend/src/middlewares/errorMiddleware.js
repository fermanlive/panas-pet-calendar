const { errorResponse } = require('../utils/responseHelper');
const env = require('../config/env');

function notFoundHandler(req, res) {
  return errorResponse(res, `Ruta no encontrada: ${req.method} ${req.originalUrl}`, 404);
}

function errorHandler(err, req, res, _next) {
  console.error('💥 [Server Error]:', err);

  // PostgreSQL Error: Unique constraint violation (23505)
  if (err.code === '23505') {
    return errorResponse(res, 'Ya existe un registro con esos datos únicos', 409);
  }

  // PostgreSQL Error: Foreign key violation (23503)
  if (err.code === '23503') {
    return errorResponse(res, 'El registro asociado no existe o fue eliminado', 400);
  }

  const message = err.message || 'Error interno del servidor';
  const statusCode = err.statusCode || 500;
  const errors = env.NODE_ENV === 'development' ? { stack: err.stack } : null;

  return errorResponse(res, message, statusCode, errors);
}

module.exports = {
  notFoundHandler,
  errorHandler
};
