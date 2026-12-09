// Firebase on the web preview (phones use firebase.native.ts, which keeps the sign-in between launches)
import { getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { FIREBASE } from './firebase-config';

let fb: { auth: ReturnType<typeof getAuth>; db: ReturnType<typeof getFirestore> } | null = null;
export function getFb() {
  if (!fb) { const app = getApps()[0] ?? initializeApp(FIREBASE); fb = { auth: getAuth(app), db: getFirestore(app) }; }
  return fb;
}
