import express from 'express';
import cors from 'cors';
import { initDB } from './db/index.js';
import gameRouter from './routes/game.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();
const PORT = process.env.PORT || 8080;

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));

app.use(express.json());

app.use('/api', gameRouter);

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use(errorHandler);

async function start() {
  await initDB();
  app.listen(PORT, () => {
    console.log(`✅ Database connected`);
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
}

start().catch(console.error);