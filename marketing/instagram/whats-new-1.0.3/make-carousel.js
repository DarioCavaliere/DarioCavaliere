// Instagram carousel (1080 × 1350): what's new in Daddolo 1.0.3, plus the other features.
// Story-card style: cream page, ink logo with tagline, one headline, a real app screen in a phone, a kitchen illustration along the bottom.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const D=__dirname, OUT=path.join(D,'out'); fs.mkdirSync(OUT,{recursive:true});
const W=1080,H=1350,N=8;
const C={purple:'#A48CF4',ink:'#161616',cream:'#FFFDF8',page:'#faf5f1',lime:'#D8F26E',orange:'#FFC27A',pink:'#F6B2EF',sky:'#A6D6F5',coral:'#F2765C',lilac:'#C9B8F7',night:'#1F1A33'};

const statusBar=(k,color)=>`<div class="sb" style="height:${130*k}px;padding:${22*k}px ${78*k}px 0 ${96*k}px;font-size:${44*k}px;color:${color}"><span>9:41</span><svg width="${150*k}" height="${40*k}" viewBox="0 0 150 40" fill="${color}"><rect x="0" y="24" width="8" height="12" rx="2"/><rect x="12" y="18" width="8" height="18" rx="2"/><rect x="24" y="11" width="8" height="25" rx="2"/><rect x="36" y="4" width="8" height="32" rx="2"/><path d="M62 14a22 22 0 0 1 30 0l-4 4a16 16 0 0 0-22 0zM69 21a12 12 0 0 1 16 0l-8 9z"/><rect x="100" y="7" width="42" height="26" rx="8" fill="none" stroke="${color}" stroke-width="3" opacity=".5"/><rect x="104" y="11" width="30" height="18" rx="5"/><rect x="144" y="15" width="4" height="10" rx="2" opacity=".5"/></svg></div>`;
// phone of width w at (x, y); inner is an <img> of a raw 1179-wide app screen, or custom HTML
function phone({w,x,y,src,inner,full,bg=C.purple,sbColor=C.ink,z=2,shadow=true}){
  const k=w/1003;
  return `<div class="phone" style="left:${x}px;top:${y}px;width:${w}px;padding:${30*k}px;border-radius:${150*k}px;z-index:${z};${shadow?'':'box-shadow:none'}">
  <div class="screen" style="border-radius:${122*k}px;background:${bg};height:${2049*k}px">
   <div class="island" style="top:${30*k}px;width:${300*k}px;height:${88*k}px;border-radius:${44*k}px"></div>
   ${full?`<img src="raw/${src}.png" style="position:absolute;left:0;top:0;display:block;width:${943*k}px;height:${2049*k}px;object-fit:cover"><div style="position:absolute;left:0;top:0;right:0;height:${136*k}px;background:${bg}"></div>${statusBar(k,sbColor)}`:statusBar(k,sbColor)+(inner?inner(943*k):`<img class="shot" style="width:${943*k}px" src="raw/${src}.png">`)}
  </div></div>`;
}
const lockup=(w,x,y,center)=>`<div class="lock" style="top:${y}px;${center?`left:50%;transform:translateX(-50%)`:`left:${x}px`};width:${w}px"><img src="logo-lime.png" style="width:${w}px;height:${w*0.4}px"><span class="slogan" data-w="${w*0.85}" style="margin-top:${w*6.5/150}px">Food for every mood</span></div>`;
const counter=i=>`<div class="count">${String(i).padStart(2,'0')}<span> / ${String(N).padStart(2,'0')}</span></div>`;
const card=(art,top)=>`<div class="card" style="top:${top}"><img class="art" src="${art}.jpg"></div>`;
const pill=(text,bg)=>`<div class="pill" style="background:${bg}">${text}</div>`;

