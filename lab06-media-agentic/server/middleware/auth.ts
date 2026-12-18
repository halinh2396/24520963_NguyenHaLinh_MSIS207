import type { NextFunction, Request, Response } from 'express';
import admin from 'firebase-admin';

export interface AuthenticatedRequest extends Request {
  user?: {
    uid: string;
    email?: string;
  };
}

const hasFirebaseAdminConfig = Boolean(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);

if (hasFirebaseAdminConfig && admin.apps.length === 0) {
  const serviceAccount = JSON.parse(
    process.env.FIREBASE_SERVICE_ACCOUNT_JSON!,
  ) as admin.ServiceAccount;
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

/**
 * Sprint 2: Firebase Bearer ID Token Guard
 * Rejects missing or invalid Authorization headers with HTTP 401 Unauthorized.
 */
export async function verifyFirebaseToken(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing Firebase Bearer token' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Empty Bearer token' });
    return;
  }

  if (hasFirebaseAdminConfig) {
    try {
      const decoded = await admin.auth().verifyIdToken(token);
      req.user = { uid: decoded.uid, email: decoded.email };
      next();
      return;
    } catch {
      res.status(401).json({ error: 'Unauthorized: Invalid Firebase ID token' });
      return;
    }
  }

  // Local verification mode for UIT Lab 6 classroom / CI testing
  if (token === 'demo-bearer-token-24520963') {
    req.user = { uid: 'uit-24520963-nguyenhalinh', email: '24520963@gm.uit.edu.vn' };
    next();
    return;
  }

  res.status(401).json({ error: 'Unauthorized: Unrecognized Bearer token' });
}
