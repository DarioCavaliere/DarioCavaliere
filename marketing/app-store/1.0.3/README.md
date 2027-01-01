# App Store screenshots, 1.0.3

Six iPhone screenshots, 1320 × 2868 (6.9" display), in the story-card style: cream page, ink logo with the tagline, one short headline and a real app screen. A different kitchen illustration sits along the bottom of each:

1. Home: everyday
2. Recipe: Italian
3. Shopping list: Middle Eastern
4. Planner: Japanese
5. Kitchen: Mexican
6. Guides: Indian

`make-screenshots.js` makes them. Next to it, it needs the raw app screens (`raw/*.png`), the fonts, `logo-ink.png` (mobile/assets/images/logo-8.png) and the illustrations from `site/tools/card-art/`.

## iPad

`ipad/`: six iPad screenshots, 2064 × 2752 (13" display), same headlines and illustrations, made by `make-ipad-screenshots.js` from the iPad captures (`capture-ipad.js`). The "dishes match" count on Home is hidden, because marketing never states a recipe count.

## Search Results asset

`search/`: the image for App Store search results, in 3840 × 2560, 5244 × 2950 and 1920 × 1280. Made by `make-search-asset.js` on `art/search-background-wide.jpg` (generated in the story-card watercolour style).
