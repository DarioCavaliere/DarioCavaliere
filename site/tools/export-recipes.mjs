// Reads every house recipe out of the Dado app (index.html) into site/data/recipes.json.
// Run after changing recipes in the app:  node site/tools/export-recipes.mjs
// Needs Playwright with Chromium (npm i -D playwright && npx playwright install chromium).
import { chromium } from "playwright";
import { writeFileSync, readFileSync, existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(pathToFileURL(path.join(root, "index.html")).href);
await page.waitForFunction(() => typeof allRecipes === "function");
// per-recipe leftover notes (site/data/storage-notes.json) replace the generic ones once "approved" is true
const NOTES_FILE = path.join(root, "site/data/storage-notes.json");
const NOTES = existsSync(NOTES_FILE) ? JSON.parse(readFileSync(NOTES_FILE, "utf8")) : {};
if (NOTES.approved) await page.evaluate(n => Object.assign(STORAGE_NOTES, n), NOTES.notes || {});
const data = await page.evaluate(() => { const order = recentRecipes(allRecipes().length).map(r => r.id); return allRecipes().filter(r => r.house).map(r => {
  const k = kitchenOf(r.cuisine), t = traits(r);
  return {
    id: r.id, slug: r.u || "", title: r.title, summary: r.summary || "", category: r.category || "",
    course: COURSES[r.course] || "", kitchen: k ? k.name : "", kitchenKey: r.cuisine || "",
    time: Number(r.time) || 0, serves: Number(r.serves) || 0, kcal: kcal(r) || 0,
    diet: r.diet || "", vegetarian: !!t.veg, spicy: !!t.spicy, allergens: t.allergens || [],
    ingredients: r.ingredients || [], steps: r.steps || [], keep: storageTip(r), photo: !!PHOTOS[r.id], realPhoto: REAL_PHOTOS.has(r.id),
    tags: [...MOODS, ...MEALS].filter(m => m.test(r)).map(m => m.key), healthy: healthyRank(r) || 0,   // the homepage filters, for the mobile app
    newRank: order.indexOf(r.id), added: ADDED[r.id] || ""   // "New recipes": 0 = newest, the same order as the website
  };
}); });
writeFileSync(path.join(root, "site/data/recipes.json"), JSON.stringify(data, null, 1));
console.log(`Exported ${data.length} recipes`);
await browser.close();
