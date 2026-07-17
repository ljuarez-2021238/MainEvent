const argon2 = require('argon2');
const logger = require('../utils/logger');

const hashPassword = async (password) => {
  try {
    const hash = await argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 2 ** 16, // 64 MB
      timeCost: 3,
      parallelism: 1,
    });
    return hash;
  } catch (error) {
    logger.error(`Error hasheando contraseña: ${error.message}`);
    throw new Error('No se pudo procesar la contraseña');
  }
};

const verifyPassword = async (password, hash) => {
  try {
    const esValida = await argon2.verify(hash, password);
    return esValida;
  } catch (error) {
    logger.error(`Error verificando contraseña: ${error.message}`);
    throw new Error('No se pudo verificar la contraseña');
  }
};

module.exports = {
  hashPassword,
  verifyPassword,
};
