// The app's saved things (favourites, shopping list, meal plan) and Daddolo+ status, kept on the phone.
// When the phone has joined a family list, the shopping list lives in Firebase instead (lib/family.ts) and updates live.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getRandomBytes } from 'expo-crypto';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Alert } from 'react-native';
import { familyApi, type FamilyApi, type FamilyList } from './family';
import { getFb } from './firebase';
import { kitKey } from './kitchen';
import { PLUS_LIVE } from './launch';
import { checkPlus, onPlusChange } from './purchases';
import { fetchFeed, loadCachedFeed, type Recipe } from './recipes';

export const FREE_FAVS = 5;
type ListItem = { id: string; serves: number };
type Saved = { favs: string[]; list: ListItem[]; checked: string[]; plan: Record<string, string[]>; offline: boolean; previewPlus: boolean; kitchen: string[]; family: string | null };
const EMPTY: Saved = { favs: [], list: [], checked: [], plan: {}, offline: false, previewPlus: false, kitchen: [], family: null };
const KEY = 'daddolo-saved';

type Ctx = {
  ready: boolean; recipes: Recipe[]; byId: Map<string, Recipe>; status: 'loading' | 'online' | 'offline' | 'error'; retry: () => void;
  plus: boolean; storePlus: boolean; saved: Saved;
  toggleFav: (id: string) => 'added' | 'removed' | 'limit';
  addToList: (id: string, serves: number) => void; removeFromList: (id: string) => void; toggleChecked: (key: string) => void; clearList: () => void;
  planAdd: (day: string, id: string) => void; planRemove: (day: string, id: string) => void;
  setOffline: (on: boolean) => void; setPreviewPlus: (on: boolean) => void; setStorePlus: (on: boolean) => void;
  kitAdd: (text: string) => void; kitRemove: (i: number) => void; kitClear: () => void;
  /** family list: null when not shared; 'connecting' until the first update arrives */
  family: { code: string; members: number; state: 'connecting' | 'live' | 'offline' } | null;
  familyStart: () => Promise<void>; familyJoin: (code: string) => Promise<void>; familyLeave: () => Promise<void>;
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
    const fresh = await fetchFeed();
    if (fresh) { setRecipes(fresh); setStatus('online'); return; }
    // no connection: only Daddolo+ keeps recipes on the phone
    const cached = offlineRef.current ? await loadCachedFeed() : null;
    if (cached) { setRecipes(cached); setStatus('offline'); } else setStatus('error');
  }, []);
  useEffect(() => { (async () => {
    try { const s = await AsyncStorage.getItem(KEY); if (s) { const v = { ...EMPTY, ...JSON.parse(s) }; offlineRef.current = v.offline; setSaved(v); } } catch {}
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
  }, [code]);
  const remote = (p: Promise<unknown>) => p.catch(() => setFamState('offline'));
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
    addToList: (id, serves) => code ? void remote(api().add(code, id, serves)) : update(x => ({ ...x, list: [...x.list.filter(i => i.id !== id), { id, serves }] })),
    removeFromList: id => code ? void remote(api().remove(code, id, view.checked.filter(k => k.startsWith(id + '|'))))
      : update(x => ({ ...x, list: x.list.filter(i => i.id !== id), checked: x.checked.filter(k => !k.startsWith(id + '|')) })),
    toggleChecked: key => code ? void remote(api().check(code, key, !view.checked.includes(key)))
      : update(x => ({ ...x, checked: x.checked.includes(key) ? x.checked.filter(k => k !== key) : [...x.checked, key] })),
    clearList: () => code ? void remote(api().clear(code)) : update(x => ({ ...x, list: [], checked: [] })),
    family: code ? { code, members: fam?.members ?? 1, state: famState } : null,
    familyStart: async () => { const c = await api().create(saved.list, saved.checked); update(x => ({ ...x, family: c })); },
    familyJoin: async c => { await api().join(c, saved.list, saved.checked); update(x => ({ ...x, family: c })); },
    familyLeave: async () => { if (!code) return; await api().leave(code); update(x => ({ ...x, family: null })); },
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
