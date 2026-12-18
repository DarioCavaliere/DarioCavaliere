// Homepage share image (Reddit, WhatsApp, Facebook…): 1200x630, the mood chips on the Italian watercolour illustration (no recipe count: it keeps growing).
// Usage: node site/tools/make-share.js <dist-folder>   (uses the pre-installed Playwright/Chromium)
const path = require("path"), fs = require("fs");
const { chromium } = require("playwright");
const ROOT = path.resolve(__dirname, "../.."), FONTS = path.join(ROOT, "site/tools/fonts");
const dist = process.argv[2]; if (!dist) { console.error("usage: node site/tools/make-share.js <dist>"); process.exit(1); }
const url = f => "file://" + path.join(ROOT, f);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await p.goto(url("index.html")); await p.waitForTimeout(1200);
  await p.evaluate(({ F, logo, art }) => {
    const moods = document.querySelector("#moods .mood-chips:not(.meal-chips):not(.kitchen-chips)").outerHTML;
    document.documentElement.setAttribute("data-theme", "light");
    document.body.innerHTML = `
<style>
@font-face{font-family:"Modak";src:url("${F}/Modak-Regular.ttf")}
@font-face{font-family:"Unbounded";src:url("${F}/Unbounded[wght].ttf");font-weight:100 900}
@font-face{font-family:"Poppins";src:url("${F}/Poppins-Regular.ttf");font-weight:400}
@font-face{font-family:"Poppins";src:url("${F}/Poppins-Medium.ttf");font-weight:500}
@font-face{font-family:"Poppins";src:url("${F}/Poppins-SemiBold.ttf");font-weight:600}
html,body{margin:0;width:1200px;height:630px;overflow:hidden;background:#faf5f0!important;opacity:1!important}
.share{position:relative;width:1200px;height:630px;font-family:Poppins,sans-serif;color:#1f1a33}
.bgart{position:absolute;left:0;bottom:-80px;width:1200px;height:auto;border:0!important;border-radius:0!important;box-shadow:none!important;max-width:none}
.sb{position:absolute;left:44px;top:34px;display:flex;flex-direction:column;align-items:center;font-size:19px;font-weight:500;line-height:1.1}
.sb img{height:70px;margin-bottom:3px}
.pill{position:absolute;right:44px;top:44px;background:#d8f26e;border:3px solid #1f1a33;border-radius:999px;padding:10px 26px;font:600 24px Poppins}
.mid{position:absolute;left:0;right:0;top:150px;display:flex;flex-direction:column;align-items:center;text-align:center}
h1{font:800 44px/1.1 Unbounded,sans-serif;letter-spacing:-.01em;margin:0 0 24px;max-width:640px}
.hi{font-family:Modak,sans-serif;font-weight:400;font-size:1.32em;line-height:.8;color:#d6609a;letter-spacing:.01em}
.mood-chips{display:flex;flex-wrap:wrap;justify-content:center;gap:9px;max-width:600px}
.mchip{font-size:17px!important;pointer-events:none;background:#fffdf8!important}
</style>
<div class="share">
  <img class="bgart" src="${art}">
  <div class="sb"><img src="${logo}" alt=""><span>Food for every mood</span></div>
  <div class="pill">daddolo.com</div>
  <div class="mid"><h1><span class="hi">Ciao!</span> What are you in the mood for today?</h1>${moods}</div>
</div>`;
  }, { F: "file://" + FONTS, logo: url("assets/logo-daddolo-navy.png"), art: url("site/tools/card-art/share-italian.jpg") });
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(600);
  fs.mkdirSync(path.join(dist, "img/og"), { recursive: true });
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "site/site.config.json"), "utf8"));
  const out = path.join(dist, `img/og/${cfg.shareImage || "daddolo-share"}.jpg`);
  await p.screenshot({ path: out, type: "jpeg", quality: 90 });
  await b.close();
  console.log("share image:", out);
})();
