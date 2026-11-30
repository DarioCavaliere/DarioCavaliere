// Homepage share image (Reddit, WhatsApp, Facebook…): 1200x630, drawn with the app's own mood chips and colours.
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
  const count = JSON.parse(fs.readFileSync(path.join(ROOT, "site/.pins.json"), "utf8")).length;
  await p.evaluate(({ F, count, logo, photos }) => {
    const moods = document.querySelector("#moods .mood-chips:not(.meal-chips):not(.kitchen-chips)").outerHTML;
    const kitchens = document.querySelector("#moods .kitchen-chips").outerHTML;
    document.documentElement.setAttribute("data-theme", "light");
    document.body.innerHTML = `
<style>
@font-face{font-family:"Modak";src:url("${F}/Modak-Regular.ttf")}
@font-face{font-family:"Unbounded";src:url("${F}/Unbounded[wght].ttf");font-weight:100 900}
@font-face{font-family:"Poppins";src:url("${F}/Poppins-Regular.ttf");font-weight:400}
@font-face{font-family:"Poppins";src:url("${F}/Poppins-SemiBold.ttf");font-weight:600}
html,body{margin:0;width:1200px;height:630px;overflow:hidden;background:#a48cf4!important;opacity:1!important}
.share{position:relative;width:1200px;height:630px;box-sizing:border-box;padding:34px 40px;font-family:Poppins,sans-serif;color:#161616}
.top{display:flex;align-items:center;justify-content:space-between;margin-bottom:20px}
.sb{display:flex;flex-direction:column;align-items:center;color:#d8f26e;font-size:21px;font-weight:400;line-height:1.1}
.sb img{height:92px;margin-bottom:2px}
.right{display:flex;align-items:center;gap:18px}
.cnt{font:600 22px Poppins;color:#161616}.cnt b{font:800 30px Unbounded;margin-right:6px;vertical-align:-3px}
.pill{background:#d8f26e;border:3px solid #161616;border-radius:999px;padding:12px 28px;font:600 26px Poppins;box-shadow:4px 4px 0 #161616}
.card{position:relative;background:#ffc27a;border:3px solid #161616;border-radius:44px;padding:34px 40px 38px;height:404px;box-sizing:border-box;overflow:hidden}
h1{font:800 46px/1.08 Unbounded,sans-serif;letter-spacing:-.01em;margin:0 0 22px;max-width:700px}
.hi{font-family:Modak,sans-serif;font-weight:400;font-size:1.32em;line-height:.8;color:#d6609a;letter-spacing:.01em}
.mood-chips{display:flex;flex-wrap:wrap;gap:9px;max-width:740px;margin-bottom:12px}
.mchip{font-size:18px!important;pointer-events:none}
.kitchen-chips .mchip{padding:8px 16px!important}
.plates{position:absolute;right:-40px;top:26px;width:380px;height:380px}
.plates img{position:absolute;border-radius:50%;border:4px solid #161616;object-fit:cover;background:#fffdf8}
.count{position:absolute;right:44px;bottom:34px;background:#fffdf8;border:3px solid #161616;border-radius:22px;padding:8px 18px;font:600 20px Poppins;transform:rotate(-3deg)}
.count b{font:800 30px Unbounded;margin-right:6px;vertical-align:-2px}
</style>
<div class="share">
  <div class="top"><div class="sb"><img src="${logo}" alt=""><span>Food for every mood</span></div><div class="right"><span class="cnt"><b>${count}</b>recipes · 7 kitchens</span><div class="pill">daddolo.com</div></div></div>
  <div class="card">
    <h1><span class="hi">Ciao!</span> What are you in the mood for today?</h1>
    ${moods}${kitchens}
    <div class="plates">
      <img src="${photos[0]}" style="width:230px;height:230px;left:150px;top:0">
      <img src="${photos[1]}" style="width:190px;height:190px;left:20px;top:150px">
      <img src="${photos[2]}" style="width:170px;height:170px;left:210px;top:205px">
    </div>
  </div>
</div>`;
  }, { F: "file://" + FONTS, count, logo: url("assets/logo-daddolo-lime.png"),
       photos: ["i-cacio", "j-shoyu", "h-tiramisu"].map(id => url(`assets/food/${id}-original.jpg`)) });
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(600);
  fs.mkdirSync(path.join(dist, "img/og"), { recursive: true });
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "site/site.config.json"), "utf8"));
  const out = path.join(dist, `img/og/${cfg.shareImage || "daddolo-share"}.jpg`);
  await p.screenshot({ path: out, type: "jpeg", quality: 90 });
  await b.close();
  console.log("share image:", out);
})();
