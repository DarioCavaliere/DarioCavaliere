// Builds the public Daddolo website into site/dist (no dependencies, Node 18+).
//   node site/tools/build.mjs            uses site/site.config.json
//   SITE_URL=https://example.com node site/tools/build.mjs   overrides the domain
// Then run:  python3 site/tools/make-images.py site/dist   to add the images and icons.
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, copyFileSync, existsSync } from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
// version stamps so browsers fetch the new stylesheet/script after every update instead of an old saved copy
const stamp = f => createHash("sha1").update(readFileSync(path.join(ROOT, "site/src", f))).digest("hex").slice(0, 8);
// version code for the official icons, so browsers fetch new ones instead of a cached old favicon
const ICON_V = (() => { const h = createHash("sha1"); for (const f of ["favicon.ico", "favicon-32.png", "apple-touch-icon.png", "icon-192.png", "icon-512.png"]) { const p = path.join(ROOT, "assets/icons", f); if (existsSync(p)) h.update(readFileSync(p)); } return h.digest("hex").slice(0, 8); })();
const CSS_V = stamp("site.css"), JS_V = stamp("recipe.js"), MENU_V = stamp("menu.js");
// amounts shown inside the method steps (same code the app uses)
const { mqAnnotate, mqChip } = new Function(readFileSync(path.join(ROOT, "site/src/method-qty.js"), "utf8") + ";return {mqAnnotate, mqChip};")();
const SITE = path.join(ROOT, "site");
const DIST = path.join(SITE, "dist");
const cfg = JSON.parse(readFileSync(path.join(SITE, "site.config.json"), "utf8"));
const BASE = ((process.env.SITE_URL || "").trim() || cfg.siteUrl).replace(/\/+$/, "");
const recipes = JSON.parse(readFileSync(path.join(SITE, "data/recipes.json"), "utf8"));
// "Good to know" questions and answers for some recipes (site/data/faqs.json, keyed by recipe id)
// cuisine for search engines when a recipe has no kitchen (site/data/recipe-cuisines.json); boards and categories are unaffected
const CUISINES = existsSync(path.join(SITE, "data/recipe-cuisines.json")) ? JSON.parse(readFileSync(path.join(SITE, "data/recipe-cuisines.json"), "utf8")) : {};
// per-recipe leftover notes, used in the app at / once approved (site/data/storage-notes.json)
const NOTES = existsSync(path.join(SITE, "data/storage-notes.json")) ? JSON.parse(readFileSync(path.join(SITE, "data/storage-notes.json"), "utf8")) : {};
// a personal tip for a recipe (site/data/personal-tips.json, keyed by recipe id); the box only shows when there is text
const TIPS = existsSync(path.join(SITE, "data/personal-tips.json")) ? JSON.parse(readFileSync(path.join(SITE, "data/personal-tips.json"), "utf8")) : {};
// guides written by the owner: the page body is site/data/guides/<slug>.html; "recipes" get a link to the guide
const GUIDES = [
  { slug: "fresh-pasta", published: "2026-12-20", title: "How I make fresh pasta", description: "How I make fresh egg pasta for tagliatelle at home: the dough, kneading, resting, rolling with a pasta machine, cutting and cooking.",
    lede: "There's something quite satisfying about making pasta from scratch. It doesn't require much: just eggs, flour, a bit of patience and, ideally, a pasta machine. Once you've done it a couple of times, the whole process becomes pretty straightforward.\n\nThis is the dough I use for homemade tagliatelle. The quantities below make enough for 4 people.",
    recipes: ["i-tagliatelle"], ask: "Making the pasta yourself?" },
  { slug: "risotto", published: "2026-12-30", title: "How to make a good risotto", description: "How to make a creamy risotto at home: choosing the rice, hot stock, toasting the grains, adding the stock a ladle at a time, and the final mantecatura with butter and cheese.",
    lede: "A good risotto isn't difficult, but it does follow a few rules. The rice has to be toasted, the stock has to be hot, and the butter and cheese go in at the very end, off the heat.\n\nThis guide walks through each step, and the same method works for every risotto on Daddolo, from a simple saffron risotto to pumpkin or seafood.",
    recipes: ["h-milanese", "s-zucca", "r-risotto-hokkaido", "r-risotto-pomodorini", "r-risotto-arancia"], ask: "Want it extra creamy?" },
  { slug: "ramen", published: "2026-12-30", title: "How to make ramen at home", description: "How to make ramen at home: the broth, the tare, the aroma oil, the noodles and the toppings, and how shio, shoyu, miso, tonkotsu, tsukemen and mazesoba differ.",
    lede: "Ramen looks complicated, but every bowl is built from the same five parts: broth, tare, aroma oil, noodles and toppings. Once you know what each one does, you can make a very good bowl at home, often in under an hour.\n\nThis guide explains each part and how the different styles on Daddolo use them.",
    recipes: ["j-shio", "j-shoyu", "j-miso", "j-tonkotsu", "j-mayu", "j-veg-miso", "j-vegan-shoyu", "j-vegan-tantan", "j-tantanmen", "j-tsukemen", "j-mazesoba", "j-hiyashi", "m-birria-ramen"], ask: "New to ramen at home?" },
  { slug: "gnocchi", published: "2026-12-30", title: "How to make homemade gnocchi", description: "How to make soft homemade potato gnocchi: the right potatoes, how much flour to use, shaping, cooking and freezing them, plus quick ricotta gnocchi.",
    lede: "Homemade gnocchi need only potatoes, flour and a little salt. The secret is in the details: the right potatoes, as little flour as possible and a light hand, so they come out soft rather than heavy.\n\nThis guide covers classic potato gnocchi step by step, and ends with ricotta gnocchi, a quicker version without potatoes.",
    recipes: ["i-sorrentina", "r-gnocchi-ricotta"], ask: "Making the gnocchi yourself?" },
  { slug: "leftovers", published: "2026-12-30", title: "Cooking with leftovers", description: "How to use up leftovers: stale bread for panzanella and meatballs, Christmas pandoro and torrone in desserts, and cooked rice for arancini and supplì.",
    lede: "Some of the best Italian dishes were born to use up what was left: stale bread, the last of the Christmas sweets, rice cooked the day before. Far from being second best, these dishes often work better with leftovers than with fresh ingredients.\n\nHere's how to use them, with the recipes on Daddolo that make the most of each one.",
    recipes: ["i-panzanella", "r-panzanella-fagioli", "i-polpette", "r-cheesecake-pandoro", "r-tortino", "i-arancini", "i-suppli"], ask: "Got leftovers to use up?" }
].filter(g => existsSync(path.join(SITE, `data/guides/${g.slug}.html`)));
// each guide's colours: the icon in the home page list, and the button of the guide box on its recipe pages
GUIDES.forEach((g, i) => { g.icon = ["#ffc27a", "#d8f26e", "#f6b2ef", "#a6d6f5", "#f2765c"][i % 5]; g.btn = ["white", "lime", "coral"][i % 3]; });
const GB_BOOK = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 21.5V5.5M8 7h8M8 11h6"/></svg>`;
const GB_ARROW = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
// the box under the ingredients on a recipe page that belongs to a guide
const guideBox = r => GUIDES.filter(g => g.recipes.includes(r.id)).map(g => `<aside class="guide-box" aria-label="Daddolo guide"><p class="gb-ey">${GB_BOOK}Daddolo guide</p><p class="gb-q">${esc(g.ask)}</p><p class="gb-t">${esc(g.title)}</p><a class="gb-btn gb-${g.btn}" href="/guides/${g.slug}/" aria-label="Read the guide: ${esc(g.title)}">Read the guide ${GB_ARROW}</a></aside>`).join("");
// a short version for each recipe photo, from the photo files themselves: a new photo gets a new address, so browsers
// and Cloudflare don't keep showing the old one (photos are cached for 30 days)
// kitchen, diet and course pages at /recipes/<slug>/ (texts in site/data/hubs.json)
const HUBS = existsSync(path.join(SITE, "data/hubs.json")) ? JSON.parse(readFileSync(path.join(SITE, "data/hubs.json"), "utf8")).hubs : [];
const inHub = (h, r) => h.type === "kitchen" ? (r.kitchen || "") === h.key : h.type === "category" ? r.category === h.key
  : h.key === "fish" ? (r.tags || []).includes("fish") : h.key === "Vegan" ? r.diet === "Vegan" : !!(r.vegetarian || r.diet === "Vegetarian" || r.diet === "Vegan");
