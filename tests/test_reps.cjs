// Sales rep dashboard and ranking: run with  node tests/test_reps.cjs  (needs jsdom; APP = path to src/app/index.html)
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs'),path=require('path');
const SRC=process.env.APP||path.join(__dirname,'../src/app/index.html');
const NOW=Date.parse('2027-02-15T02:00:00Z');let n=0,fails=0;const ok=(t,c,x)=>{n++;if(!c)fails++;console.log(c?'ok  ':'FAIL',t,c?'':JSON.stringify(x))};
const errs=[];
function boot(now,mode){const vc=new VirtualConsole();vc.on('jsdomError',e=>{if(!/Not implemented|Could not parse CSS/.test(e.message))errs.push(e.message)});
  const html=fs.readFileSync(SRC,'utf8').replace('async function put(col,obj){','window.__ev=s=>eval(s);async function put(col,obj){');
  const d=new JSDOM(html,{url:'http://localhost/index.html',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){const D=w.Date;w.Date=class extends D{constructor(...a){a.length?super(...a):super(now)}static now(){return now}};
    w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false};w.scrollTo=()=>{};w.matchMedia=w.matchMedia||(()=>({matches:false,addEventListener(){}}));
    if(mode)for(const k in mode)w.localStorage.setItem(k,mode[k])}});return d.window}
const ts=d=>Date.parse(d+'T01:00:00Z');
function seed(w){const S=w.__ev('S');S.team=[{id:'r1',name:'Test Rep Ava',role:'sales',color:'#1f7ae0'},{id:'r2',name:'Test Rep Ben',role:'sales',color:'#f08c00'},{id:'r3',name:'Test Rep Cal',role:'sales',color:'#7a3fe0'},{id:'r4',name:'Test Rep Old',role:'sales',archived:true},{id:'t1',name:'Tia Tech',role:'tech',crew:'Team 1'},{id:'t2',name:'Tom Tech',role:'tech',crew:'Team 2'}];
  S.contacts=[];S.bookings=[];S.quotes=[];S.plans=[];let i=0;
  const c=(x={})=>{const id='c'+(++i);S.contacts.push({id,name:'Client '+i,created:ts('2026-09-01'),stage:'quoted',stageAt:1,...x});return id};
  const v=(cid,rep,date,x={})=>S.bookings.push({id:'v'+S.bookings.length,contactId:cid,visit:true,date,time:'09:00',dur:50,status:'done',techs:rep?[rep]:[],created:ts(date)-5*864e5,...x});
  const j=(cid,on,x={})=>S.bookings.push({id:'j'+S.bookings.length,contactId:cid,date:'2027-03-01',time:'08:00',dur:120,status:'booked',techs:['t1'],created:ts(on),items:[{desc:'x',qty:1,price:500}],...x});
  return {S,c,v,j,ts}}
