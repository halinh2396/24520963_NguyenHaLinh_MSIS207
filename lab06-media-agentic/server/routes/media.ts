import { Router, type Response } from 'express';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { z } from 'zod';
import { verifyFirebaseToken, type AuthenticatedRequest } from '../middleware/auth';
import { hardenedAvatarUpload, validateImageMagicBytes } from '../middleware/magicBytes';

const router = Router();

export const SignRequestSchema = z.object({
  mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  size: z.number().int().positive().max(5 * 1024 * 1024, 'File size exceeds 5MB limit'),
});

const hasR2Config = Boolean(
  process.env.R2_BUCKET &&
    process.env.R2_ACCESS_KEY_ID &&
    process.env.R2_SECRET_ACCESS_KEY &&
    process.env.R2_ACCESS_KEY_ID !== 'your_r2_access_key_id',
);

const s3Client = hasR2Config
  ? new S3Client({
      region: 'auto',
      endpoint: process.env.R2_ENDPOINT,
      credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID!,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
      },
    })
  : null;

/**
 * Exercise 1.1, 1.2 & Sprint 2:
 * POST /api/v2/media/sign — Issues short-lived (120s) presigned PUT URLs
 * protected by Firebase Bearer Token + Zod runtime schema validation.
 */
router.post(
  '/sign',
  verifyFirebaseToken,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const parsed = SignRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? 'Invalid media sign payload',
      });
      return;
    }

    const { mimeType } = parsed.data;
    const ext = mimeType.split('/')[1] ?? 'jpg';
    const uid = req.user?.uid ?? 'anonymous';
    const key = `evidence/${uid}/${Date.now()}.${ext}`;
    const cdnBase = process.env.CDN_BASE_URL ?? 'https://cdn.s3t-lab6.uit.edu.vn';

    if (s3Client && process.env.R2_BUCKET) {
      const command = new PutObjectCommand({
        Bucket: process.env.R2_BUCKET,
        Key: key,
        ContentType: mimeType,
      });
      const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 120 });
      res.json({
        uploadUrl,
        publicUrl: `${cdnBase}/${key}`,
        expiresIn: 120,
        mode: 'r2-presigned',
      });
      return;
    }

    // Local simulation mode when R2 credentials are not provided in .env
    res.json({
      uploadUrl: `${cdnBase}/presigned-put/${key}?X-Amz-Expires=120`,
      publicUrl:
        'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=960&auto=format&fit=crop',
      expiresIn: 120,
      mode: 'local-presigned-sim',
    });
  },
);

/**
 * Exercise 1.2: Small avatar proxy route protected by Multer >= 2.3.0 + magic-byte sniffing.
 */
router.post(
  '/avatar-check',
  verifyFirebaseToken,
  hardenedAvatarUpload.single('avatar'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    if (!req.file) {
      res.status(400).json({ error: 'Missing avatar file' });
      return;
    }

    const detectedMime = validateImageMagicBytes(req.file.buffer);
    if (!detectedMime) {
      res.status(400).json({ error: 'Rejected: binary magic-byte signature mismatch' });
      return;
    }

    res.json({
      verified: true,
      detectedMime,
      bytes: req.file.size,
    });
  },
);

export default router;
