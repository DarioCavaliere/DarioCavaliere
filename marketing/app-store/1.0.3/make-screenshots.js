const {chromium}=require('playwright');const path=require('path');
const D=__dirname;
const slides=[
 ['home','What are you in the mood for?','Pick a mood and find tonight’s dinner.'],
 ['recipe','Cook it step by step','Change the servings and tick what you already have.'],
 ['list','Shop by aisle','One list for all your recipes, to share with family.'],
 ['planner','Plan your week','Give every day a dish, then shop for all of it.'],
 ['kitchen','Tell us what you’ve got','We’ll find something delicious to make.'],
 ['guides','Learn the basics','Fresh pasta, risotto, ramen and more, explained.'],
];
const html=(img,h,sub)=>`<!doctype html><html><head><style>
@font-face{font-family:U;src:url(unbounded.woff2)}@font-face{font-family:P5;src:url(poppins-500.woff2)}@font-face{font-family:P6;src:url(poppins-600.woff2)}
*{margin:0;box-sizing:border-box}body{width:1320px;height:2868px;background:#a48cf4 url(bgfull.png) 0 0/1320px 2868px no-repeat;overflow:hidden;position:relative;font-family:P5}
.lock{position:absolute;top:96px;left:50%;transform:translateX(-50%);width:300px;text-align:center}.lock img{display:block;width:300px;height:120px;object-fit:contain}.lock span{display:inline-block;margin-top:7px;font-family:P5;font-size:25px;line-height:30px;color:#1f1a33;white-space:nowrap}
h1{position:absolute;top:330px;left:90px;right:90px;text-align:center;font-family:U;font-weight:800;font-size:100px;line-height:1.06;letter-spacing:-2px;color:#161616;text-wrap:balance}
p{position:absolute;top:var(--pt);left:130px;right:130px;text-align:center;font-size:46px;line-height:1.3;color:#1f1a33;text-wrap:balance}
.phone{box-shadow:0 30px 80px rgba(31,26,51,.28);position:absolute;left:50%;transform:translateX(-50%);top:var(--top);width:1003px;background:#161616;border-radius:150px;padding:30px}
.screen{border-radius:122px;overflow:hidden;background:#a48cf4;position:relative}
.sb{height:130px;display:flex;align-items:center;justify-content:space-between;padding:22px 78px 0 96px;font-family:P6;font-size:44px;color:#161616}
.island{position:absolute;top:30px;left:50%;transform:translateX(-50%);width:300px;height:88px;border-radius:44px;background:#000}
.shot{display:block;width:943px}.veg{position:absolute;z-index:5;filter:drop-shadow(0 14px 22px rgba(31,26,51,.25))}#vl{width:420px}#vr{width:380px}
</style></head><body>
<div class="lock"><img src="logo.png"><span id="sl">Food for every mood</span></div><h1 id="h">${h}</h1><p id="p">${sub}</p>
<img class="veg" id="vl" src="left.png"><img class="veg" id="vr" src="right.png"><div class="phone" id="ph"><div class="screen"><div class="island"></div><div class="sb"><span>9:41</span><svg width="150" height="40" viewBox="0 0 150 40"><rect x="0" y="24" width="8" height="12" rx="2"/><rect x="12" y="18" width="8" height="18" rx="2"/><rect x="24" y="11" width="8" height="25" rx="2"/><rect x="36" y="4" width="8" height="32" rx="2"/><path d="M62 14a22 22 0 0 1 30 0l-4 4a16 16 0 0 0-22 0zM69 21a12 12 0 0 1 16 0l-8 9z"/><rect x="100" y="7" width="42" height="26" rx="8" fill="none" stroke="#161616" stroke-width="3" opacity=".5"/><rect x="104" y="11" width="30" height="18" rx="5"/><rect x="144" y="15" width="4" height="10" rx="2" opacity=".5"/></svg></div><img class="shot" src="raw/${img}.png"></div></div>

</body></html>`;
(async()=>{const fs=require('fs');const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1320,height:2868}});
let i=1;for(const [img,h,sub] of slides){const f=path.join(D,'_s.html');fs.writeFileSync(f,html(img,h,sub));await pg.goto('file://'+f);await pg.waitForTimeout(500);await pg.evaluate(async()=>{await document.fonts.ready;const B=document.body.style;const sl=document.getElementById('sl');sl.style.fontSize=(25*255/sl.getBoundingClientRect().width)+'px';const h=document.getElementById('h').getBoundingClientRect();B.setProperty('--pt',(h.bottom+30)+'px');const p=document.getElementById('p').getBoundingClientRect();const top=p.bottom+64;B.setProperty('--top',top+'px');
 const ph=document.getElementById('ph');const H=ph.getBoundingClientRect().height;const room=2868-260-top;{const k=Math.min(room/H,0.84);ph.style.transformOrigin='top center';ph.style.transform='translateX(-50%) scale('+k+')';}const r=ph.getBoundingClientRect();const vl=document.getElementById('vl'),vr=document.getElementById('vr');const lh=vl.getBoundingClientRect().height,rh=vr.getBoundingClientRect().height;vl.style.left=(r.left+50-420)+'px';vl.style.top=(r.bottom-190-lh)+'px';vr.style.left=(r.right-50)+'px';vr.style.right='auto';vr.style.top=(r.bottom-170-rh)+'px';});await pg.waitForTimeout(200);
await pg.screenshot({path:path.join(D,'out',`daddolo-appstore-${i}-${img}.png`)});i++;}
await b.close();})();
