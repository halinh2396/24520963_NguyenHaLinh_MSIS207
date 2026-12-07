import express from 'express';
import mongoose from 'mongoose';
import { EvidenceReel } from '../models/EvidenceReel.js';
import { INITIAL_EVIDENCE_CLIPS } from '../../src/data/evidenceSeed.js';

const router = express.Router();

// In-memory store used when MONGODB_URI is not configured for local offline demo
const memoryReels = INITIAL_EVIDENCE_CLIPS.map((clip) => ({ ...clip }));

function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

// GET /api/v2/reels
router.get('/api/v2/reels', async (req, res) => {
  if (isDbConnected()) {
    const reels = await EvidenceReel.find().sort({ createdAt: -1, endorsements: -1 }).lean();
    return res.status(200).json(reels);
  }
  return res.status(200).json(memoryReels);
});

// GET /api/v2/reels/:id/telemetry
router.get('/api/v2/reels/:id/telemetry', async (req, res) => {
  const { id } = req.params;
  if (isDbConnected()) {
    const reel = await EvidenceReel.findById(id).lean();
    if (!reel) return res.status(404).json({ error: 'Reel not found' });
    return res.status(200).json({
      _id: reel._id,
      fps: reel.fps,
      verticalRecoilDeg: reel.verticalRecoilDeg,
      syncOffsetMs: reel.syncOffsetMs,
      endorsements: reel.endorsements,
    });
  }

  const reel = memoryReels.find((r) => r._id === id);
  if (!reel) return res.status(404).json({ error: 'Reel not found' });
  return res.status(200).json({
    _id: reel._id,
    fps: reel.fps,
    verticalRecoilDeg: reel.verticalRecoilDeg,
    syncOffsetMs: reel.syncOffsetMs,
    endorsements: reel.endorsements,
  });
});

/**
 * Exercise 1.2: Express 5 async route + Mongoose 8 atomic $inc
 * Zero callbacks, zero read-modify-write race conditions.
 */
router.patch('/api/v2/reels/:id/endorse', async (req, res) => {
  const { id } = req.params;

  if (isDbConnected()) {
    const updated = await EvidenceReel.findByIdAndUpdate(
      id,
      { $inc: { endorsements: 1 } },
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ error: 'Reel not found' });
    }
    return res.status(200).json(updated);
  }

  const target = memoryReels.find((r) => r._id === id);
  if (!target) {
    return res.status(404).json({ error: 'Reel not found' });
  }
  target.endorsements += 1;
  return res.status(200).json(target);
});

export default router;
