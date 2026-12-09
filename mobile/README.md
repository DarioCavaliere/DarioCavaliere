# Daddolo app

The iPhone and Android app for daddolo.com, built with Expo (React Native).
The website stays completely free.

**At launch the app is completely free:** every feature is open, there are no ads, and nothing mentions Daddolo+.
Later (no fixed date) **Daddolo+** can be switched on as an optional upgrade at €3.99 a month or €29.99 a year; see *Switching Daddolo+ on* below.

## What's free and what's Daddolo+ (once it's switched on)

| Free | Daddolo+ |
| --- | --- |
| All recipes, with mood, meal, diet and kitchen filters | No ads |
| Dish of the day and Chef's picks | Offline recipes (all recipes and photos saved on the phone) |
| Search, scaled ingredients and shopping list | Weekly meal planner |
| Up to 5 favourites | Unlimited favourites |
| Joining a family shopping list | Starting a family shopping list |
| | What's in your kitchen? (cook with what you have) |
| | Time & calories filters |

In the free app, Plus features appear greyed out with an "Unlock with Daddolo+" message that opens the paywall.

## How it works

- Recipes come from `https://www.daddolo.com/data/app-recipes.json`, which `site/tools/build.mjs` writes on every site build. Upload the site zip so the app sees new recipes.
- Saved things (favourites, list, planner, kitchen ingredients) stay on the phone (AsyncStorage).
- **Family shopping list** (`src/lib/family.ts`, screen `src/app/family.tsx`): one list shared live, stored in Firestore at
  `families/<8-character code>` on the same Firebase project as the website. Phones sign in anonymously (no account).
  Someone starts a list and sends the code; others enter it to join. Only members can read or change a list, and the last
  person to leave deletes it. The rules are in `site/firestore.rules`. Invite links like `daddolo://family?code=ABCD2345` open the join screen.
- Purchases go through RevenueCat (`src/lib/purchases.ts`), with an entitlement called `plus`. Before launch.ts switches Daddolo+ on, RevenueCat is never started.

## New-recipe notifications

Off until the person turns them on in Profile (the iPhone asks permission). Worked out on the phone, with no server and no push token:
`src/lib/notify.ts` registers a background task (expo-background-task), iOS runs it when it chooses (often overnight, not after the
app is swiped away), it downloads `app-recipes.json` and shows a local notification for recipe IDs it hasn't seen. Recipes loaded
in the app count as seen. `enableRemoteNotifications` is false in app.json, so no APNs key or push entitlement is needed.

## Firebase setup for the family list (once, in the Firebase console, project dadofood-11d07)

1. Authentication › Sign-in method › add **Anonymous** and enable it.
2. Firestore Database › Rules › paste the whole of `site/firestore.rules` › **Publish** (it adds `families`; the website's rules are unchanged).

## Sign-in setup (Apple and Google, same accounts as daddolo.com)

Signing in is optional. It keeps favourites, the kitchen and the shopping list in step with the website, and lets people add a profile picture.
A phone already in a family list is upgraded in place, so it stays in the list.

1. Firebase › Authentication › Sign-in method › add **Apple** and enable it (for iPhone only, the Services ID and key fields can stay empty).
   Google is already on for the website.
2. Firebase › Project settings › add an **iOS app** with bundle ID `com.daddolo.app`. Open the downloaded `GoogleService-Info.plist` and copy `CLIENT_ID`.
3. Authentication › Sign-in method › Google › Web SDK configuration › copy the **Web client ID**.
4. Add both to the `env` of the production and preview profiles in `eas.json`:
   `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` and `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`. These are public IDs, not secrets.
   `app.config.js` adds the Google URL scheme to the build from the iOS ID.
5. Firestore › Rules › paste `site/firestore.rules` again and **Publish** (it adds `profiles` for pictures).
6. EAS turns on the Sign in with Apple capability for the App ID by itself on the next iOS build.
7. Android, later: add the SHA-1 of the Play signing key to the Android app in Firebase.

Until the IDs are set, the Google button is hidden. The Apple button shows only on iPhone and iPad.
"Delete my account" in Profile deletes the sign-in, the saved items and the picture, as the App Store requires.

## iPhone builds (Expo Workflows, started from GitHub)

`.eas/workflows/ios-testflight.yml` builds the iPhone app on Expo's servers and sends it to TestFlight.
It runs when a commit whose message contains `[ios build]` is pushed to the app branch, or by hand with `npx eas-cli workflow:run ios-testflight.yml`.

Once, before the first run:
1. expo.dev › project **Daddolo** › **GitHub** › install the Expo GitHub app and connect `DarioCavaliere/DarioCavaliere`, base directory `mobile`.
2. iOS signing. Workflows can't sign in to Apple themselves, so this is done once from a computer with Node.js:
   ```
   git clone https://github.com/DarioCavaliere/DarioCavaliere && cd DarioCavaliere/mobile
   git checkout claude/exciting-sagan-owdanl && npm install
   npx eas-cli login                                   # your Expo account
   npx eas-cli credentials -p ios                      # production › set up build credentials (Apple sign-in + code)
                                                       # then: App Store Connect › Manage your API Key › set up for Expo Submit
   ```
   This registers `com.daddolo.app` with Sign in with Apple, and creates the certificate, the provisioning profile and a team API key. All of these are stored on Expo, not in the repo.
3. Create the app in App Store Connect (name Daddolo, bundle ID `com.daddolo.app`), then put its Apple ID in `eas.json` › `submit.production.ios.ascAppId`.

## Switching Daddolo+ on

`src/lib/launch.ts` holds the switch. Add `"EXPO_PUBLIC_PLUS": "on"` to the `env` of the production profile in `eas.json`,
add RevenueCat back (`npx expo install react-native-purchases`, then the one line in `src/lib/purchases.ts`), set up RevenueCat and the store subscriptions, and submit a new build (Apple reviews a first subscription together with a new app version).
Free users then see the greyed-out features, the Daddolo+ page and the Plus button on the home screen. People already in a family list stay in it.

## Run it

```
npm install
npx expo start
```

To try the Daddolo+ version: `EXPO_PUBLIC_PLUS=on npx expo start`. On a test build with no store connected, "Get Daddolo+" turns on a preview mode.

## Environment variables (set in EAS, never committed)

- `EXPO_PUBLIC_RC_IOS_KEY`, `EXPO_PUBLIC_RC_ANDROID_KEY`: RevenueCat public SDK keys
- `EXPO_PUBLIC_PLUS` (optional): `on` switches Daddolo+ on. Unset at launch.
- `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`, `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`: Google sign-in client IDs (public)
- `EXPO_PUBLIC_DATA_URL` (optional): a different site to load recipes from, for testing
