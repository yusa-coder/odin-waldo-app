import { pool } from '../db/index.js';

export async function submitScore(req, res) {
  const { playerName } = req.body;

  const { rows: sessions } = await pool.query(
    'SELECT * FROM game_sessions WHERE id = $1',
    [req.params.id]
  );
  if (!sessions.length) return res.status(404).json({ error: 'Session not found' });
  const session = sessions[0];

  if (!session.completed_at) {
    return res.status(400).json({ error: 'Game not completed yet' });
  }

  await pool.query(
    'UPDATE game_sessions SET player_name = $1 WHERE id = $2',
    [playerName, req.params.id]
  );

  await pool.query(
    'INSERT INTO leaderboard (player_name, duration_seconds, completed_at) VALUES ($1, $2, $3)',
    [playerName, session.duration_seconds, session.completed_at]
  );

  const { rows: rank } = await pool.query(
    'SELECT COUNT(*) + 1 AS rank FROM leaderboard WHERE duration_seconds < $1',
    [session.duration_seconds]
  );

  res.json({ success: true, rank: parseInt(rank[0].rank), duration: session.duration_seconds });
}

export async function getLeaderboard(req, res) {
  const { rows } = await pool.query(
    `SELECT player_name, duration_seconds, completed_at
     FROM leaderboard
     ORDER BY duration_seconds ASC
     LIMIT 10`
  );
  res.json(rows);
}