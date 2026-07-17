const logger = require('../utils/logger');
const { formatRespuestaError } = require('../helpers/formatRespuesta');

class ErrorPersonalizado extends Error {
  constructor(mensaje, statusCode = 500) {
    super(mensaje);
    this.statusCode = statusCode;
  }
}

const errorHandler = (err, req, res, next) => {
  logger.error(`Error: ${err.message}`);

  // Error de SyntaxError (JSON parsing)
  if (err instanceof SyntaxError) {
    return res.status(400).json(
      formatRespuestaError('JSON inválido en el body de la petición')
    );
  }

  // Error personalizado
  if (err instanceof ErrorPersonalizado) {
    return res.status(err.statusCode).json(
      formatRespuestaError(err.message)
    );
  }

  // Error de validación de Mongoose
  if (err.name === 'ValidationError') {
    const mensajes = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json(
      formatRespuestaError('Error de validación', mensajes)
    );
  }

  // Error de ID inválido
  if (err.name === 'CastError') {
    return res.status(400).json(
      formatRespuestaError('ID inválido')
    );
  }

  // Duplicado de Mongoose (email único, etc.)
  if (err.code === 11000) {
    const campo = Object.keys(err.keyPattern)[0];
    return res.status(409).json(
      formatRespuestaError(`El campo '${campo}' ya está registrado`)
    );
  }

  // Error genérico
  res.status(500).json(
    formatRespuestaError('Error interno del servidor')
  );
};

module.exports = {
  errorHandler,
  ErrorPersonalizado,
};
