// Recipes come from daddolo.com. Free: loaded online each time. Daddolo+: kept on the phone (with photos) to cook offline.
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Recipe = {
  id: string; slug: string; title: string; summary: string; category: string; course: string; kitchen: string; kitchenKey: string;
  time: number; serves: number; kcal: number; diet: string; vegetarian: boolean; spicy: boolean; allergens: string[];
  ingredients: string[]; steps: string[]; keep: string; photo: boolean; tags: string[]; healthy: number;
  faq?: [string, string][];   // "Good to know" questions and answers, on some recipes
  tip?: string; guide?: { url: string; title: string; ask?: string; full?: string; icon?: string; btn?: string };   // title starts lower case (for "Read how to…"); full: as written   // a personal tip and a guide page on the site, if the recipe has them
  realPhoto?: boolean; pv?: string;   // pv: the photo's version (missing on older feeds)   // a real photo of the dish, so no "visual representation" note
  newRank?: number; added?: string;   // "New recipes": 0 = newest, the same order as the website (missing on older feeds)
};
/** a cooking guide on daddolo.com. icon: the colour of its round icon; btn: the colour of its "Read the guide" button (white, lime or coral) */
export type Guide = { url: string; title: string; ask: string; description?: string; icon: string; btn: string };
type Feed = { v: number; updated: string; recipes: Recipe[]; guides?: Guide[] };
let feedGuides: Guide[] = [];   // the guides list from the last feed read (missing on older feeds)
const keepGuides = (f: Feed) => { if (f.guides?.length) feedGuides = f.guides; };
/** every guide, in the website's order; from an older feed, the guides its recipes link to */
export function guideList(all: Recipe[]): Guide[] {
  if (feedGuides.length) return feedGuides;
  const seen = new Map<string, Guide>();
  for (const r of all) { const g = r.guide; if (g && !seen.has(g.url)) seen.set(g.url, { url: g.url, title: g.full || g.title.charAt(0).toUpperCase() + g.title.slice(1), ask: g.ask || '', icon: g.icon || '#a6d6f5', btn: g.btn || 'white' }); }
  return [...seen.values()];
}
export const guideUrl = (g: { url: string }) => SITE + g.url;

export const SITE = 'https://www.daddolo.com';
const DATA = process.env.EXPO_PUBLIC_DATA_URL || SITE;   // a local copy of the site while developing
const FEED_URL = DATA + '/data/app-recipes.json';
const CACHE_KEY = 'daddolo-feed';

export async function loadCachedFeed(): Promise<Recipe[] | null> {
  try { const s = await AsyncStorage.getItem(CACHE_KEY); if (!s) return null; const f = JSON.parse(s) as Feed; keepGuides(f); return f.recipes?.length ? f.recipes : null; } catch { return null; }
}
/** the copy of the website's recipes built into the app (site/tools/build.mjs writes it), used until daddolo.com can be reached */
export function bundledFeed(): Recipe[] {
  try { const f = require('../../assets/data/recipes.json') as Feed; keepGuides(f); return f.recipes || []; } catch { return []; }
}
export async function fetchFeed(): Promise<Recipe[] | null> {
  try {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 15000);   // don't wait forever on a bad connection
    const res = await fetch(FEED_URL, { headers: { Accept: 'application/json' }, signal: ctl.signal }).finally(() => clearTimeout(t));
    if (!res.ok) return null;
    const f = (await res.json()) as Feed;
    if (!f.recipes?.length) return null;
    keepGuides(f);
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(f));
    return f.recipes;
  } catch { return null; }
}

export const photoUrl = (r: Recipe, wide = true) => r.photo ? `${DATA}/assets/food/${r.id}${wide ? '-wide' : ''}.webp${r.pv ? '?v=' + r.pv : ''}` : null;   // pv changes when the photo does, so the app doesn't keep the old one
/** more recipes from the same kitchen, the same kind of dish first (as on the website) */
export function related(all: Recipe[], r: Recipe, n = 4) {
  const same = all.filter(x => x.id !== r.id && x.kitchen === r.kitchen);
  return [...same.filter(x => x.category === r.category), ...same.filter(x => x.category !== r.category)].slice(0, n);
}
export const recipeUrl = (r: Recipe) => `${SITE}/recipes/${r.slug}/`;

export function fmtTime(min: number) {
  if (!min) return '';
  const h = Math.floor(min / 60), m = min % 60;
  return h ? `${h} h${m ? ` ${m} min` : ''}` : `${m} min`;
}

/* the homepage filters, worked out by the website's own rules (tags in the feed) */
export const MOODS = [
  { key: 'cosy', label: 'A warm hug', face: '#dccdf7', shape: 'circle' as const },
  { key: 'hungry', label: 'Starving', face: '#efc898', shape: 'square' as const },
  { key: 'quick', label: 'In a rush', face: '#f5dcb8', shape: 'bolt' as const },
  { key: 'sweet', label: 'Sweet tooth', face: '#e3a3e8', shape: 'round' as const },
  { key: 'healthy', label: 'Healthy', face: '#a9b8f0', shape: 'blob' as const },
];
export const MEALS = [
  { key: 'breakfast', label: 'Breakfast' }, { key: 'starters', label: 'Starters' }, { key: 'lunch', label: 'Lunch' },
  { key: 'dinner', label: 'Dinner' }, { key: 'dessert', label: 'Dessert' },
];
export const DIETS = [{ key: 'vegetarian', label: 'Vegetarian' }, { key: 'vegan', label: 'Vegan' }, { key: 'fish', label: 'Fish' }];
export const KITCHENS = [
  { key: 'italian', label: 'Italian' }, { key: 'middleeast', label: 'Middle Eastern' }, { key: 'japanese', label: 'Japanese' },
  { key: 'mexican', label: 'Mexican' }, { key: 'indian', label: 'Indian' },
];
const TITLES: Record<string, string> = {
  cosy: 'A warm hug', hungry: 'Starving', quick: 'In a rush', sweet: 'Sweet tooth', healthy: 'Healthy',
  breakfast: 'Breakfast', starters: 'Starters', lunch: 'Lunch', dinner: 'Dinner', dessert: 'Dessert', vegetarian: 'Vegetarian', vegan: 'Vegan', fish: 'Fish and seafood',
};
const courseW = (r: Recipe) => r.category === 'Mains' ? 0 : (r.category === 'Desserts' || r.category === 'Baking') ? 2 : 1;

