// "What's in your kitchen?": the same matching rules as the website
import type { Recipe } from './recipes';

export const KIT_SUGGEST = ['Eggs', 'Tomatoes', 'Pasta', 'Rice', 'Onion', 'Garlic', 'Chicken', 'Potatoes', 'Lemon', 'Parmesan', 'Mozzarella', 'Chickpeas', 'Spinach', 'Courgette', 'Basil'];
/* one word you type can stand for several things a recipe might call it */
const KIT_SYN: Record<string, string[]> = {
  pasta: ['pasta', 'spaghetti', 'penne', 'rigatoni', 'linguine', 'bucatini', 'tagliatelle', 'tagliolini', 'trofie', 'orecchiette', 'ditalini', 'macaroni', 'lasagne', 'fusilli', 'gnocchetti', 'cavatelli', 'tonnarelli', 'paccheri', 'farfalle'],
  noodle: ['noodle', 'ramen', 'soba', 'udon'],
  cheese: ['cheese', 'mozzarella', 'parmigiano', 'parmesan', 'pecorino', 'ricotta', 'feta', 'brie', 'scamorza', 'mascarpone', 'paneer', 'burrata', 'stracciatella', 'provola', 'cheddar', 'queso', 'caciocavallo'],
  parmesan: ['parmesan', 'parmigiano'], parmigiano: ['parmigiano', 'parmesan'],
  courgette: ['courgette', 'zucchin'], zucchini: ['zucchin', 'courgette'], aubergine: ['aubergine', 'eggplant', 'melanzan'], eggplant: ['eggplant', 'aubergine'],
  coriander: ['coriander', 'cilantro'], cilantro: ['cilantro', 'coriander'], chili: ['chili', 'chilli', 'chile'], chilli: ['chilli', 'chili'],
  egg: ['egg', 'yolk'], beef: ['beef'], mince: ['mince'], rice: ['rice', 'risotto', 'basmati', 'arborio', 'carnaroli'],
  tomato: ['tomato', 'passata', 'pomodor'], potato: ['potato'], bread: ['bread', 'pita', 'baguette', 'sourdough', 'ciabatta', 'breadcrumb'],
  cream: ['cream'], yogurt: ['yogurt', 'yoghurt'], yoghurt: ['yoghurt', 'yogurt'], prawn: ['prawn', 'shrimp'], shrimp: ['shrimp', 'prawn'],
  pepper: ['bell pepper', 'red pepper', 'yellow pepper', 'green pepper', 'mixed pepper', 'peppers', 'peperon'],
  herb: ['basil', 'parsley', 'mint', 'coriander', 'dill', 'rosemary', 'thyme', 'sage', 'oregano', 'chive'],
};
export const KIT_COLORS = ['#d8f26e', '#f2765c', '#a6d6f5', '#ffc27a', '#c4b2ff', '#f6b2ef'];

export function kitKey(name: string) {
  const w = name.toLowerCase().replace(/[^a-zà-ÿ' ]/g, ' ').replace(/\s+/g, ' ').trim().split(' ');
  const last = w.pop() || '';
  const sing = /oes$/.test(last) ? last.slice(0, -2) : /ies$/.test(last) ? last.slice(0, -3) + 'y' : (/[^s]s$/.test(last) && last.length > 3) ? last.slice(0, -1) : last;
  return [...w, sing].join(' ');
}
const UNITS = /^\s*(kg|g|ml|l|tbsp|tsp|cloves?|handfuls?|pinch(?:es)?|sprigs?|sheets?|portions?|bunch(?:es)?|cans?|tins?|slices?|stalks?|cups?)\b\.?\s*(?:of\s+)?/i;
function clean(s: string) {
  s = s.replace(/\([^)]*\)/g, ' ').split(',')[0];
  s = s.replace(/\s+(in|into)\s+\d.*$/i, '').replace(/\s+(in|into|cut into)\s+(small\s+|large\s+|thin\s+|thick\s+)?(cubes|strips|chunks|florets|wedges|slices|pieces|rings|dice|half-moons)\b.*$/i, '');
  s = s.replace(/\s+(for|to)\s+(serve|serving|frying|fry|garnish|dust|dusting|drizzle|drizzling|taste|the\s+\w+).*$/i, '').replace(/\boptional\b/ig, '');
  for (let i = 0; i < 3; i++) s = s.replace(/^\s*(very\s+)?(ripe|small|large|medium|big|fresh|freshly|cold|warm|hot|thick|thin|good|soft|firm|extra virgin|whole|a few|few|some)\s+/i, '');
  s = s.replace(/\s+/g, ' ').trim();
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
}
/* "350 g chicken breasts (about 2)" -> "Chicken breasts" */
export function ingredientName(line: string) {
  let rest = String(line || '');
  const q = rest.match(/^\s*(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?)?\s*([½⅓⅔¼¾⅛])?(?:\s*(?:-|to)\s*\d+(?:[.,]\d+)?)?(?=\s|$|[a-zA-Z])/);
  if (q && (q[1] || q[2])) {
    rest = rest.slice(q[0].length).replace(/^\s*(small|large|big|generous|heaped|level|good)\s+(?=(handful|pinch|bunch|clove|sprig|tbsp|tsp|can|tin|slice)s?\b)/i, ' ');
    const m = rest.match(UNITS);
    if (m && clean(rest.slice(m[0].length))) rest = rest.slice(m[0].length);
  }
  return clean(rest) || clean(line);
}
const staple = (name: string) => /\bsalt\b|black pepper|white pepper|ground pepper|^pepper$|\boil\b|^water$|ice cubes?|^ice$/.test(name.toLowerCase());
const escRx = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const courseW = (r: Recipe) => r.category === 'Mains' ? 0 : (r.category === 'Desserts' || r.category === 'Baking') ? 2 : 1;

export type KitMatch = { r: Recipe; miss: string[]; pct: number };
/* how well each recipe fits: core ingredients (salt, pepper and oils are assumed) you have vs. those you'd still need */
export function kitMatches(recipes: Recipe[], kitchen: string[]): KitMatch[] {
  const terms = kitchen.map(t => { const k = kitKey(t); const words = KIT_SYN[k] || KIT_SYN[k.replace(/s$/, '')] || [k]; return new RegExp('\\b(' + words.map(escRx).join('|') + ')', 'i'); });
  if (!terms.length) return [];
  const out: KitMatch[] = [];
  for (const r of recipes) {
    const seen = new Set<string>(); let have = 0; const miss: string[] = [];
    for (const line of r.ingredients || []) {
      const name = ingredientName(line); const key = kitKey(name);
      if (!name || staple(name) || seen.has(key)) continue; seen.add(key);
      if (terms.some(t => t.test(name))) have++; else miss.push(name.toLowerCase());
    }
    if (!have) continue;
    out.push({ r, miss, pct: Math.round(have / (have + miss.length) * 100) });
  }
  return out.sort((a, b) => a.miss.length - b.miss.length || courseW(a.r) - courseW(b.r) || b.pct - a.pct || a.r.time - b.r.time);
}
