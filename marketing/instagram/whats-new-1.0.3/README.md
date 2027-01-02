# Instagram carousel: what's new in 1.0.3

Seven slides, 1080 × 1350 (4:5), in the story-card style of the App Store screenshots: cream page, ink logo with the tagline (brand guidelines p. 5), one headline, a real app screen in a phone, a kitchen illustration from `site/tools/card-art/` along the bottom.

1. Cover: what's new in Daddolo (Home screen)
2. Dish of the day widget (Home Screen drawn from `mobile/src/widgets/DishOfDay.tsx`, with the real Pasta alla Norma photo)
3. Cooking guides
4. Newest recipes first
5. Share your recipe (the form the lime + opens, with a close-up of the + on Home)
6. Also in Daddolo: planner, shopping list, kitchen
7. Update or download it free, App Store badge, link in bio

Texts come from the in-app "What's new" sheet (`mobile/src/ui/whatsnew.tsx`) and the App Store screenshots. No recipe count anywhere.
`caption.txt` is the post caption. `make-carousel.js` made the slides from the raw app captures (same as the App Store ones), the fonts, `logo-ink.png` and the card-art illustrations.
