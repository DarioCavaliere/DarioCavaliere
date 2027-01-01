# To-do for Claude in Chrome: App Store Connect, Daddolo 1.0.3 (part 1)

Paste everything below into Claude in Chrome. I'm signed in to App Store Connect in Chrome.

Run it after build 24 has been uploaded and Apple has finished processing it (Apple usually emails when a build is ready).

---

Please do these steps in App Store Connect for my app **Daddolo** (Apple ID 6845081588):
https://appstoreconnect.apple.com/apps/6845081588

**Rules**
- Don't press "Add for Review", "Submit to App Review" or anything else that sends the app to Apple. I'll do that myself later.
- Only choose a build as described in step 6, and only touch screenshots as described in step 5. Don't change the price, availability, privacy or age rating.
- Don't change anything not listed here.
- Stop and tell me if:
  - a page asks for a password or a two-factor code,
  - a field or button isn't where described,
  - Apple shows an error,
  - or anything is unclear.
- After each step, say what you changed. At the end, show me a screenshot of each page you edited.

## 1. Change the version number from 1.0.2 to 1.0.3

1. On the app page, in the left column under **iOS App**, open the version marked **1.0.2 Prepare for Submission**.
2. Change the version number at the top of the page from `1.0.2` to `1.0.3`.
3. Press **Save** (top right).
4. Check that the left column now shows **1.0.3 Prepare for Submission**.

If the version can't be changed, or it shows a status other than "Prepare for Submission", stop and tell me.

## 2. What's New in This Version (on the 1.0.3 page)

1. Scroll to **What's New in This Version**.
2. Replace the text with this, exactly:

```
See the newest recipes on Home, learn the basics with the new cooking guides, add your own recipe from the + button, and put the Dish of the day on your Home Screen with the new widget. Plus new icons on the meal and diet filters, and a smoother start screen in dark mode.
```

3. If the page also has **Keywords**, use step 3 below on this page too.
4. Press **Save**.

## 3. Keywords (on the 1.0.3 page, English)

1. Find the **Keywords** field. It's on the version page, near Promotional Text and Description.
2. Replace the content with this, exactly (no spaces after the commas, 100 characters):

```
recipes,meal planner,shopping list,grocery,italian,healthy,quick,easy,cook,pasta,vegan,guides,weekly
```

3. Press **Save**.

## 4. Subtitle (App Information)

1. In the left column under **General**, open **App Information**.
2. In the English (or primary language) section, set **Subtitle** to exactly:

```
Dinner ideas for every mood
```

3. Don't change the Name, the categories or anything else on this page.
4. Press **Save**.

If the Subtitle field can't be edited, it may only be editable on the 1.0.3 version page. Look there, and if it still isn't editable, tell me.

## 5. iPhone screenshots (on the 1.0.3 page)

1. Scroll to **Previews and Screenshots** and open the **iPhone** tab. Look for the largest size, usually "iPhone 6.9\" Display"; if it isn't there, use the size that has screenshots.
2. Tell me how many screenshots are there now, and take a screenshot of that section before changing anything.
3. Delete all of the existing **iPhone** screenshots in that size. Don't touch iPad screenshots or any app preview videos.
4. Then **stop and ask me to upload the new ones**. I'll drag these six files in myself, in this order (they're 1320 × 2868 pixels):
   1. `daddolo-appstore-1-home.png`: What are you in the mood for?
   2. `daddolo-appstore-2-recipe.png`: Cook it step by step
   3. `daddolo-appstore-3-list.png`: Shop by aisle
   4. `daddolo-appstore-4-planner.png`: Plan your week
   5. `daddolo-appstore-5-kitchen.png`: Tell us what you've got
   6. `daddolo-appstore-6-guides.png`: Learn the basics
5. When I say they're uploaded, check that there are six, in the order above, and that smaller iPhone sizes say they use the 6.9" screenshots. Then press **Save**.

## 6. Build (on the 1.0.3 page)

1. Scroll to the **Build** section.
2. If a build is already selected there, remove it (the minus or remove button next to it). Don't remove anything else.
3. Press **Add Build** (or the + next to Build) and choose **1.0.3 (24)**. Don't choose build 22 or 23.
4. If Apple asks about export compliance or encryption, stop and tell me what it asks.
5. Press **Save**.

If build 24 isn't in the list, or it says "Processing", stop and tell me.

## 7. Final check

Open the 1.0.3 page and App Information again, and confirm:
- The version is **1.0.3**, with status **Prepare for Submission**.
- **What's New**, **Keywords** and **Subtitle** match the texts above exactly.
- The iPhone screenshots are the six new ones, in order.
- The selected build is **1.0.3 (24)**.
- Nothing has been submitted for review.

Then send me the screenshots.
