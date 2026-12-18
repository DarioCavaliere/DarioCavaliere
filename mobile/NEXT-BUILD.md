# App 1.0.2: changes for the next build

Expo builds for December are used up, so build after **1 January 2027**.
1.0.1 (build 18, the bouncing-hat splash) is already submitted to Apple.

## Code changes (need a new build)

- [ ] **Splash: no light-to-dark jump.**
  - **Problem:** iOS draws the launch screen before the app runs, so it can only follow the iPhone's light/dark setting. The animated splash follows the app's own choice (moon or sun button, saved in `src/ui/mode.tsx`). When the two differ, the splash starts in one colour and jumps to the other.
  - **Fix:** in `src/ui/splash.tsx` and `src/app/_layout.tsx`, colour the animated splash with the iPhone's setting (`useColorScheme()`), not the app's choice. Home then fades in underneath in the app's colours.
- [ ] **"Add your recipe" button (decided: option A).**
  - **What:** a round lime (#D8F26E) button with a "+" icon, at the top of Home, just left of the moon/sun button.
  - **Look:** same size and dark outline as the moon/sun button, with a small gap between them. Lime in both light and dark mode.
  - **Tap:** opens the "Add your recipe" form on daddolo.com (`https://www.daddolo.com/#share`).
  - **VoiceOver label:** "Add your recipe".
  - **No photo or camera in the app for now**, so no new permissions are needed.
- [ ] **"New recipes" section on Home, like the website.**
  - **What:** when nothing is chosen yet (no mood, meal type, diet, kitchen or time/calorie filter), Home shows a "New recipes" section with the **3 newest recipes**, and a **"Show all [number]"** pill underneath that opens the full list. The number comes from the recipe list itself, never typed in.
  - **When options are chosen:** the matching recipes replace the new ones, as now. Clearing the choices brings the 3 new ones back.
  - **Where "newest" comes from:** on the website it's the `ADDED` list in `index.html` (recipe id and date, newest first). Add that order to the app feed so the app doesn't need a new build for each new recipe: for example, give each recipe an `added` date in `site/tools/export-recipes.mjs` and in the feed written by `site/tools/build.mjs`. Then the app sorts by it, newest first. Recipes without a date go last.
  - **Also in the website zip:** the feed change needs a website build and upload too, before or together with the app release.
- [ ] **Slogan in night on purple (contrast).**
  - **Why:** "Food for every mood" under the Home logo takes the logo's colour. On the purple light background, lime is 2.2 : 1 and pink 1.6 : 1, too faint to read. Night #1F1A33 on purple is 6.1 : 1.
  - **Change:** in `mobile/src/app/(tabs)/index.tsx`, `Brand`: the slogan colour becomes `dark ? INK[n] : '#1F1A33'` (now `INK[n]`). The logo keeps its random colour. Update the comment above `LOGOS` to match.
  - **Dark mode stays as it is:** purple, lime and pink on night all pass (6.1, 13.4 and 10.0 : 1).
  - **Same as the website and the brand guidelines** (page 5, logo with slogan), both already changed.
- [ ] Set `version` in `app.json` to **1.0.2**.

## App Store Connect (no build needed, but goes in with 1.0.2)

- [ ] **Subtitle:** `Dinner ideas for every mood` (27/30 characters).
- [ ] **Keywords:** don't repeat words that are already in the name or subtitle (daddolo, dinner, ideas, food, every, mood). Use the space for others, such as recipes, recipe, meal planner, shopping list, grocery, italian, healthy, quick, easy, cook, pasta, vegan.
- [ ] **What's New:** for example "See the newest recipes on Home, add your own recipe from the + button, and a smoother start screen in dark mode."

## Known issue until 1.0.2 is live

When the app's light/dark choice differs from the iPhone's, the start screen briefly shows the iPhone's colour before switching.
