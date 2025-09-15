import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import router from './src/routes.js';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve('../.env') });
const app = express();

// Middlewares básicos
app.use(cors({ origin: true }));
app.use(express.json());

// Healthcheck / prueba rápida
app.get('/health', (_req, res) => {
  res.json({ ok: true, env: process.env.NODE_ENV ?? 'development' });
});

// Monta las rutas de chat. En routes.js la ruta es POST /chat,
// por lo que quedará accesible como POST http://localhost:3000/chat
app.use(router);

// 404 para rutas no existentes
app.use((req, res, _next) => {
  res.status(404).json({ error: `No encontrado: ${req.method} ${req.originalUrl}` });
});

// Manejador de errores por si algo se escapa
app.use((err, _req, res, _next) => {
  console.error('Error no controlado:', err);
  res.status(500).json({ error: 'Error interno del servidor' });
});

const PORT = process.env.PORT ?? 3000;
app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});

export default app;