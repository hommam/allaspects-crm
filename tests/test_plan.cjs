const fs=require('fs');const m={exports:{}};new Function('module','crypto',fs.readFileSync(__dirname+'/web_core.js','utf8')+'\nmodule.exports={webHandle};')(m,require('crypto').webcrypto);
const {webHandle}=m.exports;let fails=0,n=0;const ok=(name,c,x)=>{n++;if(!c)fails++;console.log(c?'ok  ':'FAIL',name,c?'':JSON.stringify(x).slice(0,400))};
function mkdb(seed){const S={};for(const [c,id,d] of seed){(S[c]=S[c]||new Map()).set(id,d)}const col=c=>S[c]||(S[c]=new Map());
 return {S,async all(c){return [...col(c)].map(([id,data])=>({id,data:JSON.parse(JSON.stringify(data))}))},async get(c,id){const d=col(c).get(id);return d?JSON.parse(JSON.stringify(d)):null},async put(c,id,d){col(c).set(id,JSON.parse(JSON.stringify(d)))},async del(c,id){col(c).delete(id)}}}
const SIG='data:image/png;base64,'+'A'.repeat(400);const T=Date.parse('2026-12-28T00:00:00Z');
const opts=[{visits:1,price:990,months:'Before Christmas',first:'2027-12-11'},{visits:2,price:760,months:'Before Easter and before Christmas',first:'2027-03-12'},{visits:3,price:660,months:'Before Easter, in spring and before Christmas',first:'2027-03-12',rec:true,secret:'x'}];
const seed=()=>[['contacts','c1',{name:'Sarah Mitchell',address:'14 Burns Rd, Wahroonga',phone:'0400000001',email:'s@example.com',notes:'private note'}],['settings','main',{biz:'All Aspects Landscapes',abn:'97 268 650 153',bank:'secret bank'}],
 ['plans','planready1',{contactId:'c1',name:'Hedge maintenance',notes:'Trim front and side hedges',offer:true,active:false,options:opts,agree:{status:'ready'},internal:'x'}],
 ['plans','plandraft1',{contactId:'c1',name:'x',options:opts}],['plans','plannoopt1',{contactId:'c1',name:'x',options:[],agree:{status:'sent'}}]];
(async()=>{let db=mkdb(seed()),r;
 r=await webHandle(db,{action:'plan',id:'planready1'},T);const p=r.body.plan;
 ok('a ready plan opens by its link',r.status===200&&p.client==='Sarah Mitchell'&&p.options.length===3&&p.options[2].rec===true&&p.work==='Trim front and side hedges',r);
 ok('only what the client needs is sent: no phone, email, notes, bank or internal fields',!/0400000001|s@example|private note|secret|internal/.test(JSON.stringify(r.body)),r.body);
 for(const id of ['plandraft1','plannoopt1','nosuchplan','x','../etc']){r=await webHandle(db,{action:'plan',id},T);ok('not shown: '+id,r.status>=400&&!r.body.plan,r)}
 const bad=[[{name:'S'},'full name'],[{sig:'data:image/png;base64,AAA'},'signature'],[{sig:'data:text/html;base64,'+'A'.repeat(400)},'signature'],[{sig:SIG+'<script>'},'signature'],[{option:5},'choose'],[{option:'1'},'choose'],[{option:null},'choose']];
 for(const [x,w] of bad){r=await webHandle(db,{action:'plansign',id:'planready1',name:'Sarah Mitchell',sig:SIG,option:2,...x},T);ok('sign refused: '+JSON.stringify(x).slice(0,40),r.status===400&&new RegExp(w,'i').test(r.body.error)&&(await db.get('plans','planready1')).agree.status==='ready',r)}
 r=await webHandle(db,{action:'plansign',id:'plandraft1',name:'Sarah Mitchell',sig:SIG,option:0},T);ok('a plan that was never made ready cannot be signed',r.status===404,r);
 r=await webHandle(db,{action:'plansign',id:'planready1',name:'  Sarah  Mitchell ',sig:SIG,option:1},T);const pl=await db.get('plans','planready1');
 ok('signing saves name, time, signature and the chosen plan',r.body.ok&&pl.agree.status==='signed'&&pl.agree.signedBy==='Sarah Mitchell'&&pl.agree.signedAt===T&&pl.agree.option===1&&pl.agree.visits===2&&pl.agree.price===760&&pl.agree.sig===SIG,pl.agree);
 ok('the rest of the plan record is untouched',pl.internal==='x'&&pl.options.length===3&&pl.offer===true,pl);
 const al=await db.all('alerts'),ac=await db.all('acts');ok('owner alert and a note on the contact are created',al.length===1&&/Sarah Mitchell signed their maintenance plan: 2 visits a year at \$760\.00/.test(al[0].data.text)&&al[0].data.planId==='planready1'&&ac.length===1&&ac[0].data.contactId==='c1',[al,ac]);
 ok('the reply shows the signed state back to the page',r.body.plan.signedAt===T&&r.body.plan.option===1&&r.body.plan.signedBy==='Sarah Mitchell',r.body);
 r=await webHandle(db,{action:'plansign',id:'planready1',name:'Someone Else',sig:SIG,option:0},T+5000);const pl2=await db.get('plans','planready1');
 ok('signing twice changes nothing and makes no second alert',r.body.already===true&&pl2.agree.signedBy==='Sarah Mitchell'&&pl2.agree.option===1&&(await db.all('alerts')).length===1,r);
 await db.put('bookings','b1',{planId:'planready1',date:'2027-12-10',status:'booked'});await db.put('bookings','b2',{planId:'planready1',date:'2027-03-12',status:'booked'});await db.put('bookings','b3',{planId:'other',date:'2027-05-01'});await db.put('bookings','b4',{planId:'planready1',date:'2027-06-01',status:'cancelled'});
 r=await webHandle(db,{action:'plan',id:'planready1'},T);ok('after signing, the page gets the booked visit dates in order',r.body.plan.dates.join()==='2027-03-12,2027-12-10'&&r.body.plan.sig===SIG,r.body.plan.dates);
 r=await webHandle(db,{action:'lead',name:'x'},T);ok('website lead action still answers',r.status===400,r);
 console.log(fails?fails+' FAILED of '+n:'ALL PASS '+n)})();
