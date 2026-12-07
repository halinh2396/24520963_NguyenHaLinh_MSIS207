import express from 'express';
import mongoose from 'mongoose';
import { Message } from '../models/Message.js';
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js';
import { getPusherClient } from '../changeStream.js';
import { INITIAL_MESSAGES } from '../../src/data/evidenceSeed.js';

const router = express.Router();

const memoryMessages = {
  'appeal-hub': [...INITIAL_MESSAGES['appeal-hub']],
  'hen-ho': [...INITIAL_MESSAGES['hen-ho']],
};

function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

router.get('/api/v2/chat/:roomId', async (req, res) => {
  const { roomId } = req.params;
  if (isDbConnected()) {
    const docs = await Message.find({ roomId }).sort({ createdAt: 1 }).lean();
    return res.status(200).json(docs);
  }
  return res.status(200).json(memoryMessages[roomId] || []);
});

router.post('/api/v2/chat', verifyFirebaseToken, async (req, res) => {
  const { roomId = 'appeal-hub', text, senderName, role } = req.body;
  if (!text || typeof text !== 'string' || !text.trim()) {
    return res.status(400).json({ error: 'Message text is required' });
  }

  if (isDbConnected()) {
    const created = await Message.create({
      roomId,
      senderUid: req.user.uid,
      senderName: senderName || req.user.name || 'Nguyễn Hà Linh (24520963)',
      role: role || 'UIT-S3T Engineer',
      text: text.trim(),
    });
    return res.status(201).json(created);
  }

  const newMsg = {
    _id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    roomId,
    senderUid: req.user.uid,
    senderName: senderName || req.user.name || 'Nguyễn Hà Linh (24520963)',
    role: role || 'UIT-S3T Engineer',
    text: text.trim(),
    createdAt: new Date().toISOString(),
  };
  if (!memoryMessages[roomId]) memoryMessages[roomId] = [];
  memoryMessages[roomId].push(newMsg);

  const pusher = getPusherClient();
  if (pusher) {
    await pusher.trigger(`room-${roomId}`, 'chat-message', newMsg);
  }

  return res.status(201).json(newMsg);
});

export default router;
