const { verificarJWT } = require('../helpers/generarJWT');
const logger = require('../utils/logger');

const validarJWT = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Token no proporcionado o formato inválido',
      });
    }

    const token = authHeader.substring(7); // Elimina "Bearer "

    const decoded = verificarJWT(token);
    req.user = decoded;
    next();
  } catch (error) {
    logger.error(`Error en validarJWT: ${error.message}`);
    return res.status(401).json({
      success: false,
      error: error.message || 'Token inválido o expirado',
    });
  }
};

module.exports = {
  validarJWT,
};