const hubFor = k => HUBS.find(h => h.type === "kitchen" && h.key === (k || ""));
const kitchenHref = k => hubFor(k) ? `/recipes/${hubFor(k).slug}/` : `/recipes/#${kitchenSlug(k)}`;
// recipes are credited to Dario; the date is the day each recipe was added (older ones: the day the site opened)
const AUTHOR = { "@type": "Person", name: cfg.author || "Dario C.", url: BASE + "/about/" };
// clearer Google titles for some recipes (site/data/seo-titles.json), used once approved
const SEO = (f => existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : {})(path.join(SITE, "data/seo-titles.json"));
const seoTitle = r => { const t = SEO.approved && SEO.titles?.[r.id]; if (!t) return `${r.title} recipe – ${cfg.siteName}`;
  const base = /\brecipe\b/i.test(t) ? t : `${t} recipe`;   // a title can carry "recipe" itself, e.g. "Easy shakshuka recipe (…)"
  const full = `${base} – ${cfg.siteName}`; return full.length <= 62 ? full : base; };
const seoDesc = r => { const d = SEO.approved && SEO.descriptions?.[r.id]; return d ? d.replace("{time}", fmtTime(r.time)).replace("{serves}", r.serves) : ""; };
const PV = Object.fromEntries(recipes.filter(r => r.photo).map(r => { const h = createHash("md5");
  for (const f of [`${r.id}-original.jpg`, `${r.id}-wide.webp`, `${r.id}.webp`]) { const fp = path.join(ROOT, "assets/food", f); if (existsSync(fp)) h.update(readFileSync(fp)); }
  return [r.id, h.digest("hex").slice(0, 8)]; }));
const pv = id => PV[id] ? `?v=${PV[id]}` : "";
const FAQS = existsSync(path.join(SITE, "data/faqs.json")) ? JSON.parse(readFileSync(path.join(SITE, "data/faqs.json"), "utf8")) : {};
const today = new Date().toISOString().slice(0, 10);