// ---- Home Screen with the "Dish of the day" widget (follows mobile/src/widgets/DishOfDay.tsx, light medium + dark small)
const homeScreen=sw=>{const u=sw/393; // px per point
 const dish='Pasta alla Norma', meta='40 min · ≈ 420 kcal · Italian';
 const label=`<span class="wlab" style="font-size:${9*u}px;padding:${3*u}px ${7*u}px;border-radius:${20*u}px">DISH OF THE DAY</span>`;
 return `<div style="position:absolute;inset:0;background:linear-gradient(170deg,#f6b2ef 0%,#f9bcc9 45%,#ffc98f 100%)"></div>
 <div style="position:relative;padding:${14*u}px ${27.5*u}px 0">
  <div class="widget" style="width:${338*u}px;height:${158*u}px;border-radius:${22*u}px;padding:${16*u}px;background:#fffdf8;display:flex;gap:${12*u}px">
   <div style="width:${124*u}px;height:${124*u}px;border-radius:${18*u}px;overflow:hidden;flex:none"><img src="norma.jpg" style="width:100%;height:100%;object-fit:cover"></div>
   <div style="display:flex;flex-direction:column;align-items:flex-start;gap:${6*u}px;min-width:0">${label}
    <div class="wt" style="font-size:${17*u}px;color:#161616">${dish}</div>
    <div style="font-family:P5;font-size:${12*u}px;color:#3b3346;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:${178*u}px">${meta}</div></div>
  </div>
  <div style="display:flex;gap:${22*u}px;margin-top:${22*u}px">
   <div class="widget" style="width:${158*u}px;height:${158*u}px;border-radius:${22*u}px;padding:${16*u}px;background:#1f1a33;display:flex;flex-direction:column;gap:${6*u}px;align-items:flex-start">
    <div style="width:100%;height:${72*u}px;border-radius:${14*u}px;overflow:hidden;flex:none"><img src="norma.jpg" style="width:100%;height:100%;object-fit:cover;object-position:50% 40%"></div>${label}
    <div class="wt" style="font-size:${13*u}px;color:#f6f1ff">${dish}</div>
   </div>
   <div style="display:grid;grid-template-columns:repeat(2,${64*u}px);gap:${16*u}px ${26*u}px;align-content:start">
    <div style="text-align:center"><img src="appicon.png" style="width:${62*u}px;height:${62*u}px;border-radius:${14*u}px;display:block;box-shadow:0 3px 10px rgba(31,26,51,.18)"><div class="ilab" style="font-size:${11.5*u}px;margin-top:${5*u}px">Daddolo</div></div>
   </div>
  </div>
 </div>`;};

// ---- slides
const S=[];
// 1 cover
S.push({art:'everyday',body:`${lockup(230,0,46,true)}
 <div class="eyebrow-row" style="top:232px">${pill('New in version 1.0.3',C.lime)}</div>
 <h1 style="top:292px;font-size:78px">What’s new in Daddolo</h1>
 <p class="sub" style="top:CALC">Cooking guides, a Home Screen widget and more. Swipe to see it all&nbsp;→</p>
 ${phone({w:560,x:260,y:'PHONE',src:'home_real',full:true})}`});
// 2 widget
S.push({art:'middle-eastern',body:`${lockup(190,0,46,true)}${counter(2)}
 <div class="eyebrow-row" style="top:206px">${pill('New',C.pink)}</div>
 <h1 style="top:268px">Dish of the day widget</h1>
 <p class="sub" style="top:CALC">A new recipe on your Home Screen every morning.</p>
 ${phone({w:560,x:260,y:'PHONE',inner:homeScreen,bg:'#f6b2ef',sbColor:'#161616'})}`});
// 3 guides
S.push({art:'italian',body:`${lockup(190,0,46,true)}${counter(3)}
 <div class="eyebrow-row" style="top:206px">${pill('New',C.sky)}</div>
 <h1 style="top:268px">Cooking guides</h1>
 <p class="sub" style="top:CALC">Fresh pasta, risotto, ramen, gnocchi and leftovers, explained step by step.</p>
 ${phone({w:560,x:260,y:'PHONE',src:'guides'})}`});
// 4 newest recipes
S.push({art:'japanese',body:`${lockup(190,0,46,true)}${counter(4)}
 <div class="eyebrow-row" style="top:206px">${pill('New',C.orange)}</div>
 <h1 style="top:268px">Newest recipes first</h1>
 <p class="sub" style="top:CALC">The latest dishes now sit at the top of Home. Tap “Show all” for the full list.</p>
 ${phone({w:560,x:260,y:'PHONE',src:'newrec'})}`});
// 5 share your recipe: the form the lime + opens, and a close-up of the + on Home
S.push({art:'mexican',body:`${lockup(190,0,46,true)}${counter(5)}
 <div class="eyebrow-row" style="top:206px">${pill('New',C.lime)}</div>
 <h1 style="top:268px">Share your recipe</h1>
 <p class="sub" style="top:CALC">Tap the lime + at the top of Home to send us a dish you love.</p>
 ${phone({w:540,x:470,y:'PHONE',src:'share_c'})}
 <div class="zoom" id="zoom"><div class="zoomimg"></div><div class="ring"></div></div>`});
