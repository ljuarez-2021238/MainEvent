require('dotenv').config();

const envConfig = {
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/service-auth',
  jwtSecret: process.env.JWT_SECRET || 'your_jwt_secret_key_change_in_production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',
  port: process.env.PORT || 4001,
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN || '*',
};

// Validar variables críticas en producción
if (envConfig.nodeEnv === 'production') {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI no está configurada en producción');
  }
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'your_jwt_secret_key_change_in_production') {
    throw new Error('JWT_SECRET no está configurada correctamente en producción');
  }
}

module.exports = envConfig;