/* ---------- helpers ---------- */
// "Personal tip" box: paragraphs separated by blank lines; nothing is shown when there is no text for the recipe
const tipBox = id => { const t = String(TIPS[id] || "").trim(); return t ? `<aside class="tip-box"><h3>Personal tip</h3>${t.split(/\n\s*\n/).map(p => `<p>${esc(p.trim())}</p>`).join("")}</aside>` : ""; };
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const slugify = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, " and ").replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
const iso = m => { m = Math.max(0, Math.round(m)); const h = Math.floor(m / 60), r = m % 60; return "PT" + (h ? h + "H" : "") + (r || !h ? r + "M" : ""); };
const fmtTime = m => m < 60 ? m + " min" : `${Math.floor(m / 60)} h${m % 60 ? " " + (m % 60) + " min" : ""}`;
const abs = p => BASE + p;
/* fonts come from daddolo.com itself: swap the Google Fonts links (in the app and the page template) for our own stylesheet */
const FONTS_LINK = () => `<link rel="preload" href="/fonts/poppins-400.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="stylesheet" href="/fonts/fonts.css?v=${stamp("fonts/fonts.css")}">\n`;
const selfFonts = html => { let done = false;
  return html.replace(/<link rel="preconnect" href="https:\/\/fonts\.(googleapis|gstatic)\.com"[^>]*>\n?/g, "")
    .replace(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com\/[^"]*">\n?/g, () => done ? "" : (done = true, FONTS_LINK())); };
const write = (rel, content) => { const f = path.join(DIST, rel); mkdirSync(path.dirname(f), { recursive: true }); writeFileSync(f, rel.endsWith(".html") ? selfFonts(content) : content); };
const clip = (s, n) => (s = String(s || "").replace(/\s+/g, " ").trim()).length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : s;

const seen = new Set();
for (const r of recipes){
  let s = r.slug || slugify(r.title), i = 2; while (seen.has(s)) s = `${r.slug || slugify(r.title)}-${i++}`;
  seen.add(s); r.slug = s; r.url = `/recipes/${s}/`;
}
const ALG = {Gluten:"gluten",Dairy:"milk",Egg:"egg",Nuts:"treenuts",Peanuts:"peanut",Soy:"soy",Fish:"fish",Crustaceans:"crustaceans",Molluscs:"molluscs",Sesame:"sesame",Celery:"celery",Mustard:"mustard",Sulphites:"sulphites",Lupin:"lupin"};
const KITCHEN_ORDER = ["Italian", "Japanese", "Mexican", "Indian", "Middle Eastern", ""];
// list of recipes for site/tools/make-pins.py (Pinterest images); kept outside dist so it isn't published
writeFileSync(path.join(ROOT, "site/.pins.json"), JSON.stringify(recipes.map(r => ({id: r.id, slug: r.slug, url: r.url, title: r.title, summary: r.summary, time: r.time, serves: r.serves, kitchen: r.kitchen || "", category: r.category, course: r.course || "", vegetarian: !!r.vegetarian, diet: r.diet || "", kcal: r.kcal || 0, ingredients: (r.ingredients || []).length, ing: r.ingredients || [], steps: r.steps || [], keep: r.keep || ""})), null, 1));
/* old domains (and the bare domain) send visitors to the same page on the main address. Cloudflare redirect rules
   do this properly with a 301; this is the fallback until they're in place. */
const MAIN_HOST = new URL(BASE).hostname;
const moveScript = () => `<script>(function(){var h=location.hostname;if(h!==${JSON.stringify(MAIN_HOST)}&&/(^|\\.)(${[...(cfg.oldDomains || []).map(d => d.replace(/^www\./, "")), MAIN_HOST.replace(/^www\./, "")].filter((v, i, a) => a.indexOf(v) === i).map(d => d.replace(/\./g, "\\.")).join("|")})$/.test(h))location.replace("https://${MAIN_HOST}"+location.pathname+location.search+location.hash)})()</script>\n`;
/* Google AdSense: only when a publisher ID is set; manual ad units in two fixed places on recipe pages, nothing else */
const AD = cfg.adsense || {}, AD_CLIENT = /^ca-pub-\d+$/.test(AD.client || "") ? AD.client : "";
const adHead = () => AD_CLIENT ? `<meta name="google-adsense-account" content="${AD_CLIENT}">\n<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${AD_CLIENT}" crossorigin="anonymous"></script>\n` : "";
// side ads: one vertical unit on each side of the page, only on wide screens (never on phones or tablets).
// 160 x 600 from 1540px wide, 300 x 600 from 1820px; added by script so no ad is requested where it can't fit.
const adRails = () => { const slot = AD_CLIENT && AD.slots && AD.slots.side; if (!slot || !/^\d+$/.test(slot)) return "";
  return `<script>(function(){var w=innerWidth,h=innerHeight;if(w<1540||h<720)return;var rw=w>=1820?300:160,css=document.createElement("style");
css.textContent=".ad-rail{position:fixed;top:96px;z-index:5;width:"+rw+"px;text-align:center}.ad-rail .ad-l{display:block;margin-bottom:6px;font:600 .68rem/1.2 Poppins,system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;opacity:.7}.ad-rail-l{left:calc((100vw - 1120px)/2 - "+(rw+32)+"px)}.ad-rail-r{right:calc((100vw - 1120px)/2 - "+(rw+32)+"px)}@media (max-width:1539px),(max-height:719px){.ad-rail{display:none}}";
document.head.appendChild(css);["l","r"].forEach(function(s){var a=document.createElement("aside");a.className="ad-rail ad-rail-"+s;a.setAttribute("aria-label","Advertisement");
a.innerHTML='<span class="ad-l">Advertisement</span><ins class="adsbygoogle" style="display:inline-block;width:'+rw+'px;height:600px" data-ad-client="${AD_CLIENT}" data-ad-slot="${slot}"></ins>';
document.body.appendChild(a);(window.adsbygoogle=window.adsbygoogle||[]).push({});});})();</script>`; };
const adUnit = name => { const slot = AD_CLIENT && AD.slots && AD.slots[name]; if (!slot || !/^\d+$/.test(slot)) return "";
  return `<aside class="ad" aria-label="Advertisement"><span class="ad-l">Advertisement</span><ins class="adsbygoogle" style="display:block" data-ad-client="${AD_CLIENT}" data-ad-slot="${slot}" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle = window.adsbygoogle || []).push({});</script></aside>`; };
const kitchenSlug = k => k ? slugify(k) : "everyday";
const kitchenLabel = k => k || "Everyday";

/* ---------- shared head ---------- */
function head({ title, description, url, image, imageAlt, type = "website", extra = "" }){
  return `<!doctype html>
<html lang="${cfg.language}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<script>/* the light/dark choice made with the moon/sun button on the home page, applied before the first paint */try{var t=localStorage.getItem("dado-theme");if(t==="dark"||t==="light")document.documentElement.setAttribute("data-theme",t)}catch(e){}</script>
${moveScript()}${adHead()}${cfg.pinterestVerify ? `<meta name="p:domain_verify" content="${cfg.pinterestVerify}">\n` : ""}<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(abs(url))}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta name="theme-color" content="#a48cf4">
<meta name="apple-itunes-app" content="app-id=6845081588">
<meta property="og:site_name" content="${esc(cfg.siteName)}">
<meta property="og:locale" content="${esc(cfg.locale)}">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(abs(url))}">
<meta property="og:image" content="${esc(abs(image))}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(imageAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${esc(abs(image))}">
<link rel="icon" href="/favicon.ico?v=${ICON_V}" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png?v=${ICON_V}">
<link rel="apple-touch-icon" href="/apple-touch-icon.png?v=${ICON_V}">
<link rel="manifest" href="/site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Unbounded:wght@700;800&family=Poppins:wght@400;500;600&display=swap">
<link rel="stylesheet" href="/css/site.css?v=${CSS_V}">
${extra}</head>`;
}
const topbar = () => `<header class="top"><a class="brand" href="/"><img src="/img/logo.png" alt="${esc(cfg.siteName)}" width="209" height="78"><span>${esc(cfg.tagline)}</span></a>
<form class="search" role="search" action="/" method="get"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input name="q" type="search" placeholder="Search recipes or ingredients" aria-label="Search recipes" autocomplete="off" enterkeyhint="search" maxlength="80"><div class="sugg" id="sugg" role="listbox" hidden></div></form>
<nav class="nav"><a href="/recipes/">All recipes</a><a href="/#fridge">What's in your kitchen?</a><a class="pill" href="/#list">Shopping list</a></nav></header>`;
const footer = () => `<footer class="foot"><p><a href="/">${esc(cfg.siteName)}</a> · ${esc(cfg.tagline)} · <a href="/recipes/">All recipes</a> · ${GUIDES.length ? `<a href="/guides/">Guides</a> · ` : ""}<a href="/about/">About</a> · <a href="/contact/">Contact</a> · <a href="/privacy/">Privacy</a> · <a href="/terms/">Terms</a></p>
<div class="fine">
    <p><b>Good to know.</b> Recipes on Daddolo are for general information and home cooking only. Calories, diet labels (vegetarian, vegan, healthy) and allergen icons are worked out automatically from the ingredient list and are estimates, not guarantees. If you have a food allergy, intolerance or a medical or dietary condition, always check product labels and ask a doctor or dietitian before relying on a recipe. Cooking times and temperatures vary between ovens and hobs; make sure food, especially meat, fish and eggs, is cooked safely. Unless they're real photos of the dish, food images are visual representations of the recipe; actual results may vary depending on ingredients, preparation and presentation.</p>
    <p>© ${Math.max(2026, new Date().getFullYear())} Daddolo · daddolo.com. All rights reserved. Unless stated otherwise, the recipes, text, photos and logo on this site belong to Daddolo and may not be copied or republished without permission. You're welcome to share links to any recipe.</p>
  </div>
</footer>
<script>window.DADO_FIREBASE=${cfg.firebase ? JSON.stringify(cfg.firebase) : "null"};</script>
<script src="/js/menu.js?v=${MENU_V}" defer></script>`;
const ld = obj => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>\n`;

/* ---------- recipe pages ---------- */
function related(r){
  const same = recipes.filter(x => x.id !== r.id && x.kitchen === r.kitchen);
  const close = same.filter(x => x.category === r.category);
  return [...close, ...same.filter(x => x.category !== r.category)].slice(0, 4);
}
function recipePage(r){
  const title = seoTitle(r);
  const desc = clip(seoDesc(r) || `${r.summary} Ready in ${fmtTime(r.time)}, serves ${r.serves}.`, 158);
  const og = r.photo ? `/img/og/${r.id}.jpg${pv(r.id)}` : `/img/og/${cfg.homeImage}.jpg`;
  const kSlug = kitchenSlug(r.kitchen);
  const diet = r.diet === "Vegan" ? ["https://schema.org/VeganDiet", "https://schema.org/VegetarianDiet"] : (r.diet === "Vegetarian" || r.vegetarian) ? ["https://schema.org/VegetarianDiet"] : undefined;
  const schema = {
    "@context": "https://schema.org", "@type": "Recipe",
    name: r.title, description: r.summary, url: abs(r.url),
    image: r.photo ? [abs(`/img/1x1/${r.id}.webp${pv(r.id)}`), abs(`/img/4x3/${r.id}.webp${pv(r.id)}`), abs(og)] : [abs("/icon-512.png")],
    author: AUTHOR,
    publisher: { "@type": "Organization", name: cfg.siteName, logo: { "@type": "ImageObject", url: abs("/icon-512.png") } },
    datePublished: r.added || cfg.published,
    totalTime: iso(r.time), recipeYield: [String(r.serves), `${r.serves} servings`],
    recipeCategory: r.category, recipeCuisine: r.kitchen || CUISINES[r.id] || undefined,
    keywords: [...new Map([r.kitchen, r.course, r.category, r.diet, r.spicy ? "spicy" : "", r.vegetarian ? "vegetarian" : ""].filter(Boolean).map(k => [k.toLowerCase(), k])).values()].join(", "),
    recipeIngredient: r.ingredients,
    recipeInstructions: r.steps.map((t, i) => ({ "@type": "HowToStep", position: i + 1, name: `Step ${i + 1}`, text: t, url: abs(`${r.url}#step-${i + 1}`) })),
    nutrition: r.kcal ? { "@type": "NutritionInformation", calories: `${r.kcal} calories`, servingSize: "1 serving" } : undefined,
    suitableForDiet: diet
  };
  const crumbs = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: cfg.siteName, item: BASE + "/" },
    { "@type": "ListItem", position: 2, name: "Recipes", item: abs("/recipes/") },
    { "@type": "ListItem", position: 3, name: `${kitchenLabel(r.kitchen)} recipes`, item: abs(kitchenHref(r.kitchen)) },
    { "@type": "ListItem", position: 4, name: r.title, item: abs(r.url) } ] };
  const facts = [["Time", fmtTime(r.time)], ["Serves", r.serves], r.kcal && ["Calories", `≈ ${r.kcal} kcal per serving`], r.kitchen && ["Kitchen", r.kitchen], r.course && ["Course", r.course], r.diet && ["Diet", r.diet]].filter(Boolean);
  const tags = [r.spicy && "Spicy", (r.diet === "Vegan" && "Vegan") || (r.vegetarian && "Vegetarian")].filter(Boolean);
  return head({ title, description: desc, url: r.url, image: og, imageAlt: `${r.title}, served`, type: "article",
      extra: ld(schema) + ld(crumbs) + (FAQS[r.id] ? ld({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQS[r.id].map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }) : "") + `<meta property="article:section" content="${esc(kitchenLabel(r.kitchen))} recipes">\n` }) + `
<body>
<div class="wrap">
${topbar()}
<nav class="crumbs" aria-label="Breadcrumb"><a href="/">${esc(cfg.siteName)}</a> › <a href="/recipes/">Recipes</a> › <a href="${kitchenHref(r.kitchen)}">${esc(kitchenLabel(r.kitchen))}</a> › <span aria-current="page">${esc(r.title)}</span></nav>
<main class="recipe">
  ${r.photo ? `<figure class="hero"><img src="/assets/food/${r.id}-wide.webp${pv(r.id)}" data-pin-media="${esc(abs(`/img/pins-card/${r.slug}.jpg${pv(r.id)}`))}" data-pin-description="${esc(r.title)}: easy recipe card on ${esc(cfg.siteName)}" alt="${esc(r.title)}" width="1200" height="670" fetchpriority="high"></figure>` : `<figure class="hero hero-ph"><img src="/img/logo.png" alt="Daddolo logo" width="300" height="195"><figcaption>Photo coming soon</figcaption></figure>`}
  <header class="rhead">
    <p class="eyebrow">${esc([r.course || r.category, r.kitchen].filter(Boolean).join(" · "))}</p>
    <div class="title-row"><h1>${esc(r.title)}</h1><button class="fav" type="button" id="favBtn" data-id="${esc(r.id)}" aria-pressed="false" aria-label="Save ${esc(r.title)} to favourites"><svg viewBox="0 0 24 24" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.6 4.5 7.1 4.5c2 0 3.4 1.1 4.9 2.9 1.5-1.8 2.9-2.9 4.9-2.9 3.5 0 5.7 3.4 4.4 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg></button></div>
    <p class="lede">${esc(r.summary)}</p>
    ${tags.length || r.allergens.length ? `<p class="tags">${tags.map(t => `<span class="tag">${esc(t)}</span>`).join("")}${r.allergens.length ? `<span class="alg-h">Contains</span>${r.allergens.map(a => `<span class="tag soft alg">${ALG[a] ? `<img src="/img/allergens/${ALG[a]}.png" alt="${esc(a)} allergen icon" width="24" height="24"><span aria-hidden="true">${esc(a)}</span>` : esc(a)}</span>`).join("")}` : ""}</p>` : ""}
    <dl class="facts">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
    <div class="actions"><button class="btn primary" type="button" id="addList" data-id="${esc(r.id)}" data-serves="${r.serves}">Add to shopping list</button><a class="btn" href="/#list" id="viewList" hidden>Open your list</a><button class="btn" type="button" id="shareIt" data-url="${esc(abs(r.url))}" data-title="${esc(r.title)}">Share recipe</button><a class="btn pin-save" href="https://www.pinterest.com/pin/create/button/?url=${encodeURIComponent(abs(r.url))}&media=${encodeURIComponent(abs(`/img/pins-card/${r.slug}.jpg`))}&description=${encodeURIComponent(`${r.title}: easy recipe card on ${cfg.siteName}`)}" target="_blank" rel="noopener" aria-label="Save ${esc(r.title)} on Pinterest"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#e60023" d="M12 1.5a10.5 10.5 0 0 0-3.83 20.28c-.09-.86-.17-2.18.04-3.12l1.22-5.17s-.31-.62-.31-1.54c0-1.44.84-2.52 1.88-2.52.89 0 1.32.67 1.32 1.47 0 .9-.57 2.24-.86 3.48-.25 1.04.52 1.89 1.55 1.89 1.86 0 3.29-1.96 3.29-4.79 0-2.5-1.8-4.26-4.37-4.26-2.98 0-4.73 2.24-4.73 4.55 0 .9.35 1.87.78 2.4.09.1.1.19.07.3l-.29 1.18c-.05.19-.15.23-.35.14-1.31-.61-2.13-2.52-2.13-4.06 0-3.3 2.4-6.34 6.93-6.34 3.63 0 6.46 2.59 6.46 6.06 0 3.61-2.28 6.52-5.44 6.52-1.06 0-2.06-.55-2.4-1.21l-.65 2.49c-.24.91-.88 2.05-1.31 2.75A10.5 10.5 0 1 0 12 1.5z"/></svg>Save</a></div>
    <p class="msg" id="msg" role="status"></p>
  </header>
  <div class="cols">
    <div class="ing-col">
    <section class="panel ingredients" aria-labelledby="ing-h"><h2 id="ing-h">Ingredients</h2><div class="scale" data-base="${r.serves}">Cooking for <button type="button" id="minus" aria-label="Fewer servings">−</button><output id="servesOut" aria-live="polite">${r.serves}</output><button type="button" id="plus" aria-label="More servings">+</button></div>
      <ul class="ing">${r.ingredients.map(i => `<li><label><input type="checkbox"><span data-line="${esc(i)}">${esc(i)}</span></label></li>`).join("")}</ul></section>
    ${guideBox(r)}</div>
    <section class="method" aria-labelledby="m-h"><h2 id="m-h">Method</h2>
      <ol>${mqAnnotate(r.steps, r.ingredients).map((parts, i) => `<li id="step-${i + 1}"><span class="step-n">Step ${i + 1}</span><p>${parts.map(x => typeof x === "string" ? esc(x) : mqChip(x)).join("")}</p></li>`).join("")}</ol>
      ${tipBox(r.id)}
      <aside class="keep"><h3>Keeping leftovers</h3><p>${esc(r.keep)}</p></aside>
      ${r.realPhoto ? "" : `<p class="img-note">Food images are visual representations of the recipe. Actual results may vary depending on ingredients, preparation and presentation.</p>`}
    </section>
  </div>
  ${FAQS[r.id] ? `<section class="panel faq" aria-labelledby="faq-h"><h2 id="faq-h">Good to know</h2>${FAQS[r.id].map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>` : ""}
  ${adUnit("afterRecipe")}
  <section class="more" aria-labelledby="more-h"><h2 id="more-h">More ${esc(kitchenLabel(r.kitchen).toLowerCase())} recipes</h2>
    <div class="grid">${related(r).map(card).join("")}</div>
    ${adUnit("moreRecipes")}
    <p><a class="btn" href="${kitchenHref(r.kitchen)}">See all ${esc(kitchenLabel(r.kitchen).toLowerCase())} recipes</a></p></section>
</main>
${footer()}
</div>
${adRails()}
<script src="/js/recipe.js?v=${JS_V}" defer></script>
</body>
</html>
`;
}
const HEART_SVG = `<svg viewBox="0 0 24 24" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.6 4.5 7.1 4.5c2 0 3.4 1.1 4.9 2.9 1.5-1.8 2.9-2.9 4.9-2.9 3.5 0 5.7 3.4 4.4 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg>`;
const SHARE_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3.5M7.5 8 12 3.5 16.5 8"/><path d="M5 12.5v6A2 2 0 0 0 7 20.5h10a2 2 0 0 0 2-2v-6"/></svg>`;
const card = r => `<div class="card-wrap"><button class="cfav" type="button" data-fav="${esc(r.id)}" aria-pressed="false" aria-label="Save ${esc(r.title)} to favourites">${HEART_SVG}</button><button class="cfav cshare" type="button" data-url="${esc(abs(r.url))}" data-title="${esc(r.title)}" aria-label="Share ${esc(r.title)}">${SHARE_SVG}</button><a class="card" href="${r.url}"><span class="c-photo"><img src="${r.photo ? `/assets/food/${r.id}-wide.webp${pv(r.id)}` : "/img/placeholder.png"}" alt="${esc(r.title)}" width="1200" height="670" loading="lazy"></span><span class="c-eb">${esc([r.category, r.kitchen].filter(Boolean).join(" · "))}</span><span class="ct">${esc(r.title)}</span>${r.summary ? `<span class="cs">${esc(r.summary)}</span>` : ""}<span class="cm"><span>${esc(fmtTime(r.time))}</span><span>serves ${r.serves}</span>${r.kcal ? `<span>≈ ${r.kcal} kcal</span>` : ""}</span></a></div>`;

