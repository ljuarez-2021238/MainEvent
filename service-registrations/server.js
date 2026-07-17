import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { connectDB } from './src/config/database.js';
import registrationRoutes from './src/routes/registration.routes.js';
import { handleErrors } from './src/middleware/error.middleware.js';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '100kb' }));

const allowedOrigins = (process.env.ALLOWED_ORIGIN || 'http://localhost:3000')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error('Origen no permitido por CORS'));
    },
    credentials: true,
  })
);

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  })
);

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: 'Demasiadas solicitudes desde esta IP, intenta más tarde',
  })
);

app.use('/', registrationRoutes);
app.use(handleErrors);

const PORT = process.env.PORT || 4003;

await connectDB();

app.listen(PORT, () => {
  console.log(`Service Registrations ejecutándose en http://localhost:${PORT}`);
  console.log(`CORS permitido para: ${allowedOrigins.join(', ')}`);
});
