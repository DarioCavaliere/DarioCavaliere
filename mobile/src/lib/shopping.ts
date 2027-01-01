// The shopping list, worked out the same way as on daddolo.com (index.html, "shopping list" section):
// every ingredient line of the chosen recipes, scaled to the servings, cleaned up ("2 large onions, sliced" → "Onions"),
// merged when two recipes need the same thing (quantities in the same unit are added up) and sorted by supermarket section.
// The parsing rules below are copied from the website so both give the same list.
// What's stored doesn't change: the recipes and servings, and ticks per recipe line ("<recipe id>|<line>"), so the family
// list and the website account keep working. A merged item counts as ticked when all of its lines are ticked.
import type { Recipe } from './recipes';

type Parsed = { name: string; unit: string; value: number | null; key: string; section: string };

const UNI: Record<string, number> = {"½":.5,"⅓":1/3,"⅔":2/3,"¼":.25,"¾":.75,"⅛":.125};
function parseQty(line: string): { value: number; rest: string } | null {
  const m = line.match(/^\s*(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?)?\s*([½⅓⅔¼¾⅛])?(?=\s|$|[a-zA-Z])/);
  if (!m || (!m[1] && !m[2])) return null;
  let v = 0;
  if (m[1]){ const t = m[1].trim();
    if (/\s/.test(t)){ const [w,f] = t.split(/\s+/); const [a,b] = f.split("/"); v = +w + +a / +b; }
    else if (t.includes("/")){ const [a,b] = t.split("/"); v = +a / +b; }
    else v = parseFloat(t.replace(",", ".")); }
  if (m[2]) v += UNI[m[2]];
  return {value:v, rest: line.slice(m[0].length)};
}export function fmtQty(v: number): string {
  const whole = Math.floor(v), frac = v - whole;
  const fr: [number, string][] = [[0,""],[.25,"¼"],[1/3,"⅓"],[.5,"½"],[2/3,"⅔"],[.75,"¾"],[1,""]];
  if (v >= 20) return String(Math.round(v));
  let best = fr[0], d = 9; for (const f of fr){ const dd = Math.abs(frac - f[0]); if (dd < d){ d = dd; best = f; } }
  if (d < .04){ const w = whole + (best[0] === 1 ? 1 : 0); return (w ? w : "") + best[1] || "0"; }
  return (Math.round(v*10)/10).toString();
}const SL_UNITS = /^\s*(kg|g|ml|l|tbsp|tsp|cloves?|handfuls?|pinch(?:es)?|sprigs?|sheets?|portions?|bunch(?:es)?|cans?|tins?|slices?|stalks?|cups?)\b\.?\s*(?:of\s+)?/i;
export const SL_SECTIONS = [
  {key:"veg",    name:"Fruit & veg",             color:"#d8f26e"},
  {key:"meat",   name:"Meat & fish",             color:"#f2765c"},
  {key:"dairy",  name:"Dairy & eggs",            color:"#a6d6f5"},
  {key:"grains", name:"Bread, pasta & grains",   color:"#ffc27a"},
  {key:"tins",   name:"Tins & jars",             color:"#c9b8f7"},
  {key:"pantry", name:"Oils, spices & sauces",   color:"#f6b2ef"},
  {key:"other",  name:"Everything else",         color:"#fffdf8"}
];
const SL_RULES: [string, RegExp][] = [
  ["tins",   /coconut milk|peeled tomato|chopped tomato|tinned tomato|passata|tomato paste|tinned|canned|chickpea|cannellini|borlotti|kidney bean|black bean|white bean|beans\b|lentil|capers|olives|chipotle|adobo|jam\b|marmalade|confettura|tahini|pickled/],
  ["pantry", /\boil\b|vinegar|\bsalt\b|black pepper|white pepper|peppercorn|chili powder|chilli powder|chili flakes|dried chil|spice|cumin|paprika|turmeric|cinnamon|cardamom|nutmeg|clove(s)?$|saffron|garam|curry|baharat|za'atar|sumac|dried oregano|dried |soy|miso|mirin|sake|sauce|honey|sugar|syrup|vanilla|baking|bicarbonate|yeast|cocoa|chocolate|dashi|kombu|nori|wakame|bonito|katsuobushi|sesame|stock|broth|wine|marsala|limoncello|rum|whisky|coffee|espresso|agar|gelatin|almond|walnut|pistachio|hazelnut|pine nut|cashew|peanut|raisin|nougat|torrone|candied|doubanjiang|gochujang|stock cube|mustard|ketchup|mayonnaise|breadcrumbs/],
  ["dairy",  /milk|cream|butter|cheese|mozzarella|parmigiano|parmesan|pecorino|ricotta|mascarpone|yogurt|yoghurt|paneer|ghee|burrata|stracciatella|feta|brie|scamorza|provola|caciocavallo|queso|crème|\beggs?\b|yolk|tofu/],
  ["meat",   /chicken|beef|pork|veal|lamb|guanciale|pancetta|prosciutto|\bham\b|bacon|sausage|salsiccia|mince|steak|liver|chashu|fish|salmon|tuna|anchov|clam|prawn|shrimp|bream|cod\b|mackerel|bottarga|mussel|squid|turkey|duck/],
  ["grains", /bread|pita|tortilla|naan|flour|cornflour|\brice\b|risotto|pasta|spaghetti|penne|rigatoni|linguine|tagliatelle|tagliolini|bucatini|trofie|orecchiette|ditalini|macaroni|lasagne|tortellini|ravioli|gnocchi|noodle|ramen|soba|udon|couscous|bulgur|freekeh|oats|polenta|savoiardi|biscuit|pandoro|puff pastry|pastry|cracker|totopos|tortilla chips|semolina|quinoa|fregola|cavatelli|malloreddus/],
  ["veg",    /onion|garlic|shallot|tomato|potato|carrot|celery|pepper|courgette|zucchin|aubergine|eggplant|lemon|lime|orange|apple|pear|banana|avocado|mushroom|shiitake|spinach|lettuce|salad|rocket|cabbage|leek|fennel|cucumber|broccoli|cauliflower|\bpeas?\b|corn|chil|ginger|radish|berr|mango|pumpkin|squash|sprout|bok choy|pak choi|kale|cavolo|chard|chicory|cicoria|artichoke|friarielli|cime di rapa|asparagus|beetroot|melon|grape|fig|plum|peach|apricot|cherr|pomegranate|herb|basil|parsley|mint|coriander|cilantro|dill|rosemary|thyme|sage|oregano|chive|bay lea|lemongrass|edamame|sweet potato|yam|okra|watercress|frisée|endive/]
];
const slSection = (name: string) => { const n = name.toLowerCase(); for (const [k, rx] of SL_RULES) if (rx.test(n)) return k; return "other"; };
function slClean(s: string): string {
  s = s.replace(/\([^)]*\)/g, " ").split(",")[0];
  s = s.replace(/\s+(in|into)\s+\d.*$/i, "").replace(/\s+(in|into|cut into)\s+(small\s+|large\s+|thin\s+|thick\s+)?(cubes|strips|chunks|florets|wedges|slices|pieces|rings|dice|half-moons)\b.*$/i, "");
  s = s.replace(/\s+(for|to)\s+(serve|serving|frying|fry|garnish|dust|dusting|drizzle|drizzling|taste|the\s+\w+).*$/i, "").replace(/\boptional\b/ig, "");
  for (let i = 0; i < 3; i++) s = s.replace(/^\s*(very\s+)?(ripe|small|large|medium|big|fresh|freshly|cold|warm|hot|thick|thin|good|soft|firm|extra virgin|whole|a few|few|some)\s+/i, "");
  s = s.replace(/\s+/g, " ").trim();
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
}function slKey(name: string): string {
  let n = name.toLowerCase().replace(/[^a-zà-ÿ' ]/g, " ").replace(/\s+/g, " ").trim();
  const w = n.split(" "), last = w.pop() || "";
  const sing = /oes$/.test(last) ? last.slice(0, -2) : /ies$/.test(last) ? last.slice(0, -3) + "y" : (/[^s]s$/.test(last) && last.length > 3) ? last.slice(0, -1) : last;
  return [...w, sing].join(" ");
}const SL_UNIT_NORM: Record<string, [string, number]> = {kg:["g",1000], g:["g",1], ml:["ml",1], l:["ml",1000]};
export function slParse(line: string): Parsed {
  let value: number | null = null, unit = "", rest = String(line || "");
  const q = parseQty(rest);
  if (q){ value = q.value; rest = q.rest.replace(/^\s*(small|large|big|generous|heaped|level|good)\s+(?=(handful|pinch|bunch|clove|sprig|tbsp|tsp|can|tin|slice)s?\b)/i, " "); }
  const m = rest.match(SL_UNITS);
  if (m && value !== null){
    const u = m[1].toLowerCase(), after = rest.slice(m[0].length);
    if (slClean(after)){
      if (SL_UNIT_NORM[u]){ unit = SL_UNIT_NORM[u][0]; value *= SL_UNIT_NORM[u][1]; }
      else unit = /(pinch|bunch)es$/.test(u) ? u.slice(0, -2) : (u === "tbsp" || u === "tsp") ? u : u.replace(/s$/, "");
      rest = after;
    }
  }
  const name = slClean(rest) || slClean(line);
  return {name, unit, value, key: slKey(name), section: slSection(name)};
}export function slFmt(value: number | null | undefined, unit: string): string {
  if (value === null || value === undefined) return "";
  if (unit === "g" && value >= 1000) return fmtQty(Math.round(value / 100) / 10) + " kg";
  if (unit === "ml" && value >= 1000) return fmtQty(Math.round(value / 100) / 10) + " l";
  if (unit === "g" || unit === "ml") return Math.round(value) + " " + unit;
  // things you count (onions, eggs, lemons): whole ones on a shopping list, rounded up (3.2 onions → 4, ⅔ pepper → 1)
  if (!unit) return String(Math.max(1, Math.ceil(value - 1e-6)));
  const v = fmtQty(value);
  if (unit === "tbsp" || unit === "tsp") return v + " " + unit;
  const plural = value > 1 ? (/(ch|sh)$/.test(unit) ? unit + "es" : unit + "s") : unit;
  return v + " " + plural;
}
export type ShopItem = {
  key: string; name: string; section: string; qtyText: string;
  from: string[];      // the recipes it comes from
  lines: string[];     // the recipe lines behind it ("<recipe id>|<line>"), ticked together
};
type Entry = Parsed & { from: string; rid: string; line: string };

/** every ingredient line from the recipes on the list, scaled to the servings chosen */
function entries(list: { id: string; serves: number; have?: number[] }[], byId: Map<string, Recipe>): Entry[] {
  const out: Entry[] = [];
  for (const { id, serves, have } of list) {
    const skip = new Set(have || []);   // ticked on the recipe page: already at home
    const r = byId.get(id); if (!r) continue;
    const f = serves / (Number(r.serves) || 1);
    r.ingredients.forEach((raw, n) => { if (skip.has(n)) return; const p = slParse(raw); if (p.name) out.push({ ...p, value: p.value === null ? null : p.value * f, from: r.title, rid: r.id, line: `${id}|${n}` }); });
  }
  return out;
}
/** merge lines that share a key: quantities in the same unit are added up, different units are listed side by side */
function merge(es: Entry[]): ShopItem[] {
  const map = new Map<string, { key: string; name: string; section: string; parts: Map<string, number>; from: Set<string>; lines: string[] }>();
  for (const e of es) {
    let it = map.get(e.key);
    if (!it) { it = { key: e.key, name: e.name, section: e.section, parts: new Map(), from: new Set(), lines: [] }; map.set(e.key, it); }
    if (e.value !== null) it.parts.set(e.unit, (it.parts.get(e.unit) || 0) + e.value);
    it.from.add(e.from); it.lines.push(e.line);
  }
  return [...map.values()].map(it => ({ key: it.key, name: it.name, section: it.section, from: [...it.from], lines: it.lines,
    qtyText: [...it.parts].map(([u, v]) => slFmt(v, u)).join(' + ') }));
}
export const isDone = (it: ShopItem, checked: Set<string>) => it.lines.every(l => checked.has(l));
const byName = (a: ShopItem, b: ShopItem) => a.name.localeCompare(b.name);

export type ShopGroup = { title: string; color: string; items: ShopItem[] };
/** the list still to buy, in groups: by aisle (supermarket section), by recipe, or A to Z. Plus what's already in the basket. */
export function shoppingList(list: { id: string; serves: number; have?: number[] }[], byId: Map<string, Recipe>, checked: Set<string>, sort: 'aisle' | 'recipe' | 'az') {
  const es = entries(list, byId), all = merge(es);
  const left = all.filter(i => !isDone(i, checked)), done = all.filter(i => isDone(i, checked)).sort(byName);
  let groups: ShopGroup[];
  if (sort === 'recipe') {
    groups = list.map(x => byId.get(x.id)).filter((r): r is Recipe => !!r)
      .map(r => ({ title: r.title, color: '#ffc27a', items: merge(es.filter(e => e.rid === r.id)).filter(i => !isDone(i, checked)) }));
  } else if (sort === 'az') {
    groups = [{ title: 'A to Z', color: '#d8f26e', items: [...left].sort(byName) }];
  } else {
    groups = SL_SECTIONS.map(s => ({ title: s.name, color: s.color, items: left.filter(i => i.section === s.key).sort(byName) }));
  }
  return { total: all.length, left, done, groups: groups.filter(g => g.items.length) };
}
/** the list as text, grouped by aisle, for sharing */
export function shoppingText(list: { id: string; serves: number; have?: number[] }[], byId: Map<string, Recipe>, checked: Set<string>) {
  const { left } = shoppingList(list, byId, checked, 'aisle');
  const lines = ['Daddolo shopping list', ''];
  for (const s of SL_SECTIONS) {
    const its = left.filter(i => i.section === s.key).sort(byName); if (!its.length) continue;
    lines.push(s.name); for (const i of its) lines.push('• ' + i.name + (i.qtyText ? ' — ' + i.qtyText : '')); lines.push('');
  }
  const recs = list.map(x => byId.get(x.id)).filter((r): r is Recipe => !!r);
  if (recs.length) lines.push('For: ' + recs.map(r => r.title).join(', '));
  return lines.join('\n').trim();
}
