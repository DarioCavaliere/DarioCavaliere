# To-do for Claude in Chrome: Google Search Console and AdSense

**Site:** https://www.daddolo.com
**Background:** AdSense turned the site down for "Low-value content". Since then the site has added:
- a leftovers note to every recipe and personal tips on 52 recipes (live 29 December 2026)
- five cooking guides and a Guides page (fresh pasta, risotto, ramen, gnocchi, leftovers)
- 16 kitchen, diet and course pages, such as Italian recipes, Vegetarian recipes and Desserts
- clearer Google titles for 57 recipes

The aim now is for Google to pick up the new pages, then ask AdSense to review the site again.

**Rules**
- Work only in Google Search Console and Google AdSense, signed in with the Daddolo account.
- Don't change any settings, ad units, payments, users or permissions.
- Don't type or paste any password, code or token. If a sign-in or 2-step check appears, stop and ask Dario.
- If a page looks different from these steps, stop and describe what you see.
- At the end, write a short report of what you did and what each page showed.

## Part 1: Search Console (do now)

0. **First check that the new website is live.** Open https://www.daddolo.com/guides/ in a normal tab. It should show a "Cooking guides" page with five guides. If it shows "page not found", stop and tell Dario that the new website zip hasn't been uploaded yet.
1. Open https://search.google.com/search-console and choose the **daddolo.com** property.
2. **Sitemaps** (left menu):
   - Type `sitemap.xml` in "Add a new sitemap" and click **Submit**, even if it's already listed. This tells Google the sitemap has changed.
   - Note its status, the date it was last read, and how many pages it found. It should be about 190.
3. **URL Inspection** (search bar at the top): inspect each page below one at a time. For each one, note whether it says "URL is on Google", then click **Request indexing** and wait for the confirmation. Google allows only about 10 requests a day, so do them in this order. If Google says the daily limit is reached, stop and note which pages are left; continue with them the next day.

   **Day 1 (most important first)**
   - https://www.daddolo.com/
   - https://www.daddolo.com/guides/
   - https://www.daddolo.com/recipes/italian/
   - https://www.daddolo.com/recipes/japanese/
   - https://www.daddolo.com/recipes/vegetarian/
   - https://www.daddolo.com/guides/risotto/
   - https://www.daddolo.com/guides/ramen/
   - https://www.daddolo.com/guides/gnocchi/
   - https://www.daddolo.com/guides/leftovers/
   - https://www.daddolo.com/guides/fresh-pasta/

   **Day 2** (first check that the newest website zip is live: https://www.daddolo.com/recipes/fish/ should open a "Fish and seafood recipes" page. If it doesn't, stop and tell Dario)
   - https://www.daddolo.com/recipes/shakshuka/
   - https://www.daddolo.com/recipes/mexican/
   - https://www.daddolo.com/recipes/indian/
   - https://www.daddolo.com/recipes/middle-eastern/
   - https://www.daddolo.com/recipes/vegan/
   - https://www.daddolo.com/recipes/desserts/
   - https://www.daddolo.com/recipes/soups/
   - https://www.daddolo.com/recipes/mains/
   - https://www.daddolo.com/recipes/japanese-curry-rice-with-tofu/
   - https://www.daddolo.com/recipes/tagliatelle-al-ragu/

   **Day 3**
   - https://www.daddolo.com/contact/
   - https://www.daddolo.com/recipes/fish/
   - https://www.daddolo.com/recipes/pasta-alla-norma/
   - https://www.daddolo.com/recipes/everyday/
   - https://www.daddolo.com/recipes/breakfast/
   - https://www.daddolo.com/recipes/starters/
   - https://www.daddolo.com/recipes/salads/
   - https://www.daddolo.com/recipes/sides/
   - https://www.daddolo.com/recipes/baking/
   - https://www.daddolo.com/recipes/pasta-e-fagioli/
   - https://www.daddolo.com/recipes/onigiri-japanese-rice-balls/
   - https://www.daddolo.com/recipes/mazesoba/
   - https://www.daddolo.com/recipes/panzanella/ (if the daily limit allows; otherwise the next day)

   The other recipe pages don't need a request: Google finds them through the sitemap and the new kitchen pages.
4. **Recipe data warning** (left menu, under Enhancements or Shopping/Experience: **Recipes**). Google emailed about "Invalid string length in field 'recipeIngredient'". The fix is in the newest zip. Open the issue, click **Validate fix**, and note what it says. Do this once, on Day 2, after the check above.
5. **Pages** (under Indexing): note how many pages are indexed and not indexed, and the main reasons listed for the ones not indexed. Click each reason ("Not found (404)", "Page with redirect", "Discovered, currently not indexed") and copy the full list of URLs under it.
6. **Performance** (left menu), last 3 months: copy the top 20 **Queries** and the top 20 **Pages**, each with clicks, impressions, CTR and average position. If there's no data yet, say so.

## Part 2: AdSense review (not before 20 January 2027)

Google needs 2 to 4 weeks to read the new content. Asking earlier risks another rejection. **Before you start this part, ask Dario first.**

1. Open https://adsense.google.com and go to **Sites**.
2. Open **daddolo.com** and note its current status.
3. If it still shows the "Low-value content" issue, tick **I confirm I have fixed the issues** and click **Request review**.
4. Note the date you requested the review and what the page says next.

## Report back

- Whether the new website was live (step 0)
- Sitemap status, last read date and pages found
- For each URL: whether it was on Google, and whether the indexing request went through. List any pages left for the next day.
- Indexed and not-indexed page counts, with the main reasons
- The top queries and pages from Performance
- (Part 2) AdSense status before and after, and the review request date
