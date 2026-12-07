import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import reelsRouter from './routes/reels.js';
import chatRouter from './routes/chat.js';
import { startMessageChangeStream } from './changeStream.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    student: 'Nguyễn Hà Linh (24520963)',
    dbConnected: mongoose.connection.readyState === 1,
    timestamp: new Date().toISOString(),
  });
});

app.use(reelsRouter);
app.use(chatRouter);

// Express 5 global error handler
app.use((err, _req, res, _next) => {
  console.error('[Server Error]', err);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

async function bootstrap() {
  const mongoUri = process.env.MONGODB_URI;
  if (mongoUri && !mongoUri.includes('username:password')) {
    try {
      await mongoose.connect(mongoUri);
      console.log('[MongoDB] Connected to Mongoose 8');
      startMessageChangeStream();
      console.log('[ChangeStream] Watching Message inserts');
    } catch (err) {
      console.warn('[MongoDB] Connection failed, using in-memory fallback:', err.message);
    }
  } else {
    console.log('[MongoDB] No live MONGODB_URI configured — running in local atomic demo mode');
  }

  app.listen(PORT, () => {
    console.log(`[Server] UIT-S3T Lab 5 Express 5 API listening on http://localhost:${PORT}`);
  });
}

bootstrap();
