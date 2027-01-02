# Instagram carousel: what's new in 1.0.3

Eight slides, 1080 × 1350 (4:5), styled like the iPhone app: purple page, the lime logo centred with the tagline in night (brand guidelines p. 5: on purple the slogan is #1F1A33), one headline, an app screen in a phone with the same 9:41 status bar on every phone, and a kitchen illustration from `site/tools/card-art/` in a cream card along the bottom.

1. Cover: what's new in Daddolo (real iPhone Home screenshot, `raw/home_real.png`)
2. Dish of the day widget (Home Screen drawn from `mobile/src/widgets/DishOfDay.tsx`, with the real Pasta alla Norma photo)
3. Cooking guides
4. Newest recipes first
5. Share your recipe (the form the lime + opens, with a close-up of the + on Home)
6. Also in Daddolo: planner, shopping list, kitchen
7. Also at daddolo.com: the website on a laptop and a phone (lime logo, "Ciao!", recipe count hidden)
8. Update or download it free, App Store badge, link in bio

Texts come from the in-app "What's new" sheet (`mobile/src/ui/whatsnew.tsx`) and the App Store screenshots. No recipe count anywhere.
`caption.txt` is the post caption. `make-carousel.js` made the slides from the raw app captures (same as the App Store ones), the fonts, `logo-ink.png` and the card-art illustrations.
