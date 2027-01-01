// Seasonal messages: the one-time start for people moved in with them held off. Made-up people only. Needs jsdom.
const fs=require('fs'),path=require('path'),{JSDOM,VirtualConsole}=require('jsdom');
const D=path.join(__dirname,'..','site')+'/';let n=0;const ok=(c,t)=>{if(!c){console.log('FAIL',t);process.exit(1)}n++};
const sea=[{name:'Spring',month:8,day:15,sms:'Hi {name}, spring',subject:'Spring',email:'Hi {name},\n\nSpring.\n\nCheers,\nHarry'},{name:'Easter',month:1,day:15,sms:'Hi {name}, easter',subject:'Easter',email:'Hi {name}, easter'}];
const A={name:'Seasonal nurture',trigger:'nurture',on:true,onAt:null,created:1,from:9,to:19,steps:[{type:'wait',amount:55,unit:'days'},{type:'season',seasons:sea}]};
const C={automations:new Map([['sn',A]]),settings:new Map([['main',{biz:'Test',gst:true}]]),contacts:new Map(),acts:new Map()};
const floor=Date.UTC(2026,11,1),held=src=>({sn:{i:3,at:1,src}});
for(let i=0;i<100;i++)C.contacts.set('p'+i,{name:'Made up '+i,phone:'04000000'+String(i).padStart(2,'0'),email:i%2?'p'+i+'@example.com':'',stage:'nurture',stageAt:floor,imported:'x',auto:held(floor)});
C.contacts.set('dnd',{name:'Dnd',phone:'0400000200',stage:'nurture',stageAt:floor,imported:'x',dnd:true,auto:held(floor)});
C.contacts.set('stop',{name:'Stop',email:'s@example.com',stage:'nurture',stageAt:floor,imported:'x',auto:held(floor)});C.acts.set('a1',{type:'email',dir:'in',contactId:'stop',text:'Stop\n\n> quoted',ts:2});
C.contacts.set('none',{name:'None',stage:'nurture',stageAt:floor,imported:'x',auto:held(floor)});
C.contacts.set('late',{name:'Late',phone:'0400000201',stage:'nurture',stageAt:floor,nurtureAt:Date.UTC(2026,10,25),imported:'x',auto:held(floor)});
C.contacts.set('quoted',{name:'Quoted',phone:'0400000202',stage:'quoted',stageAt:floor,imported:'x'});
const html=fs.readFileSync(D+'index.html','utf8').replace(/<script[^>]*src="[^"]*"[^>]*><\/script>/g,'');
const make=async(now,role)=>{const dom=new JSDOM(html,{url:'https://t.example/#marketing',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:new VirtualConsole()}),w=dom.window;
  w.eval(`{const R=Date;let off=${now}-R.now();window.__ff=m=>{off+=m};window.Date=class extends R{constructor(...a){a.length?super(...a):super(R.now()+off)}static now(){return R.now()+off}}}`);
  w.matchMedia=()=>({matches:false,addEventListener(){},addListener(){}});w.scrollTo=()=>{};w.fetch=async()=>{throw new Error('x')};
  const cm=c=>C[c]=C[c]||new Map(),subs={},clone=v=>JSON.parse(JSON.stringify(v)),fire=c=>setTimeout(()=>{for(const f of subs[c]||[])f({docs:[...cm(c)].map(([i,d])=>({id:i,data:()=>d}))})},0);
  const db={doc(p){const i=p.indexOf('/'),c=p.slice(0,i),id=p.slice(i+1);return{async get(){return{exists:cm(c).has(id),id,data:()=>cm(c).get(id)}},async set(v){cm(c).set(id,clone(v));fire(c)},async update(v){cm(c).set(id,{...cm(c).get(id),...clone(v)});fire(c)},async delete(){cm(c).delete(id);fire(c)},onSnapshot(f){setTimeout(()=>f({exists:cm(c).has(id),id,data:()=>cm(c).get(id)}),0);return()=>{}}}},collection(c){return{onSnapshot(f){(subs[c]=subs[c]||[]).push(f);fire(c);return()=>{}}}}};
  w.claude={use:async k=>{if(k==='db')return db;throw new Error('x')}};w.aalHost={role:role||'owner',bulk:async r=>{for(const x of r)cm(x.col).set(x.id,clone(x.data));fire(r[0].col)}};
  w.eval(fs.readFileSync(D+'app.js','utf8'));await S(500);w.eval("location.hash='#marketing'");await S(200);return w};
const S=t=>new Promise(r=>setTimeout(r,t)),outs=()=>[...C.acts.values()].filter(a=>a.dir==='out'),T=s=>Date.parse(s+'+11:00');
(async()=>{
  let w=await make(T('2027-01-03T10:00:00'),'tech');ok(w.document.getElementById('mk-season').hidden,'only the owner sees it');w.close();
  w=await make(T('2027-01-03T10:00:00'));let el=w.document.getElementById('mk-season');ok(!el.hidden,'owner sees it');
  ok(/101 people/.test(el.textContent),'counts people');ok(/15 January 2027 to 16 January 2027Easter: 100 people, 100 texts and 50 emails/.test(el.textContent),'first date, spread');ok(/15 August 2027Spring: 1 person/.test(el.textContent),'under 55 days waits');ok(/2 on Do not disturb and 1 with no phone or email/.test(el.textContent),'left out');ok(/Reply STOP to opt out/.test(el.textContent)&&/reply STOP\./.test(el.textContent),'shows the opt-out');
  const b=()=>w.document.getElementById('season-go');b().click();await S(10);ok(C.contacts.get('p1').auto.sn.i===3,'one tap changes nothing');b().click();await S(500);
  ok(C.contacts.get('p1').auto.sn.i===1&&C.contacts.get('dnd').auto.sn.i===3&&C.contacts.get('stop').auto.sn.i===3,'started, others left');ok(w.document.getElementById('mk-season').hidden,'gone after the press');await w.__crm.runAutos();await S(200);ok(!outs().length,'nothing sent on the day');w.close();
  w=await make(T('2027-01-15T09:00:30'));ok(w.document.getElementById('mk-season').hidden,'stays gone');for(let i=0;i<14;i++){await S(600);await w.__crm.runAutos();await S(600);if(i===0)ok(new Set(outs().map(a=>a.contactId)).size===8,'8 a minute, however often it runs');w.eval('__ff(60000)')}
  ok(new Set(outs().map(a=>a.contactId)).size===80,'80 on the first day');w.close();
  w=await make(T('2027-01-16T09:00:30'));for(let i=0;i<6;i++){await w.__crm.runAutos();await S(700);w.eval('__ff(60000)')}const o=outs();console.log('people',new Set(o.map(a=>a.contactId)).size);ok(new Set(o.map(a=>a.contactId)).size===100,'the rest next day');ok(new Set(o.map(a=>a.contactId+a.type)).size===o.length,'nobody twice');ok(o.every(a=>/stop/i.test(a.text)),'every message says how to opt out');ok(!o.some(a=>['dnd','stop','none','late','quoted'].includes(a.contactId)),'left out stay out');w.close();
  console.log('ALL PASS',n);process.exit(0)})().catch(e=>{console.log('FAIL',e);process.exit(1)});
