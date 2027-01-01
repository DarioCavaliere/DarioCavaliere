const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const errs=[];
const c=await b.newContext({viewport:{width:834,height:1088},deviceScaleFactor:2,isMobile:false,hasTouch:true,colorScheme:'light'});
const saved={favs:['i-tagliatelle','h-milanese','j-tonkotsu'],list:[{id:'i-tagliatelle',serves:4},{id:'h-shakshuka',serves:2},{id:'h-milanese',serves:4}],checked:[],
 plan:{'2027-01-11':['i-tagliatelle'],'2027-01-12':['h-shakshuka'],'2027-01-13':['j-tonkotsu'],'2027-01-14':['h-milanese'],'2027-01-15':['r-carbonara-zucchine']},
 offline:false,previewPlus:false,kitchen:['eggs','tomatoes','onion','garlic','spaghetti'],family:null,listSort:'aisle',taste:{since:1,shopped:[]}};
await c.addInitScript(s=>{localStorage.setItem('daddolo-saved',s);localStorage.setItem('daddolo-whats-new','1.0.2');Math.random=()=>0.01},JSON.stringify(saved));
const shot=async(path,name,act,wait=3500)=>{const p=await c.newPage();await p.clock.install({time:new Date('2027-01-11T18:30:00')});p.on('pageerror',e=>errs.push(name+': '+e.message));await p.goto('http://localhost:8790'+path);await p.waitForTimeout(wait);if(act)await act(p);await p.waitForTimeout(800);await p.screenshot({path:'as/ipad/'+name+'.png'});await p.close();};
await shot('/','home',async p=>{await p.getByText('A warm hug',{exact:true}).first().click();await p.getByText('Dinner',{exact:true}).first().click();await p.waitForTimeout(600);await p.evaluate(()=>{for(const e of document.querySelectorAll('div'))if(e.childElementCount===0&&/dishes? match/.test(e.textContent))e.style.visibility='hidden';});});
await shot('/','newrec',async p=>{await p.getByText('New recipes',{exact:true}).first().scrollIntoViewIfNeeded();await p.mouse.wheel(0,260);});
await shot('/recipe/i-tagliatelle','recipe');
await shot('/recipe/i-tagliatelle','recipe2',async p=>{await p.getByText('Ingredients',{exact:true}).first().scrollIntoViewIfNeeded();await p.mouse.wheel(0,-40);});
await shot('/kitchen','kitchen',async p=>{await p.mouse.wheel(0,0);});
await shot('/list','list',async p=>{await p.mouse.wheel(0,0);});
await shot('/planner','planner');
await shot('/guides','guides');
console.log('errs',errs.join('|')||'none');await b.close();})();
