const fs=require('fs');const m={exports:{}};new Function('module','crypto',fs.readFileSync(__dirname+'/web_core.js','utf8')+'\nmodule.exports={webHandle,freeSlots,sydney};')(m,require('crypto').webcrypto);
const {webHandle}=m.exports;let fails=0;const ok=(n,c,x)=>{if(!c)fails++;console.log(c?'ok  ':'FAIL',n,c?'':JSON.stringify(x))};
function mkdb(seed){const S={};for(const [c,id,d] of seed){(S[c]=S[c]||new Map()).set(id,d)}const col=c=>S[c]||(S[c]=new Map());
 return {S,async all(c){return [...col(c)].map(([id,data])=>({id,data:JSON.parse(JSON.stringify(data))}))},async get(c,id){const d=col(c).get(id);return d?JSON.parse(JSON.stringify(d)):null},async put(c,id,d){col(c).set(id,JSON.parse(JSON.stringify(d)))},async del(c,id){col(c).delete(id)}}}
const av=[...Array(7)].map((_,i)=>({on:i<5,from:'07:00',to:'17:00'}));
const seed=()=>[['team','rep',{name:'Rae Rep',role:'sales',avail:av}],['team','t1',{name:'Tom Tech',role:'tech',avail:av}],['team','old',{name:'Gone Rep',role:'sales',archived:true,avail:av}],
 ['contacts','exist1234',{name:'Old Client',phone:'0411 222 333',stage:'paid',email:'old@example.com'}],['contacts','lostone12',{name:'Lost One',phone:'0422000111',stage:'lost',dnd:true}]];
