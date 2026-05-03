import { v4 as uuidv4 } from 'uuid';
import { pool } from '../db/index.js';

export async function startSession(req, res) {
  const sessionId = uuidv4();
  await pool.query(
    'INSERT INTO game_sessions (id, started_at, found_characters) VALUES ($1, NOW(), $2)',
    [sessionId, JSON.stringify([])]
  );
  const { rows: characters } = await pool.query(
    'SELECT id, name, display_name, emoji, hint FROM characters ORDER BY id'
  );
  res.json({ sessionId, characters });
}

export async function getSession(req, res) {
  const { rows } = await pool.query(
    'SELECT * FROM game_sessions WHERE id = $1',
    [req.params.id]
  );
  if (!rows.length) return res.status(404).json({ error: 'Session not found' });
  res.json(rows[0]);
}