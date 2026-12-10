// "Picked for you": a few recipes like the ones you favourite or put on your shopping list.
// Worked out on the phone from what you saved; nothing is sent anywhere. The website uses the same rules (pickedForYou in index.html).
//  - it waits until the app has been used for a week and at least 3 recipes are liked, so it never shows random guesses
//  - recipes are alike when they share their main ingredients (rare ones count most, so salt and oil barely matter),
//    are the same kind of dish (pasta, ramen…) and come from the same kitchen
//  - if everything you like is vegan (or vegetarian), only vegan (or vegetarian) recipes are suggested
//  - the choice changes once a day, never while you're looking at it
import type { Recipe } from './recipes';
import { slParse } from './shopping';

export const PICK_AFTER_DAYS = 7;
export const PICK_MIN_LIKED = 3;
const DAY = 864e5;

export type Pick = { r: Recipe; because: Recipe[] };

const veg = (r: Recipe) => r.vegetarian || r.tags.includes('vegetarian');
const vegan = (r: Recipe) => r.diet === 'Vegan' || r.tags.includes('vegan');
const sweet = (r: Recipe) => r.category === 'Desserts' || r.category === 'Baking';

const keysCache = new WeakMap<Recipe, Set<string>>();
function keysOf(r: Recipe) {
  let k = keysCache.get(r);
  if (!k) { k = new Set(r.ingredients.map(l => slParse(l).key).filter(Boolean)); keysCache.set(r, k); }
  return k;
}

/** how alike two recipes are: shared ingredients (weighted by how rare they are), same kind of dish, same kitchen */
function alike(a: Recipe, b: Recipe, idf: Map<string, number>) {
  const ka = keysOf(a), kb = keysOf(b);
  let shared = 0, total = 0;
  for (const k of ka) { const w = idf.get(k) || 0; total += w; if (kb.has(k)) shared += w; }
  for (const k of kb) if (!ka.has(k)) total += idf.get(k) || 0;
  let s = total ? (shared / total) * 6 : 0;   // 0 to 6
  if (a.course && a.course === b.course) s += 2;
  else if (a.category === b.category) s += 1;
  if (a.kitchenKey && a.kitchenKey === b.kitchenKey) s += 1.5;
  if (sweet(a) !== sweet(b)) s -= 3;   // a dessert lover isn't asking for pasta, and the other way round
  return s;
}

/** a small, steady shuffle for the day: the same order all day, a different one tomorrow */
function dayOrder<T>(list: T[], day: number) {
  let seed = (day * 2654435761) >>> 0;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** the recipes to suggest, or [] when it's too early or nothing fits well */
export function pickedForYou(all: Recipe[], likedIds: string[], since: number, now = Date.now(), n = 4): Pick[] {
  if (!since || now - since < PICK_AFTER_DAYS * DAY) return [];
  const byId = new Map(all.map(r => [r.id, r]));
  const liked = [...new Set(likedIds)].map(id => byId.get(id)).filter((r): r is Recipe => !!r);
  if (liked.length < PICK_MIN_LIKED) return [];

  // diet: judged on savoury dishes only (most desserts are vegetarian anyway)
  const savoury = liked.filter(r => !sweet(r));
  const onlyVegan = savoury.length > 0 && savoury.every(vegan);
  const onlyVeg = savoury.length > 0 && savoury.every(veg);

  const df = new Map<string, number>();
  for (const r of all) for (const k of keysOf(r)) df.set(k, (df.get(k) || 0) + 1);
  const idf = new Map([...df].map(([k, c]) => [k, Math.log(all.length / c)]));

  const likedSet = new Set(liked.map(r => r.id));
  const scored = all
    .filter(r => !likedSet.has(r.id) && (!onlyVegan || vegan(r)) && (!onlyVeg || veg(r)))
    .map(r => {
      const each = liked.map(l => ({ l, s: alike(r, l, idf) })).sort((a, b) => b.s - a.s);
      // the closest matches count most, so one strong likeness beats many weak ones
      const score = each.slice(0, 3).reduce((t, x, i) => t + x.s / (i + 1), 0);
      return { r, score, because: each.filter(x => x.s >= 4).slice(0, 2).map(x => x.l) };
    })
    .filter(x => x.because.length && x.score >= 5)
    .sort((a, b) => b.score - a.score || a.r.id.localeCompare(b.r.id));

  // the best few, in a different mix each day
  const pool = scored.slice(0, n * 2);
  const day = Math.floor(now / DAY);
  return dayOrder(pool, day).slice(0, n).sort((a, b) => b.score - a.score).map(x => ({ r: x.r, because: x.because }));
}

/** "Because you liked Carbonara and Cacio e pepe" */
export function becauseText(p: Pick) {
  const names = p.because.map(r => r.title);
  return names.length ? `Because you liked ${names.join(' and ')}` : '';
}
