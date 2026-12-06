# Daddolo app

The iPhone and Android app for daddolo.com, built with Expo (React Native).
The website stays completely free. The app is free too, and **Daddolo+** is an optional upgrade at €3.99 a month or €29.99 a year.

## What's free and what's Daddolo+

| Free | Daddolo+ |
| --- | --- |
| All recipes, with mood, meal, diet and kitchen filters | No ads |
| Dish of the day and Chef's picks | Offline recipes (all recipes and photos saved on the phone) |
| Search, scaled ingredients and shopping list | Weekly meal planner |
| Up to 5 favourites | Unlimited favourites |
| | Shopping list shared with family |
| | What's in your kitchen? (cook with what you have) |
| | Time & calories filters |

In the free app, Plus features appear greyed out with an "Unlock with Daddolo+" message that opens the paywall.

## How it works

- Recipes come from `https://www.daddolo.com/data/app-recipes.json`, which `site/tools/build.mjs` writes on every site build. Upload the site zip so the app sees new recipes.
- Saved things (favourites, list, planner, kitchen ingredients) stay on the phone (AsyncStorage).
- Purchases go through RevenueCat (`src/lib/purchases.ts`), with an entitlement called `plus`.

## Run it

```
npm install
npx expo start
```

On a test build with no store connected, "Get Daddolo+" turns on a preview mode so you can try the Plus features.

## Environment variables (set in EAS, never committed)

- `EXPO_PUBLIC_RC_IOS_KEY`, `EXPO_PUBLIC_RC_ANDROID_KEY`: RevenueCat public SDK keys
- `EXPO_PUBLIC_DATA_URL` (optional): a different site to load recipes from, for testing
