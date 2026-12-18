import { Router, type Response } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { verifyFirebaseToken, type AuthenticatedRequest } from '../middleware/auth';
import { PostModel } from '../models/Post';

const router = Router();

const CreatePostSchema = z.object({
  username: z.string().min(1).max(60),
  caption: z.string().min(1).max(500),
  mediaUrl: z.string().url(),
});

interface InMemoryPost {
  _id: string;
  authorUid: string;
  username: string;
  caption: string;
  mediaUrl: string;
  verifiedCount: number;
  createdAt: string;
}

const memoryPosts: InMemoryPost[] = [];

function isMongoReady(): boolean {
  return mongoose.connection.readyState === 1;
}

/**
 * Sprint 2: Express 5 Native Async GET /api/v2/posts
 */
router.get('/', async (_req, res: Response): Promise<void> => {
  if (isMongoReady()) {
    const docs = await PostModel.find().sort({ createdAt: -1 }).limit(20).lean();
    res.json(
      docs.map((doc) => ({
        _id: String(doc._id),
        authorUid: doc.authorUid,
        username: doc.username,
        caption: doc.caption,
        mediaUrl: doc.mediaUrl,
        verifiedCount: doc.verifiedCount ?? 0,
        createdAt: new Date(doc.createdAt).toISOString(),
      })),
    );
    return;
  }

  res.json(memoryPosts);
});

/**
 * Sprint 2: Express 5 Native Async POST /api/v2/posts
 */
router.post(
  '/',
  verifyFirebaseToken,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const parsed = CreatePostSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid post payload' });
      return;
    }

    const authorUid = req.user?.uid ?? 'uit-24520963-nguyenhalinh';

    if (isMongoReady()) {
      const created = await PostModel.create({
        authorUid,
        username: parsed.data.username,
        caption: parsed.data.caption,
        mediaUrl: parsed.data.mediaUrl,
      });

      res.status(201).json({
        _id: String(created._id),
        authorUid: created.authorUid,
        username: created.username,
        caption: created.caption,
        mediaUrl: created.mediaUrl,
        verifiedCount: created.verifiedCount ?? 0,
        createdAt: new Date(created.createdAt).toISOString(),
      });
      return;
    }

    const record: InMemoryPost = {
      _id: `post-${Date.now()}`,
      authorUid,
      username: parsed.data.username,
      caption: parsed.data.caption,
      mediaUrl: parsed.data.mediaUrl,
      verifiedCount: 0,
      createdAt: new Date().toISOString(),
    };
    memoryPosts.unshift(record);
    res.status(201).json(record);
  },
);

export default router;
