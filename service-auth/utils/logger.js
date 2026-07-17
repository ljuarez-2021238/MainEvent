const envConfig = require('../configs/env');

const obtenerTimestamp = () => new Date().toISOString();

const logger = {
  info: (mensaje) => {
    console.log(`[INFO] ${obtenerTimestamp()} - ${mensaje}`);
  },
  error: (mensaje) => {
    console.error(`[ERROR] ${obtenerTimestamp()} - ${mensaje}`);
  },
  warn: (mensaje) => {
    console.warn(`[WARN] ${obtenerTimestamp()} - ${mensaje}`);
  },
  debug: (mensaje) => {
    if (envConfig.nodeEnv === 'development') {
      console.log(`[DEBUG] ${obtenerTimestamp()} - ${mensaje}`);
    }
  },
};

module.exports = logger;