const run=()=>{const w=boot(NOW),{S,c,v,j}=seed(w);const st=(r,f='2027-01-01',t='2027-03-31')=>w.__ev('repStats')(r,f,t,w.__ev('repOpps')());const clear=()=>{S.contacts=[];S.bookings=[];S.quotes=[];S.plans=[]};let a,x;
  a=c();v(a,'r1','2027-01-10');j(a,'2027-01-12');x=st('r1');ok('visit then job = won',x.booked===1&&x.done===1&&x.won===1&&x.rate===1,x);
  ok('the job is not credited to another rep',st('r2').booked===0);
  clear();a=c();v(a,'r1','2027-01-10');j(a,'2027-01-05');ok('a job booked before the visit is not a win',st('r1').won===0);
  clear();a=c();v(a,'r1','2027-01-10');j(a,'2027-01-12',{status:'cancelled'});S.quotes.push({id:'q',contactId:a,status:'converted',sentAt:ts('2027-01-10')});ok('a cancelled job is not a win, even with an accepted quote',st('r1').won===0&&st('r1').done===1);
  clear();a=c();v(a,'r1','2027-01-10');S.quotes.push({id:'q',contactId:a,status:'approved',sentAt:ts('2027-01-10')});ok('an accepted quote is a win before the job is booked',st('r1').won===1);
  S.quotes[0].status='sent';ok('a quote only sent is not a win',st('r1').won===0);
  clear();a=c();v(a,'r1','2027-01-10',{status:'noshow'});x=st('r1');ok('a no-show is booked, not done',x.booked===1&&x.done===0&&x.noshow===1&&x.rate===null&&x.show===0,x);
  v(a,'r1','2027-01-20');x=st('r1');ok('rebooked after a no-show counts once, as done',x.booked===1&&x.done===1&&x.noshow===0,x);
  clear();a=c();v(a,'r1','2027-01-10',{status:'cancelled'});ok('a cancelled visit counts nowhere',st('r1').booked===0);
  clear();a=c();v(a,'r1','2027-02-20',{status:'booked'});x=st('r1');ok('a future visit is coming up, not done',x.booked===1&&x.coming===1&&x.done===0,x);
  clear();a=c();v(a,'r1','2027-02-10',{status:'booked'});x=st('r1');ok('a past visit nobody marked counts as done',x.done===1,x);
  clear();a=c();v(a,'r1','2027-02-15',{status:'booked'});ok('today not marked yet: still coming up',st('r1').coming===1);j(a,'2027-02-15');ok('today with a job booked today: won',st('r1').won===1);
  clear();a=c();v(a,'r1','2027-01-10');v(a,'r1','2027-01-20');j(a,'2027-01-22');x=st('r1');ok('two visits to one client, one job = 1 of 1',x.booked===1&&x.won===1&&x.done===1,x);
  clear();a=c();v(a,'r1','2027-01-10');j(a,'2027-01-12');v(a,'r1','2027-02-01');x=st('r1');ok('a new visit after a win is a new chance',x.done===2&&x.won===1,x);
  clear();a=c();v(a,'r1','2027-01-10');v(a,'r2','2027-01-20');j(a,'2027-01-22');ok('the last rep to visit gets the job',st('r1').won===0&&st('r1').done===1&&st('r2').won===1);
  clear();a=c();v(a,'r1','2027-01-10');S.plans.push({id:'p',contactId:a,offer:true,active:false,agree:{status:'sent'},created:ts('2027-01-10')});ok('a plan offer that is not signed is not sold',st('r1').plans===0&&st('r1').won===0);
  S.plans[0].agree={status:'signed',signedAt:ts('2027-01-11')};ok('a signed plan is sold, and the client is won',st('r1').plans===1&&st('r1').won===1);
  S.plans=[{id:'p',contactId:a,active:true,created:ts('2027-01-20')}];S.bookings.push({id:'pv',contactId:a,planId:'p',date:'2027-03-10',status:'booked',created:ts('2027-01-20')});ok('a booked plan is sold; its visits are not extra jobs',st('r1').plans===1&&st('r1').won===1);
  S.plans[0].active=false;ok('a cancelled plan is not counted',st('r1').plans===0);
  clear();a=c();v(a,'r1','2026-12-28');j(a,'2027-01-05');ok('a job counts in the quarter of the visit',st('r1').done===0&&st('r1','2026-10-01','2026-12-31').won===1);
  clear();a=c();v(a,'t1','2027-01-10');v(c(),'','2027-01-11');ok('a visit with no sales rep counts for no one',['r1','r2','r3'].every(r=>st(r).booked===0));
  clear();S.bookings.push({id:'vx',contactId:'gone',visit:true,date:'2027-01-10',status:'done',techs:['r1']});ok('visits of a deleted client are left out',st('r1').booked===0);
  // ranking
  clear();const q=w.__ev('qtrOf')('2027-02-15'),B=()=>w.__ev('repBoard')(q,w.__ev('repOpps')());const many=(r,d,won,mon='2027-01')=>{for(let k=0;k<d;k++){const a=c();v(a,r,mon+'-'+String(5+k).padStart(2,'0'));if(k<won)j(a,mon+'-'+String(6+k).padStart(2,'0'))}};
  many('r1',10,4);many('r2',6,3);many('r3',2,2);let b=B();ok('highest closing rate leads, a rep with too few visits is unranked',b.map(x=>x.id+x.pos).join()==='r21,r12,r30',b.map(x=>[x.id,x.pos,x.rate]));
  ok('an archived rep is not on the live board',!b.some(x=>x.id==='r4'));
  many('r3',4,1);b=B();ok('equal rate: more jobs won is ahead; fully equal reps tie',b.map(x=>x.id+x.pos).join()==='r21,r31,r13',b.map(x=>[x.id,x.pos,x.rate,x.won]));
  many('r4',6,5,'2026-11');many('r1',5,1,'2026-11');const h=w.__ev('repRankHtml')(q,w.__ev('repOpps')(),'',true);ok('past winners list last quarter, archived reps included',/Oct to Dec 2026: <b>Test Rep Old<\/b> · 83% closing rate/.test(h),h.slice(-400));
  ok('Open dashboard keeps the quarter being looked at',/data-repq="quarter"/.test(h)&&/data-repq="last"/.test(w.__ev('repRankHtml')(w.__ev('qtrOf')('2026-12-28'),w.__ev('repOpps')(),'',true)));
  ok('tied lead is named',/Tied for the lead: Test Rep Ben, Test Rep Cal/.test(h));
  // speed with a full CRM
  clear();for(let k=0;k<1500;k++){const a=c();v(a,k%3?'r1':'', '2027-01-'+String(1+k%28).padStart(2,'0'));if(k%2)j(a,'2027-02-01')}const t0=performance.now();w.__ev('repRankHtml')(q,w.__ev('repOpps')(),'',true);const ms=performance.now()-t0;ok('fast with 1,500 clients ('+Math.round(ms)+' ms)',ms<400);
  w.close()};