/* ---------- recipes index ---------- */
function recipesIndex(){
  const groups = KITCHEN_ORDER.map(k => [k, recipes.filter(r => (r.kitchen || "") === k).sort((a, b) => a.title.localeCompare(b.title))]).filter(([, l]) => l.length);
  const list = { "@context": "https://schema.org", "@type": "ItemList", itemListElement: recipes.map((r, i) => ({ "@type": "ListItem", position: i + 1, url: abs(r.url) })) };
  return head({ title: `All recipes – ${cfg.siteName}`, description: clip(`All ${recipes.length} ${cfg.siteName} recipes by kitchen: ${groups.map(([k, l]) => `${kitchenLabel(k)} (${l.length})`).join(", ")}.`, 158),
      url: "/recipes/", image: `/img/og/${cfg.shareImage || cfg.homeImage}.jpg`, imageAlt: `${cfg.siteName} recipes`, extra: ld(list) }) + `
<body>
<div class="wrap">
${topbar()}
<main class="index">
  <header class="rhead"><p class="eyebrow">${recipes.length} recipes</p><h1>All recipes</h1><p class="lede">${esc(cfg.description)}</p>
  <p class="jump">${groups.map(([k, l]) => `<a class="tag" href="${kitchenHref(k)}">${esc(kitchenLabel(k))} · ${l.length}</a>`).join("")}</p>
  ${hubNav()}</header>
  ${groups.map(([k, l]) => `<section class="more" id="${kitchenSlug(k)}"><h2><a href="${kitchenHref(k)}">${esc(kitchenLabel(k))} recipes</a></h2><div class="grid">${l.map(card).join("")}</div></section>`).join("\n  ")}
</main>
${footer()}
</div>
</body>
</html>
`;
}

