// Good leads and won jobs told to Meta: run with  node tests/test_meta.cjs  (no network: Meta is a stand-in here, made-up people only)
const fs=require('fs'),path=require('path'),C=require('crypto').webcrypto;let n=0,fails=0;const ok=(t,c,x)=>{n++;if(!c)fails++;console.log(c?'ok  ':'FAIL',t,c?'':JSON.stringify(x))};
const read=f=>fs.readFileSync(path.join(__dirname,'../supabase/functions',f,'index.ts'),'utf8'),T=read('crm-tick'),W=read('crm-web');
const part=T.slice(T.indexOf('/* ---------- results to Meta'),T.indexOf('async function tick(sb)')),clean=T.match(/const cleanAddr = .*\n/)[0],putd=T.match(/async function putDoc.*\n/)[0];
const LIVE='https://orlrhlsvsnstbabqwsmg.supabase.co',TEST='https://rnzjxndyoshheijjkire.supabase.co';
const load=(env,fetch)=>new Function('Deno','fetch','crypto',clean+putd+part+'\nreturn {sendMeta,metaFacts,metaPhone,fbNum}')({env:{get:k=>env[k]}},fetch,C);
const wm={exports:{}};new Function('module','crypto',W.slice(W.indexOf('/* ---------- website -> CRM'),W.indexOf('/* ---------- Supabase Edge Function wrapper'))+'\nmodule.exports={webHandle};')(wm,C);
const MIN=6e4,DAY=864e5,T0=Date.parse('2027-01-05T00:00:00Z');
function world(env={SUPABASE_URL:LIVE,META_CAPI_TOKEN:'SECRETKEY'},mode='live',reply){const D=new Map(),k=(c,i)=>c+'/'+i,calls=[];let now=T0;
  const put=(c,i,d)=>D.set(k(c,i),{col:c,id:i,data:JSON.parse(JSON.stringify(d))}),get=(c,i)=>D.get(k(c,i))?.data;
  const sb={from:()=>({upsert:async r=>{put(r.col,r.id,r.data);return {}},delete:()=>{const f={};const q={eq:(a,v)=>{f[a]=v;if(f.col&&f.id)D.delete(k(f.col,f.id));return q},then:r=>r({})};return q}})};
  const S=load(env,async(u,o)=>{calls.push({u,b:JSON.parse(o.body)});const r=reply?reply(calls.length):{s:200,j:{events_received:1}};if(r==='down')throw new Error('no route SECRETKEY');return {ok:r.s<400,status:r.s,json:async()=>r.j}});
  put('settings','meta',{mode,since:T0});
  const webdb={all:async c=>[...D.values()].filter(r=>r.col===c).map(r=>({id:r.id,data:JSON.parse(JSON.stringify(r.data))})),get:async(c,i)=>get(c,i)||null,put:async(c,i,d)=>put(c,i,d),del:async(c,i)=>D.delete(k(c,i))};
  let ph=100;
  return {D,put,get,calls,S,at:ms=>now=T0+ms,run:()=>S.sendMeta(sb,[...D.values()].map(r=>({...r})),now),
    lead:async x=>{const r=await wm.exports.webHandle(webdb,{action:'lead',name:'Test Person',phone:'0400 000 '+(ph++),email:'Test'+ph+'@Example.com ',address:'1 Test St, Wahroonga',hedgeHeight:'3-4',timeframe:'asap',track:{first:{ch:'meta_ad',ad:'Hook 1',at:T0}},meta:{fbc:'fb.1.1767571200000.IwAR_ab-C9',fbp:'fb.1.1767571200000.1234567890'},...x},now);return r.body.lead},
    edit:(c,i,d)=>put(c,i,{...get(c,i),...d})}}
