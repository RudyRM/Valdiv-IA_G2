  import { Router } from 'express';
  import { askChatGPT } from './openIA_api.js';
  import { fetchContext } from './services/contextService.js';
  import bcrypt from 'bcrypt';
  import user_db from './db_user.js';
  import chats_db from './db_chats.js';
  import { authenticateToken } from './middleware/auth.js';
  import jwt from 'jsonwebtoken';
  import multer from 'multer';
  import audioRoutes from './audio.js';
  import Redis from "ioredis";
  import { flujoColaborador } from './chatFlow.js'; // flujo separado

  export const redis = new Redis({
    host: "redis" // nombre del servicio en docker-compose
  });


  const router = Router();
  const upload = multer({ dest: 'uploads/' });

  router.use('/audio', audioRoutes);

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
          colaborador: user.colaborador,
        },
      });
    } catch (err) {
      console.error(err);
      next(err);
    }
  });

  //WEB
  router.post('/chat', authenticateToken, async (req, res, next) => {
    try {
      const userMsg = req.body?.message || '';
      const categories = req.body?.categories || [];
      const userId = req.user.id;
      const sessionId = req.body.session_id || "default";

      const redisKey = `state:${userId}:${sessionId}`;

      //revisamos el estado del flujo en redis
      const stateRaw = await redis.get(redisKey);
      const state = stateRaw ? JSON.parse(stateRaw) : null;
      console.log ("Estado actual: ",state)

      if(state) {
        // si hay un flujo en progreso, delegamos a flujoColaborador 
        const result = await flujoColaborador(req.user, sessionId, userMsg, categories);
        return res.json(result);
      } 


      const classificationPrompt = [
      {
        role: "system",
        content: `
        Clasifica el prompt del usuario en UNA de las siguientes categorías:
        - "consulta"
        - "agregar"
        - "eliminar"
        - "editar"
        Responde SOLO con una palabra, sin comillas, sin espacios ni ningún caracter extra.
        `.trim()
      },
      
      {
        role: "user",
        content: userMsg
      }
      ];

      const classificationResponse = await askChatGPT(
        classificationPrompt,
        "gpt-4o-mini" // o el modelo que quieras
      );
      console.log("Clasificación del modelo:", classificationResponse);
      const classification = classificationResponse.trim().toLowerCase();

      if (classification === "consulta") {

        const ctx = await fetchContext(userMsg, {
          categories,         
          k_per_index: 5,
          max_total: 10,
          per_doc_limit: 1200,
          max_chars: 6000,
        });

        if (!ctx?.context?.trim()) {
          return res.json({
            reply: "No encontré información suficiente en la base para responder con confianza. ¿Puedes ser más específico o cargar nuevas fuentes?",
            sources: ctx?.indexes_used || []
          });
        }

        console.log("Contexto usado:", ctx.indexes_used);

        // Construimos el mensaje del sistema con todo el contexto
        const system = {
          role: 'system',
          content: `
            Asistente RAG para Valdivia (CL).
            Usa un lenguaje AMIGABLE, CON EMOJIS y TEXTO ENRIQUECIDO CON MARKDOWN para comprender mejor la información (ej. negritas, enlaces, listas, títulos).
            Responde solo sobre Valdivia/entorno. No inventes; si falta info, dilo.
            Usa SOLO el contexto provisto. Mantén nombres propios, códigos y unidades.
            Si te preguntan por un lugar en especifico y tienes la direccion del local o evento, TIENES que incluir un link a google maps con esa direccion.
            No menciones las categorías "tipos". 
            Usa un lenguaje AMIGABLE, CON EMOJIS y TEXTO ENRIQUECIDO CON MARKDOWN para comprender mejor la información (ej. negritas, enlaces, listas, títulos).
            Si te preguntan por un lugar en especifico y tienes la direccion del local o evento, TIENES que incluir un link a google maps con esa direccion + la dirección en texto
            Si no encuentras la información en el contexto, intenta guiar al usuario para que haga una consulta más específica o le sugieres cargar nuevas fuentes segun lo que el usuario pregunte.
            Contexto:
          ${ctx.context}`
        };

        const user = { role: 'user', content: userMsg };

        // Llamada al modelo con contexto
        const reply = await askChatGPT([system, user]);

        res.json({ reply, sources: [] }); // Ajusta sources si quieres
          
      //OPCIÓN PARA AGREGAR INFORMACIÓN
      } else if (classification === "agregar") {
          console.log("Es una solicitud de agregar información");
                  
        const redisKey = `state:${req.user.id}:${sessionId}`;  // incluir sessionId
        await redis.set(redisKey, JSON.stringify({
            mode: "agregar",
            step: "esperando_formulario"
        }));
        
        return res.json({
          reply: `¡Claro! Para agregar información, envíamela en este formato:

                  Nombre empresa:
                  Dirección:
                  Horario:
                  Teléfono:
                  Sitio web:`
        });


      } else if (classification === "eliminar") {
          console.log("Es una solicitud de eliminar información");
          return res.json({
            reply: "Solicitud para eliminar información"
        });

      } else if (classification === "editar") {
          console.log("Es una solicitud de editar información");
          return res.json({
            reply: "Solicitud para editar información"
        });

      } else {
          console.log("Problemas con la categorización de la consulta");
          return res.json({
            reply: "Estoy teniendo problemas con la conexión."
        });

      }


      } catch (err) {
        next(err);
      }
  });


  //WHATSAPP
  router.post('/chat_wsp', async (req, res, next) => {
    try {
      const userMsg = req.body?.message ?? '';

    const ctx = await fetchContext(userMsg, {
      categories: ["Todo"],         
      k_per_index: 5,
      max_total: 10,
      per_doc_limit: 1200,
      max_chars: 6000,
    });

      //const ctx = "Cerveza"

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
      Usa un lenguaje AMIGABLE, CON EMOJIS y TEXTO ENRIQUECIDO CON MARKDOWN para comprender mejor la información (ej. negritas, enlaces, listas, títulos).
      Responde solo sobre Valdivia/entorno. No inventes; si falta info, dilo.
      Usa SOLO el contexto provisto, pero no menciones sobre la existencia del contexto. Mantén nombres propios, códigos y unidades. 

      Si te saludan TIENES que responder con: "👋 ¡Hola! ¿Cómo estás?, Soy tu asistente de turismo de Valdivia, preguntame lo que quieras sobre locales y eventos y yo te respondere lo mejor que pueda.".
      Si te piden ayuda para saber como funcionas, TIENES que responder con "Este bot sirve para hacer consultas sobre locales y eventos de la ciudad de valdivia, ingresa tu consulta y el bot te respondera. \n\n Puedes hacerme preguntas como: \n 🟢 ¿Donde puedo ir a comer?.\n 🟢 ¿Donde hay plazas?.\n 🟢 ¿Hay algun evento en entretenido valdivia?.\n 🟢 Entre otros.".

      Si vas a mandar locales como respuesta, TIENES que responder solo con locales que tengas como contexto.
      Si se te pregunta por categorias TIENES que mostrar las categorias de los locales que estan dentro del contexto como una lista no enumerada, de forma clara, si la categorias estan en ingles mandalas en español.
      Si te mandan alguna de las categorias que enviaste, ya sea en ingles o español, TIENES que buscar segun las categorias del contexto,no por el nombre, TIENES que enviar una lista de locales.
      
      Si te preguntan por un lugar en especifico y tienes la direccion del local o evento, TIENES que incluir un link a google maps al principio del mensaje con esa direccion.
      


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
