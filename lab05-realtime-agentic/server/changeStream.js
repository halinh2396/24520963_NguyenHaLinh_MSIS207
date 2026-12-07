import Pusher from 'pusher';
import { Message } from './models/Message.js';

let pusherClient = null;

export function getPusherClient() {
  if (pusherClient) return pusherClient;
  const { PUSHER_APP_ID, PUSHER_KEY, PUSHER_SECRET, PUSHER_CLUSTER } = process.env;
  if (!PUSHER_APP_ID || !PUSHER_KEY || !PUSHER_SECRET) {
    return null;
  }
  pusherClient = new Pusher({
    appId: PUSHER_APP_ID,
    key: PUSHER_KEY,
    secret: PUSHER_SECRET,
    cluster: PUSHER_CLUSTER || 'ap1',
    useTLS: true,
  });
  return pusherClient;
}

/**
 * Exercise 2.2: MongoDB Change Streams -> Pusher Real-Time Broadcast
 * Watches insert operations on Message collection and broadcasts full document _id
 * for stable React keys, with resilient error recovery.
 */
export function startMessageChangeStream() {
  const pusher = getPusherClient();
  const messageStream = Message.watch([
    { $match: { operationType: 'insert' } },
  ]);

  messageStream.on('change', async (change) => {
    const doc = change.fullDocument;
    if (!doc || !pusher) return;

    await pusher.trigger(`room-${doc.roomId}`, 'chat-message', {
      _id: doc._id.toString(),
      roomId: doc.roomId,
      senderUid: doc.senderUid,
      senderName: doc.senderName,
      role: doc.role,
      text: doc.text,
      createdAt: doc.createdAt,
    });
  });

  messageStream.on('error', (err) => {
    console.error('[ChangeStream] Error detected, scheduling recovery:', err.message);
    setTimeout(() => {
      try {
        startMessageChangeStream();
      } catch (retryErr) {
        console.error('[ChangeStream] Recovery failed:', retryErr.message);
      }
    }, 3000);
  });

  return messageStream;
}
