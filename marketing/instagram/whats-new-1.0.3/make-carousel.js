// Instagram carousel (1080 × 1350): what's new in Daddolo 1.0.3, plus the other features.
// Story-card style: cream page, ink logo with tagline, one headline, a real app screen in a phone, a kitchen illustration along the bottom.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const D=__dirname, OUT=path.join(D,'out'); fs.mkdirSync(OUT,{recursive:true});
const W=1080,H=1350,N=8;
const C={purple:'#A48CF4',ink:'#161616',cream:'#FFFDF8',page:'#faf5f1',lime:'#D8F26E',orange:'#FFC27A',pink:'#F6B2EF',sky:'#A6D6F5',coral:'#F2765C',lilac:'#C9B8F7',night:'#1F1A33'};

const statusBar=(k,color)=>`<div class="sb" style="height:${130*k}px;padding:${22*k}px ${78*k}px 0 ${96*k}px;font-size:${44*k}px;color:${color}"><span>9:41</span><svg width="${150*k}" height="${40*k}" viewBox="0 0 150 40" fill="${color}"><rect x="0" y="24" width="8" height="12" rx="2"/><rect x="12" y="18" width="8" height="18" rx="2"/><rect x="24" y="11" width="8" height="25" rx="2"/><rect x="36" y="4" width="8" height="32" rx="2"/><path d="M62 14a22 22 0 0 1 30 0l-4 4a16 16 0 0 0-22 0zM69 21a12 12 0 0 1 16 0l-8 9z"/><rect x="100" y="7" width="42" height="26" rx="8" fill="none" stroke="${color}" stroke-width="3" opacity=".5"/><rect x="104" y="11" width="30" height="18" rx="5"/><rect x="144" y="15" width="4" height="10" rx="2" opacity=".5"/></svg></div>`;
// phone of width w at (x, y); inner is an <img> of a raw 1179-wide app screen, or custom HTML
function phone({w,x,y,src,inner,full,bg=C.purple,sbColor=C.ink,z=2,shadow=true,cls='',rot=0}){
  const k=w/1003;
  return `<div class="phone ${cls}" style="left:${x}px;top:${y}px;${rot?`transform:rotate(${rot}deg);`:''}width:${w}px;padding:${30*k}px;border-radius:${150*k}px;z-index:${z};${shadow?'':'box-shadow:none'}">
  <div class="screen" style="border-radius:${122*k}px;background:${bg};height:${2049*k}px">
   <div class="island" style="top:${30*k}px;width:${300*k}px;height:${88*k}px;border-radius:${44*k}px"></div>
   ${full?`<img src="raw/${src}.png" style="position:absolute;left:0;top:0;display:block;width:${943*k}px;height:${2049*k}px;object-fit:cover"><div style="position:absolute;left:0;top:0;right:0;height:${136*k}px;background:${bg}"></div>${statusBar(k,sbColor)}`:statusBar(k,sbColor)+(inner?inner(943*k):`<img class="shot" style="width:${943*k}px" src="raw/${src}.png">`)}
  </div></div>`;
}
const lockup=(w,x,y,center)=>`<div class="lock" style="top:${y}px;${center?`left:50%;transform:translateX(-50%)`:`left:${x}px`};width:${w}px"><img src="logo-ink.png" style="width:${w}px;height:${w*0.4}px"><span class="slogan" data-w="${w*0.85}" style="margin-top:${w*6.5/150}px">Food for every mood</span></div>`;
const counter=i=>`<div class="count">${String(i).padStart(2,'0')}<span> / ${String(N).padStart(2,'0')}</span></div>`;
const card=(art,top)=>`<div class="card" style="top:${top}"><img class="art" src="${art}.jpg"></div>`;
const pill=(text,bg)=>`<div class="pill" style="background:${bg}">${text}</div>`;

