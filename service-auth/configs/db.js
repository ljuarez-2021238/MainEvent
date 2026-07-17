const mongoose = require('mongoose');
const envConfig = require('./env');
const logger = require('../utils/logger');

const conectarDB = async () => {
  try {
    await mongoose.connect(envConfig.mongoUri);
    logger.info('Conectado a MongoDB exitosamente');
    return mongoose.connection;
  } catch (error) {
    logger.error(`Error conectando a MongoDB: ${error.message}`);
    process.exit(1);
  }
};

const desconectarDB = async () => {
  try {
    await mongoose.disconnect();
    logger.info('Desconectado de MongoDB');
  } catch (error) {
    logger.error(`Error desconectando de MongoDB: ${error.message}`);
  }
};

module.exports = {
  conectarDB,
  desconectarDB,
};
