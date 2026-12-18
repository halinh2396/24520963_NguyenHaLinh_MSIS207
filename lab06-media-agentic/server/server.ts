import 'dotenv/config';
import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import mongoose from 'mongoose';
import mediaRouter from './routes/media';
import postsRouter from './routes/posts';

export const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/v2/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    student: 'Nguyen Ha Linh (24520963)',
    mongoConnected: mongoose.connection.readyState === 1,
  });
});

app.use('/api/v2/media', mediaRouter);
app.use('/api/v2/posts', postsRouter);

// Express 5 global async error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  void _next;
  res.status(400).json({ error: err.message || 'Internal server error' });
});

const port = Number(process.env.PORT ?? 8080);

async function startServer(): Promise<void> {
  const mongoUri = process.env.MONGODB_URI;
  if (mongoUri && !mongoUri.includes('your_')) {
    try {
      await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 2000 });
      console.error('[API] Connected to MongoDB 8');
    } catch {
      console.error('[API] MongoDB unavailable; running with in-memory fallback');
    }
  }

  app.listen(port, '127.0.0.1', () => {
    console.error(`[API] Express 5 server listening on http://127.0.0.1:${port}`);
  });
}

if (process.env.NODE_ENV !== 'test') {
  void startServer();
}
