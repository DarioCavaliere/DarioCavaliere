# App 1.0.3: changes for the next build

1.0.2 (build 22) was uploaded to App Store Connect on 1 January 2027. `app.json` is already set to 1.0.3.
The "What's new" sheet stays on its 1.0.2 list: people who already saw it won't see it again, and people updating from 1.0.1 still get it.

- [x] **Icons on the Home chips, as on the website** (`src/ui/chipicons.tsx`).
  - Meal type: the website's drawings (cup for Breakfast, bowl for Starters, burger for Lunch, covered dish for Dinner, cake for Dessert).
  - Diet: a leaf on Vegetarian, Vegan and Fish. Kitchens stay without icons, like the website.
  - The outline follows the chip's text colour, so it turns white when a chip is picked. Preview: `marketing/mockups/app-chip-icons.jpg`.
- [x] **Brand lilac (#C9B8F7) everywhere:** the ingredient colours in "What's in your kitchen?" and the "Tins & jars" shopping group used a slightly different lilac (#C4B2FF). The website had it too; both are fixed.

---

# App 1.0.2: changes for the next build

Built on 20 December 2026.
1.0.1 (build 18, the bouncing-hat splash) is already submitted to Apple.

## Code changes (need a new build)

- [x] **Splash: no light-to-dark jump.**
  - **Problem:** iOS draws the launch screen before the app runs, so it can only follow the iPhone's light/dark setting. The animated splash follows the app's own choice (moon or sun button, saved in `src/ui/mode.tsx`). When the two differ, the splash starts in one colour and jumps to the other.
  - **Fix:** in `src/ui/splash.tsx` and `src/app/_layout.tsx`, colour the animated splash with the iPhone's setting (`useColorScheme()`), not the app's choice. Home then fades in underneath in the app's colours.
- [x] **"Add your recipe" button (decided: option A).**
  - **What:** a round lime (#D8F26E) button with a "+" icon, at the top of Home, just left of the moon/sun button.
  - **Look:** same size and dark outline as the moon/sun button, with a small gap between them. Lime in both light and dark mode.
  - **Tap:** opens the "Add your recipe" form on daddolo.com (`https://www.daddolo.com/#share`).
  - **VoiceOver label:** "Add your recipe".
  - **No photo or camera in the app for now**, so no new permissions are needed.
- [x] **"New recipes" section on Home, like the website.**
  - **What:** when nothing is chosen yet (no mood, meal type, diet, kitchen or time/calorie filter), Home shows a "New recipes" section with the **3 newest recipes**, and a **"Show all [number]"** pill underneath that opens the full list. The number comes from the recipe list itself, never typed in.
  - **When options are chosen:** the matching recipes replace the new ones, as now. Clearing the choices brings the 3 new ones back.
  - **Where "newest" comes from:** on the website it's the `ADDED` list in `index.html` (recipe id and date, newest first). Add that order to the app feed so the app doesn't need a new build for each new recipe: for example, give each recipe an `added` date in `site/tools/export-recipes.mjs` and in the feed written by `site/tools/build.mjs`. Then the app sorts by it, newest first. Recipes without a date go last.
  - **Also in the website zip:** the feed change needs a website build and upload too, before or together with the app release.
- [x] **Slogan in night on purple (contrast).**
  - **Why:** "Food for every mood" under the Home logo takes the logo's colour. On the purple light background, lime is 2.2 : 1 and pink 1.6 : 1, too faint to read. Night #1F1A33 on purple is 6.1 : 1.
  - **Change:** in `mobile/src/app/(tabs)/index.tsx`, `Brand`: the slogan colour becomes `dark ? INK[n] : '#1F1A33'` (now `INK[n]`). The logo keeps its random colour. Update the comment above `LOGOS` to match.
  - **Dark mode stays as it is:** purple, lime and pink on night all pass (6.1, 13.4 and 10.0 : 1).
  - **Same as the website and the brand guidelines** (page 5, logo with slogan), both already changed.
- [x] Set `version` in `app.json` to **1.0.2**.
- [x] **"What's new" sheet** (`src/ui/whatsnew.tsx`).
  - Slides up over Home once, the first time someone opens 1.0.2 after updating. A fresh install doesn't show it.
  - Four points: newest recipes first, cooking guides, the + button, the widget (with "How to add it" steps). Button: "Let's cook!".
  - Next release: change `VERSION` and `ITEMS` in that file (empty `ITEMS` = no sheet).
- [x] **"Dish of the day" widget** (`src/widgets/`, `expo-widgets`).
  - Small and medium Home Screen widgets: photo, name, time, calories and kitchen. Tapping opens the recipe.
  - The same dish as on Home. Whenever the app opens, it schedules the next 14 days and copies those photos for the widget.
  - New native part: an app extension (`com.daddolo.app.ExpoWidgetsTarget`) and an App Group (`group.com.daddolo.app`).
- [x] **Cooking guides** (`src/ui/guides.tsx`, `src/app/guides.tsx`), like the website.
  - Home: a light blue "Cooking guides" box after "What's in your kitchen?", with every guide (coloured icon, question, title) and an "All guides" button.
  - Guides screen: a cream card per guide with its description and a "Read the guide" pill.
  - Recipe screen: the light blue "Daddolo guide" box under the ingredients (it replaces the old line at the end of the method), with the button in the guide's colour (white, lime or coral).
  - Guides open on daddolo.com in a sheet inside the app. The list comes from the feed (`guides`), so a new guide needs only a website upload.
- [x] **Logo colours as on the website:** lime or ink in light mode; purple, pink or lime in dark mode (`logo-8.png` is the ink logo).
- [x] **Personal tips and the pasta guide on the recipe screen.**
  - The lime "Personal tip" box above "Keeping leftovers", and "Making the pasta yourself? Read how I make fresh pasta" on Tagliatelle al ragù (opens the guide on daddolo.com).
  - Both come from the recipe feed (`tip` and `guide`), so new tips need only a website upload.
- [x] **Photo note only under generated photos.** Real photos (`realPhoto` in the feed: Onigiri and Pasta alla Norma so far) have no "visual representations" note.
- [x] **New photos replace old ones.** Photo links carry a version (`pv` in the feed), so the app and the widget download a photo again when it changes.
- [x] **Guide links for risotto, ramen and gnocchi.** Recipes linked to the new guides show their own line, like "New to ramen at home? Read how to make ramen at home", from `guide.ask` in the feed. `src/app/recipe/[id].tsx` falls back to the old pasta line.
- [x] **Fish chip in "Diet & kitchen"** on Home, in sea blue, the same as the website. It uses the "fish" tag the website feed already sends: every recipe containing fish or seafood, even only for flavour (anchovies, dashi). Diet chips are now either/or like on the website, so Vegetarian + Fish shows both.
- [x] **Recipe screen: heart and share buttons no longer cut off (iOS 26).**
  - **Problem:** on iOS 26 the iPhone puts top-bar buttons in a shared glass bubble that is shorter than our round buttons, so their circles were clipped (seen on an iPhone 14 Pro with iOS 26.7.3; fine on a 17 Pro Max).
  - **Fix:** in `src/app/recipe/[id].tsx`, on iOS each button is its own header item with the bubble turned off (`unstable_headerRightItems` with `hidesSharedBackground`). Android and the web keep the old layout.
  - **Check on the iPhone** after the build: both circles whole, with a small gap between them.
- [ ] **Coloured meal type icons on Home**, the same as the website.
  - **What:** a cup on a saucer (Breakfast), a soup bowl (Starters), a burger (Lunch), a cloche (Dinner) and a cake slice with a cherry (Dessert), before the label in each meal chip.
  - **Drawings:** copy the SVGs from `MEAL_IC` in `index.html` (24 x 24, flat fills, outline 1.3). Draw them with `react-native-svg`, which is already installed.
  - **Look:** about 24 px. The outline is ink (#161616), and white when the chip is picked (black chip), like on the website. Fills stay the same in light and dark mode.
  - **Where:** the meal chips in `src/app/(tabs)/index.tsx` (the `Chip` used for `MEALS`). Mood, diet and kitchen chips stay as they are.


## App Store Connect (no build needed, but goes in with 1.0.2)

- [ ] **Subtitle:** `Dinner ideas for every mood` (27/30 characters).
- [ ] **Keywords:** don't repeat words that are already in the name or subtitle (daddolo, dinner, ideas, food, every, mood). Use the space for others, such as recipes, recipe, meal planner, shopping list, grocery, italian, healthy, quick, easy, cook, pasta, vegan.
- [ ] **What's New:** for example "See the newest recipes on Home, learn the basics with the new cooking guides, add your own recipe from the + button, put the Dish of the day on your Home Screen with the new widget, and a smoother start screen in dark mode."

## Website

- [ ] Upload the new `daddolo-website.zip` **before** 1.0.2 goes live: its recipe feed has the "newest first" order the app's New recipes section uses, and the guides list and guide colours.

## Known issue until 1.0.2 is live

When the app's light/dark choice differs from the iPhone's, the start screen briefly shows the iPhone's colour before switching.
