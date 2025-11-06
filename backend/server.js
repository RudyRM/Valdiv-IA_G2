import express from 'express';
import cors from 'cors';
import router from './src/routes.js';
import { errorHandler } from './src/error_handler.js';

import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

// Carga UN SOLO .env, el que está junto a server.js
dotenv.config({ path: path.join(__dirname, '.env') });

console.log('Variables de entorno cargadas:', {
  NODE_ENV: process.env.NODE_ENV,
  PORT_BACKEND: process.env.PORT_BACKEND,
  MONGO_HOST: process.env.MONGO_HOST,
  // No mostrar variables sensibles como contraseñas
});

const app = express();

// Middlewares básicos
app.use(cors({ origin: true }));
app.use(express.json());

// Healthcheck
app.get('/health', (_req, res) => {
  res.json({ ok: true, env: process.env.NODE_ENV ?? 'development' });
});

app.use('/api', router);

// 404 para rutas no existentes (middleware normal: 3 args)
app.use((req, res, _next) => {
  res.status(404).json({ status: 'error', error: `No encontrado: ${req.method} ${req.originalUrl}` });
});

// Manejador de errores CENTRAL (SIEMPRE al final y único)
app.use(errorHandler);

const PORT = process.env.PORT_BACKEND;
app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});

export default app;
