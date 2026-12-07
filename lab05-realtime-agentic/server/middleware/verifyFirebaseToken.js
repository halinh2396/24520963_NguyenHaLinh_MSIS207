import admin from 'firebase-admin';

let firebaseAdminInitialized = false;

export function initFirebaseAdmin() {
  if (firebaseAdminInitialized || admin.apps.length > 0) {
    firebaseAdminInitialized = true;
    return true;
  }

  const { FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY } = process.env;
  if (!FIREBASE_PROJECT_ID || !FIREBASE_CLIENT_EMAIL || !FIREBASE_PRIVATE_KEY) {
    return false;
  }

  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: FIREBASE_PROJECT_ID,
      clientEmail: FIREBASE_CLIENT_EMAIL,
      privateKey: FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    }),
  });
  firebaseAdminInitialized = true;
  return true;
}

/**
 * Exercise 2.2: Express 5 Bearer Token Guard
 * Intercepts REST chat posts & blocks invalid/missing tokens with HTTP 401.
 */
export async function verifyFirebaseToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing token' });
  }

  const token = authHeader.split('Bearer ')[1];
  if (!token) {
    return res.status(401).json({ error: 'Missing token' });
  }

  const hasAdmin = initFirebaseAdmin();
  if (!hasAdmin) {
    // Allow explicit local student verification token when Firebase Admin env is not configured
    if (token === 'uit-demo-token-24520963') {
      req.user = {
        uid: '24520963',
        name: 'Nguyễn Hà Linh (24520963)',
        email: '24520963@gm.uit.edu.vn',
      };
      return next();
    }
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const decoded = await admin.auth().verifyIdToken(token);
    req.user = decoded;
    return next();
  } catch {
    return res.status(401).json({ error: 'Unauthorized' });
  }
}
