const { validationResult } = require('express-validator');
const { formatRespuestaError } = require('../helpers/formatRespuesta');

const validarCampos = (req, res, next) => {
  const errores = validationResult(req);

  if (!errores.isEmpty()) {
    const mensajesErrores = errores.array().map((err) => ({
      campo: err.param,
      mensaje: err.msg,
    }));

    return res.status(400).json(
      formatRespuestaError('Validación fallida', mensajesErrores)
    );
  }

  next();
};

module.exports = validarCampos;
