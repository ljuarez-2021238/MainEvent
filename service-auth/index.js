const express = require('express');
const cors = require('cors');
const envConfig = require('./configs/env');
const { conectarDB } = require('./configs/db');
const { errorHandler } = require('./middlewares/errorHandler');
const logger = require('./utils/logger');
const authRoutes = require('./src/routes/auth.routes');
const { formatRespuestaExito } = require('./helpers/formatRespuesta');

const app = express();

// Middlewares globales
app.use(cors({ origin: envConfig.corsOrigin }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Middleware para capturar errores de parsing JSON
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    logger.error(`JSON Parse Error: ${err.message}`);
    return res.status(400).json({
      success: false,
      error: 'JSON inválido en el body de la petición',
    });
  }
  next(err);
});

// Middleware de logging para debug
app.use((req, res, next) => {
  if (req.method !== 'GET') {
    logger.debug(`${req.method} ${req.path} - Body: ${JSON.stringify(req.body)}`);
  }
  next();
});

// Health check (sin JWT requerido)
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Rutas de autenticación
app.use('/auth', authRoutes);

// Ruta raíz informativa
app.get('/', (req, res) => {
  res.status(200).json(
    formatRespuestaExito({
      mensaje: 'Service Auth API',
      version: '1.0.0',
      endpoints: {
        health: 'GET /health',
        register: 'POST /auth/register',
        login: 'POST /auth/login',
      },
    })
  );
});

// 404 - Ruta no encontrada
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Ruta no encontrada',
  });
});

// Middleware de manejo de errores (debe ir al final)
app.use(errorHandler);

// Iniciar servidor
const iniciarServidor = async () => {
  try {
    // Conectar a MongoDB
    await conectarDB();

    // Iniciar servidor Express
    app.listen(envConfig.port, () => {
      logger.info(`Servidor ejecutándose en puerto ${envConfig.port}`);
      logger.info(`Ambiente: ${envConfig.nodeEnv}`);
    });
  } catch (error) {
    logger.error(`Error iniciando servidor: ${error.message}`);
    process.exit(1);
  }
};

// Manejo de señales para graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM recibido, cerrando servidor...');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT recibido, cerrando servidor...');
  process.exit(0);
});

// Iniciar
iniciarServidor();

module.exports = app;
