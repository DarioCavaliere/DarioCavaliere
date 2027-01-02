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
- Canvas 1080 × 1350, side margins 72.
- Logo lockup at y 56; counter centred on the logo's line, right margin 72.
- Label 44 below the lockup, headline 20 below the label, subtitle 18 below the headline, devices start 48 below the text.
- Every phone, the phone fan and the laptop sit on one bottom line (y 1290) and are shown in full.
- Headlines: Unbounded 800, 62 px (cover 74), line height 1.06, tracking −0.028 em. Subtitles: Poppins Medium 28 px, line height 1.4. Labels and counter: Poppins SemiBold, uppercase labels tracked +0.12 em, tabular figures in the counter.
- The share page and the website are captured with the lime logo and "Ciao!", to match the app.
