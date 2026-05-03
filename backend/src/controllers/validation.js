import { pool } from '../db/index.js';

export async function validateClick(req, res) {
  const { characterName, clickX, clickY, boxHalfWidth = 5, boxHalfHeight = 5 } = req.body;

  const { rows: sessions } = await pool.query(
    'SELECT * FROM game_sessions WHERE id = $1',
    [req.params.id]
  );
  if (!sessions.length) return res.status(404).json({ error: 'Session not found' });
  const session = sessions[0];

  if (session.completed_at) {
    return res.status(400).json({ error: 'Game already completed' });
  }

  const foundChars = session.found_characters || [];
  if (foundChars.includes(characterName)) {
    return res.json({ correct: false, message: 'Already found!' });
  }

  const { rows: chars } = await pool.query(
    'SELECT * FROM characters WHERE name = $1',
    [characterName]
  );
  if (!chars.length) return res.status(404).json({ error: 'Character not found' });
  const char = chars[0];

  const charCenterX = (char.pos_x_min + char.pos_x_max) / 2;
  const charCenterY = (char.pos_y_min + char.pos_y_max) / 2;

  const correct =
    charCenterX >= clickX - boxHalfWidth &&
    charCenterX <= clickX + boxHalfWidth &&
    charCenterY >= clickY - boxHalfHeight &&
    charCenterY <= clickY + boxHalfHeight;

  if (!correct) {
    return res.json({ correct: false, message: `That's not ${char.display_name}! Try again.` });
  }

  const updatedFound = [...foundChars, characterName];
  await pool.query(
    'UPDATE game_sessions SET found_characters = $1 WHERE id = $2',
    [JSON.stringify(updatedFound), req.params.id]
  );

  const { rows: allChars } = await pool.query('SELECT name FROM characters');
  const isComplete = allChars.every(c => updatedFound.includes(c.name));

  let completion = null;
  if (isComplete) {
    const { rows: updated } = await pool.query(
      `UPDATE game_sessions
       SET completed_at = NOW(),
           duration_seconds = EXTRACT(EPOCH FROM (NOW() - started_at))
       WHERE id = $1
       RETURNING duration_seconds`,
      [req.params.id]
    );
    completion = { complete: true, duration: updated[0].duration_seconds };
  }

  res.json({
    correct: true,
    message: `Found ${char.display_name}!`,
    characterPosition: { x: charCenterX, y: charCenterY },
    completion,
  });
}