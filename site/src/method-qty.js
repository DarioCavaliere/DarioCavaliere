/* Amounts in the method: the first time a step mentions an ingredient, show its amount next to it
   ("mix the pecorino [150 g] with…"), so cooks don't have to scroll back up to the list.
   Shared by the app (pasted into index.html) and the website build (site/tools/build.mjs). */
const MQ_UNI = {"½":.5,"⅓":1/3,"⅔":2/3,"¼":.25,"¾":.75,"⅛":.125};
const MQ_UNIT = /^(kg|g|mg|ml|cl|dl|l|litres?|liters?|tsp|tbsp|teaspoons?|tablespoons?|cups?|oz|lbs?|pinch(?:es)?|cloves?|slices?|cans?|tins?|jars?|handfuls?|sprigs?|bunch(?:es)?|sticks?|knobs?|sheets?|pieces?|stalks?|heads?|fillets?|balls?|leaves|leaf|drops?|dashes|dash|splash|scoops?|bags?|packs?|packets?)\b\.?\s*(?:of\s+)?/i;
const MQ_DROP = new Set("fresh dried finely roughly thinly coarsely freshly grated chopped diced minced sliced crushed ground whole large small medium big extra virgin ripe cooked raw unsalted salted plain light dark good quality cold warm hot soft hard frozen peeled halved quartered toasted roasted smoked boiled beaten melted softened shredded torn day-old stale mixed baby young skinless boneless free-range organic sweet natural full-fat low-fat thick thin clear fine coarse a an the of about approx few some".split(" "));
const MQ_SKIP = new Set(["water", "salt", "pepper", "oil", "sauce", "stock", "juice", "zest", "powder", "seeds", "leaves", "flakes", "paste", "cream", "sugar", "flour", "milk", "butter", "cheese", "vinegar"]);
function mqParse(line){
  const m = String(line).match(/^\s*(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?)?\s*([½⅓⅔¼¾⅛])?(?:\s*[-–]\s*\d+(?:[.,]\d+)?)?(?=\s|$|[a-zA-Z])/);
  if (!m || (!m[1] && !m[2])) return null;
  let v = 0;
  if (m[1]){ const t = m[1].trim();
    if (/\s/.test(t)){ const [w, f] = t.split(/\s+/); const [a, b] = f.split("/"); v = +w + a / b; }
    else if (t.includes("/")){ const [a, b] = t.split("/"); v = a / b; }
    else v = parseFloat(t.replace(",", ".")); }
  if (m[2]) v += MQ_UNI[m[2]];
  if (!(v > 0)) return null;
  let rest = line.slice(m[0].length).replace(/^\s+/, ""), unit = "";
  const u = rest.match(MQ_UNIT);
  if (u){ unit = u[1]; rest = rest.slice(u[0].length); }
  return {q: v, unit, name: rest};
}
const mqEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/* word forms to look for: "peppercorns" also finds "peppercorn", "tomato" also "tomatoes" */
function mqForms(w){
  const f = new Set([w]);
  if (/ies$/.test(w)) f.add(w.slice(0, -3) + "y");
  else if (/(ch|sh|x|o)es$/.test(w)) f.add(w.slice(0, -2));
  else if (/[^s]s$/.test(w)) f.add(w.slice(0, -1));
  if (/y$/.test(w)) f.add(w.slice(0, -1) + "ies");
  else if (/(ch|sh|x|o)$/.test(w)) f.add(w + "es");
  else if (!/s$/.test(w)) f.add(w + "s");
  return [...f];
}
/* the names a step might use for an ingredient, most specific first */
function mqKeys(name){
  const keys = [];
  for (const alt of name.split(/[,(;]/)[0].split(/\s+(?:or|and)\s+|\//)){
    const words = alt.toLowerCase().replace(/[^a-zà-ÿ\s-]/g, " ").split(/\s+/).filter(w => w && !MQ_DROP.has(w));
    if (!words.length) continue;
    if (words.length > 1) keys.push(words.join(" "));
    const last = words[words.length - 1], first = words[0];
    if (words.length === 1 || !MQ_SKIP.has(last)) keys.push(last);
    if (words.length > 1 && first.length >= 5 && !MQ_SKIP.has(first)) keys.push(first);
  }
  // steps often say "the pasta" or "the rice" rather than the exact shape or variety
  if (/\b(spaghetti|spaghettoni|linguine|tonnarelli|tagliolini|tagliatelle|fettuccine|pappardelle|bucatini|penne|rigatoni|fusilli|paccheri|orecchiette|mezze maniche|farfalle|casarecce|trofie|maccheroni|ditalini|conchiglie|calamarata|gnocchi|vermicelli|pici)\b/i.test(name)) keys.push("pasta");
  if (/\b(carnaroli|arborio|vialone)\b/i.test(name)) keys.push("rice");
  return [...new Set(keys)].filter(k => k.length >= 3);
}
/* steps -> for each step, a list of parts: strings, and {q, unit} amounts placed right after the ingredient's name */
function mqAnnotate(steps, ingredients){
  const items = [];
  (ingredients || []).forEach(line => {
    const p = mqParse(line); if (!p) return;
    const keys = mqKeys(p.name); if (!keys.length) return;
    const rx = new RegExp("\\b(" + keys.flatMap(k => { const ws = k.split(" "); const lastForms = mqForms(ws.pop()); return lastForms.map(lf => [...ws, lf].map(mqEsc).join("\\s+")); }).join("|") + ")\\b(?!\\s+(?:water|pan|pot|stock|broth|cooking|liquid))", "i");
    items.push({q: p.q, unit: p.unit, rx});
  });
  const marks = steps.map(() => []);
  for (const it of items){
    for (let i = 0; i < steps.length; i++){
      const m = it.rx.exec(steps[i]); if (!m) continue;
      const end = m.index + m[0].length;
      // don't put two amounts at the same spot, or inside another ingredient's name
      if (marks[i].some(x => end > x.start && m.index < x.end)) continue;
      marks[i].push({start: m.index, end, q: it.q, unit: it.unit});
      break;
    }
  }
  return steps.map((s, i) => {
    const ms = marks[i].sort((a, b) => a.end - b.end), parts = []; let at = 0;
    for (const x of ms){ parts.push(s.slice(at, x.end), {q: x.q, unit: x.unit}); at = x.end; }
    parts.push(s.slice(at));
    return parts;
  });
}
function mqFmt(v){
  const whole = Math.floor(v), frac = v - whole;
  const fr = [[0, ""], [.25, "¼"], [1/3, "⅓"], [.5, "½"], [2/3, "⅔"], [.75, "¾"], [1, ""]];
  if (v >= 20) return String(Math.round(v));
  let best = fr[0], d = 9; for (const f of fr){ const dd = Math.abs(frac - f[0]); if (dd < d){ d = dd; best = f; } }
  if (d < .04){ const w = whole + (best[0] === 1 ? 1 : 0); return (w ? w : "") + best[1] || "0"; }
  return (Math.round(v * 10) / 10).toString();
}
/* one amount as HTML; data-q/data-u let the page rescale it when "Cooking for" changes */
const mqChip = (x, factor) => `<span class="mq" data-q="${x.q}" data-u="${String(x.unit).replace(/"/g, "")}">${mqFmt(x.q * (factor || 1))}${x.unit ? " " + x.unit : ""}</span>`;
