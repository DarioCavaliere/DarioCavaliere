# Instagram carousel: what's new in 1.0.3

Eight slides, 1080 × 1350 (4:5): cream page, the ink logo centred with the tagline (brand guidelines p. 5; ink is approved on light pages), one headline, a large app screen in a phone with the same 9:41 status bar on every phone, and a kitchen illustration from `site/tools/card-art/` along the bottom.

1. Cover: what's new in Daddolo (real iPhone Home screenshot, `raw/home_real.png`)
2. Dish of the day widget (Home Screen drawn from `mobile/src/widgets/DishOfDay.tsx`, with the real Pasta alla Norma photo)
3. Cooking guides
4. Newest recipes first
5. Share your recipe: two steps, the real app Home with the lime + ringed ("Tap +"), an arrow, then the form it opens
6. Also in Daddolo: planner, shopping list, kitchen
7. Also at daddolo.com: the website on a flat illustrated laptop in brand colours (night lid, lilac deck, cream trackpad) over a soft lilac blob (lime logo, "Ciao!", recipe count hidden)
8. Update or download it free: logo, headline, App Store badge, "Link in bio"

Texts come from the in-app "What's new" sheet (`mobile/src/ui/whatsnew.tsx`) and the App Store screenshots. No recipe count anywhere.
`caption.txt` is the post caption. `make-carousel.js` made the slides from the raw app captures (same as the App Store ones), the fonts, `logo-ink.png` and the card-art illustrations.

## Layout system
- Canvas 1080 × 1350, side margins 72. Ink lockup top left (170 wide), black "Swipe →" pill top right on slides 1–7.
- Footer on slides 1–7: small App Store badge bottom left, "daddolo.com" bottom right.
- Slides 1–4: editorial split, text in one column and a full-height phone in the other, alternating sides.
- Slides 5–7: text at the top left, the visual below. Every device sits on one bottom line (y 1226).
- Headlines left aligned in Unbounded Light (300) with one bold word (800) on a lime highlighter stripe, tracking −0.03 em. Subtitles Poppins Medium 26/37. Labels Poppins SemiBold, uppercase, +0.12 em.
- Slide 8: large lockup, headline, App Store badge and a lime "Link in bio" pill, left aligned.
- The share page and the website are captured with the lime logo and "Ciao!", to match the app.
