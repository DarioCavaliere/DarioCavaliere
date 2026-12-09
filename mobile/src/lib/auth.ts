// Sign in with Apple, Google or an emailed link, on the same Firebase accounts as daddolo.com.
// A phone that already uses a family list has an anonymous sign-in: signing in upgrades it (same id, so nothing is lost).
// If that Apple or Google account already exists (for example from the website), the phone switches to it instead.
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import {
  deleteUser, GoogleAuthProvider, isSignInWithEmailLink, sendSignInLinkToEmail, signInWithEmailLink, linkWithCredential, OAuthProvider, reauthenticateWithCredential, revokeAccessToken,
  signInWithCredential, signInWithPopup, signOut as fbSignOut, updateProfile, type AuthCredential, type User,
} from 'firebase/auth';
import { Platform } from 'react-native';
import { getFb } from './firebase';
import { SITE } from './recipes';

const WEB_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || '';
const IOS_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || '';
/** the Google button shows once the client IDs are set (README: "Sign-in setup"); the web preview uses a popup */
export const googleReady = Platform.OS === 'web' || (!!WEB_ID && (Platform.OS !== 'ios' || !!IOS_ID));
/** Sign in with Apple: iPhone and iPad only (Apple requires it there whenever Google sign-in is offered) */
export const appleReady = () => Platform.OS === 'ios' ? AppleAuthentication.isAvailableAsync() : Promise.resolve(false);

type GS = typeof import('@react-native-google-signin/google-signin');
let gs: GS | null = null;
async function google() {
  if (!gs) { gs = await import('@react-native-google-signin/google-signin'); gs.GoogleSignin.configure({ webClientId: WEB_ID, iosClientId: IOS_ID || undefined }); }
  return gs;
}
async function googleCredential(): Promise<AuthCredential | null> {
  const { GoogleSignin, isSuccessResponse } = await google();
  if (Platform.OS === 'android') await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  const r = await GoogleSignin.signIn();
  return isSuccessResponse(r) && r.data.idToken ? GoogleAuthProvider.credential(r.data.idToken) : null;
}
async function apple(): Promise<{ cred: AuthCredential; name: string; code: string | null } | null> {
  const raw = Array.from(Crypto.getRandomBytes(16), b => b.toString(16).padStart(2, '0')).join('');
  const nonce = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, raw);
  try {
    const r = await AppleAuthentication.signInAsync({ requestedScopes: [AppleAuthentication.AppleAuthenticationScope.FULL_NAME, AppleAuthentication.AppleAuthenticationScope.EMAIL], nonce });
    if (!r.identityToken) return null;
    const name = [r.fullName?.givenName, r.fullName?.familyName].filter(Boolean).join(' ');   // Apple shares the name only the first time
    return { cred: new OAuthProvider('apple.com').credential({ idToken: r.identityToken, rawNonce: raw }), name, code: r.authorizationCode };
  } catch (e: any) { if (e?.code === 'ERR_REQUEST_CANCELED') return null; throw e; }
}

export type Provider = 'google' | 'apple';
/** friendly words for what went wrong */
export function authProblem(e: any) {
  if (e?.code === 'auth/account-exists-with-different-credential') return 'You already have a Daddolo account with this email. Please sign in the way you did before (Apple or Google).';
  if (e?.code === 'auth/network-request-failed') return 'Please check your connection and try again.';
  if (e?.code === 'auth/invalid-email') return 'That email address doesn’t look right.';
  if (e?.code === 'auth/invalid-action-code' || e?.code === 'auth/expired-action-code') return 'That sign-in link has expired or was already used. Please ask for a new one.';
  if (e?.code === 'auth/requires-recent-login') return 'For your safety, please sign out, sign in again with a new email link, and then delete your account.';
  return 'Signing in didn’t work this time. Please try again.';
}

/**
 * Sign in. beforeSwitch runs only when this phone's id is about to change (so the family list can be handed over).
 * Returns false if the person cancelled.
 */
