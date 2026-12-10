// The app's saved things (favourites, shopping list, meal plan) and Daddolo+ status, kept on the phone.
// When the phone has joined a family list, the shopping list lives in Firebase instead (lib/family.ts) and updates live.
// Signed in with Apple or Google, favourites, ingredients and the list also follow the account (lib/sync.ts).
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getRandomBytes } from 'expo-crypto';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Alert } from 'react-native';
import { onAuthStateChanged } from 'firebase/auth';
import * as auth from './auth';
import { familyApi, type FamilyApi, type FamilyList } from './family';
import { getFb } from './firebase';
import { kitKey } from './kitchen';
import { PLUS_LIVE } from './launch';
import { checkPlus, onPlusChange } from './purchases';
import { markSeen } from './notify';
import { bundledFeed, fetchFeed, loadCachedFeed, type Recipe } from './recipes';
import { deleteAccountData, merge, pushAccount, savePhoto, watchAccount, watchPhoto } from './sync';

export const FREE_FAVS = 5;
type ListItem = { id: string; serves: number; have?: number[] };   // have: ingredient lines already at home (ticked on the recipe page), left off the list
export type ListSort = 'aisle' | 'recipe' | 'az';
type Saved = { favs: string[]; list: ListItem[]; checked: string[]; plan: Record<string, string[]>; offline: boolean; previewPlus: boolean; kitchen: string[]; family: string | null; listSort: ListSort;
  taste: { since: number; shopped: string[] } };   // for "Picked for you" (lib/picked.ts): when the app was first used, and recipes put on the shopping list (kept on the phone only)
const EMPTY: Saved = { favs: [], list: [], checked: [], plan: {}, offline: false, previewPlus: false, kitchen: [], family: null, listSort: 'aisle', taste: { since: 0, shopped: [] } };
const KEY = 'daddolo-saved';

type Ctx = {
  ready: boolean; recipes: Recipe[]; byId: Map<string, Recipe>; status: 'loading' | 'online' | 'offline' | 'error'; retry: () => void;
  plus: boolean; storePlus: boolean; saved: Saved;
  toggleFav: (id: string) => 'added' | 'removed' | 'limit';
  /** have: the recipe's ingredient lines you already have (left off the list); leave it out to keep what was set before */
  addToList: (id: string, serves: number, have?: number[]) => void; removeFromList: (id: string) => void; toggleChecked: (key: string) => void; setChecked: (keys: string[], on: boolean) => void; setListSort: (s: ListSort) => void; clearList: () => void;
  planAdd: (day: string, id: string) => void; planRemove: (day: string, id: string) => void;
  setOffline: (on: boolean) => void; setPreviewPlus: (on: boolean) => void; setStorePlus: (on: boolean) => void;
  kitAdd: (text: string) => void; kitRemove: (i: number) => void; kitClear: () => void;
  /** family list: null when not shared; 'connecting' until the first update arrives */
  family: { code: string; members: number; state: 'connecting' | 'live' | 'offline' } | null;
  familyStart: () => Promise<void>; familyJoin: (code: string) => Promise<void>; familyLeave: () => Promise<void>;
  /** signed in with Apple or Google (null when not); photo: the picture they chose, or their Google photo */
  account: { uid: string; name: string; email: string; photo: string | null } | null;
  signIn: (kind: auth.Provider) => Promise<boolean>; finishEmail: (link: string, email: string) => Promise<void>; signOut: () => Promise<void>; deleteAccount: () => Promise<boolean>; setPhoto: (dataUri: string | null) => Promise<void>;
};
const C = createContext<Ctx | null>(null);
export const useApp = () => { const c = useContext(C); if (!c) throw new Error('useApp outside AppProvider'); return c; };

