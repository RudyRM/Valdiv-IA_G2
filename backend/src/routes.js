import { Router } from 'express';
import { askChatGPT } from './openIA_api.js';
import { fetchContext } from './services/contextService.js';
import bcrypt from 'bcrypt';
import user_db from './db_user.js';
import chats_db from './db_chats.js';
import { authenticateToken } from './middleware/auth.js';
import jwt from 'jsonwebtoken';

const router = Router();


router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: 'Email y password son obligatorios' });

    // 1. Buscar usuario
    const result = await user_db.query(
      'SELECT id, email, password_hash, colaborador, is_active FROM users WHERE email=$1',
      [email]
    );
    if (result.rowCount === 0)
      return res.status(401).json({ error: 'Credenciales inválidas' });

    const user = result.rows[0];
    if (!user.is_active)
      return res.status(403).json({ error: 'Usuario desactivado' });

    // 2. Verificar password
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match)
      return res.status(401).json({ error: 'Credenciales inválidas' });

    // 3. Generar JWT
    const token = jwt.sign(
      { user_id: user.id, email: user.email, colaborador: user.colaborador },
      process.env.JWT_SECRET,
      { expiresIn: '1h' } // ajusta la expiración
    );

    // 4. Opcional: actualizar last_login
    await user_db.query('UPDATE users SET last_login=NOW() WHERE id=$1', [user.id]);

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        colaborador: user.colaborador
      },
    });
  } catch (err) {
    console.error(err);
    next(err);
  }
});

router.post('/chat', authenticateToken, async (req, res, next) => {
  try {
    const userMsg = req.body?.message || '';
    const contextMessages = req.body?.context || []; // Array de mensajes del frontend
    const MAX_CONTEXT_MESSAGES = 10; // Límite de mensajes que enviaremos

    // Tomamos solo los últimos N mensajes del contexto
    const limitedContext = contextMessages.slice(-MAX_CONTEXT_MESSAGES);

    if (!limitedContext.length) {
      return res.json({
        reply: "No encontré información suficiente en la base para responder con confianza. ¿Puedes ser más específico o cargar nuevas fuentes?",
        sources: []
      });
    }

    // Construimos el mensaje del sistema con todo el contexto
    const system = {
      role: 'system',
      content: `
      Asistente RAG para Valdivia (CL).
      Responde solo sobre Valdivia/entorno. No inventes; si falta info, dilo.
      Usa SOLO el contexto provisto. Mantén nombres propios, códigos y unidades.

      Contexto:
      ${limitedContext.map(msg => `[${msg.role}]: ${msg.content}`).join('\n')}
      `.trim()
    };

    const user = { role: 'user', content: userMsg };

    // Llamada al modelo con contexto
    const reply = await askChatGPT([system, user]);

    res.json({ reply, sources: [] }); // Ajusta sources si quieres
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

    const normalizedEmail = email.trim().toLowerCase();

    // Hash de la contraseña
    const passwordHash = await bcrypt.hash(password, 10);

    // Inserción en la tabla users
    const insertQuery = `
      INSERT INTO users (name, email, password_hash)
      VALUES ($1, $2, $3)
      RETURNING id, name, email, created_at;
    `;
    const values = [name, normalizedEmail, passwordHash];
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
// ------------------
// 

router.get('/users', async (req, res, next) => {
  try {
    const result = await user_db.query(`
      SELECT id, name, email, colaborador
      FROM users
      ORDER BY id ASC
    `);

    res.json({ users: result.rows });
  } catch (err) {
    console.error(err);
    next(err);
  }
});

router.post('/users/colaborador-batch', async (req, res, next) => {
  try {
    const { changes } = req.body;
    // changes: [{ id: number, colaborador: boolean }, ...]

    if (!Array.isArray(changes) || changes.length === 0) {
      return res.status(400).json({ error: 'No hay cambios para procesar' });
    }

    // Puedes hacer varias updates dentro de una transacción si quieres:
    const client = await user_db.connect();
    try {
      await client.query('BEGIN');

      for (const change of changes) {
        await client.query(
          `
          UPDATE users
          SET colaborador = $1, updated_at = NOW()
          WHERE id = $2
          `,
          [change.colaborador, change.id]
        );
      }

      await client.query('COMMIT');
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }

    res.json({ message: 'Cambios aplicados correctamente' });
  } catch (err) {
    console.error(err);
    next(err);
  }
});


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