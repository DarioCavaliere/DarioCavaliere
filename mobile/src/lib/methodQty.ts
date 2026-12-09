// Amounts in the method: the first time a step mentions an ingredient, its amount goes next to it
// ("mix the pecorino [45 g] with…"), so cooks don't scroll back up. The same rules as the website
// (site/src/method-qty.js), so the app and daddolo.com show the same thing; keep the two in step.
const UNI: Record<string, number> = { '½': .5, '⅓': 1 / 3, '⅔': 2 / 3, '¼': .25, '¾': .75, '⅛': .125 };
const UNIT = /^(kg|g|mg|ml|cl|dl|l|litres?|liters?|tsp|tbsp|teaspoons?|tablespoons?|cups?|oz|lbs?|pinch(?:es)?|cloves?|slices?|cans?|tins?|jars?|handfuls?|sprigs?|bunch(?:es)?|sticks?|knobs?|sheets?|pieces?|stalks?|heads?|fillets?|balls?|leaves|leaf|drops?|dashes|dash|splash|scoops?|bags?|packs?|packets?)\b\.?\s*(?:of\s+)?/i;
const DROP = new Set('fresh dried finely roughly thinly coarsely freshly grated chopped diced minced sliced crushed ground whole large small medium big extra virgin ripe cooked raw unsalted salted plain light dark good quality cold warm hot soft hard frozen peeled halved quartered toasted roasted smoked boiled beaten melted softened shredded torn day-old stale mixed baby young skinless boneless free-range organic sweet natural full-fat low-fat thick thin clear fine coarse a an the of about approx few some'.split(' '));
const SKIP = new Set(['water', 'salt', 'pepper', 'oil', 'sauce', 'stock', 'juice', 'zest', 'powder', 'seeds', 'leaves', 'flakes', 'paste', 'cream', 'sugar', 'flour', 'milk', 'butter', 'cheese', 'vinegar']);

export type Amount = { q: number; unit: string };
export type StepPart = string | Amount;

function parse(line: string): (Amount & { name: string }) | null {
  const m = String(line).match(/^\s*(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?)?\s*([½⅓⅔¼¾⅛])?(?:\s*[-–]\s*\d+(?:[.,]\d+)?)?(?=\s|$|[a-zA-Z])/);
  if (!m || (!m[1] && !m[2])) return null;
  let v = 0;
  if (m[1]) {
    const t = m[1].trim();
    if (/\s/.test(t)) { const [w, f] = t.split(/\s+/); const [a, b] = f.split('/'); v = +w + +a / +b; }
    else if (t.includes('/')) { const [a, b] = t.split('/'); v = +a / +b; }
    else v = parseFloat(t.replace(',', '.'));
  }
  if (m[2]) v += UNI[m[2]];
  if (!(v > 0)) return null;
  let rest = line.slice(m[0].length).replace(/^\s+/, ''), unit = '';
  const u = rest.match(UNIT);
  if (u) { unit = u[1]; rest = rest.slice(u[0].length); }
  return { q: v, unit, name: rest };
}
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/* word forms to look for: "peppercorns" also finds "peppercorn", "tomato" also "tomatoes" */
function forms(w: string) {
  const f = new Set([w]);
  if (/ies$/.test(w)) f.add(w.slice(0, -3) + 'y');
  else if (/(ch|sh|x|o)es$/.test(w)) f.add(w.slice(0, -2));
  else if (/[^s]s$/.test(w)) f.add(w.slice(0, -1));
  if (/y$/.test(w)) f.add(w.slice(0, -1) + 'ies');
  else if (/(ch|sh|x|o)$/.test(w)) f.add(w + 'es');
  else if (!/s$/.test(w)) f.add(w + 's');
  return [...f];
}
/* the names a step might use for an ingredient, most specific first */
function keysFor(name: string) {
  const keys: string[] = [];
  for (const alt of name.split(/[,(;]/)[0].split(/\s+(?:or|and)\s+|\//)) {
    const words = alt.toLowerCase().replace(/[^a-zà-ÿ\s-]/g, ' ').split(/\s+/).filter(w => w && !DROP.has(w));
    if (!words.length) continue;
    if (words.length > 1) keys.push(words.join(' '));
    const last = words[words.length - 1], first = words[0];
    if (words.length === 1 || !SKIP.has(last)) keys.push(last);
    if (words.length > 1 && first.length >= 5 && !SKIP.has(first)) keys.push(first);
  }
  // steps often say "the pasta" or "the rice" rather than the exact shape or variety
  if (/\b(spaghetti|spaghettoni|linguine|tonnarelli|tagliolini|tagliatelle|fettuccine|pappardelle|bucatini|penne|rigatoni|fusilli|paccheri|orecchiette|mezze maniche|farfalle|casarecce|trofie|maccheroni|ditalini|conchiglie|calamarata|gnocchi|vermicelli|pici)\b/i.test(name)) keys.push('pasta');
  if (/\b(carnaroli|arborio|vialone)\b/i.test(name)) keys.push('rice');
  return [...new Set(keys)].filter(k => k.length >= 3);
}
/** steps -> for each step, its parts: text, and amounts placed right after the ingredient's name */
export function annotateSteps(steps: string[], ingredients: string[]): StepPart[][] {
  const items: (Amount & { rx: RegExp })[] = [];
  for (const line of ingredients || []) {
    const p = parse(line); if (!p) continue;
    const keys = keysFor(p.name); if (!keys.length) continue;
    const rx = new RegExp('\\b(' + keys.flatMap(k => { const ws = k.split(' '); const lastForms = forms(ws.pop()!); return lastForms.map(lf => [...ws, lf].map(esc).join('\\s+')); }).join('|') + ')\\b(?!\\s+(?:water|pan|pot|stock|broth|cooking|liquid))', 'i');
    items.push({ q: p.q, unit: p.unit, rx });
  }
  const marks: { start: number; end: number; q: number; unit: string }[][] = steps.map(() => []);
  for (const it of items) {
    for (let i = 0; i < steps.length; i++) {
      const m = it.rx.exec(steps[i]); if (!m) continue;
      const end = m.index + m[0].length;
      // don't put two amounts at the same spot, or inside another ingredient's name
      if (marks[i].some(x => end > x.start && m.index < x.end)) continue;
      marks[i].push({ start: m.index, end, q: it.q, unit: it.unit });
      break;
    }
  }
  return steps.map((s, i) => {
    const ms = marks[i].sort((a, b) => a.end - b.end), parts: StepPart[] = []; let at = 0;
    for (const x of ms) { parts.push(s.slice(at, x.end), { q: x.q, unit: x.unit }); at = x.end; }
    parts.push(s.slice(at));
    return parts;
  });
}
/** an amount as the website shows it: ¼ ⅓ ½ ⅔ ¾ where close, whole numbers from 20 up */
export function fmtAmount(v: number) {
  const whole = Math.floor(v), frac = v - whole;
  const fr: [number, string][] = [[0, ''], [.25, '¼'], [1 / 3, '⅓'], [.5, '½'], [2 / 3, '⅔'], [.75, '¾'], [1, '']];
  if (v >= 20) return String(Math.round(v));
  let best = fr[0], d = 9; for (const f of fr) { const dd = Math.abs(frac - f[0]); if (dd < d) { d = dd; best = f; } }
  if (d < .04) { const w = whole + (best[0] === 1 ? 1 : 0); return (w ? String(w) : '') + best[1] || '0'; }
  return (Math.round(v * 10) / 10).toString();
}
