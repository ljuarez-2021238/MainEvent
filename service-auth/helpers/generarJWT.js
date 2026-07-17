const jwt = require('jsonwebtoken');
const envConfig = require('../configs/env');
const logger = require('../utils/logger');

const generarJWT = (payload) => {
  try {
    const token = jwt.sign(payload, envConfig.jwtSecret, {
      expiresIn: envConfig.jwtExpiresIn,
    });
    return token;
  } catch (error) {
    logger.error(`Error generando JWT: ${error.message}`);
    throw new Error('No se pudo generar el token');
  }
};

const verificarJWT = (token) => {
  try {
    const decodificado = jwt.verify(token, envConfig.jwtSecret);
    return decodificado;
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Token expirado');
    }
    if (error.name === 'JsonWebTokenError') {
      throw new Error('Token inválido');
    }
    logger.error(`Error verificando JWT: ${error.message}`);
    throw error;
  }
};

module.exports = {
  generarJWT,
  verificarJWT,
};