// ---- Home Screen with the "Dish of the day" widget (follows mobile/src/widgets/DishOfDay.tsx, light medium + dark small)
const medWidget=u=>{const label=`<span class="wlab" style="font-size:${9*u}px;padding:${3*u}px ${7*u}px;border-radius:${20*u}px">DISH OF THE DAY</span>`;return `<div class="widget" style="width:${338*u}px;height:${158*u}px;border-radius:${22*u}px;padding:${16*u}px;background:#fffdf8;display:flex;gap:${12*u}px;box-sizing:border-box"><div style="width:${124*u}px;height:${124*u}px;border-radius:${18*u}px;overflow:hidden;flex:none"><img src="norma.jpg" style="width:100%;height:100%;object-fit:cover"></div><div style="display:flex;flex-direction:column;align-items:flex-start;gap:${6*u}px;min-width:0">${label}<div class="wt" style="font-size:${17*u}px;color:#161616">Pasta alla Norma</div><div style="font-family:P5;font-size:${12*u}px;color:#3b3346;white-space:nowrap">40 min · ≈ 420 kcal · Italian</div></div></div>`;};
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
 <h1 style="font-size:74px">What’s new in Daddolo</h1>
 <p class="sub" style="top:CALC">Cooking guides, a Home Screen widget and more. Swipe to see it all&nbsp;→</p>
 ${phone({w:560,x:260,cls:'fit',y:'PHONE',src:'home_real',full:true})}`});
// 2 widget
S.push({art:'middle-eastern',body:`${lockup(190,0,46,true)}${counter(2)}
 <div class="eyebrow-row" style="top:206px">${pill('New',C.pink)}</div>
 <h1 style="top:268px">Dish of the day widget</h1>
 <p class="sub" style="top:CALC">A new recipe on your Home Screen every morning.</p>
 ${phone({w:560,x:260,cls:'fit',y:'PHONE',inner:homeScreen,bg:'#f6b2ef',sbColor:'#161616'})}
 <div class="wfloat" id="wfloat">${medWidget(1.9)}</div>`});
// 3 guides
S.push({art:'italian',body:`${lockup(190,0,46,true)}${counter(3)}
 <div class="eyebrow-row" style="top:206px">${pill('New',C.sky)}</div>
 <h1 style="top:268px">Cooking guides</h1>
 <p class="sub" style="top:CALC">Fresh pasta, risotto, ramen, gnocchi and leftovers, explained step by step.</p>
 ${phone({w:560,x:260,cls:'fit',y:'PHONE',src:'guides'})}`});
// 4 newest recipes
S.push({art:'japanese',body:`${lockup(190,0,46,true)}${counter(4)}
 <div class="eyebrow-row" style="top:206px">${pill('New',C.orange)}</div>
 <h1 style="top:268px">Newest recipes first</h1>
 <p class="sub" style="top:CALC">The latest dishes now sit at the top of Home. Tap “Show all” for the full list.</p>
 ${phone({w:560,x:260,cls:'fit',y:'PHONE',src:'newrec'})}`});
// 5 share your recipe: the form the lime + opens, and a close-up of the + on Home
S.push({art:'mexican',body:`${lockup(190,0,46,true)}${counter(5)}
 <div class="eyebrow-row" style="top:206px">${pill('New',C.lime)}</div>
 <h1 style="top:268px">Share your recipe</h1>
 <p class="sub" style="top:CALC">Tap the lime + at the top of Home to send us a dish you love.</p>
 <div class="fan fit" style="top:var(--ph)">
 ${phone({w:500,x:0,y:0,src:'home_real',full:true,z:2})}
 <div class="ring" style="left:357.6px;top:101.5px;width:62.7px;height:62.7px;z-index:4"></div>
 <div class="tap" style="left:343.6px;top:190.2px">Tap +</div>
 <svg class="step" style="left:505px;top:470px" width="70" height="70" viewBox="0 0 70 70"><path d="M12 35h40M38 20l15 15-15 15" fill="none" stroke="#161616" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>
 ${phone({w:500,x:580,y:0,src:'share',z:2})}</div>`});
// 6 also in Daddolo
S.push({art:'indian',body:`${lockup(190,0,46,true)}${counter(6)}
 <div class="eyebrow-row" style="top:206px">${pill('Also in Daddolo',C.cream)}</div>
 <h1 style="top:268px">Plan the week, shop by aisle</h1>
 <p class="sub" style="top:CALC">Give every day a dish and get one list for all of it.</p>
 <div class="fan fit" style="top:var(--ph)">
 ${phone({w:400,x:52,y:80,src:'kitchen',z:2,rot:-7})}
 ${phone({w:400,x:628,y:80,src:'list',z:2,rot:7})}
 ${phone({w:460,x:310,y:0,src:'planner',z:3})}</div>`});
// 7 the website: desktop in a laptop, mobile site in a phone
S.push({art:'middle-eastern',body:`${lockup(190,0,46,true)}${counter(7)}
 <div class="eyebrow-row" style="top:206px">${pill('On the web',C.sky)}</div>
 <h1 style="top:268px">Also at daddolo.com</h1>
 <p class="sub" style="top:CALC">The same recipes, right in your browser.</p>
 <div class="isowrap" style="top:512px"><div class="iso-stage"><div class="iso-shadow"></div><div class="iso-deck"><div class="iso-kb"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="iso-tp"></div><div class="iso-edge"></div><div class="iso-edgeR"></div><div class="iso-lid"><div class="iso-scr"><img src="raw/web_desktop.png"></div></div></div></div></div>