/* ---------- kitchen, diet and course pages ---------- */
function hubNav(skip){
  const row = (label, type) => `<p class="hub-nav"><span>${label}</span>${HUBS.filter(h => h.type === type && h.slug !== skip && recipes.some(r => inHub(h, r))).map(h => `<a class="tag" href="/recipes/${h.slug}/">${esc(h.name)}</a>`).join("")}</p>`;
  return row("Kitchens", "kitchen") + row("Diets", "diet") + row("Courses", "category");
}
function hubPage(h){
  const list = recipes.filter(r => inHub(h, r)).sort((a, b) => a.title.localeCompare(b.title));
  const url = `/recipes/${h.slug}/`;
  const crumbs = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: cfg.siteName, item: BASE + "/" },
    { "@type": "ListItem", position: 2, name: "Recipes", item: abs("/recipes/") },
    { "@type": "ListItem", position: 3, name: h.title, item: abs(url) } ] };
  const page = { "@context": "https://schema.org", "@type": "CollectionPage", name: h.title, description: h.description, url: abs(url),
    mainEntity: { "@type": "ItemList", itemListElement: list.map((r, i) => ({ "@type": "ListItem", position: i + 1, url: abs(r.url) })) } };
  const img = list.find(r => r.photo);
  return head({ title: `${h.title} – ${cfg.siteName}`, description: clip(h.description, 158), url, image: img ? `/img/og/${img.id}.jpg${pv(img.id)}` : `/img/og/${cfg.shareImage || cfg.homeImage}.jpg`, imageAlt: h.title, extra: ld(page) + ld(crumbs) }) + `
<body>
<div class="wrap">
${topbar()}
<nav class="crumbs" aria-label="Breadcrumb"><a href="/">${esc(cfg.siteName)}</a> › <a href="/recipes/">Recipes</a> › <span aria-current="page">${esc(h.name)}</span></nav>
<main class="index">
  <header class="rhead"><p class="eyebrow">${h.type === "kitchen" ? "Kitchen" : h.type === "diet" ? "Diet" : "Course"}</p><h1>${esc(h.title)}</h1><p class="lede">${esc(h.intro)}</p>
  ${hubNav(h.slug)}</header>
  <section class="more"><div class="grid">${list.map(card).join("")}</div></section>
</main>
${footer()}
</div>
</body>
</html>
`;
}

