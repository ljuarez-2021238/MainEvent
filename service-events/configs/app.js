import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { corsOptions } from './cors.configuration.js';
import { helmetOptions } from './helmet.configuration.js';
import { requestLimit } from './rateLimit.configuration.js';
import eventRoutes from '../src/events/event.routes.js';
import { errorHandler } from '../middlewares/handle-errors.js';
import { dbConnection } from './db.configuration.js';

const BASE_PATH = '/EventService/v1';

const middlewares = (app) => {
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: false, limit: '10mb' }));
  app.use(cors(corsOptions));
  app.use(helmet(helmetOptions));
  app.use(requestLimit);
};

const routes = (app) => {
  app.use(`${BASE_PATH}/events`, eventRoutes);

  app.get(`${BASE_PATH}/health`, (req, res) => {
    res.status(200).json({
      status: 'Healthy',
      service: 'ServiceEvents',
      message: 'Healthcheck del microservicio ServiceEvents de MainEvent',
      timestamp: new Date().toISOString(),
    });
  });

  app.use((req, res) => {
    res.status(404).json({
      success: false,
      error: 'Endpoint no encontrado',
    });
  });
};

export const initServer = async () => {
  const app = express();
  const PORT = process.env.PORT || 4002;

  try {
    app.set('trust proxy', 1);
    middlewares(app);
    await dbConnection();
    routes(app);
    app.use(errorHandler);

    app.listen(PORT, () => {
      console.log(`ServiceEvents running on port ${PORT}`);
      console.log(`Health check available at: http://localhost:${PORT}${BASE_PATH}/health`);
    });
  } catch (error) {
    console.error(`Error al iniciar el servidor: ${error.message}`);
    process.exit(1);
  }
};
