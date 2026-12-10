// Family shopping list: one list shared live by everyone who joins with its code.
// Stored in Firestore at families/<CODE> on the same Firebase project as daddolo.com. Each phone signs in
// anonymously (no name, email or password); only the members of a list can read or change it (site/firestore.rules).
// What's stored: the recipe ids on the list, their servings, which ingredients are ticked, and the members' anonymous ids.
import { signInAnonymously, type Auth } from 'firebase/auth';
import { arrayRemove, arrayUnion, deleteDoc, deleteField, doc, FieldPath, getDoc, onSnapshot, serverTimestamp, setDoc, updateDoc, type Firestore } from 'firebase/firestore';

/** have: ingredient lines (by position) ticked on the recipe page as already at home, left off the list */
export type Item = { id: string; serves: number; have?: number[] };
export type FamilyList = { list: Item[]; checked: string[]; members: number };
type Fb = { auth: Auth; db: Firestore };

/* codes: 8 characters without look-alikes (no 0/O, 1/I/L), shown as ABCD-EFGH */
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const CODE_LEN = 8;
export const cleanCode = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '');
export const showCode = (c: string) => c.slice(0, 4) + '-' + c.slice(4);
export function newCode(random: (n: number) => Uint8Array) {
  let out = '';
  while (out.length < CODE_LEN) for (const b of random(16)) if (b < 248 && out.length < CODE_LEN) out += ABC[b % 31];   // 248 = 8 × 31: no bias
  return out;
}

type Raw = { members?: string[]; list?: Record<string, { serves?: number; at?: number; have?: number[] }>; checked?: string[] };
const fromRaw = (d: Raw): FamilyList => ({
  members: (d.members || []).length,
  checked: d.checked || [],
  list: Object.entries(d.list || {}).sort((a, b) => (a[1].at || 0) - (b[1].at || 0)).map(([id, v]) => { const have = cleanHave(v.have); return have.length ? { id, serves: Number(v.serves) || 1, have } : { id, serves: Number(v.serves) || 1 }; }),
});
const cleanHave = (h: unknown) => Array.isArray(h) ? h.filter((n): n is number => Number.isInteger(n) && n >= 0 && n < 80).slice(0, 80) : [];
const entry = (serves: number, have?: number[], at = Date.now()) => have?.length ? { serves, at, have } : { serves, at };
/* a code with no list behind it is refused like a private one (so codes can't be probed): both mean "no such list" */
const missing = (e: any) => e?.code === 'not-found' || e?.code === 'permission-denied';

export function familyApi(fb: Fb, random: (n: number) => Uint8Array) {
  // wait for the saved sign-in to load first, or a new anonymous one would be made on every launch
  const me = async () => { await fb.auth.authStateReady(); return (fb.auth.currentUser ?? (await signInAnonymously(fb.auth)).user).uid; };
  const ref = (code: string) => doc(fb.db, 'families', code);
  const join = async (code: string) => updateDoc(ref(code), { members: arrayUnion(await me()), updatedAt: serverTimestamp() });

  return {
    /** start a family list holding what's on this phone's list now; returns its code */
    async create(list: Item[], checked: string[]) {
      const uid = await me();
      for (let i = 0; i < 5; i++) {
        const code = newCode(random);
        try {
          await setDoc(ref(code), { members: [uid], list: Object.fromEntries(list.map((x, n) => [x.id, entry(x.serves, x.have, Date.now() + n)])), checked, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
          return code;
        } catch (e: any) { if (e?.code !== 'permission-denied') throw e; }   // that code is taken: try another
      }
      throw new Error('no-free-code');
    },
    /** join with a code; this phone's list is added to it. Throws 'not-found' if there's no such list */
    async join(code: string, list: Item[], checked: string[]) {
      try { await join(code); } catch (e: any) { throw new Error(missing(e) ? 'not-found' : 'failed'); }
      const snap = await getDoc(ref(code));
      const have = new Set(Object.keys((snap.data() as Raw | undefined)?.list || {}));
      const add = list.filter(x => !have.has(x.id));
      if (add.length) {
        const args: unknown[] = [];
        add.forEach((x, n) => args.push(new FieldPath('list', x.id), entry(x.serves, x.have, Date.now() + n)));
        const keys = checked.filter(k => add.some(x => k.startsWith(x.id + '|')));
        if (keys.length) args.push('checked', arrayUnion(...keys));
        // @ts-ignore: updateDoc takes field/value pairs
        await updateDoc(ref(code), ...args, 'updatedAt', serverTimestamp());
      }
    },
    /** live updates; rejoins first, so a list keeps working if the phone's sign-in was reset. onGone: the list was deleted */
    watch(code: string, cb: (f: FamilyList) => void, onGone: () => void, onError: () => void) {
      let stop = () => {}, alive = true;
      join(code).then(() => {
        if (!alive) return;
        stop = onSnapshot(ref(code), s => { if (s.exists()) cb(fromRaw(s.data() as Raw)); else onGone(); }, onError);
      }).catch((e: any) => { if (alive) (missing(e) ? onGone : onError)(); });
      return () => { alive = false; stop(); };
    },
    /** before this phone signs in or out (its id changes): take the old id off the list, unless it's the only member.
        The list's code stays on the phone, and the new id rejoins straight away. */
    async swapOut(code: string) {
      const uid = await me(), snap = await getDoc(ref(code)).catch(() => null);
      const members = (snap?.data() as Raw | undefined)?.members || [];
      if (members.length > 1 && members.includes(uid)) await updateDoc(ref(code), { members: arrayRemove(uid), updatedAt: serverTimestamp() }).catch(() => {});
    },
    /** leave the list; the last person to leave deletes it */
    async leave(code: string) {
      const uid = await me(), snap = await getDoc(ref(code));
      if (!snap.exists()) return;
      const members = (snap.data() as Raw).members || [];
      if (members.length <= 1) await deleteDoc(ref(code));
      else await updateDoc(ref(code), { members: arrayRemove(uid), updatedAt: serverTimestamp() });
    },
    add: (code: string, id: string, serves: number, have?: number[]) => updateDoc(ref(code), new FieldPath('list', id), entry(serves, have), 'updatedAt', serverTimestamp()),
    /** change the servings only, keeping what's ticked as already at home */
    serves: (code: string, id: string, serves: number) => updateDoc(ref(code), new FieldPath('list', id, 'serves'), serves, 'updatedAt', serverTimestamp()),
    remove: (code: string, id: string, checkedKeys: string[]) => checkedKeys.length
      ? updateDoc(ref(code), new FieldPath('list', id), deleteField(), 'checked', arrayRemove(...checkedKeys), 'updatedAt', serverTimestamp())
      : updateDoc(ref(code), new FieldPath('list', id), deleteField(), 'updatedAt', serverTimestamp()),
    check: (code: string, key: string, on: boolean) => updateDoc(ref(code), { checked: on ? arrayUnion(key) : arrayRemove(key), updatedAt: serverTimestamp() }),
    /** tick or untick several ingredient lines at once (one merged item in the shopping list can cover several recipes) */
    checkMany: (code: string, keys: string[], on: boolean) => updateDoc(ref(code), { checked: on ? arrayUnion(...keys) : arrayRemove(...keys), updatedAt: serverTimestamp() }),
    clear: (code: string) => updateDoc(ref(code), { list: {}, checked: [], updatedAt: serverTimestamp() }),
  };
}
export type FamilyApi = ReturnType<typeof familyApi>;
