// Firebase on iPhone, iPad and Android. The anonymous sign-in is kept on the phone, so the family list remembers you.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApps, initializeApp } from 'firebase/app';
// @ts-ignore: getReactNativePersistence is only in Firebase's React Native type definitions
import { getReactNativePersistence, initializeAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { FIREBASE } from './firebase-config';

let fb: { auth: Auth; db: Firestore } | null = null;
export function getFb() {
  if (!fb) {
    const app = getApps()[0] ?? initializeApp(FIREBASE);
    fb = { auth: initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) }), db: getFirestore(app) };
  }
  return fb;
}
