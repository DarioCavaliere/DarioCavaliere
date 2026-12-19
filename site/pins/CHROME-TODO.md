# To-do for Claude in Chrome: schedule the Daddolo recipe cards

You are working in Chrome, signed in to Daddolo's Pinterest business account and Meta Business Suite.

## Rules for the whole job

- Only schedule posts. Don't publish anything right away, and don't delete or edit posts that are already live or scheduled.
- Don't change account settings, boards' privacy, ads or billing. Don't run promotions.
- Don't follow, message or comment on other accounts.
- Don't add the total number of recipes to any text. The count keeps growing.
- Only use the image files and texts listed below. Don't write new descriptions.
- If a page asks for a login, a code, a payment or anything unexpected, stop and ask Dario.
- Before each upload or schedule button, check that the date, time and account are right.
- At the end of each part, report what you scheduled (recipe, date, time) and anything that failed.

## Before you start (Dario does these)

- [ ] Upload the latest `daddolo-website.zip` to Cloudflare Pages. Pinterest fetches the card images from www.daddolo.com, so they must be live first.
- [ ] Check that https://www.daddolo.com/img/pins-card/onigiri-japanese-rice-balls.jpg opens and shows the new watercolour card.
- [ ] Give Claude in Chrome the files: `site/pins/daddolo-cards-next.csv`, `site/pins/instagram-captions.csv` and the folder of 4:5 Instagram cards (`instagram-4x5/`).

## Part 1 — Pinterest

The recipe cards from 1 to 31 December were already uploaded in bulk, so most of them are already scheduled or live. Only the 8 newest recipes are left.

1. [ ] Open pinterest.com and check you are in the Daddolo business account.
2. [ ] Open the scheduled pins (Profile → Pins → Scheduled, or the "Scheduled" tab). Write down which recipe cards are already scheduled, and their dates.
3. [ ] Compare with `daddolo-cards-next.csv` (8 rows: Peperoni ripieni vegetariani al forno, Focaccia al rosmarino, Pasta con peperoni e menta, Burrata su crema di avocado, Carbonara di zucchine, Tamago sando, Mezze maniche con crema di cavolfiore e zafferano, Onigiri). Remove any row that's already scheduled or live, so nothing is pinned twice.
4. [ ] Go to Create → Create Pins in bulk (or "Bulk create Pins") and upload the CSV.
   - The dates are 2–5 January 2027, at 08:00 and 17:00.
   - If Pinterest says the dates are too far ahead, stop. Tell Dario which date it accepts at most. Don't change the dates yourself.
5. [ ] Wait for Pinterest to finish the import. Open 2 of the new pins and check the image (new watercolour card), the board (e.g. "Daddolo – Japanese recipes"), the title, the description and that the link opens the right recipe on daddolo.com.
6. [ ] Report back.

## Part 2 — Instagram (Meta Business Suite)

Instagram has no CSV upload, so each post is scheduled one at a time in Meta Business Suite.

You need the 4:5 cards (1080×1350). The Pinterest cards are 2:3 and Instagram would crop them, so don't use those. If the `instagram-4x5/` folder isn't there, stop and ask Dario.

Each row of `instagram-captions.csv` has: Order, Image file, Recipe, Caption, Suggested date, Suggested time and Recipe link.

1. [ ] Open business.facebook.com and choose the Daddolo business. Go to Planner (or Content → Planner).
2. [ ] Check which Instagram posts are already scheduled. Skip those rows.
3. [ ] Find how far ahead the Planner lets you schedule. Only schedule rows whose date fits. Do the rest in a later session.
4. [ ] For each row, in order:
   - [ ] Create post. Under "Post to", tick only the Daddolo **Instagram** account (untick Facebook unless Dario says otherwise).
   - [ ] Add the photo from the "Image file" column. Check it's the right recipe and that it isn't cropped (keep 4:5 / original).
   - [ ] Paste the caption exactly as it is in the "Caption" column, line breaks included.
   - [ ] Choose Schedule, and set the date and time from "Suggested date" and "Suggested time" (18:00, the account's time zone).
   - [ ] Click Schedule, and check the post shows up in the Planner on the right day.
5. [ ] After every 10 posts, check the Planner for duplicates or wrong days.
6. [ ] Report back: the last row you scheduled, and the date to continue from.

## Notes

- The Instagram suggested dates run one a day from 1 January to 10 June 2027. Dario can change the pace.
- Captions say "link in bio", because links in Instagram captions can't be clicked. The bio link should be https://www.daddolo.com.
- The iPhone app is https://apps.apple.com/app/daddolo/id6845081588. It's free with no ads.
