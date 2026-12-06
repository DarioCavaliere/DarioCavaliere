// The app's saved things (favourites, shopping list, meal plan) and Daddolo+ status, kept on the phone
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { kitKey } from './kitchen';
import { checkPlus, onPlusChange } from './purchases';
import { fetchFeed, loadCachedFeed, type Recipe } from './recipes';

export const FREE_FAVS = 5;
type ListItem = { id: string; serves: number };
type Saved = { favs: string[]; list: ListItem[]; checked: string[]; plan: Record<string, string[]>; offline: boolean; previewPlus: boolean; kitchen: string[] };
const EMPTY: Saved = { favs: [], list: [], checked: [], plan: {}, offline: false, previewPlus: false, kitchen: [] };
const KEY = 'daddolo-saved';

type Ctx = {
  ready: boolean; recipes: Recipe[]; byId: Map<string, Recipe>; status: 'loading' | 'online' | 'offline' | 'error'; retry: () => void;
  plus: boolean; storePlus: boolean; saved: Saved;
  toggleFav: (id: string) => 'added' | 'removed' | 'limit';
  addToList: (id: string, serves: number) => void; removeFromList: (id: string) => void; toggleChecked: (key: string) => void; clearList: () => void;
  planAdd: (day: string, id: string) => void; planRemove: (day: string, id: string) => void;
  setOffline: (on: boolean) => void; setPreviewPlus: (on: boolean) => void; setStorePlus: (on: boolean) => void;
  kitAdd: (text: string) => void; kitRemove: (i: number) => void; kitClear: () => void;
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
    setStorePlus(await checkPlus());
    onPlusChange(setStorePlus);
  })(); }, [load]);
  useEffect(() => { if (loaded) AsyncStorage.setItem(KEY, JSON.stringify(saved)).catch(() => {}); }, [saved, loaded]);

  const plus = storePlus || (__DEV__ && saved.previewPlus);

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
    ready: loaded, recipes, byId, status, retry, plus, storePlus, saved, toggleFav,
    addToList: (id, serves) => update(x => ({ ...x, list: [...x.list.filter(i => i.id !== id), { id, serves }] })),
    removeFromList: id => update(x => ({ ...x, list: x.list.filter(i => i.id !== id), checked: x.checked.filter(k => !k.startsWith(id + '|')) })),
    toggleChecked: key => update(x => ({ ...x, checked: x.checked.includes(key) ? x.checked.filter(k => k !== key) : [...x.checked, key] })),
    clearList: () => update(x => ({ ...x, list: [], checked: [] })),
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
