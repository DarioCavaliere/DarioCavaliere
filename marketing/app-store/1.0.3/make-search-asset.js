const {chromium}=require('playwright');const path=require('path');const fs=require('fs');const D=__dirname;
const SB='<div class="island"></div><div class="sb"><span>9:41</span><svg width="150" height="40" viewBox="0 0 150 40"><rect x="0" y="24" width="8" height="12" rx="2"/><rect x="12" y="18" width="8" height="18" rx="2"/><rect x="24" y="11" width="8" height="25" rx="2"/><rect x="36" y="4" width="8" height="32" rx="2"/><path d="M62 14a22 22 0 0 1 30 0l-4 4a16 16 0 0 0-22 0zM69 21a12 12 0 0 1 16 0l-8 9z"/><rect x="100" y="7" width="42" height="26" rx="8" fill="none" stroke="#161616" stroke-width="3" opacity=".5"/><rect x="104" y="11" width="30" height="18" rx="5"/><rect x="144" y="15" width="4" height="10" rx="2" opacity=".5"/></svg></div>';
const phone=(img,cls)=>`<div class="phone ${cls}"><div class="screen">${SB}<img class="shot" src="raw/${img}.png"></div></div>`;
const html=(W,H)=>{const k=0.6*H/2110;const off=Math.min(0.36*H,0.19*W);return `<!doctype html><html><head><style>
@font-face{font-family:U;src:url(unbounded.woff2)}@font-face{font-family:P5;src:url(poppins-500.woff2)}@font-face{font-family:P6;src:url(poppins-600.woff2)}
*{margin:0;box-sizing:border-box}body{width:${W}px;height:${H}px;overflow:hidden;position:relative;background:#f9f6f0 url(art/search-background-wide.jpg) center bottom/100% auto no-repeat;font-family:P5}
.lock{position:absolute;top:${0.05*H}px;left:50%;transform:translateX(-50%);width:${0.12*H}px;text-align:center}.lock img{display:block;width:100%;aspect-ratio:5/2;object-fit:contain}.lock span{display:inline-block;margin-top:${0.12*H*6.5/150}px;font-size:${0.12*H*12.5/150}px;color:#1f1a33;white-space:nowrap}
h1{position:absolute;top:${0.2*H}px;left:0;right:0;text-align:center;font-family:U;font-weight:800;font-size:${0.068*H}px;letter-spacing:-.02em;color:#161616}
.phone{position:absolute;left:50%;top:${0.33*H}px;width:1003px;background:#161616;border-radius:150px;padding:30px;transform-origin:top center;box-shadow:0 40px 90px rgba(31,26,51,.25)}
.screen{border-radius:122px;overflow:hidden;background:#a48cf4;position:relative}
.sb{height:130px;display:flex;align-items:center;justify-content:space-between;padding:22px 78px 0 96px;font-family:P6;font-size:44px;color:#161616}
.island{position:absolute;top:30px;left:50%;transform:translateX(-50%);width:300px;height:88px;border-radius:44px;background:#000}
.shot{display:block;width:943px}
.c{transform:translateX(-50%) scale(${k});z-index:3}
.l{transform:translateX(calc(-50% - ${off/k}px)) translateY(${0.04*H}px) scale(${k*0.9}) rotate(-6deg);z-index:2}
.r{transform:translateX(calc(-50% + ${off/k}px)) translateY(${0.04*H}px) scale(${k*0.9}) rotate(6deg);z-index:2}
</style></head><body>
<div class="lock"><img src="logo-ink.png"><span id="sl">Food for every mood</span></div>
<h1>Dinner ideas for every mood</h1>
${phone('recipe','l')}${phone('home','c')}${phone('planner','r')}
</body></html>`};
(async()=>{const b=await chromium.launch();
for(const [W,H] of [[3840,2560],[5244,2950],[1920,1280]]){const pg=await b.newPage({viewport:{width:W,height:H}});const f=path.join(D,'_w.html');fs.writeFileSync(f,html(W,H));await pg.goto('file://'+f);await pg.waitForTimeout(600);
await pg.evaluate(async()=>{await document.fonts.ready;const sl=document.getElementById('sl'),w=document.querySelector('.lock').getBoundingClientRect().width;sl.style.fontSize=(parseFloat(getComputedStyle(sl).fontSize)*0.85*w/sl.getBoundingClientRect().width)+'px';});await pg.waitForTimeout(200);
await pg.screenshot({path:path.join(D,`daddolo-search-${W}x${H}.png`)});await pg.close();}
await b.close();})();
