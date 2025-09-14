import 'dotenv/config';
import express from "express";
import cors from "cors";
import routes from './src/routes.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Almacenar el último tiempo de request por IP
const lastRequestTime = new Map();

app.use(cors());
app.use(express.json());

app.use(routes);

app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Error interno del servidor' });
});

// GET de prueba
app.get("/api/ping", (req, res) => {
  res.json({ message: "pong desde backend 🚀" });
});

app.get("/api/get-ip", (req, res) => {
  // Si hay proxy, usa x-forwarded-for, si no, usa socket.remoteAddress
  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
  console.log("IP del cliente:", ip); //
  res.json({ ip });
});


// Nuevo endpoint POST para recibir mensajes
app.post("/api/message", (req, res) => {
  const { message } = req.body;
  const ip = req.ip; // Identificador del cliente
  const now = Date.now();

  // Validación: campo requerido
  if (!message) {
    return res.status(400).json({ error: "Se requiere el campo 'message'" });
  }

  // Validación: longitud máxima
  if (message.length > 500) {
    return res
      .status(400)
      .json({ error: "El mensaje no puede superar los 500 caracteres" });
  }

  // Validación: rate limit de 3 segundos
  const lastTime = lastRequestTime.get(ip) || 0;
  if (now - lastTime < 3000) {
    return res
      .status(429)
      .json({ error: "Debes esperar al menos 3 segundos entre mensajes" });
  }

  // Actualizar último request
  lastRequestTime.set(ip, now);

  // Mostrar el mensaje en consola
  console.log("📩 Mensaje recibido:", message);

  res.json({ status: "ok", received: message });
});

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
