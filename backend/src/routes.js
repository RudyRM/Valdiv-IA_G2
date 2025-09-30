// src/routes.js
import { Router } from 'express';
import { askChatGPT } from './openIA_api.js';
import bcrypt from 'bcrypt';
//import user_db from './db_user.js';
//import chats_db from './db_chats.js';
import { authenticateToken } from './middleware/auth.js';

const router = Router();

router.post('/chat', async (req, res, next) => {
  try {
    const userMsg = req.body?.message ?? '';
    const system = { role: 'system', content: `Asistente RAG para Valdivia (CL). Responde solo sobre Valdivia/entorno. 
                                              No generes código ni temas ajenos. Siempre en el idioma del usuario.
                                              Si fuentes otra lengua, traduce fiel. No inventes; si falta info, dilo.
                                              Mantén nombres propios, códigos y unidades.`};
    const user = { role: 'user', content: userMsg };

    const reply = await askChatGPT([system, user]);
    res.json({ reply });
  } catch (err) {
    next(err);
  }
});
/*
router.post('/create_user', async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Validación mínima
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Faltan campos obligatorios' });
    }

    // Hash de la contraseña
    const passwordHash = await bcrypt.hash(password, 10);

    // Inserción en la tabla users
    const insertQuery = `
      INSERT INTO users (name, email, password_hash)
      VALUES ($1, $2, $3)
      RETURNING id, name, email, created_at;
    `;
    const values = [name, email, passwordHash];
    const { rows } = await user_db.query(insertQuery, values);

    return res.status(201).json({
      message: 'Usuario creado correctamente',
      user: rows[0],
    });
  } catch (err) {
    // Error si email duplicado u otros problemas
    console.error(err);
    return res.status(500).json({ error: 'Error al crear usuario' });
  }
});
// GET /api/chats/:user_id
router.get('/chats/:user_id', async (req, res, next) => {
  try {
    const { user_id } = req.params;

    // Buscar en la colección "conversations" los chats de ese user_id
    const conversations = await chats_db
      .collection('conversations')
      .find({ user_id })
      .toArray();

    res.json({ conversations });
  } catch (err) {
    console.error(err);
    next(err);
  }
});

router.post('/chats/:user_id', async (req, res, next) => {
  try {
    const { user_id } = req.params;
    const { session_id, role, content } = req.body;

    if (!session_id || !role || !content) {
      return res.status(400).json({ error: 'Faltan campos obligatorios' });
    }

    const message = {
      role,
      content,
      timestamp: new Date().toISOString(),
    };

    // Actualizar la conversación si existe, o crear nueva
    const result = await chats_db.collection('conversations').updateOne(
      { user_id, session_id },
      {
        $push: { messages: message },
        $setOnInsert: { created_at: new Date() },
        $set: { updated_at: new Date() },
      },
      { upsert: true } // crea si no existe
    );

    res.status(201).json({
      message: 'Mensaje guardado correctamente',
      data: message,
      upserted: result.upsertedId || null,
    });
  } catch (err) {
    console.error(err);
    next(err);
  }
});


*/
export default router;