export function AppProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<Saved>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [status, setStatus] = useState<Ctx['status']>('loading');
  const [storePlus, setStorePlus] = useState(false);
  const offlineRef = useRef(false);
  useEffect(() => { offlineRef.current = saved.offline; }, [saved.offline]);

  const load = useCallback(async () => {
    // show the recipes built into the app straight away, then swap in the latest from daddolo.com
    setRecipes(r => r.length ? r : bundledFeed());
    const fresh = await fetchFeed();
    if (fresh) { setRecipes(fresh); setStatus('online'); markSeen(fresh); return; }   // recipes seen in the app never trigger a notification
    // no connection: with offline recipes on, the last download (with its photos saved); otherwise the built-in copy
    const cached = offlineRef.current ? await loadCachedFeed() : null;
    if (cached) setRecipes(cached);
    setStatus('offline');
  }, []);
  useEffect(() => { (async () => {
    try { const s = await AsyncStorage.getItem(KEY); if (s) { const v = { ...EMPTY, ...JSON.parse(s) }; offlineRef.current = v.offline; setSaved(v); } } catch {}
    // the week before "Picked for you" appears starts counting on the first launch
    setSaved(x => x.taste?.since ? x : { ...x, taste: { since: Date.now(), shopped: Array.isArray(x.taste?.shopped) ? x.taste.shopped : [] } });
    setLoaded(true);
    load();
    if (PLUS_LIVE) { setStorePlus(await checkPlus()); onPlusChange(setStorePlus); }
  })(); }, [load]);
  useEffect(() => { if (loaded) AsyncStorage.setItem(KEY, JSON.stringify(saved)).catch(() => {}); }, [saved, loaded]);

  // before Daddolo+ is switched on (lib/launch.ts), everyone has every feature
  const plus = !PLUS_LIVE || storePlus || (__DEV__ && saved.previewPlus);

  /* family list */
  const apiRef = useRef<FamilyApi | null>(null);
  const api = () => (apiRef.current ??= familyApi(getFb(), getRandomBytes));
  const [fam, setFam] = useState<FamilyList | null>(null);
  const [famState, setFamState] = useState<'connecting' | 'live' | 'offline'>('connecting');
  const code = saved.family;

  /* who is signed in: nobody, an anonymous phone (family lists only), or an Apple/Google account */
  type Who = { uid: string; anon: boolean; name: string; email: string; photoURL: string | null } | null;
  const [who, setWho] = useState<Who>(null);
  useEffect(() => onAuthStateChanged(getFb().auth, u => setWho(u ? { uid: u.uid, anon: u.isAnonymous, name: u.displayName || '', email: u.email || '', photoURL: u.photoURL } : null)), []);
  const accountUid = who && !who.anon ? who.uid : null;
  const [photo, setPhotoState] = useState<string | null>(null);
  useEffect(() => { if (!accountUid) return; return watchPhoto(accountUid, setPhotoState); }, [accountUid]);

  /* signed in: share favourites, ingredients and (when there's no family list) the shopping list with the account */
  const sync = useRef<{ uid: string; last: string; ready: boolean } | null>(null);
  const familyRef = useRef(code);
  useEffect(() => { familyRef.current = code; }, [code]);
  const body = (x: { favs: string[]; kitchen: string[]; list: ListItem[] }, fam: string | null) => JSON.stringify({ favs: x.favs, kitchen: x.kitchen, list: fam ? null : x.list });
  useEffect(() => {
    if (!accountUid) { sync.current = null; return; }
    sync.current = { uid: accountUid, last: '', ready: false };
    return watchAccount(accountUid, (remote, first, pending) => {
      const s = sync.current; if (!s || s.uid !== accountUid) return;
      if (!first) {
        const b = body(remote, familyRef.current);
        if (pending && b === s.last) return;   // just our own save echoing back
        s.last = b;                            // already saved there: don't send it back
      }
      setSaved(x => {
        const next = first ? merge(remote, { favs: x.favs, kitchen: x.kitchen, list: x.list }) : remote;
        return { ...x, favs: next.favs, kitchen: next.kitchen, list: x.family ? x.list : next.list };
      });
      s.ready = true;
    });
  }, [accountUid]);
  useEffect(() => {
    const s = sync.current; if (!s?.ready || !accountUid) return;
    const now = body(saved, saved.family); if (now === s.last) return;
    const t = setTimeout(() => { s.last = now; pushAccount(accountUid, saved, !saved.family).catch(() => { s.last = ''; }); }, 700);
    return () => clearTimeout(t);
  }, [saved, accountUid]);

  useEffect(() => {
    if (!code) return;
    // while shared, a copy of the family list is also kept on the phone (used offline, and kept if the list is left)
    const stop = api().watch(code, f => { setFam(f); setFamState('live'); setSaved(x => x.family === code ? { ...x, list: f.list, checked: f.checked } : x); },
      () => {   // everyone else left and the list was deleted: keep a copy on this phone
        setSaved(x => x.family === code ? { ...x, family: null } : x);
        Alert.alert('The family list was closed', 'Its items are still on your shopping list on this phone.');
      },
      () => setFamState('offline'));
    return () => { stop(); setFam(null); setFamState('connecting'); };
  }, [code, who?.uid]);
  const remote = (p: Promise<unknown>) => p.catch(() => setFamState('offline'));
  // the phone's id is about to change: hand the family list over (the new id rejoins it straight away)
  const handOver = async () => { if (code) await api().swapOut(code); };
  const view = useMemo(() => code && fam ? { ...saved, list: fam.list, checked: fam.checked } : saved, [saved, fam, code]);

  const retry = () => { setStatus('loading'); load(); };

  const byId = useMemo(() => new Map(recipes.map(r => [r.id, r])), [recipes]);
  const update = (f: (s: Saved) => Saved) => setSaved(s => f(s));

  const toggleFav = (id: string) => {
    const s = saved;
    if (s.favs.includes(id)) { update(x => ({ ...x, favs: x.favs.filter(f => f !== id) })); return 'removed' as const; }
    if (!plus && s.favs.length >= FREE_FAVS) return 'limit' as const;
    update(x => ({ ...x, favs: [id, ...x.favs] })); return 'added' as const;
  };
  const value: Ctx = {
    ready: loaded, recipes, byId, status, retry, plus, storePlus, saved: view, toggleFav,
    addToList: (id, serves, have) => {
      update(x => ({ ...x, taste: { ...x.taste, shopped: [id, ...x.taste.shopped.filter(s => s !== id)].slice(0, 200) } }));
      const before = view.list.find(i => i.id === id);
      const keep = have === undefined ? before?.have : have.length ? [...have].sort((a, b) => a - b) : undefined;
      if (code) void remote(have === undefined && before ? api().serves(code, id, serves) : api().add(code, id, serves, keep));
      else update(x => ({ ...x, list: x.list.some(i => i.id === id) ? x.list.map(i => i.id === id ? (keep ? { id, serves, have: keep } : { id, serves }) : i) : [...x.list, keep ? { id, serves, have: keep } : { id, serves }] }));
    },
    removeFromList: id => code ? void remote(api().remove(code, id, view.checked.filter(k => k.startsWith(id + '|'))))
      : update(x => ({ ...x, list: x.list.filter(i => i.id !== id), checked: x.checked.filter(k => !k.startsWith(id + '|')) })),
    toggleChecked: key => code ? void remote(api().check(code, key, !view.checked.includes(key)))
      : update(x => ({ ...x, checked: x.checked.includes(key) ? x.checked.filter(k => k !== key) : [...x.checked, key] })),
    setChecked: (keys, on) => {
      if (!keys.length) return;
      if (code) { void remote(api().checkMany(code, keys, on)); return; }
      update(x => { const c = new Set(x.checked); keys.forEach(k => on ? c.add(k) : c.delete(k)); return { ...x, checked: [...c] }; });
    },
    setListSort: listSort => update(x => ({ ...x, listSort })),
    clearList: () => code ? void remote(api().clear(code)) : update(x => ({ ...x, list: [], checked: [] })),
    family: code ? { code, members: fam?.members ?? 1, state: famState } : null,
    familyStart: async () => { const c = await api().create(saved.list, saved.checked); update(x => ({ ...x, family: c })); },
    familyJoin: async c => { await api().join(c, saved.list, saved.checked); update(x => ({ ...x, family: c })); },
    familyLeave: async () => { if (!code) return; await api().leave(code); update(x => ({ ...x, family: null })); },
    account: accountUid && who ? { uid: accountUid, name: who.name, email: who.email, photo: photo || who.photoURL } : null,
    signIn: kind => auth.signIn(kind, handOver),
    finishEmail: (link, email) => auth.finishEmailLink(link, email, handOver),
    signOut: () => auth.signOut(handOver),
    deleteAccount: () => auth.deleteAccount(async uid => {
      if (code) { await api().leave(code).catch(() => {}); update(x => ({ ...x, family: null })); }
      await deleteAccountData(uid);
    }),
    setPhoto: async p => { if (accountUid) await savePhoto(accountUid, p); },
    planAdd: (day, id) => update(x => ({ ...x, plan: { ...x.plan, [day]: [...(x.plan[day] || []).filter(i => i !== id), id] } })),
    planRemove: (day, id) => update(x => ({ ...x, plan: { ...x.plan, [day]: (x.plan[day] || []).filter(i => i !== id) } })),
    setOffline: on => update(x => ({ ...x, offline: on })),
    setPreviewPlus: on => update(x => ({ ...x, previewPlus: on })),
    setStorePlus,
    kitAdd: text => update(x => {
      const k = [...x.kitchen];
      for (const part of String(text).trim().replace(/\s+/g, ' ').split(/\s*,\s*/)) {
        const t = part.charAt(0).toUpperCase() + part.slice(1);
        if (t && !k.some(i => kitKey(i) === kitKey(t)) && k.length < 40) k.push(t);
      }
      return { ...x, kitchen: k };
    }),
    kitRemove: i => update(x => ({ ...x, kitchen: x.kitchen.filter((_, j) => j !== i) })),
    kitClear: () => update(x => ({ ...x, kitchen: [] })),
  };
  return <C.Provider value={value}>{children}</C.Provider>;
}
