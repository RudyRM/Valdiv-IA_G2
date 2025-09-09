import express from "express";
import cors from "cors";

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// GET de prueba
app.get("/api/ping", (req, res) => {
  res.json({ message: "pong desde backend 🚀" });
});

// Nuevo endpoint POST para recibir mensajes
app.post("/api/message", (req, res) => {
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Se requiere el campo 'message'" });
  }

  // Mostrar el mensaje en consola
  console.log("📩 Mensaje recibido:", message);

  res.json({ status: "ok", received: message });
});

app.listen(PORT, () => {
  console.log(`✅ Backend corriendo en http://localhost:${PORT}`);
});
