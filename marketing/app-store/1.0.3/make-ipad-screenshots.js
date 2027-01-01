const {chromium}=require('playwright');const path=require('path');
const D=__dirname;
const slides=[
 ['home','everyday','What are you in the mood for?','Pick a mood and find tonight’s dinner.'],
 ['recipe','italian','Cook it step by step','Change the servings and tick what you already have.'],
 ['list','middle-eastern','Shop by aisle','One list for all your recipes, to share with family.'],
 ['planner','japanese','Plan your week','Give every day a dish, then shop for all of it.'],
 ['kitchen','mexican','Tell us what you’ve got','We’ll find something delicious to make.'],
 ['guides','indian','Learn the basics','Fresh pasta, risotto, ramen and more, explained.'],
];
const html=(img,art,h,sub)=>`<!doctype html><html><head><style>
@font-face{font-family:U;src:url(unbounded.woff2)}@font-face{font-family:P5;src:url(poppins-500.woff2)}@font-face{font-family:P6;src:url(poppins-600.woff2)}
*{margin:0;box-sizing:border-box}body{width:2064px;height:2752px;background:#faf5f1;overflow:hidden;position:relative;font-family:P5}
.lock{position:absolute;top:110px;left:50%;transform:translateX(-50%);width:340px;text-align:center}.lock img{display:block;width:340px;height:136px;object-fit:contain}.lock span{display:inline-block;margin-top:8px;font-family:P5;font-size:28px;line-height:34px;color:#1f1a33;white-space:nowrap}
h1{position:absolute;top:370px;left:140px;right:140px;text-align:center;font-family:U;font-weight:800;font-size:116px;line-height:1.06;letter-spacing:-2px;color:#161616;text-wrap:balance}
p{position:absolute;top:var(--pt);left:200px;right:200px;text-align:center;font-size:54px;line-height:1.3;color:#1f1a33;text-wrap:balance}
.phone{box-shadow:0 30px 70px rgba(31,26,51,.22);position:absolute;left:50%;transform:translateX(-50%);top:var(--top);width:1788px;background:#161616;border-radius:110px;padding:60px}
.screen{border-radius:52px;overflow:hidden;background:#a48cf4;position:relative}
.sb{height:48px;display:flex;align-items:center;justify-content:space-between;padding:6px 40px 0 44px;font-family:P6;font-size:26px;color:#161616}
.island{position:absolute;top:30px;left:50%;transform:translateX(-50%);width:300px;height:88px;border-radius:44px;background:#000}
.shot{display:block;width:1668px}.art{position:absolute;left:0;bottom:-50px;width:2064px;-webkit-mask-image:linear-gradient(to bottom,transparent 0,#000 280px)}
</style></head><body>
<div class="lock"><img src="logo-ink.png"><span id="sl">Food for every mood</span></div><h1 id="h">${h}</h1><p id="p">${sub}</p>
<img class="art" src="${art}.jpg"><div class="phone" id="ph"><div class="screen"><div class="sb"><span>9:41&nbsp;&nbsp;Mon 11 Jan</span><svg width="100" height="27" viewBox="0 0 150 40"><rect x="0" y="24" width="8" height="12" rx="2"/><rect x="12" y="18" width="8" height="18" rx="2"/><rect x="24" y="11" width="8" height="25" rx="2"/><rect x="36" y="4" width="8" height="32" rx="2"/><path d="M62 14a22 22 0 0 1 30 0l-4 4a16 16 0 0 0-22 0zM69 21a12 12 0 0 1 16 0l-8 9z"/><rect x="100" y="7" width="42" height="26" rx="8" fill="none" stroke="#161616" stroke-width="3" opacity=".5"/><rect x="104" y="11" width="30" height="18" rx="5"/><rect x="144" y="15" width="4" height="10" rx="2" opacity=".5"/></svg></div><img class="shot" src="ipad/${img}.png"></div></div>

</body></html>`;
(async()=>{const fs=require('fs');const b=await chromium.launch();const pg=await b.newPage({viewport:{width:2064,height:2752}});
let i=1;for(const [img,art,h,sub] of slides){const f=path.join(D,'_s.html');fs.writeFileSync(f,html(img,art,h,sub));await pg.goto('file://'+f);await pg.waitForTimeout(500);await pg.evaluate(async()=>{await document.fonts.ready;const B=document.body.style;const sl=document.getElementById('sl');sl.style.fontSize=(28*289/sl.getBoundingClientRect().width)+'px';const h=document.getElementById('h').getBoundingClientRect();B.setProperty('--pt',(h.bottom+30)+'px');const p=document.getElementById('p').getBoundingClientRect();const top=p.bottom+64;B.setProperty('--top',top+'px');
 const ph=document.getElementById('ph');const H=ph.getBoundingClientRect().height;const room=2752-150-top;{const k=Math.min(room/H,0.86);ph.style.transformOrigin='top center';ph.style.transform='translateX(-50%) scale('+k+')';}});await pg.waitForTimeout(200);
await pg.screenshot({path:path.join(D,'outipad',`daddolo-ipad-${i}-${img}.png`)});i++;}
await b.close();})();
