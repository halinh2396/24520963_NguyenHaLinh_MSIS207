import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  onAuthStateChanged,
  signOut as firebaseSignOut,
  type Auth,
  type User,
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'demo-api-key',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 's3t-lab6-demo.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 's3t-lab6-demo',
};

export const isFirebaseConfigured = Boolean(
  import.meta.env.VITE_FIREBASE_API_KEY &&
    import.meta.env.VITE_FIREBASE_API_KEY !== 'your_firebase_api_key',
);

const app: FirebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0]!;
export const auth: Auth = getAuth(app);

export interface SessionUser {
  uid: string;
  displayName: string;
  email: string;
  getIdToken: () => Promise<string>;
}

/**
 * Exercise 0.1: Single-subscription auth listener (empty deps in caller hook).
 * Eliminates legacy Firebase v8 keystroke re-subscription storms.
 */
export function subscribeAuthSession(onUser: (user: SessionUser | null) => void): () => void {
  if (!isFirebaseConfigured) {
    return () => {};
  }
  return onAuthStateChanged(auth, (fbUser: User | null) => {
    if (!fbUser) {
      onUser(null);
      return;
    }
    onUser({
      uid: fbUser.uid,
      displayName: fbUser.displayName ?? 'Nguyen Ha Linh (24520963)',
      email: fbUser.email ?? '24520963@gm.uit.edu.vn',
      getIdToken: () => fbUser.getIdToken(),
    });
  });
}

export async function signOutSession(): Promise<void> {
  if (isFirebaseConfigured) {
    await firebaseSignOut(auth);
  }
}
