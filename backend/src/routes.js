import { Router } from 'express';
import { askChatGPT } from './openIA_api.js';
import { fetchContext } from './services/contextService.js';
import bcrypt from 'bcrypt';
import user_db from './db_user.js';
import chats_db from './db_chats.js';
import { authenticateToken } from './middleware/auth.js';

const router = Router();

router.post('/chat', async (req, res, next) => {
  try {
    const userMsg = req.body?.message ?? '';

    const ctx = await fetchContext(userMsg);

    if (!ctx?.context?.trim()) {
      return res.json({
        reply: "No encontré información suficiente en la base para responder con confianza. ¿Puedes ser más específico o cargar nuevas fuentes?",
        sources: ctx?.indexes_used || []
      });
    }

    const system = {
      role: 'system',
      content:
    `Asistente RAG para Valdivia (CL).
    Responde solo sobre Valdivia/entorno. No inventes; si falta info, dilo.
    Usa SOLO el contexto provisto. Mantén nombres propios, códigos y unidades.

    Contexto:
    ${ctx.context}`
    };

    const user = { role: 'user', content: userMsg };
    const reply = await askChatGPT([system, user]);

    res.json({ reply, sources: ctx.chunks });
  } catch (err) {
    next(err);
  }
});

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

// -------------------
// POST: agregar mensaje
// -------------------
router.post('/chats', authenticateToken, async (req, res, next) => {
  try {
    const user_id = req.user.user_id; // tomado del token
    const { session_id, role, content, metadata } = req.body;

    if (!session_id || !role || !content) {
      return res.status(400).json({ error: 'Faltan campos obligatorios: session_id, role o content' });
    }

    const timestamp = new Date();
    const messageDoc = { session_id, role, content, timestamp };

    // Guardar mensaje
    await chats_db.collection('messages').insertOne(messageDoc);

    // Crear o actualizar sesión
    const sessionUpdate = {
      $setOnInsert: {
        user_id,
        session_id,
        status: 'active',
        metadata: metadata || {},
        created_at: timestamp,
      },
      $set: { updated_at: timestamp },
    };
    await chats_db.collection('sessions').updateOne(
      { session_id, user_id },
      sessionUpdate,
      { upsert: true }
    );

    res.status(201).json({
      message: 'Mensaje guardado correctamente',
      data: messageDoc,
    });
  } catch (err) {
    console.error(err);
    next(err);
  }
});

// -------------------
// GET: obtener chats
// -------------------
router.get('/chats', authenticateToken, async (req, res, next) => {
  try {
    const user_id = req.user.user_id; // tomado del token
    const { session_id, limit = 50, skip = 0 } = req.query;

    if (session_id) {
      // Traer solo una sesión específica
      const session = await chats_db.collection('sessions').findOne({ user_id, session_id });
      if (!session) return res.status(404).json({ status: 'error', error: 'Sesión no encontrada' });

      const messages = await chats_db.collection('messages')
        .find({ session_id })
        .sort({ timestamp: 1 })
        .skip(parseInt(skip))
        .limit(parseInt(limit))
        .toArray();

      return res.json({ session: { ...session, messages } });
    }

    // Traer últimas N sesiones del usuario
    const sessions = await chats_db.collection('sessions')
      .find({ user_id })
      .sort({ updated_at: -1 })
      .skip(parseInt(skip))
      .limit(parseInt(limit))
      .toArray();

    const conversations = await Promise.all(
      sessions.map(async session => {
        const messages = await chats_db.collection('messages')
          .find({ session_id: session.session_id })
          .sort({ timestamp: 1 })
          .limit(50)
          .toArray();
        return { ...session, messages };
      })
    );

    res.json({ conversations });

  } catch (err) {
    console.error(err);
    next(err);
  }
});


export default router;