/* ---------- the app at / ---------- */
function appPage(){
  let app = readFileSync(path.join(ROOT, "index.html"), "utf8");
  app = app.replace(/"([\w-]+)": \{src:"assets\/food\/\1\.webp"/g, (m, id) => PV[id] ? `"${id}": {v:"${PV[id]}", src:"assets/food/${id}.webp?v=${PV[id]}"` : m);
  const tips = Object.fromEntries(Object.entries(TIPS).filter(([k, v]) => !k.startsWith("_") && String(v).trim()));
  app = app.replace("const PERSONAL_TIPS = {};", () => `const PERSONAL_TIPS = ${JSON.stringify(tips)};`)
    .replace("const GUIDE_LINKS = {};", () => `const GUIDE_LINKS = ${JSON.stringify(Object.fromEntries(GUIDES.flatMap(g => g.recipes.map(id => [id, { url: `/guides/${g.slug}/`, title: g.title.charAt(0).toLowerCase() + g.title.slice(1), ask: g.ask, full: g.title, btn: g.btn }]))))};`)
    .replace("const GUIDE_LIST = [];", () => `const GUIDE_LIST = ${JSON.stringify(GUIDES.map(g => ({ url: `/guides/${g.slug}/`, title: g.title, ask: g.ask, icon: g.icon })))};`);
  if (NOTES.approved) app = app.replace("const STORAGE_NOTES = {};", () => `const STORAGE_NOTES = ${JSON.stringify(NOTES.notes || {})};`);
  const urls = Object.fromEntries(recipes.map(r => [r.id, r.url]));
  const site = { "@context": "https://schema.org", "@type": "WebSite", name: cfg.siteName, url: BASE + "/", description: cfg.description };
  const org = { "@context": "https://schema.org", "@type": "Organization", name: cfg.siteName, url: BASE + "/", logo: abs("/icon-512.png") };
  const h = head({ title: `${cfg.siteName} – Easy Recipes for Every Taste & Mood`, description: cfg.description, url: "/", image: `/img/og/${cfg.shareImage || cfg.homeImage}.jpg`, imageAlt: `${cfg.siteName}: ${cfg.tagline}`,
      extra: ld(site) + ld(org) + `<script>window.DADO_PUBLIC=true;${cfg.contactEndpoint ? `window.DADO_CONTACT=${JSON.stringify(cfg.contactEndpoint)};` : ""}${cfg.firebase ? `window.DADO_FIREBASE=${JSON.stringify(cfg.firebase)};` : ""}window.DADO_URLS=${JSON.stringify(urls)};</script>\n` })
    .replace(/<link rel="stylesheet" href="\/css\/site.css[^"]*">\n/, "")
    .replace(/<\/head>$/, "");
  // the app file starts with its own <title>, description and og:title; drop those so the built ones win
  app = app.replace(/^\s*<title>[\s\S]*?<\/title>\s*/, "").replace(/<meta name="description"[^>]*>\s*/, "").replace(/<meta property="og:title"[^>]*>\s*/, "");
  if (!app.includes('<section class="hero" id="hero"')) throw new Error("App layout changed: cannot find where the body starts");
  return h + app.replace('<section class="hero" id="hero"', '</head>\n<body>\n<section class="hero" id="hero"') + "\n" + adRails() + "\n</body>\n</html>\n";
}

/* ---------- privacy policy ---------- */
function privacyPage(){
  const mail = cfg.contactEmail || "", upd = "9 December 2026";
  const S = (h, body) => `<section class="panel legal"><h2>${h}</h2>${body}</section>`;
  return head({ title: `Privacy policy – ${cfg.siteName}`, description: "How Daddolo handles your data on the website and in the app: what we keep when you sign in, what stays on your device, and how to delete it.", url: "/privacy/", image: `/img/og/${cfg.shareImage || cfg.homeImage}.jpg`, imageAlt: cfg.siteName }) + `
<body>
<div class="wrap">
${topbar()}
<main class="legal-page">
  <header class="rhead"><p class="eyebrow">Last updated ${upd}</p><h1>Privacy policy</h1>
  <p class="lede">Daddolo (${esc(new URL(BASE).hostname)}) is a recipe website and app for iPhone and Android. We keep as little about you as possible and never sell it.${AD_CLIENT ? " Some pages show a few ads, explained below." : " The site shows no ads."}</p></header>
  ${S("Who we are", `<p>Daddolo is run by its owner as a personal project. For anything about your data, write to <a href="mailto:${esc(mail)}">${esc(mail)}</a> or use the <a href="/#contact">contact form</a>.</p>`)}
  ${S("Without an account", `<p>You can use everything on Daddolo without signing in. Your favourites, shopping list, kitchen ingredients, recent searches and light/dark choice are then saved only in your own browser (local storage). They never leave your device, and clearing your browser data removes them.</p>`)}
  ${S("If you sign in", `<p>You can sign in with Google or with a link sent to your email, and in the app also with Apple. It's the same account on the website and in the app. We then store:</p>
    <ul><li>your account details from Google or your email address: name, email address and profile photo, and a technical user ID;</li>
    <li>what you save on Daddolo: favourites, shopping list, kitchen ingredients and recent searches, so they follow you to other devices;</li>
    <li>if you add one in the app, your profile picture (described below).</li></ul>
    <p>Sign-in and storage are provided by Google Firebase (Google Ireland Limited, for users in the EU). Your saved items are kept in a database located in the European Union, and security rules let only you read or change them.</p>`)}
  ${S("The Daddolo app", `<p>The app works like the website, and everything above applies to it too. A few things work differently:</p>
    <ul><li><b>Without an account</b>, your favourites, shopping list, meal planner, kitchen ingredients, light/dark choice and any recipes you download for offline use are saved only on your phone. Deleting the app removes them.</li>
    <li><b>Sign in with Apple:</b> Apple gives us your email address (or a private relay address, if you choose <i>Hide My Email</i>) and, the first time only, your name. When you delete your account, we also ask Apple to revoke the app's access.</li>
    <li><b>Profile picture:</b> if you choose one, the app opens your photos only at that moment and only for the photo you pick. It's made smaller (256 × 256 pixels) on your phone and stored with your account in the same database. Only you can see it, and you can remove it at any time in Profile.</li>
    <li><b>Family shopping list:</b> to share a list, the app signs in with an anonymous technical ID (no name, email or password). The shared list stores the recipes on it, their servings, which ingredients are ticked, and the members' IDs. Anyone you give the 8-character code to can join it, and only members can read or change it. When the last member leaves, the list is deleted. If you sign in later, you stay in the list.</li>
    <li><b>Recipes</b> are loaded from daddolo.com, through Cloudflare as described below.</li>
    <li><b>Notifications</b> are off unless you turn them on in Profile, and your iPhone asks for your permission first. When they're on, the app checks daddolo.com for new recipes in the background now and then (your phone decides when) and shows a notification if there's something new. This all happens on your phone: we don't receive or store anything to send them, not even a notification address. You can turn them off in Profile or in your phone's Settings at any time.</li>
    <li>The app has no analytics or tracking, and at the moment no ads and no in-app purchases. If that changes, we'll update this policy first.</li></ul>`)}
  ${S("Recipes you send us", `<p>If you send a recipe with the <b>Add your recipe</b> form, we receive the recipe together with your name, email address and user ID from your account, so we can review it and contact you about it. Recipes are stored in the same database, and only we can read them. If we publish a recipe, we don't show your email address. What we may do with a recipe you send is set out in our <a href="/terms/">terms of use</a>.</p>`)}
  ${S("Contact messages", `<p>If you send a message through the contact form, we receive your message and, only if you give them, your name and email address, so we can reply. Messages are stored in the same database and only we can read them.</p>`)}
  ${AD_CLIENT ? S("Advertising", `<p>Some pages show a small number of ads from Google AdSense, which keep Daddolo free. Google and its partners may use cookies to show ads and measure them. Visitors in the UK, EU and Switzerland are asked for consent first; if you say no, you see non-personalised ads based only on the page. You can change your choice at any time with the privacy and cookie settings button on the page, manage Google ad personalisation at <a href="https://adssettings.google.com">adssettings.google.com</a>, and read <a href="https://policies.google.com/technologies/partner-sites">how Google uses data from sites that use its services</a>.</p>`) : ""}
  ${S("Cookies and tracking", `<p>${AD_CLIENT ? "Apart from the advertising described above, Daddolo uses no analytics cookies and does not track you across sites." : "Daddolo uses no advertising or analytics cookies and does not track you across sites."} Signing in uses Firebase's own storage in your browser to keep you signed in. Fonts are served from daddolo.com itself. Firebase's sign-in code loads from Google's servers, which see your IP address as part of delivering it. The site is hosted by Cloudflare, which processes basic technical data (such as IP addresses) to deliver the pages and protect against abuse.</p>`)}
  ${S("Why we use your data", `<p>We use your data only to provide the features you ask for: signing in, syncing what you save, and answering your messages (your consent and our legitimate interest in running the site). We keep it until you delete your account or ask us to remove it.</p>`)}
  ${S("Your rights and deleting your data", `<p>You can delete your account and everything saved in it, including your profile picture, at any time: on the website, open the menu (☰), then <b>Delete my account</b>; in the app, open <b>Profile</b>, then <b>Delete my account</b> (this also takes you out of any family list). You can also ask us for a copy of your data, to correct it or to delete it, by writing to <a href="mailto:${esc(mail)}">${esc(mail)}</a>. If you live in the EU or UK you can also complain to your data protection authority; in the Netherlands, that is the Autoriteit Persoonsgegevens.</p>`)}
  ${S("Children", `<p>Daddolo is not aimed at children under 16, and we don't knowingly collect their data.</p>`)}
  ${S("Changes", `<p>If we change this policy, we'll update it on this page and change the date at the top.</p>`)}
</main>
${footer()}
</div>
</body>
</html>
`;
}

/* ---------- about ---------- */
function aboutPage(){
  const n = recipes.length;
  const kitchens = ["Italian", "Japanese", "Middle Eastern", "Mexican", "Indian"].map(k => [k, recipes.filter(r => r.kitchen === k).length]).filter(([, c]) => c);
  const cats = Object.entries(recipes.reduce((o, r) => (o[r.category] = (o[r.category] || 0) + 1, o), {})).sort((a, b) => b[1] - a[1]);
  const S = (h, body) => `<section class="panel legal"><h2>${h}</h2>${body}</section>`;
  return head({ title: `About – ${cfg.siteName}`, description: `What Daddolo is: ${n} easy home recipes you can pick by mood, meal, diet, kitchen, time and calories, with a shopping list and a what's-in-your-kitchen finder.`, url: "/about/", image: `/img/og/${cfg.shareImage || cfg.homeImage}.jpg`, imageAlt: cfg.siteName }) + `
<body>
<div class="wrap">
${topbar()}
<main class="legal-page">
  <header class="rhead"><p class="eyebrow">About</p><h1>About Daddolo</h1>
  <p class="lede">Daddolo is a free recipe website for everyday home cooking. Instead of starting from a list of dishes, you start from how you feel: a warm hug, starving, in a rush, a sweet tooth or something healthy, and Daddolo shows you what to cook.</p></header>
  ${S("What you'll find", `<p>${n} recipes, from quick weekday dinners to slow Sunday cooking:</p>
    <ul>${kitchens.map(([k, c]) => `<li><b>${esc(k)}</b> kitchen: ${c} recipes</li>`).join("")}</ul>
    <p>They cover ${cats.map(([c, k]) => `${esc(c.toLowerCase())} (${k})`).join(", ")}. Browse them all on the <a href="/recipes/">all recipes</a> page.</p>`)}
  ${S("How it works", `<ul>
    <li><b>Pick by mood, meal, diet or kitchen.</b> Combine them, like Starving + Dinner + Italian, and the list narrows as you go.</li>
    <li><b>Time and calories.</b> Turn the dials to see only dishes ready in the time you have, or under a number of calories per serving.</li>
    <li><b>What's in your kitchen?</b> Type the ingredients you have and see what you can make now, or with one or two more things.</li>
    <li><b>Every recipe scales.</b> Change the number of servings and the ingredients follow.</li>
    <li><b>Shopping list.</b> Add a recipe and its ingredients are grouped by aisle, ready for the shop.</li>
    <li><b>Favourites.</b> Save the dishes you love with the heart. Sign in if you'd like them on all your devices.</li></ul>`)}
  ${S("About the numbers and labels", `<p>Calories, diet labels (vegetarian, vegan, healthy) and allergen icons are worked out automatically from each recipe's ingredient list. They're useful estimates, not guarantees, so always check product labels if you have an allergy or a dietary condition. Food photos show the finished dish; yours may look a little different.</p>`)}
  ${S("Who's behind it", `<p>Daddolo is an independent project by Dario C., and it's free to use. A few ads help keep it that way. We keep as little data about you as possible, as explained in our <a href="/privacy/">privacy policy</a>.</p>`)}
  ${S("Say hello", `<p>Found a recipe that didn't work, have an idea, or want to share your own recipe? We'd love to hear from you on the <a href="/contact/">contact page</a>, or add your recipe with the <a href="/#share">Add your recipe</a> button.</p>`)}
</main>
${footer()}
</div>
</body>
</html>
`;
}

/* ---------- contact ---------- */
function contactPage(){
  const mail = cfg.contactEmail || "";
  const S = (h, body) => `<section class="panel legal"><h2>${h}</h2>${body}</section>`;
  return head({ title: `Contact – ${cfg.siteName}`, description: "Get in touch with Daddolo: questions, ideas, a recipe that didn't work, or a recipe of your own to share.", url: "/contact/", image: `/img/og/${cfg.shareImage || cfg.homeImage}.jpg`, imageAlt: cfg.siteName }) + `
<body>
<div class="wrap">
${topbar()}
<main class="legal-page">
  <header class="rhead"><p class="eyebrow">Get in touch</p><h1>Contact</h1>
  <p class="lede">Questions, ideas, a recipe that didn't work, or just a hello? We read every message.</p></header>
  ${S("Send us a message", `<p>The quickest way to reach us is the message form. Your name and email are optional; leave your email only if you'd like a reply.</p>
    <p><a class="btn primary" href="/#contact">✉&nbsp; Open the message form</a></p>`)}
  ${mail ? S("Email", `<p>You can also write to <a href="mailto:${esc(mail)}">${esc(mail)}</a>.</p>`) : ""}
  ${S("Share your recipe", `<p>Have a dish your family asks for again and again? Use the <a href="/#share">Add your recipe</a> button. We review every recipe before it appears on the site; what happens to recipes you send is explained in our <a href="/terms/">terms of use</a>.</p>`)}
  ${S("Your data", `<p>To see, correct or delete what we keep about you, see our <a href="/privacy/">privacy policy</a>. If you have an account, you can delete it at any time from the menu (☰).</p>`)}
</main>
${footer()}
</div>
</body>
</html>
`;
}

/* ---------- terms of use ---------- */
function guidePage(g){
  const url = `/guides/${g.slug}/`, body = readFileSync(path.join(SITE, `data/guides/${g.slug}.html`), "utf8");
  const art = { "@context": "https://schema.org", "@type": "Article", headline: g.title, description: g.description, url: abs(url), datePublished: g.published || cfg.published,
    author: AUTHOR, publisher: { "@type": "Organization", name: cfg.siteName, logo: { "@type": "ImageObject", url: abs("/icon-512.png") } } };
  const linked = recipes.filter(r => g.recipes.includes(r.id));
  return head({ title: `${g.title} – ${cfg.siteName}`, description: g.description, url, image: `/img/og/${cfg.shareImage || cfg.homeImage}.jpg`, imageAlt: g.title, type: "article", extra: ld(art) }) + `
<body>
<div class="wrap">
${topbar()}
<nav class="crumbs" aria-label="Breadcrumb"><a href="/">${esc(cfg.siteName)}</a> › <a href="/guides/">Guides</a> › <span aria-current="page">${esc(g.title)}</span></nav>
<main class="legal-page guide">
  <header class="rhead"><p class="eyebrow">Guide</p><h1>${esc(g.title)}</h1>
  ${g.lede.split("\n\n").map(p => `<p class="lede">${esc(p)}</p>`).join("")}</header>
  ${body}
  ${linked.length ? `<section class="panel legal"><h2>Try it with</h2><ul>${linked.map(r => `<li><a href="${esc(r.url)}">${esc(r.title)}</a></li>`).join("")}</ul></section>` : ""}
</main>
${footer()}
</div>
</body>
</html>
`;
}

function guidesIndex(){
  return head({ title: `Cooking guides – ${cfg.siteName}`, description: clip(`Step-by-step cooking guides from ${cfg.siteName}: ${GUIDES.map(g => g.title.toLowerCase()).join(", ")}.`, 158), url: "/guides/", image: `/img/og/${cfg.shareImage || cfg.homeImage}.jpg`, imageAlt: "Cooking guides" }) + `
<body>
<div class="wrap">
${topbar()}
<nav class="crumbs" aria-label="Breadcrumb"><a href="/">${esc(cfg.siteName)}</a> › <span aria-current="page">Guides</span></nav>
<main class="guides-index">
  <section class="g-page" aria-labelledby="g-page-h">
    <header class="g-head"><span class="g-ey">Learn the basics</span><h1 id="g-page-h">Cooking guides</h1><p>The techniques behind the recipes, explained step by step, from fresh pasta to ramen.</p></header>
    <ul class="g-cards">
    ${GUIDES.map(g => `<li class="g-card"><span class="g-ic" style="background:${g.icon}">${GB_BOOK}</span><p class="g-ask">${esc(g.ask)}</p><h2><a href="/guides/${g.slug}/">${esc(g.title)}</a></h2><p class="g-desc">${esc(g.description)}</p><span class="gb-btn gb-${g.btn}" aria-hidden="true">Read the guide ${GB_ARROW}</span></li>`).join("\n    ")}
    </ul>
  </section>
</main>
${footer()}
</div>
</body>
</html>
`;
}

function termsPage(){
  const mail = cfg.contactEmail || "", upd = "29 November 2026";
  const S = (h, body) => `<section class="panel legal"><h2>${h}</h2>${body}</section>`;
  return head({ title: `Terms of use – ${cfg.siteName}`, description: "The rules for using Daddolo: recipes you send us, accounts, our content, health and allergy information, ads and links.", url: "/terms/", image: `/img/og/${cfg.shareImage || cfg.homeImage}.jpg`, imageAlt: cfg.siteName }) + `
<body>
<div class="wrap">
${topbar()}
<main class="legal-page">
  <header class="rhead"><p class="eyebrow">Last updated ${upd}</p><h1>Terms of use</h1>
  <p class="lede">These terms apply when you use Daddolo (${esc(new URL(BASE).hostname)}). By using the site you agree to them. They're written to be read: if anything is unclear, <a href="/#contact">ask us</a>.</p></header>
  ${S("Who we are", `<p>Daddolo is a recipe website run by its owner, based in the Netherlands. You can reach us at <a href="mailto:${esc(mail)}">${esc(mail)}</a> or through the <a href="/#contact">contact form</a>.</p>`)}
  ${S("Using Daddolo", `<p>Daddolo is free to use. You can browse every recipe without an account. Please use the site in a normal, lawful way: don't try to break it, overload it, copy it in bulk with automated tools, or use it to send spam.</p>`)}
  ${S("Accounts", `<p>Signing in is optional. If you create an account, keep access to your Google account or email secure, and give accurate details. One account per person. We may suspend or remove an account that breaks these terms, for example by sending spam or offensive content. You can delete your account at any time from the menu (☰): <b>Delete my account</b>.</p>`)}
  ${S("Recipes you send us", `<p>When you send a recipe with the <b>Add your recipe</b> form:</p>
    <ul><li>you confirm that it's your own recipe, or that you have the right to share it, and that it doesn't copy someone else's text or photos;</li>
    <li>you keep the recipe: you can still cook it, share it and publish it anywhere else;</li>
    <li>you give Daddolo a free, worldwide, non-exclusive and permanent licence to use it: to edit and adapt it (for example to test it, rewrite the method, correct amounts or translate it), to photograph it, and to publish it on Daddolo and in Daddolo's newsletter, social media, apps and books;</li>
    <li>we decide whether and when to publish a recipe, and we don't pay for recipes. Where it fits, we may credit you by your first name;</li>
    <li>don't send anything unlawful, offensive or dangerous, or other people's personal details.</li></ul>
    <p>If you'd like a recipe you sent removed from Daddolo, write to us and we'll take it down from the website.</p>`)}
  ${S("Our content", `<p>The recipes, texts, photos, illustrations, logo and design of Daddolo belong to Daddolo or are used with permission. You're welcome to cook from them, print a recipe for your own use and share links to any page. Please don't copy or republish our recipes, photos or text on other websites, apps or social media without written permission.</p>`)}
  ${S("Health, allergies and cooking safety", `<p>Recipes are for general information and home cooking. Calories, diet labels (such as vegetarian, vegan or healthy) and allergen icons are worked out automatically from the ingredient list and are estimates, not guarantees. If you have an allergy, intolerance or a medical or dietary condition, always check product labels and ask a doctor or dietitian before relying on a recipe. Cooking times and temperatures vary between ovens and hobs; make sure food, especially meat, poultry, fish and eggs, is cooked safely, and take care with knives, hot oil and hot pans.</p>`)}
  ${S("Ads and links", `<p>${AD_CLIENT ? "Some pages show ads from Google AdSense, which help keep Daddolo free. " : ""}Daddolo may link to other websites, including shops. Some links may be affiliate links: if you buy something after clicking one, Daddolo may earn a small commission at no extra cost to you, and we'll say so near the link. We're not responsible for the content, products or privacy practices of other websites.</p>`)}
  ${S("Availability and changes", `<p>We work to keep Daddolo running and accurate, but we can't promise it will always be available or free of errors. We may change, add or remove recipes and features at any time.</p>`)}
  ${S("Liability", `<p>Daddolo is provided free of charge and as it is. As far as the law allows, we're not liable for indirect damage or loss arising from the use of the site or its recipes. Nothing in these terms limits liability that can't be limited by law, such as for intent or gross negligence, or your rights as a consumer.</p>`)}
  ${S("Privacy", `<p>How we handle your personal data is explained in our <a href="/privacy/">privacy policy</a>.</p>`)}
  ${S("Law and disputes", `<p>These terms are governed by Dutch law. If you have a complaint, please contact us first so we can try to sort it out. Disputes go to the competent court in the Netherlands, unless the law gives you, as a consumer, the right to go to a court where you live.</p>`)}
  ${S("Changes to these terms", `<p>We may update these terms. The date at the top shows the latest version; if we make important changes, we'll mention it on the site.</p>`)}
</main>
${footer()}
</div>
</body>
</html>
`;
}

/* ---------- build ---------- */
rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });
write("index.html", appPage());
for (const r of recipes) write(`recipes/${r.slug}/index.html`, recipePage(r));
write("recipes/index.html", recipesIndex());
for (const h of HUBS) if (recipes.some(r => inHub(h, r))) write(`recipes/${h.slug}/index.html`, hubPage(h));
mkdirSync(path.join(DIST, "assets/food"), { recursive: true });
for (const f of readdirSync(path.join(ROOT, "assets/food"))) if (f.endsWith(".webp")) copyFileSync(path.join(ROOT, "assets/food", f), path.join(DIST, "assets/food", f));
for (const f of ["site.css"]) write(`css/${f}`, readFileSync(path.join(SITE, "src", f)));
mkdirSync(path.join(DIST, "img/app"), { recursive: true });   // App Store badge and app screenshot for the "Daddolo is on iPhone" card
for (const f of readdirSync(path.join(ROOT, "assets/app"))) copyFileSync(path.join(ROOT, "assets/app", f), path.join(DIST, "img/app", f));
mkdirSync(path.join(DIST, "img/allergens"), { recursive: true });
for (const k of Object.values(ALG)) copyFileSync(path.join(ROOT, "assets/allergens", k + ".png"), path.join(DIST, "img/allergens", k + ".png"));
for (const f of readdirSync(path.join(SITE, "src/fonts"))) write(`fonts/${f}`, readFileSync(path.join(SITE, "src/fonts", f)));
write("js/menu.js", readFileSync(path.join(SITE, "src/menu.js")));
// s = the same text the homepage search looks through: description, region, kitchen and ingredients
write("js/recipe-list.json", JSON.stringify(recipes.map(r => ({ i: r.id, t: r.title, u: r.url, s: [r.summary, r.region, r.kitchen, ...(r.ingredients || [])].filter(Boolean).join(" ").toLowerCase() }))));
write("js/recipe.js", readFileSync(path.join(SITE, "src/recipe.js")));
// the recipe feed for the Daddolo mobile app (it downloads this to stay up to date)
// guides: every guide in the website's order, for the app's "Cooking guides" box and Guides screen (from 1.0.2)
const appFeed = JSON.stringify({ v: 1, updated: new Date().toISOString().slice(0, 10), guides: GUIDES.map(g => ({ url: `/guides/${g.slug}/`, title: g.title, ask: g.ask, description: g.description, icon: g.icon, btn: g.btn })), recipes: recipes.map(r => ({
  id: r.id, slug: r.slug, title: r.title, summary: r.summary, category: r.category, course: r.course, kitchen: r.kitchen, kitchenKey: r.kitchenKey,
  time: r.time, serves: r.serves, kcal: r.kcal, diet: r.diet, vegetarian: r.vegetarian, spicy: r.spicy, allergens: r.allergens,
  ingredients: r.ingredients, steps: r.steps, keep: r.keep, photo: r.photo, pv: PV[r.id] || "", tip: String(TIPS[r.id] || "").trim() || undefined, guide: (g => g ? { url: `/guides/${g.slug}/`, title: g.title.charAt(0).toLowerCase() + g.title.slice(1), ask: g.ask, full: g.title, icon: g.icon, btn: g.btn } : undefined)(GUIDES.find(g => g.recipes.includes(r.id))), realPhoto: !!r.realPhoto, tags: r.tags || [], healthy: r.healthy || 0, newRank: r.newRank ?? 9999, added: r.added || "", faq: FAQS[r.id] })) });
write("data/app-recipes.json", appFeed);
// the same feed built into the app, so it has recipes even before it can reach daddolo.com
if (existsSync(path.join(ROOT, "mobile/assets"))) { mkdirSync(path.join(ROOT, "mobile/assets/data"), { recursive: true }); writeFileSync(path.join(ROOT, "mobile/assets/data/recipes.json"), appFeed); }
write("404.html", head({ title: `Page not found – ${cfg.siteName}`, description: "This page isn't here. Find a recipe instead.", url: "/404.html", image: `/img/og/${cfg.shareImage || cfg.homeImage}.jpg`, imageAlt: cfg.siteName })
  .replace('content="index,follow,max-image-preview:large"', 'content="noindex"') + `\n<body><div class="wrap">${topbar()}<main class="rhead" style="padding:60px 0"><h1>We couldn't find that page</h1><p class="lede">It may have moved. Try <a href="/recipes/">all recipes</a> or the <a href="/">home page</a>.</p></main>${footer()}</div></body></html>\n`);
write("privacy/index.html", privacyPage());
write("terms/index.html", termsPage());
for (const g of GUIDES) write(`guides/${g.slug}/index.html`, guidePage(g));
if (GUIDES.length) write("guides/index.html", guidesIndex());
write("about/index.html", aboutPage());
write("contact/index.html", contactPage());
if (AD_CLIENT) write("ads.txt", `google.com, ${AD_CLIENT.replace("ca-", "")}, DIRECT, f08c47fec0942fa0\n`);
// removed recipes send visitors (and Google) to a similar dish instead of a "not found" page
if (cfg.redirects) write("_redirects", Object.entries(cfg.redirects).flatMap(([from, to]) => [`${from} ${to} 301`, `${from.replace(/\/$/, "")} ${to} 301`]).join("\n") + "\n");
write("robots.txt", `User-agent: *\nAllow: /\n# code paths in the page scripts that Google mistakes for links\nDisallow: /_blob/\nDisallow: /prefs\n\nSitemap: ${abs("/sitemap.xml")}\n`);
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url><loc>${abs("/")}</loc></url>
  <url><loc>${abs("/recipes/")}</loc></url>
  <url><loc>${abs("/about/")}</loc></url>
  <url><loc>${abs("/contact/")}</loc></url>
  <url><loc>${abs("/privacy/")}</loc></url>
  <url><loc>${abs("/terms/")}</loc></url>
  <url><loc>${abs("/guides/")}</loc></url>
${GUIDES.map(g => `  <url><loc>${abs(`/guides/${g.slug}/`)}</loc></url>`).join("\n")}
${HUBS.filter(h => recipes.some(r => inHub(h, r))).map(h => `  <url><loc>${abs(`/recipes/${h.slug}/`)}</loc></url>`).join("\n")}
${recipes.map(r => `  <url><loc>${esc(abs(r.url))}</loc>${r.photo ? `<image:image><image:loc>${esc(abs(`/img/4x3/${r.id}.webp${pv(r.id)}`))}</image:loc></image:image>` : ""}</url>`).join("\n")}
</urlset>
`);
write("site.webmanifest", JSON.stringify({ name: cfg.siteName, short_name: cfg.siteName, description: cfg.description, start_url: "/", display: "standalone", background_color: "#a48cf4", theme_color: "#a48cf4",
  icons: [{ src: `/icon-192.png?v=${ICON_V}`, sizes: "192x192", type: "image/png" }, { src: `/icon-512.png?v=${ICON_V}`, sizes: "512x512", type: "image/png" }] }, null, 2));
write("CNAME", new URL(BASE).hostname + "\n");   // GitHub Pages only; Cloudflare Pages ignores it
write(".nojekyll", "");
write("_headers", "/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n/assets/*\n  Cache-Control: public, max-age=2592000\n/img/*\n  Cache-Control: public, max-age=2592000\n/fonts/*\n  Cache-Control: public, max-age=31536000\n  Access-Control-Allow-Origin: *\n/data/*\n  Cache-Control: public, max-age=3600\n  Access-Control-Allow-Origin: *\n");   // Cloudflare Pages headers
console.log(`Built ${recipes.length} recipe pages for ${BASE} into ${path.relative(ROOT, DIST)}`);