// 6 also in Daddolo
S.push({art:'indian',body:`${lockup(190,0,46,true)}${counter(6)}
 <div class="eyebrow-row" style="top:206px">${pill('Also in Daddolo',C.cream)}</div>
 <h1 style="top:268px">Plan the week, shop by aisle</h1>
 <p class="sub" style="top:CALC">Give every day a dish, get one list for all of it, or cook with what’s already in your kitchen.</p>
 ${phone({w:430,x:-46,y:'PHONE+70',src:'kitchen',z:2})}
 ${phone({w:430,x:696,y:'PHONE+70',src:'list',z:2})}
 ${phone({w:480,x:300,y:'PHONE',src:'planner',z:3})}`});
// 7 the website: desktop in a laptop, mobile site in a phone
S.push({art:'middle-eastern',body:`${lockup(190,0,46,true)}${counter(7)}
 <div class="eyebrow-row" style="top:206px">${pill('On the web',C.sky)}</div>
 <h1 style="top:268px">Also at daddolo.com</h1>
 <p class="sub" style="top:CALC">The same recipes in your browser, on your laptop or your phone.</p>
 <div class="laptop" style="top:var(--lap)"><div class="lscreen"><div class="cam"></div><img src="raw/web_desktop.png"></div><div class="lbase"><div class="notch"></div></div></div>
 ${phone({w:300,x:712,y:'PHONE+70',src:'web_mobile',bg:'#a48cf4',z:4})}`});
// 8 call to action
S.push({art:'everyday',cta:true,cardTop:'1035px',body:`${counter(8)}
 ${lockup(400,0,170,true)}
 <h1 style="top:470px;font-size:74px">Update or download it free</h1>
 <p class="sub" style="top:CALC">On the App Store, with no ads. Android is on the way.</p>
 <div class="cta" style="top:CTA"><img src="app-store-badge.svg" style="height:96px;display:block"><div class="pill big" style="background:${C.lime}">Link in bio</div></div>`});

const html=s=>`<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:U;src:url(unbounded.woff2)}@font-face{font-family:P5;src:url(poppins-500.woff2)}@font-face{font-family:P6;src:url(poppins-600.woff2)}@font-face{font-family:R;src:url(nunito.woff2);font-weight:200 1000}
*{margin:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;background:${C.purple};overflow:hidden;position:relative;font-family:P5;color:${C.ink}}
.lock{position:absolute;text-align:center;z-index:5}.lock img{display:block;object-fit:contain}.slogan{display:inline-block;font-family:P5;color:${C.night};white-space:nowrap}
.count{position:absolute;top:66px;right:64px;font-family:P6;font-size:26px;letter-spacing:1px;color:${C.ink};z-index:5}.count span{color:#8a8298}
.eyebrow-row{position:absolute;left:0;right:0;display:flex;justify-content:center;z-index:5}
.pill{display:inline-block;font-family:P6;font-size:22px;letter-spacing:1.6px;text-transform:uppercase;padding:9px 22px 8px;border-radius:999px;border:2.5px solid ${C.ink};color:${C.ink}}
.pill.big{font-size:30px;letter-spacing:.5px;text-transform:none;padding:16px 36px 15px}
h1{position:absolute;left:70px;right:70px;text-align:center;font-family:U;font-weight:800;font-size:66px;line-height:1.08;letter-spacing:-1.5px;text-wrap:balance;z-index:5}
.sub{position:absolute;left:120px;right:120px;text-align:center;font-size:31px;line-height:1.35;color:${C.night};text-wrap:balance;z-index:5}
.card{position:absolute;left:36px;right:36px;bottom:-80px;background:#fdf6f0;border:3px solid ${C.ink};border-radius:64px;overflow:hidden;z-index:1}
.art{position:absolute;left:0;bottom:46px;width:100%;-webkit-mask-image:linear-gradient(to bottom,transparent 0,#000 140px)}
.phone{position:absolute;background:#161616;box-shadow:0 28px 60px rgba(31,26,51,.24),0 4px 14px rgba(31,26,51,.12)}
.screen{overflow:hidden;position:relative}
.sb{display:flex;align-items:center;justify-content:space-between;font-family:P6;position:relative;z-index:2}
.island{position:absolute;left:50%;transform:translateX(-50%);background:#000;z-index:3}
.shot{display:block}
.widget{box-shadow:0 6px 18px rgba(31,26,51,.18)}
.wlab{font-family:R;font-weight:900;background:${C.lime};color:#161616;letter-spacing:.3px;white-space:nowrap}
.wt{font-family:R;font-weight:900;line-height:1.15;letter-spacing:-.2px}
.ilab{font-family:P5;color:#fff;text-shadow:0 1px 4px rgba(31,26,51,.55)}
.zoom{position:absolute;left:40px;width:450px;height:188px;border-radius:34px;border:3px solid ${C.ink};overflow:hidden;z-index:6;box-shadow:0 20px 44px rgba(31,26,51,.24);background:${C.purple}}
.zoomimg{position:absolute;inset:0;background:url(raw/home_real.png) no-repeat}
.ring{position:absolute;border:5px solid ${C.ink};border-radius:50%;box-shadow:0 0 0 7px ${C.lime}}
.laptop{position:absolute;left:70px;width:700px;z-index:3}
.lscreen{position:relative;background:#161616;border-radius:26px 26px 0 0;padding:18px 18px 22px;box-shadow:0 24px 50px rgba(31,26,51,.22)}
.lscreen img{display:block;width:100%;border-radius:4px}
.cam{position:absolute;top:7px;left:50%;width:6px;height:6px;margin-left:-3px;border-radius:50%;background:#3a3a44}
.lbase{position:relative;margin:0 -46px;height:22px;background:linear-gradient(#e7e2ef,#c9c2d6);border-radius:0 0 22px 22px;box-shadow:0 14px 26px rgba(31,26,51,.2)}
.notch{position:absolute;top:0;left:50%;width:120px;margin-left:-60px;height:9px;background:#b3abc4;border-radius:0 0 10px 10px}
.cta{position:absolute;left:0;right:0;display:flex;gap:26px;justify-content:center;align-items:center;z-index:5}
</style></head><body>${s.body}${card(s.art,s.cardTop||'var(--card)')}</body></html>`;

