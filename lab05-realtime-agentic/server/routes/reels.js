import crypto from 'node:crypto';
import express from 'express';
import mongoose from 'mongoose';
import { EvidenceReel } from '../models/EvidenceReel.js';
import { AppealSignature } from '../models/AppealSignature.js';
import { INITIAL_EVIDENCE_CLIPS } from '../../src/data/evidenceSeed.js';

const router = express.Router();

// In-memory stores used when MONGODB_URI is not configured for local offline demo
const memoryReels = INITIAL_EVIDENCE_CLIPS.map((clip) => ({ ...clip }));
const memorySignatures = new Set();

function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

function buildVoterHash(req) {
  const uid = req.headers['x-student-uid'] || req.body?.voterUid || '24520963';
  const raw = `${req.ip || '127.0.0.1'}:${uid}`;
  return crypto.createHash('sha256').update(raw).digest('hex');
}

// GET /api/v2/reels
router.get('/api/v2/reels', async (_req, res) => {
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

/**
 * Homework 1: Idempotent AppealSignature + Atomic $inc
 * Returns HTTP 409 Conflict on duplicate signature (E11000) with zero counter increment.
 */
router.post('/api/v2/reels/:id/signatures', async (req, res) => {
  const { id } = req.params;
  const voterHash = buildVoterHash(req);

  if (isDbConnected()) {
    try {
      await AppealSignature.create({ reelId: id, voterHash });
    } catch (err) {
      if (err?.code === 11000) {
        return res.status(409).json({
          error: 'Duplicate signature rejected (E11000)',
          idempotent: true,
        });
      }
      throw err;
    }

    const updated = await EvidenceReel.findByIdAndUpdate(
      id,
      { $inc: { endorsements: 1 } },
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ error: 'Reel not found' });
    }
    return res.status(201).json(updated);
  }

  const target = memoryReels.find((r) => r._id === id);
  if (!target) {
    return res.status(404).json({ error: 'Reel not found' });
  }

  const sigKey = `${id}:${voterHash}`;
  if (memorySignatures.has(sigKey)) {
    return res.status(409).json({
      error: 'Duplicate signature rejected (E11000)',
      idempotent: true,
    });
  }

  memorySignatures.add(sigKey);
  target.endorsements += 1;
  return res.status(201).json(target);
});

export default router;
