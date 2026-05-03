import 'dotenv/config';
import pg from 'pg';

const { Pool } = pg;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function initDB() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS characters (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        display_name VARCHAR(100) NOT NULL,
        image_url VARCHAR(500),
        pos_x_min FLOAT NOT NULL,
        pos_x_max FLOAT NOT NULL,
        pos_y_min FLOAT NOT NULL,
        pos_y_max FLOAT NOT NULL,
        hint VARCHAR(255),
        emoji VARCHAR(10)
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS game_sessions (
        id UUID PRIMARY KEY,
        started_at TIMESTAMP DEFAULT NOW(),
        completed_at TIMESTAMP,
        player_name VARCHAR(100),
        duration_seconds FLOAT,
        found_characters JSONB DEFAULT '[]'::jsonb
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS leaderboard (
        id SERIAL PRIMARY KEY,
        player_name VARCHAR(100) NOT NULL,
        duration_seconds FLOAT NOT NULL,
        completed_at TIMESTAMP DEFAULT NOW()
      )
    `);

    const { rows } = await client.query('SELECT COUNT(*) FROM characters');
    if (parseInt(rows[0].count) === 0) {
      await client.query(`
        INSERT INTO characters (name, display_name, image_url, pos_x_min, pos_x_max, pos_y_min, pos_y_max, hint, emoji) VALUES
        ('waldo',  'Waldo',       '', 23.5, 26.5, 41.0, 47.0, 'Red and white stripes, bobble hat',  '🎯'),
        ('wizard', 'The Wizard',  '', 68.0, 72.0, 28.0, 38.0, 'Long robes, pointed hat',            '🧙'),
        ('odlaw',  'Odlaw',       '', 45.0, 49.0, 62.0, 72.0, 'Yellow and black stripes',           '🦹'),
        ('wenda',  'Wenda',       '', 81.0, 85.0, 53.0, 63.0, 'Red and white stripes like Waldo',   '👩')
      `);
    }

    console.log('✅ Database initialized');
  } finally {
    client.release();
  }
}