(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:1});
 for(let i=0;i<S.length;i++){
  let body=S[i].body.replace(/top:PHONE\+70px|top:PHONE\+70/g,'top:var(--ph2)').replace(/top:PHONEpx|top:PHONE/g,'top:var(--ph)').replace('top:CALC','top:var(--sub)').replace('top:CTA','top:var(--cta)');
  const f=path.join(D,'_c.html');fs.writeFileSync(f,html({...S[i],body}));await pg.goto('file://'+f);
  await pg.evaluate(async(Z)=>{await document.fonts.ready;
   for(const s of document.querySelectorAll('.slogan')){const w=+s.dataset.w;s.style.fontSize='20px';s.style.fontSize=(20*w/s.getBoundingClientRect().width)+'px';s.style.lineHeight=(parseFloat(s.style.fontSize)*15/12.5)+'px';}
   const R=document.documentElement.style;const h=document.querySelector('h1').getBoundingClientRect();R.setProperty('--sub',(h.bottom+22)+'px');
   const p=document.querySelector('.sub').getBoundingClientRect();const top=Math.max(p.bottom+54,560);R.setProperty('--ph',top+'px');R.setProperty('--card',(top+130)+'px');R.setProperty('--lap',(top+10)+'px');R.setProperty('--ph2',(top+70)+'px');R.setProperty('--cta',(p.bottom+46)+'px');
   const z=document.getElementById('zoom');if(z){ // close-up of the Home top bar, the lime + ringed
     const ph=document.querySelector('.phone').getBoundingClientRect();z.style.top=(ph.top+170)+'px';
     const zi=z.querySelector('.zoomimg');const sc=Z.sc;zi.style.backgroundSize=(Z.iw*sc)+'px auto';zi.style.backgroundPosition=(-Z.x0*sc)+'px '+(-Z.y0*sc)+'px';
     const r=z.querySelector('.ring');const cx=(Z.px-Z.x0)*sc,cy=(Z.py-Z.y0)*sc,rad=Z.r*sc;Object.assign(r.style,{left:(cx-rad)+'px',top:(cy-rad)+'px',width:2*rad+'px',height:2*rad+'px'});}
  },{iw:1320,sc:450/870,x0:420,y0:125,px:1050,py:331,r:80});
  await pg.waitForTimeout(300);
  await pg.screenshot({path:path.join(OUT,`daddolo-whats-new-${i+1}.png`)});}
 await b.close();})();