/** every chosen chip must match (like the website); kitchens and diets: any of the chosen ones */
export function filterRecipes(all: Recipe[], picks: Set<string>, maxTime: number | null, maxKcal: number | null) {
  const kitchens = [...picks].filter(p => p.startsWith('k:')).map(p => p.slice(2));
  const diets = [...picks].filter(p => DIETS.some(d => d.key === p));
  const tags = [...picks].filter(p => !p.startsWith('k:') && !diets.includes(p));
  const list = all.filter(r => tags.every(t => r.tags.includes(t)) && (!diets.length || diets.some(t => r.tags.includes(t))) && (!kitchens.length || kitchens.includes(r.kitchenKey))
    && (maxTime == null || (r.time > 0 && r.time <= maxTime)) && (maxKcal == null || (r.kcal > 0 && r.kcal <= maxKcal)));
  if (picks.has('healthy')) list.sort((a, b) => b.healthy - a.healthy);
  else list.sort((a, b) => courseW(a) - courseW(b));
  return list;
}
export const pickTitle = (picks: Set<string>) => [...picks].map(p => p.startsWith('k:') ? KITCHENS.find(k => k.key === p.slice(2))?.label : TITLES[p]).filter(Boolean).join(' · ');

/** the same dish for everyone all day, a different one each day (same rule as the website) */
/** newest first, the same order as the website's "New recipes"; recipes without a rank go last */
export function newestFirst(all: Recipe[]) {
  return [...all].sort((a, b) => (a.newRank ?? 1e6) - (b.newRank ?? 1e6));
}

/** the same dish for everyone on a given day (Home and the widget); d = that day, today by default */
export function dishOfDay(all: Recipe[], d = new Date()) {
  const list = all.filter(r => r.photo).sort((a, b) => a.id.localeCompare(b.id));
  if (!list.length) return null;
  const day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
  return list[(day * 7919) % list.length];
}

export function searchRecipes(all: Recipe[], q: string) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return all.map(r => {
    const t = r.title.toLowerCase(), hay = [r.summary, r.kitchen, r.category, ...r.ingredients].join(' ').toLowerCase();
    let score = 0;
    for (const w of words) { if (t.includes(w)) score += 3; else if (hay.includes(w)) score += 1; else return null; }
    return { r, score };
  }).filter((x): x is { r: Recipe; score: number } => !!x).sort((a, b) => b.score - a.score).map(x => x.r);
}

/* "Cooking for": rescale the amount at the start of an ingredient line ("1 1/2 tbsp", "½ lemon", "2-3 cloves") */
const UNI: Record<string, number> = { '½': .5, '⅓': 1 / 3, '⅔': 2 / 3, '¼': .25, '¾': .75, '⅛': .125 };
const NUM = String.raw`(?:\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?\s*[½⅓⅔¼¾⅛]?|[½⅓⅔¼¾⅛])`;
const LEAD = new RegExp(`^(${NUM})(?:\\s*(-|–|to)\\s*(${NUM}))?`);
function parseNum(t: string) {
  t = t.trim();
  let m = t.match(/^(\d+)\s+(\d+)\/(\d+)$/); if (m) return Number(m[1]) + Number(m[2]) / Number(m[3]);
  m = t.match(/^(\d+)\/(\d+)$/); if (m) return Number(m[1]) / Number(m[2]);
  m = t.match(/^(\d+(?:[.,]\d+)?)?\s*([½⅓⅔¼¾⅛])?$/); if (m) return (m[1] ? parseFloat(m[1].replace(',', '.')) : 0) + (m[2] ? UNI[m[2]] : 0);
  return 0;
}
function niceNum(v: number) {
  if (v >= 10) return String(Math.round(v));
  const q = Math.round(v * 4) / 4, whole = Math.floor(q), frac = q - whole;
  const f = frac === .25 ? '¼' : frac === .5 ? '½' : frac === .75 ? '¾' : '';
  return whole ? `${whole}${f}` : f || String(Math.round(v * 10) / 10);
}
export function scaleLine(line: string, factor: number) {
  if (factor === 1) return line;
  const m = line.match(LEAD); if (!m) return line;
  const a = parseNum(m[1]); if (!a) return line;
  const b = m[3] ? parseNum(m[3]) : 0;
  const lead = m[0].trimEnd();   // the amount, without the space after it, which stays with the rest of the line
  return niceNum(a * factor) + (b ? `${m[2] === 'to' ? ' to ' : '-'}${niceNum(b * factor)}` : '') + line.slice(lead.length);
}
