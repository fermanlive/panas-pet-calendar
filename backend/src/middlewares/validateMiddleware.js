const { errorResponse } = require('../utils/responseHelper');

function validate(schema) {
  return (req, res, next) => {
    try {
      const parsed = schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      // Sobrescribir con datos parseados y transformados
      if (parsed.body) req.body = parsed.body;
      if (parsed.query) req.query = parsed.query;
      if (parsed.params) req.params = parsed.params;
      next();
    } catch (err) {
      if (err.errors) {
        const validationErrors = err.errors.map(e => ({
          field: e.path.join('.').replace(/^(body|query|params)\./, ''),
          message: e.message
        }));
        return errorResponse(res, 'Error de validación en los datos enviados', 400, validationErrors);
      }
      return errorResponse(res, 'Datos inválidos', 400);
    }
  };
}

module.exports = {
  validate
};
