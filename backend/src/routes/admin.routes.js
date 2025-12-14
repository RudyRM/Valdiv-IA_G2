import { Router } from 'express';
import user_db from '../infraestructure/databases/db_user.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

// GET /users
router.get('/', async (req, res, next) => {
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

// POST /users/colaborador-batch
router.post('/colaborador-batch', async (req, res, next) => {
  try {
    const { changes } = req.body;

    if (!Array.isArray(changes) || changes.length === 0) {
      return res.status(400).json({ error: 'No hay cambios para procesar' });
    }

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

export default router;
