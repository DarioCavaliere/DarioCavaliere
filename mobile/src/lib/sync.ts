// Signed in: favourites, kitchen ingredients and the shopping list's recipes are kept in the account (users/<uid>),
// the same record daddolo.com uses, so they match on every phone and on the website. (While a family list is on,
// the shopping list is shared through the family instead, and isn't copied to the account.)
// The profile picture is kept separately in profiles/<uid>: the website rewrites users/<uid> whole when it saves.
import { deleteDoc, doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import type { Item } from './family';
import { getFb } from './firebase';

export type Synced = { favs: string[]; kitchen: string[]; list: Item[] };
type Remote = { favs?: unknown; kitchen?: unknown; list?: { recipes?: unknown } };
const strings = (v: unknown) => Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && !!x.trim()) : [];
const haveOf = (h: unknown) => Array.isArray(h) ? h.filter((n): n is number => Number.isInteger(n) && n >= 0 && n < 80).slice(0, 80) : [];
// have: ingredient lines already at home, left off the shopping list (same field as on the website)
const items = (v: unknown): Item[] => Array.isArray(v) ? v.filter(x => x && typeof x.id === 'string').map(x => {
  const it: Item = { id: x.id, serves: Math.max(1, Math.round(Number(x.serves) || 1)) }; const have = haveOf(x.have); if (have.length) it.have = have; return it;
}) : [];
export const fromRemote = (d: Remote | undefined): Synced => ({ favs: strings(d?.favs), kitchen: strings(d?.kitchen).slice(0, 40), list: items(d?.list?.recipes) });

/** the first time a phone signs in: keep everything from both sides */
export function merge(remote: Synced, local: Synced): Synced {
  const key = (s: string) => s.trim().toLowerCase();
  const kitchen = [...remote.kitchen];
  for (const k of local.kitchen) if (!kitchen.some(x => key(x) === key(k)) && kitchen.length < 40) kitchen.push(k);
  const have = new Set(remote.list.map(x => x.id));
  return { favs: [...new Set([...remote.favs, ...local.favs])], kitchen, list: [...remote.list, ...local.list.filter(x => !have.has(x.id))] };
}

const userRef = (uid: string) => doc(getFb().db, 'users', uid);
const profileRef = (uid: string) => doc(getFb().db, 'profiles', uid);

/** live account data; first = the first snapshot after signing in. Echoes of this phone's own saves are skipped. */
// pending = the snapshot includes a write from this phone that the server hasn't confirmed yet
export function watchAccount(uid: string, cb: (s: Synced, first: boolean, pending: boolean) => void) {
  let first = true;
  return onSnapshot(userRef(uid), snap => {
    cb(fromRemote(snap.data() as Remote | undefined), first, snap.metadata.hasPendingWrites); first = false;
  }, () => {});
}
/** save to the account; the website's own list details (extra items, ticks, sort order) are left as they are */
export const pushAccount = (uid: string, s: Synced, withList: boolean) =>
  setDoc(userRef(uid), { favs: s.favs, kitchen: s.kitchen, ...(withList ? { list: { recipes: s.list } } : {}), updatedAt: serverTimestamp() }, { merge: true });

export function watchPhoto(uid: string, cb: (photo: string | null) => void) {
  return onSnapshot(profileRef(uid), snap => cb((snap.data()?.photo as string | undefined) || null), () => cb(null));
}
export const savePhoto = (uid: string, photo: string | null) => setDoc(profileRef(uid), { photo: photo || '', updatedAt: serverTimestamp() });
export async function deleteAccountData(uid: string) {
  await Promise.all([deleteDoc(userRef(uid)), deleteDoc(profileRef(uid))]);
}