const T=Date.parse('2026-12-25T05:40:00Z'); // Fri 25 Dec 2026, 4:40pm Sydney
const L=(x)=>({action:'lead',name:'Jane Citizen',phone:'0400 111 222',email:'Jane@Example.com',address:'12 Smith St, Wahroonga',hedgeHeight:'3-4',timeframe:'asap',leadSource:'Meta',source:'Website Quote Form',serviceSuburb:'Wahroonga',...x});
(async()=>{
 let db=mkdb(seed()),r;
 r=await webHandle(db,{action:'slots'},T);const days=r.body.days;
 ok('slots: no weekend days',days.every(d=>![5,6].includes((new Date(d.date+'T00:00:00Z').getUTCDay()+6)%7)),days.map(d=>d.date));
 ok('slots: today after 4:40pm offers nothing before 5:40pm (so no today)',days[0].date==='2026-12-28',days[0]);
 ok('slots: 6 days, 12 times a day (7am to 4:10pm start)',days.length===6&&days[0].slots.length===12&&days[0].slots[0].time==='07:00'&&days[0].slots[11].time==='16:10',[days.length,days[0].slots.length]);
 ok('slots: rep ids not exposed',!JSON.stringify(days).includes('rep'));
 for(const [k,v] of [['name','J'],['phone','123'],['email','nope'],['hedgeHeight','huge'],['timeframe','x'],['address','a']]){r=await webHandle(db,L({[k]:v}),T);ok('lead rejects bad '+k,r.status===400&&r.body.error.includes(k),r)}
 const before=(await db.all('contacts')).length;
 r=await webHandle(db,L({website:'http://spam'}),T);ok('bot trap: looks ok, saves nothing',r.body.ok&&(await db.all('contacts')).length===before,r);
 r=await webHandle(db,L({hedgeHeight:'3-or-under',timeframe:'price-shopping'}),T);ok('red: nothing saved',r.body.colour==='red'&&(await db.all('contacts')).length===before,r);
 r=await webHandle(db,L(),T);const id=r.body.lead;const c=await db.get('contacts',id);
 ok('green lead saved in New Lead',r.body.colour==='green'&&c.stage==='new'&&c.score==='green'&&c.source==='website'&&c.email==='jane@example.com'&&c.web.leadSource==='Meta'&&/3–4 metres, wants it as soon as possible/.test(c.need),c);
 ok('green lead: note + alert written',(await db.all('acts')).length===1&&(await db.all('alerts')).length===1);
 r=await webHandle(db,L({name:'Yan Low',phone:'0400999888',email:'y@example.com',hedgeHeight:'3-or-under'}),T);ok('yellow: small hedge',r.body.colour==='yellow'&&(await db.get('contacts',r.body.lead)).score==='yellow',r);
 r=await webHandle(db,L({name:'Pat Shop',phone:'0400999777',email:'p@example.com',hedgeHeight:'4plus',timeframe:'price-shopping'}),T);ok('yellow: tall but price shopping',r.body.colour==='yellow',r);
 const n1=(await db.all('contacts')).length;
 r=await webHandle(db,L({phone:'+61 400 111 222'}),T);ok('same phone again (different format): no duplicate',r.body.existing&&r.body.lead===id&&(await db.all('contacts')).length===n1,r);
 r=await webHandle(db,L({phone:'0411222333',name:'Old Client'}),T);const oc=await db.get('contacts','exist1234');ok('existing paid client: stage untouched, alert raised',r.body.existing&&oc.stage==='paid'&&!oc.score,oc);
 r=await webHandle(db,L({phone:'0422000111'}),T);ok('lost/do-not-disturb client: not offered booking',r.body.colour==='yellow'&&(await db.get('contacts','lostone12')).stage==='lost',r);
 r=await webHandle(db,{action:'book',lead:'lostone12',date:'2026-12-28',time:'07:00'},T);ok('lost client cannot self-book',r.body.ok===false&&r.body.call,r);
 r=await webHandle(db,{action:'book',lead:'nosuchlead',date:'2026-12-28',time:'07:00'},T);ok('unknown lead refused',r.status===404,r);
 for(const [d,t,why] of [['2026-12-26','07:00','Saturday'],['2026-12-28','06:10','before hours'],['2026-12-28','07:25','off-grid time'],['2026-12-25','16:50','inside the next hour'],['2027-03-01','07:00','too far ahead']]){r=await webHandle(db,{action:'book',lead:id,date:d,time:t},T);ok('book refuses '+why,r.body.ok===false&&r.body.taken,r)}
 r=await webHandle(db,{action:'book',lead:id,date:'2026-12-28',time:'07:50'},T);const bk=(await db.all('bookings'));
 ok('book saves visit for the sales rep',r.body.ok&&bk.length===1&&bk[0].data.techs[0]==='rep'&&bk[0].data.dur===50&&bk[0].data.visit&&bk[0].data.selfBooked&&bk[0].data.address==='12 Smith St, Wahroonga',bk[0]);
 ok('lead moved to Quote booked',(await db.get('contacts',id)).stage==='qbooked');
 ok('friendly time',r.body.when==='Monday 28 December at 7:50am',r.body.when);
 r=await webHandle(db,{action:'book',lead:id,date:'2026-12-29',time:'09:30'},T);ok('same lead booking twice keeps the first',r.body.already&&(await db.all('bookings')).length===1,r);
 const y=(await db.all('contacts')).find(x=>x.data.name==='Pat Shop').id;
 r=await webHandle(db,{action:'book',lead:y,date:'2026-12-28',time:'07:50'},T);ok('taken time refused with fresh times',r.body.taken&&!r.body.days[0].slots.some(s=>s.time==='07:50')&&(await db.all('bookings')).length===1,r);
 r=await webHandle(db,{action:'slots'},T);ok('booked time gone, neighbours stay',!r.body.days[0].slots.some(s=>s.time==='07:50')&&r.body.days[0].slots.some(s=>s.time==='07:00')&&r.body.days[0].slots.some(s=>s.time==='08:40'));
 // two people pressing Book at the same moment
 db=mkdb(seed());const a=(await webHandle(db,L({phone:'0400000001',email:'a@example.com'}),T)).body.lead,b=(await webHandle(db,L({phone:'0400000002',email:'b@example.com'}),T)).body.lead;
 const rs=await Promise.all([webHandle(db,{action:'book',lead:a,date:'2026-12-28',time:'10:20'},T),webHandle(db,{action:'book',lead:b,date:'2026-12-28',time:'10:20'},T)]);
 ok('same-moment double booking: exactly one wins',rs.filter(x=>x.body.ok).length===1&&(await db.all('bookings')).length===1,rs.map(x=>x.body));
 // rep time off and no reps
 db=mkdb([['team','rep',{name:'Rae Rep',role:'sales',avail:av,timeOff:[{from:'2026-12-28',to:'2026-12-31'}]}]]);r=await webHandle(db,{action:'slots'},T);ok('time off respected',r.body.days[0].date==='2027-01-01',r.body.days[0]);
 db=mkdb([['team','t1',{name:'Tom Tech',role:'tech',avail:av}]]);r=await webHandle(db,{action:'slots'},T);ok('no sales rep: no times (never books a tech)',r.body.days.length===0);
 r=await webHandle(db,{action:'nope'},T);ok('unknown action',r.status===400);
 console.log(fails?fails+' FAILED':'ALL PASS');process.exit(fails?1:0)})();