const view=()=>{// what each login sees
  for(const [who,mode,hash,see] of [['rep',{aal_mode:'tech',aal_me:'r1'},'#reps','reps'],['tech',{aal_mode:'tech',aal_me:'t1'},'#reps','schedule'],['owner',null,'#reps','reps'],['owner employees',null,'#employees','employees'],['rep ranking',{aal_mode:'tech',aal_me:'r1'},'#ranking','schedule']]){
    const w=boot(NOW,mode),{S,c,v,j}=seed(w);for(let k=0;k<9;k++){const a=c();v(a,k<6?'r1':'r2','2027-01-'+(10+k));if(k%2)j(a,'2027-01-25')}S.contacts[0].name='<img src=x onerror=1>';
    w.location.hash=hash;w.__ev('route')();const g=id=>w.document.getElementById(id);ok(who+' opening '+hash+' lands on '+see,w.__ev('view')===see&&!g('v-'+see).hidden,w.__ev('view'));
    if(hash==='#reps'&&see==='reps'){const t=g('rp-body').textContent;ok(who+': tiles and board show',/Closing rate50%3 jobs won from 6 quote visits done/.test(t)&&/Sales rep ranking: Jan to Mar 2027/.test(t)&&/Maintenance plans sold/.test(t),t.slice(0,300));ok(who+': names are escaped',!g('rp-body').querySelector('img'));
      ok(who+': rep picker '+(mode?'hidden':'shown'),g('rp-who').hidden===!!mode);g('rp-per').querySelector('[data-rp=last]').click();ok(who+': last quarter switches',/Oct to Dec 2026/.test(g('rp-body').textContent)&&/Shows after/.test(g('rp-body').textContent));
      if(!mode){g('rp-who').value='r2';g('rp-who').dispatchEvent(new w.Event('change'));g('rp-per').querySelector('[data-rp=quarter]').click();ok('owner can look at another rep',/33%1 job won from 3|from 3 quote visits done/.test(g('rp-body').textContent),g('rp-body').textContent.slice(0,120))}
      else ok('the rep is marked on the board',!!g('rp-body').querySelector('.rkl li.me')&&/You/.test(g('rp-body').querySelector('.rkl li.me').textContent));}
    if(see==='employees'){const e=g('emp-perf');ok('owner sees both rankings',/Team ranking/.test(e.textContent)&&/Sales rep ranking/.test(e.textContent));e.querySelector('[data-repsee="r2"]').click();w.__ev('route')();ok('Open dashboard goes to that rep',w.__ev('view')==='reps'&&g('rp-who').value==='r2')}
    w.close()}};
run();view();ok('no script errors',!errs.length,errs.slice(0,3));console.log(fails?fails+' FAILED of '+n:'ALL PASS '+n);process.exit(fails?1:0);