export async function signIn(kind: Provider, beforeSwitch: () => Promise<void>): Promise<boolean> {
  const { auth } = getFb();
  await auth.authStateReady();
  if (Platform.OS === 'web') {   // the web preview only
    await beforeSwitch();
    await signInWithPopup(auth, kind === 'google' ? new GoogleAuthProvider() : new OAuthProvider('apple.com'));
    return true;
  }
  let cred: AuthCredential | null = null, name = '';
  if (kind === 'google') cred = await googleCredential();
  else { const a = await apple(); if (a) { cred = a.cred; name = a.name; } }
  if (!cred) return false;
  const cur = auth.currentUser;
  let user: User;
  if (cur?.isAnonymous) {
    try { user = (await linkWithCredential(cur, cred)).user; }   // same id: the family list carries on as it is
    catch (e: any) {
      if (e?.code !== 'auth/credential-already-in-use') throw e;
      // that Apple or Google account already exists (perhaps from the website): switch to it
      const again = kind === 'google' ? GoogleAuthProvider.credentialFromError(e) : OAuthProvider.credentialFromError(e);
      await beforeSwitch();
      user = (await signInWithCredential(auth, again ?? cred)).user;
    }
  } else {
    await beforeSwitch();
    user = (await signInWithCredential(auth, cred)).user;
  }
  if (name && !user.displayName) await updateProfile(user, { displayName: name }).catch(() => {});
  return true;
}

/* ---- sign in with an emailed link (like the website): no password ----
   The link goes to daddolo.com with app=1, which hands it straight to the app (daddolo://email-signin?link=…). */
const EMAIL_KEY = 'daddolo-signin-email';
export async function sendEmailLink(email: string) {
  const { auth } = getFb();
  await sendSignInLinkToEmail(auth, email.trim(), { url: SITE + '/?app=1', handleCodeInApp: true });
  await AsyncStorage.setItem(EMAIL_KEY, email.trim());
}
export const emailAskedFor = () => AsyncStorage.getItem(EMAIL_KEY).catch(() => null);
export const isEmailLink = (link: string) => isSignInWithEmailLink(getFb().auth, link);
/** finish signing in with the link from the email. email: the address it was sent to (remembered on this phone) */
export async function finishEmailLink(link: string, email: string, beforeSwitch: () => Promise<void>) {
  const { auth } = getFb();
  await auth.authStateReady();
  await beforeSwitch();   // the phone's id changes to the account's (a family list is handed over and rejoined)
  await signInWithEmailLink(auth, email.trim(), link);
  await AsyncStorage.removeItem(EMAIL_KEY).catch(() => {});
}

export async function signOut(beforeSwitch: () => Promise<void>) {
  const { auth } = getFb();
  await beforeSwitch();
  await fbSignOut(auth);
  if (Platform.OS !== 'web' && googleReady) { try { (await google()).GoogleSignin.signOut(); } catch {} }
}

/**
 * Delete the account: a fresh sign-in first (required to delete it, and for Apple to cancel Daddolo's access to the Apple ID),
 * then cleanup (saved items, profile picture, family list), then the account itself. Returns false if the person cancelled.
 */
export async function deleteAccount(cleanup: (uid: string) => Promise<void>): Promise<boolean> {
  const { auth } = getFb();
  const u = auth.currentUser;
  if (!u || u.isAnonymous) return false;
  const provider = u.providerData[0]?.providerId;
  if (Platform.OS !== 'web') {
    if (provider === 'apple.com') {
      const a = await apple(); if (!a) return false;
      await reauthenticateWithCredential(u, a.cred);
      if (a.code) await revokeAccessToken(auth, a.code).catch(() => {});
    } else if (provider === 'google.com') {
      const c = await googleCredential(); if (!c) return false;
      await reauthenticateWithCredential(u, c);
    }
  }
  if (provider === 'password') {
    // signed in with an email link: Firebase deletes an account only shortly after signing in, so check before deleting anything
    const last = Date.parse(u.metadata.lastSignInTime || '');
    if (!last || Date.now() - last > 4 * 60e3) throw Object.assign(new Error('requires-recent-login'), { code: 'auth/requires-recent-login' });
  }
  await cleanup(u.uid);
  await deleteUser(u);
  if (Platform.OS !== 'web' && provider === 'google.com') { try { (await google()).GoogleSignin.signOut(); } catch {} }
  return true;
}
