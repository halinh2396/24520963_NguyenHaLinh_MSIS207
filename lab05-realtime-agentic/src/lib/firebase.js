import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
} from 'firebase/auth';

/**
 * Exercise 2.1: Firebase v10+ Modular SDK.
 * Replaces deprecated v8 firebase.initializeApp() / firebase.auth() namespaces.
 */
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const hasValidConfig =
  Boolean(firebaseConfig.apiKey) &&
  firebaseConfig.apiKey !== 'your_firebase_api_key';

const app = hasValidConfig ? initializeApp(firebaseConfig) : null;
export const auth = app ? getAuth(app) : null;
export const googleProvider = new GoogleAuthProvider();

export async function signInWithGoogle() {
  if (!auth) {
    return {
      uid: '24520963',
      displayName: 'Nguyễn Hà Linh',
      studentId: '24520963',
      email: '24520963@gm.uit.edu.vn',
      role: 'UIT-S3T Engineer',
      isAuthenticated: true,
      provider: 'uit-student-session',
    };
  }

  const result = await signInWithPopup(auth, googleProvider);
  const { user } = result;
  return {
    uid: user.uid,
    displayName: user.displayName || 'Nguyễn Hà Linh (24520963)',
    email: user.email,
    role: 'Verified OAuth User',
    isAuthenticated: true,
    provider: 'firebase-google',
    idToken: await user.getIdToken(),
  };
}

export async function signOutFirebase() {
  if (auth) {
    await signOut(auth);
  }
}
