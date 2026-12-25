const fs=require('fs');const m={exports:{}};new Function('module','crypto',fs.readFileSync(__dirname+'/web_core.js','utf8')+'\nmodule.exports={webHandle,freeSlots,sydney};')(m,require('crypto').webcrypto);
const {freeSlots}=m.exports;let fails=0;const ok=(n,c,x)=>{if(!c)fails++;console.log(c?'ok  ':'FAIL',n,c?'':JSON.stringify(x))};
const wd=d=>(new Date(d+'T00:00:00Z').getUTCDay()+6)%7, now=Date.UTC(2026,11,25,11,0); // Fri 25 Dec 2026, 10pm Sydney
const off={on:false,from:'07:00',to:'17:30'};
// like the live rep: Monday 7-3, Saturday 7-4, Sunday 7-12, other days off
const harry={id:'h',name:'Harry',role:'sales',avail:[{on:true,from:'07:00',to:'15:00'},off,off,off,off,{on:true,from:'07:00',to:'16:00'},{on:true,from:'07:00',to:'12:00'}]};
let d=freeSlots([harry],[],now);const by=k=>d.filter(x=>wd(x.date)===k);
ok('Mondays, Saturdays and Sundays are offered; other days are not',by(0).length>0&&by(5).length>0&&by(6).length>0&&[1,2,3,4].every(k=>by(k).length===0),d.map(x=>x.date));
ok('Saturday runs 7am to the last visit that ends by 4pm',by(5)[0].slots[0].time==='07:00'&&by(5)[0].slots.at(-1).time==='14:30',by(5)[0].slots.map(s=>s.time));
ok('Sunday stops at midday',by(6)[0].slots.at(-1).time==='11:10',by(6)[0].slots.map(s=>s.time));
ok('first day shown is the next available one (Sat 26 Dec)',d[0].date==='2026-12-26',d[0]);
d=freeSlots([{id:'n',name:'New Rep',role:'sales'}],[],now);ok('a rep with no availability set is still weekdays only',d.length>0&&d.every(x=>wd(x.date)<5),d.map(x=>x.date));
d=freeSlots([harry],[{date:'2026-12-26',time:'07:00',dur:50,techs:['h'],status:'booked'}],now);ok('a Saturday time already booked is not offered',!d.find(x=>x.date==='2026-12-26').slots.some(s=>s.time==='07:00'));
d=freeSlots([{...harry,timeOff:[{from:'2026-12-26',to:'2026-12-27'}]}],[],now);ok('time off removes that weekend',!d.some(x=>x.date==='2026-12-26'||x.date==='2026-12-27'));
console.log(fails?fails+' FAILED':'ALL PASS');