const hex=async t=>Buffer.from(await C.subtle.digest('SHA-256',new TextEncoder().encode(t))).toString('hex');
(async()=>{let w,id,r,e;
 // a green Meta lead
 w=world();w.at(MIN);id=await w.lead();ok('click and browser numbers are kept on a Meta lead',w.get('contacts',id).web.meta===true&&w.get('contacts',id).web.fbc.endsWith('IwAR_ab-C9')&&w.get('contacts',id).web.fbp,w.get('contacts',id).web);
 await w.run();ok('first look: waits, sends nothing',w.calls.length===0&&w.get('metalog',id+'_good').status==='hold');
 w.at(20*MIN);await w.run();ok('still waiting after 20 minutes',w.calls.length===0);
 w.at(32*MIN);r=await w.run();e=w.calls[0]?.b.data[0];ok('sent after half an hour',r.sent===1&&w.calls.length===1,r);
 ok('good lead: event, time of the form, one person only',e.event_name==='QualifiedLead'&&e.event_time===(T0+MIN)/1000&&w.calls[0].b.data.length===1&&e.action_source==='system_generated',e);
 ok('email trimmed, lower case, scrambled',e.user_data.em[0]===await hex('test101@example.com'),e.user_data);ok('mobile with country code, scrambled',e.user_data.ph[0]===await hex('61400000100'),e.user_data);
 ok('click number sent exactly as Meta made it',e.user_data.fbc==='fb.1.1767571200000.IwAR_ab-C9');
 ok('no name, address, plain email or plain mobile anywhere in it',!/Test Person|Wahroonga|example\.com|0400|61400/i.test(JSON.stringify(w.calls[0].b)),w.calls[0].b);
 ok('only the allowed fields',Object.keys(e.user_data).sort().join()==='em,fbc,fbp,ph'&&!e.custom_data&&!('test_event_code' in w.calls[0].b),e);
 ok('nothing scrambled or secret is stored in the CRM',!/SECRETKEY|[0-9a-f]{64}/.test(JSON.stringify([...w.D.values()])));
 w.at(40*MIN);await w.run();w.at(3*DAY);await w.run();ok('never sent twice',w.calls.length===1);
 // it becomes a job
 w.put('quotes','q1',{contactId:id,status:'converted',created:T0+DAY,approvedAt:T0+2*DAY,items:[{qty:2,price:700},{qty:1,price:140}]});w.put('bookings','v1',{contactId:id,visit:true,status:'done',created:T0+DAY});w.put('bookings','j1',{contactId:id,status:'booked',created:T0+3*DAY,quoteId:'q1',items:[]});
 await w.run();w.at(3*DAY+31*MIN);await w.run();e=w.calls[1]?.b.data[0];ok('won job: Purchase with the quote price in AUD',e&&e.event_name==='Purchase'&&e.custom_data.value===1540&&e.custom_data.currency==='AUD'&&e.action_source==='other',e);
 ok('won job: dated when they said yes, tied to the form',e&&e.event_time===(T0+2*DAY)/1000&&e.original_event_data.event_name==='Lead'&&e.original_event_data.event_time===(T0+MIN)/1000,e);
 w.put('bookings','j2',{contactId:id,status:'booked',created:T0+4*DAY,items:[{qty:1,price:900}]});w.at(5*DAY);await w.run();w.at(6*DAY);await w.run();ok('a second job from the same lead is not sent again',w.calls.length===2);
 // what must not count
 const quiet=async(t,f)=>{const w=world();w.at(MIN);const id=await w.lead();await f(w,id);await w.run();w.at(DAY);await w.run();w.at(DAY+40*MIN);await w.run();ok(t,w.calls.length===0,w.calls.map(c=>c.b.data[0].event_name))};
 await quiet('moved-in record: nothing',(w,i)=>w.edit('contacts',i,{imported:true}));
 await quiet('in the CRM before the switch: nothing',(w,i)=>w.edit('contacts',i,{created:T0-DAY}));
 await quiet('Do not disturb: nothing',(w,i)=>w.edit('contacts',i,{dnd:true}));
 await quiet('asked to be left out: nothing',(w,i)=>w.edit('contacts',i,{noMeta:true}));
 await quiet('marked lost within half an hour: nothing',(w,i)=>w.edit('contacts',i,{stage:'lost'}));
 await quiet('only a quote visit booked on a yellow lead: nothing',(w,i)=>{w.edit('contacts',i,{score:'yellow'});w.put('bookings','v',{contactId:i,visit:true,status:'booked',created:T0+DAY/2})});
 await quiet('maintenance plan visit on a yellow lead: nothing',(w,i)=>{w.edit('contacts',i,{score:'yellow'});w.put('bookings','v',{contactId:i,planId:'p',status:'booked',created:T0+DAY/2,items:[{qty:1,price:5}]})});
 w=world();w.at(MIN);id=await w.lead({track:{first:{ch:'google',at:T0}}});ok('Google lead: Meta numbers are not even kept',!w.get('contacts',id).web.meta&&!w.get('contacts',id).web.fbc);await w.run();w.at(DAY);await w.run();ok('Google lead: nothing',w.calls.length===0);
 w=world();w.at(MIN);id=await w.lead({track:{first:{ch:'google',at:T0},last:{ch:'meta_ad',at:T0}}});ok('came back through a Meta ad: counts',w.get('contacts',id).web.meta===true);
 w=world();w.at(MIN);id=await w.lead({meta:{fbc:'<script>',fbp:{a:1}}});ok('odd numbers are ignored, the lead is still saved',id&&w.get('contacts',id).web.meta===true&&!('fbc' in w.get('contacts',id).web));
 w=world();w.at(MIN);id=await w.lead({meta:undefined});ok('no numbers (older website copy or a blocker): the lead is still saved',!!id&&w.get('contacts',id).web.meta===true);
 // 1,300 moved-in people with past work
 w=world();for(let i=0;i<1300;i++){w.put('contacts','ghl_'+i,{name:'Old '+i,phone:'04110'+String(i).padStart(5,'0'),created:T0+MIN,imported:true,source:'facebook',score:'green',stage:'jdone'});w.put('bookings','ghl_b'+i,{contactId:'ghl_'+i,status:'done',created:T0+MIN,items:[{qty:1,price:900}]})}w.at(DAY);r=await w.run();w.at(2*DAY);await w.run();ok('1,300 moved-in people with past jobs: nothing sent, nothing listed',w.calls.length===0&&![...w.D.values()].some(x=>x.col==='metalog'),r);
 // slips
 w=world();w.at(MIN);id=await w.lead({timeframe:'price-shopping'});w.put('bookings','j',{contactId:id,status:'booked',created:T0+2*MIN,items:[{qty:1,price:800}]});w.at(3*MIN);await w.run();w.edit('bookings','j',{status:'cancelled'});w.at(10*MIN);await w.run();ok('cancelled within half an hour: dropped',!w.get('metalog',id+'_won'));w.at(DAY);await w.run();ok('and never sent',w.calls.length===0);
 w=world();w.at(MIN);id=await w.lead({timeframe:'price-shopping'});w.put('bookings','j',{contactId:id,status:'booked',created:T0+2*MIN,items:[]});w.at(3*MIN);await w.run();w.at(DAY);await w.run();ok('no price yet: waits',w.calls.length===0&&/price/.test(w.get('metalog',id+'_won').why));w.edit('bookings','j',{items:[{qty:1,price:650}]});w.at(DAY+5*MIN);await w.run();ok('price added: sent with it',w.calls[0]?.b.data[0].custom_data.value===650,w.calls);
 w=world();w.at(MIN);id=await w.lead({timeframe:'price-shopping'});w.put('bookings','j',{contactId:id,status:'booked',created:T0+2*MIN});w.at(3*MIN);await w.run();w.at(7*DAY);await w.run();w.at(8*DAY);await w.run();ok('never priced: given up before Meta’s 7 days',w.calls.length===0&&w.get('metalog',id+'_won').status==='skipped');
 w=world();w.at(MIN);id=await w.lead({timeframe:'price-shopping'});w.put('quotes','q',{contactId:id,status:'approved',created:T0+2*MIN,items:[{qty:1,price:1200}]});w.at(DAY);await w.run();w.at(DAY+31*MIN);await w.run();e=w.calls[0]?.b.data[0];ok('quote marked accepted by hand: dated when first seen',e?.event_time===(T0+DAY)/1000&&e.custom_data.value===1200,e);
 // trouble at Meta
 w=world(undefined,'live',i=>i===1?{s:400,j:{error:{message:'Bad token SECRETKEY here'}}}:i===2?'down':{s:200,j:{events_received:1}});w.at(MIN);id=await w.lead();await w.run();w.at(32*MIN);await w.run();
 ok('refused: kept to try again, with the reason and no key in it',w.get('metalog',id+'_good').status==='retry'&&/Bad token/.test(w.get('settings','metastat').lastError)&&!/SECRETKEY/.test(JSON.stringify([...w.D.values()])),w.get('settings','metastat'));
 w.at(33*MIN);await w.run();ok('does not hammer Meta',w.calls.length===1);w.at(38*MIN);await w.run();w.at(60*MIN);await w.run();ok('gets through later, same id so Meta can’t count it twice',w.calls.length===3&&w.get('metalog',id+'_good').status==='sent'&&new Set(w.calls.map(c=>c.b.data[0].event_id)).size===1);ok('the problem clears',!w.get('settings','metastat').lastError);
 w=world({SUPABASE_URL:LIVE},'live');w.at(MIN);id=await w.lead();await w.run();w.at(DAY);await w.run();ok('live but no key yet: nothing sent, and it says so',w.calls.length===0&&/key/.test(w.get('settings','metastat').lastError)&&w.get('metalog',id+'_good').status==='hold');
 // the locks
 w=world({SUPABASE_URL:TEST,META_CAPI_TOKEN:'SECRETKEY'},'live');w.at(MIN);id=await w.lead();await w.run();w.at(DAY);await w.run();ok('test CRM set to live with a key: still sends nothing',w.calls.length===0&&w.get('metalog',id+'_good').status==='practice');
 w=world(undefined,'test');w.at(MIN);id=await w.lead();await w.run();w.at(DAY);await w.run();ok('practice mode on the live CRM: sends nothing, lists it',w.calls.length===0&&w.get('metalog',id+'_good').status==='practice'&&w.get('metalog',id+'_good').shared.length===4);
 w.put('settings','meta',{mode:'live',since:T0+2*DAY});w.at(3*DAY);await w.run();ok('going from practice to live does not send the practice ones',w.calls.length===0);
 for(const m of ['off',null,'LIVE']){w=world(undefined,m);w.at(MIN);id=await w.lead();await w.run();w.at(DAY);await w.run();ok('mode '+m+': nothing at all',w.calls.length===0&&![...w.D.values()].some(x=>x.col==='metalog'))}
 w=world(undefined,'live');w.put('settings','meta',{mode:'live'});w.at(MIN);await w.lead();await w.run();w.at(DAY);await w.run();ok('no start date saved: nothing',w.calls.length===0);
 for(const [a,b] of [['0400 111 222','61400111222'],['+61 400 111 222','61400111222'],['61400111222','61400111222'],['400111222','61400111222'],['(02) 9411 1222','61294111222'],['+61 0400 111 222','61400111222'],['+44 7700 900123','447700900123'],['12','']])ok('mobile '+a,w.S.metaPhone(a)===b,w.S.metaPhone(a));
 console.log(n+' checks, '+fails+' failed');process.exit(fails?1:0)})();