`});
// 8 call to action
S.push({art:null,cta:true,body:`${counter(8)}
 ${lockup(340,0,330,true)}
 <h1 style="font-size:66px">Update or download it free</h1>
 <div class="cta" style="top:960px;flex-direction:column;gap:30px"><img src="app-store-badge.svg" style="height:100px;display:block"><div class="bio">Link in bio</div></div>`});

const html=s=>`<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:U;src:url(unbounded.woff2)}@font-face{font-family:P5;src:url(poppins-500.woff2)}@font-face{font-family:P6;src:url(poppins-600.woff2)}@font-face{font-family:R;src:url(nunito.woff2);font-weight:200 1000}
*{margin:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;background:${C.page};overflow:hidden;position:relative;font-family:P5;color:${C.ink}}
.lock{position:absolute;text-align:center;z-index:5}.lock img{display:block;object-fit:contain}.slogan{display:inline-block;font-family:P5;color:${C.ink};white-space:nowrap}
.count{position:absolute;right:72px;font-family:P6;font-size:22px;letter-spacing:.06em;font-variant-numeric:tabular-nums;color:${C.ink};z-index:5}.count span{color:#9a92a8}
.eyebrow-row{position:absolute;left:0;right:0;display:flex;justify-content:center;z-index:5}
.pill{display:inline-block;font-family:P6;font-size:19px;line-height:1;letter-spacing:.12em;text-transform:uppercase;padding:11px 22px 10px 24px;border-radius:999px;border:2px solid ${C.ink};color:${C.ink}}
.pill.big{font-size:30px;letter-spacing:.5px;text-transform:none;padding:16px 36px 15px}
h1{position:absolute;left:72px;right:72px;margin:0;text-align:center;font-family:U;font-weight:800;font-size:62px;line-height:1.06;letter-spacing:-.028em;font-kerning:normal;text-wrap:balance;z-index:5}
.sub{position:absolute;left:150px;right:150px;margin:0;text-align:center;font-size:28px;line-height:1.4;letter-spacing:-.005em;color:${C.night};text-wrap:balance;z-index:5}
body{text-rendering:optimizeLegibility;-webkit-font-smoothing:antialiased;font-kerning:normal}
.card{position:absolute;left:0;right:0;bottom:0;z-index:1}
.art{position:absolute;left:0;bottom:-34px;width:100%;opacity:.55;-webkit-mask-image:linear-gradient(to bottom,transparent 0,#000 150px)}
.phone{position:absolute;background:#161616;box-shadow:0 28px 60px rgba(31,26,51,.24),0 4px 14px rgba(31,26,51,.12)}
.screen{overflow:hidden;position:relative}
.sb{display:flex;align-items:center;justify-content:space-between;font-family:P6;position:relative;z-index:2}
.island{position:absolute;left:50%;transform:translateX(-50%);background:#000;z-index:3}
.shot{display:block}
.widget{box-shadow:0 6px 18px rgba(31,26,51,.18)}
.wlab{font-family:R;font-weight:900;background:${C.lime};color:#161616;letter-spacing:.3px;white-space:nowrap}
.wt{font-family:R;font-weight:900;line-height:1.15;letter-spacing:-.2px}
.ilab{font-family:P5;color:#fff;text-shadow:0 1px 4px rgba(31,26,51,.55)}
.wfloat{position:absolute;left:50%;transform:translateX(-50%);z-index:6;border-radius:42px;box-shadow:0 30px 60px rgba(31,26,51,.22),0 6px 16px rgba(31,26,51,.1)}
.tap{position:absolute;z-index:5;transform:translateX(-50%);font-family:P6;font-size:30px;line-height:1;padding:14px 26px 13px;border-radius:999px;background:${C.ink};color:#fff;white-space:nowrap}
.tap::before{content:'';position:absolute;left:50%;top:-10px;margin-left:-10px;border:10px solid transparent;border-top:0;border-bottom-color:${C.ink}}
.step{position:absolute;z-index:4}
.zoom{position:absolute;left:72px;width:460px;height:193px;border-radius:34px;border:3px solid ${C.ink};overflow:hidden;z-index:6;box-shadow:0 20px 44px rgba(31,26,51,.24);background:${C.purple}}
.zoomimg{position:absolute;inset:0;background:url(raw/home_real.png) no-repeat}
.ring{position:absolute;border:7px solid ${C.ink};border-radius:50%;box-shadow:0 0 0 10px ${C.lime};box-sizing:border-box}
.laptop{position:absolute;left:80px;width:920px;z-index:3}
.lid{background:linear-gradient(#cfd0d6,#b9bac1);padding:3px;border-radius:30px 30px 6px 6px}
.lscreen{position:relative;background:#0c0c0e;border-radius:27px 27px 3px 3px;padding:22px 22px 30px}
.lscreen img{display:block;width:100%;border-radius:2px}
.cam{position:absolute;top:0;left:50%;width:120px;margin-left:-60px;height:20px;background:#0c0c0e;border-radius:0 0 10px 10px}
.deck{position:relative;margin:0 -58px;height:18px;background:linear-gradient(#f4f4f7,#d9dadf 60%,#c4c5cb);border-radius:3px 3px 0 0}
.notch{position:absolute;top:0;left:50%;width:150px;margin-left:-75px;height:8px;background:linear-gradient(#b7b8be,#cfd0d5);border-radius:0 0 12px 12px}
.lip{margin:0 -58px;height:12px;background:linear-gradient(#a9aab1,#818289);clip-path:polygon(0 0,100% 0,97.5% 100%,2.5% 100%);border-radius:0 0 40px 40px}
.gshadow{margin:-2px -20px 0;height:26px;background:radial-gradient(closest-side,rgba(31,26,51,.28),transparent);filter:blur(2px)}

.iso-stage{position:absolute;left:568px;top:560px;transform-style:preserve-3d;transform:scale(.72) rotateX(56deg) rotateZ(-36deg)}
.iso-deck{position:absolute;left:-470px;top:-300px;width:940px;height:620px;border-radius:26px;background:linear-gradient(135deg,#eeeff2,#d6d7dc);transform-style:preserve-3d;box-shadow:inset 0 0 0 2px #c3c4ca}
.iso-kb{position:absolute;left:90px;right:90px;top:50px;height:250px;border-radius:10px;background:#cfd0d5;display:grid;grid-template-columns:repeat(14,1fr);grid-template-rows:.6fr repeat(5,1fr);gap:7px;padding:7px}
.iso-kb i{background:linear-gradient(#2c2c31,#1c1c20);border-radius:5px}
.iso-tp{position:absolute;left:300px;width:340px;top:330px;height:230px;border-radius:16px;background:#e2e3e7;box-shadow:inset 0 0 0 2px #c6c7cc}
.iso-edge{position:absolute;left:0;right:0;bottom:-16px;height:16px;background:linear-gradient(#b5b6bc,#8f9096);transform-origin:top;transform:rotateX(-90deg);border-radius:0 0 12px 12px}
.iso-edgeR{position:absolute;top:0;bottom:0;right:-16px;width:16px;background:#a3a4aa;transform-origin:left;transform:rotateY(90deg)}
.iso-lid{position:absolute;left:0;top:-600px;width:940px;height:600px;transform-origin:bottom center;transform:rotateX(-72deg);transform-style:preserve-3d;border-radius:26px 26px 8px 8px;background:#c9cad0;padding:4px;box-sizing:border-box}
.iso-scr{width:100%;height:100%;background:#0c0c0e;border-radius:23px 23px 5px 5px;padding:20px 20px 26px;box-sizing:border-box}
.iso-scr img{display:block;width:100%;height:100%;object-fit:cover;border-radius:3px}
.iso-shadow{position:absolute;left:-520px;top:-340px;width:1040px;height:720px;border-radius:60px;background:rgba(31,26,51,.18);filter:blur(30px);transform:translateZ(-20px)}
.isowrap{position:absolute;left:0;width:1080px;height:860px;z-index:3}
.fan{position:absolute;left:0;width:1080px;height:1000px;z-index:3}
.bio{font-family:P6;font-size:22px;color:#3b3346;letter-spacing:.12em;text-transform:uppercase}
.cta{position:absolute;left:0;right:0;display:flex;gap:26px;justify-content:center;align-items:center;z-index:5}
</style></head><body>${s.body}${s.art?card(s.art,s.cardTop||'var(--card)'):''}</body></html>`;

(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:1});
 for(let i=0;i<S.length;i++){
  let body=S[i].body.replace(/top:PHONE\+70px|top:PHONE\+70/g,'top:var(--ph2)').replace(/top:PHONEpx|top:PHONE/g,'top:var(--ph)').replace('top:CALC','top:var(--sub)').replace('top:CTA','top:var(--cta)');
  const f=path.join(D,'_c.html');fs.writeFileSync(f,html({...S[i],body}));await pg.goto('file://'+f);
  await pg.evaluate(async(Z)=>{await document.fonts.ready;
   for(const s of document.querySelectorAll('.slogan')){const w=+s.dataset.w;s.style.fontSize='20px';s.style.fontSize=(20*w/s.getBoundingClientRect().width)+'px';s.style.lineHeight=(parseFloat(s.style.fontSize)*15/12.5)+'px';}
   const R=document.documentElement.style;const B=1290, q=sel=>document.querySelector(sel), bb=e=>e.getBoundingClientRect();
   const lock=q('.lock'),pill=q('.eyebrow-row'),h1=q('h1'),sub=q('.sub'),cnt=q('.count'),cta=q('.cta');
   if(cta&&!sub){ // end card: logo, headline, badge, centred as one block
     const gaps=[84,56];const hs=[bb(lock).height,bb(h1).height,bb(cta).height];const tot=hs[0]+hs[1]+hs[2]+gaps[0]+gaps[1];let y=(1350-tot)/2+10;
     lock.style.top=y+'px';y+=hs[0]+gaps[0];h1.style.top=y+'px';y+=hs[1]+gaps[1];cta.style.top=y+'px';
   } else {
     lock.style.top='56px';let y=56+bb(lock).height;
     if(pill){pill.style.top=(y+44)+'px';y+=44+bb(pill).height;}
     h1.style.top=(y+(pill?20:44))+'px';y=bb(h1).bottom;
     if(sub){sub.style.top=(y+18)+'px';y=bb(sub).bottom;}
     const top=y+48;R.setProperty('--ph',top+'px');R.setProperty('--ph2',(top+70)+'px');R.setProperty('--lap',top+'px');R.setProperty('--card',(top+130)+'px');
   }
   if(cnt){cnt.style.top=(56+190*0.4/2-bb(cnt).height/2)+'px';}
   for(const el of document.querySelectorAll('.fit')){const r0=bb(el);let hh=r0.height;
     if(el.classList.contains('fan')){hh=0;for(const c of el.querySelectorAll('.phone')){hh=Math.max(hh,bb(c).bottom-r0.top);}}
     if(el.classList.contains('laptop')){hh=bb(el.querySelector('.lip')).bottom-r0.top;}
     const sc=Math.min(1,(B-r0.top)/hh);el.style.transformOrigin=el.classList.contains('right')?'top right':'top center';el.style.transform=(el.style.transform||'')+' scale('+sc+')';
     el.style.top=(B-hh*sc)+'px';}
   const wf=document.getElementById('wfloat');if(wf){const ph=bb(q('.phone'));wf.style.top=(ph.top+ph.height*0.56)+'px';}
   const z=document.getElementById('zoom');if(z){ // close-up of the Home top bar, the lime + ringed
     const im=bb(q('.phone .shot'));z.style.top=(im.top+im.height*(105/800)-193/2)+'px';
     const zi=z.querySelector('.zoomimg');const sc=Z.sc;zi.style.backgroundSize=(Z.iw*sc)+'px auto';zi.style.backgroundPosition=(-Z.x0*sc)+'px '+(-Z.y0*sc)+'px';
     const r=z.querySelector('.ring');const cx=(Z.px-Z.x0)*sc,cy=(Z.py-Z.y0)*sc,rad=Z.r*sc;Object.assign(r.style,{left:(cx-rad)+'px',top:(cy-rad)+'px',width:2*rad+'px',height:2*rad+'px'});}
  },{iw:1320,sc:460/870,x0:420,y0:125,px:1050,py:331,r:80});
  await pg.waitForTimeout(300);
  await pg.screenshot({path:path.join(OUT,`daddolo-whats-new-${i+1}.png`)});}
 await b.close();})();
