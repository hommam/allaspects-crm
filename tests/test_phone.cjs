const fs=require('fs');const m={exports:{}};new Function('module',fs.readFileSync(__dirname+'/phone_core.js','utf8')+'\nmodule.exports={phNorm,phKey,phShow,phWho,phIncoming,phDone,phVm,phSmsIn,phOut,phOutDone,phSpam,phUnblock,phSendDue};')(m);
const P=m.exports;let fails=0;const ok=(n,c,x)=>{if(!c)fails++;console.log(c?'ok  ':'FAIL',n,c?'':JSON.stringify(x))};
function mkdb(){const S={};const col=c=>S[c]||(S[c]=new Map());col('settings').set('phone',{on:true,number:'0483 963 448',since:1});col('contacts').set('k1',{name:'Kim Known',phone:'0412 345 678',stage:'quoted',created:5});col('contacts').set('d1',{name:'Dee Dnd',phone:'+61 400 111 222',dnd:true,created:5});col('contacts').set('b1',{name:'Bea Booked',phone:'0400 333 444',created:5});col('bookings').set('bk',{contactId:'b1'});
 return {S,async all(c){return [...col(c)].map(([id,data])=>({id,data}))},async get(c,id){return col(c).get(id)||null},async put(c,id,d){col(c).set(id,JSON.parse(JSON.stringify(d)))},async del(c,id){col(c).delete(id)}}}
const B='https://x.supabase.co/functions/v1/crm-phone', syd=(y,mo,d,h,mi)=>Date.UTC(y,mo-1,d,h-11,mi||0);
(async()=>{let db=mkdb(),x;
 ok('numbers written any way match',P.phNorm('0412 345 678')==='+61412345678'&&P.phNorm('+61 412 345 678')==='+61412345678'&&P.phNorm('61412345678')==='+61412345678'&&P.phNorm('(02) 9876 5432')==='+61298765432'&&P.phKey('0412345678')===P.phKey('+61412345678'),[P.phNorm('(02) 9876 5432')]);
 ok('shown the Australian way',P.phShow('+61412345678')==='0412 345 678'&&P.phShow('+61298765432')==='(02) 9876 5432',[P.phShow('+61298765432')]);
 ok('rings the VA in her shift, the owner otherwise',P.phWho({},syd(2026,12,28,13,0))==='va'&&P.phWho({},syd(2026,12,28,16,59))==='va'&&P.phWho({},syd(2026,12,28,17,0))==='owner'&&P.phWho({},syd(2026,12,28,12,59))==='owner'&&P.phWho({},syd(2026,12,26,14,0))==='owner',[P.phWho({},syd(2026,12,28,13,0))]);
 const T=syd(2026,12,28,10,0);
 x=await P.phIncoming(db,{CallSid:'CA1',From:'+61412345678'},B,T);
 ok('known caller: rings the owner in the CRM with the client\'s name',/<Client><Identity>owner<\/Identity>/.test(x)&&/name="name" value="Kim Known"/.test(x)&&/action="https:\/\/x\.supabase\.co\/functions\/v1\/crm-phone\?step=done"/.test(x)&&/timeout="20"/.test(x),x);
 x=await P.phDone(db,{CallSid:'CA1',DialCallStatus:'completed',DialCallDuration:'95'},B,T+100000);
 let a=db.S.acts.get('aCA1');ok('answered call is logged on the client with its length',a&&a.contactId==='k1'&&a.dir==='in'&&/answered \(1:35\)/.test(a.text)&&/<Hangup\/>/.test(x)&&!db.S.alerts,a);
 x=await P.phIncoming(db,{CallSid:'CA2',From:'+61412345678'},B,T);x=await P.phDone(db,{CallSid:'CA2',DialCallStatus:'no-answer'},B,T+25000);
 ok('missed call from a client: logged, alert, voicemail greeting then recording',db.S.acts.get('aCA2').res==='missed'&&/Missed call from Kim Known$/.test(db.S.alerts.get('mCA2').text)&&/<Say[^>]*>You have reached All Aspects/.test(x)&&/<Record[^>]*maxLength="120"[^>]*step=vm/.test(x),x);
 x=await P.phVm(db,{CallSid:'CA2',RecordingSid:'RE9',RecordingDuration:'23'},T+60000);
 ok('voicemail is attached to that call and the alert says voicemail',db.S.acts.get('aCA2').vm.rec==='RE9'&&/voicemail \(0:23\)/.test(db.S.acts.get('aCA2').text)&&/^Voicemail from Kim Known/.test(db.S.alerts.get('mCA2').text),db.S.acts.get('aCA2'));
 const n0=db.S.contacts.size;x=await P.phIncoming(db,{CallSid:'CA3',From:'+61499000111'},B,T);ok('unknown caller while ringing: no contact made yet',db.S.contacts.size===n0&&/value=""/.test(x));
 x=await P.phDone(db,{CallSid:'CA3',DialCallStatus:'no-answer'},B,T+25000);const nu=[...db.S.contacts].find(([id,c])=>c.unknownCaller);
 ok('unanswered unknown number becomes a new contact, flagged as unknown',db.S.contacts.size===n0+1&&nu[1].name==='Unknown caller 0499 000 111'&&nu[1].phone==='0499 000 111'&&nu[1].stage==='new'&&nu[1].via==='call',nu&&nu[1]);
 ok('its missed call is on that contact and the alert explains',db.S.acts.get('aCA3').contactId===nu[0]&&/added as a new contact/.test(db.S.alerts.get('mCA3').text));
 x=await P.phIncoming(db,{CallSid:'CA4',From:'+61499000111'},B,T+9e5);await P.phDone(db,{CallSid:'CA4',DialCallStatus:'busy'},B,T+9.2e5);ok('same unknown number calling again reuses that contact',db.S.contacts.size===n0+1&&db.S.acts.get('aCA4').contactId===nu[0]);
 x=await P.phIncoming(db,{CallSid:'CA5',From:'+61499000222'},B,T);x=await P.phDone(db,{CallSid:'CA5',DialCallStatus:'completed',DialCallDuration:'40'},B,T+5e4);ok('unknown caller who was answered: no contact created automatically, call kept in the call log',db.S.contacts.size===n0+1&&db.S.calls.get('cCA5').status==='answered');
 x=await P.phIncoming(db,{CallSid:'CA6',From:'+61412345678'},B,syd(2026,12,28,14,0));ok('during the VA shift it rings the VA',/<Identity>va<\/Identity>/.test(x));
 // spam
 let r=await P.phSpam(db,nu[0],T,'Harry');ok('Spam: number blocked and the contact, its calls and alerts are removed',r.ok&&!db.S.contacts.has(nu[0])&&!db.S.acts.has('aCA3')&&!db.S.alerts.has('mCA3')&&db.S.settings.get('phone').blocked[0].num==='+61499000111',r);
 x=await P.phIncoming(db,{CallSid:'CA7',From:'0499 000 111'},B,T);ok('a blocked number is rejected and never rings',/<Reject/.test(x)&&!db.S.calls.has('cCA7')&&db.S.settings.get('phone').blockedHits===1,x);
 x=await P.phSmsIn(db,{MessageSid:'SM0',From:'+61499000111',Body:'cheap solar'},T);ok('a blocked number\'s texts are dropped',!db.S.acts.has('sSM0')&&db.S.contacts.size===n0);
 r=await P.phSpam(db,'b1',T);ok('Spam is refused for a contact with a booking',!r.ok&&/booking/.test(r.error)&&db.S.contacts.has('b1'),r);
 await P.phUnblock(db,'0499000111');x=await P.phIncoming(db,{CallSid:'CA8',From:'+61499000111'},B,T);ok('unblocking lets it ring again',/<Dial/.test(x));
 // texts in
 x=await P.phSmsIn(db,{MessageSid:'SM1',From:'+61412345678',Body:'Yes Tuesday is fine'},T);ok('text from a client lands on them as an incoming text with an alert',db.S.acts.get('sSM1').contactId==='k1'&&db.S.acts.get('sSM1').dir==='in'&&/Text from Kim Known: Yes Tuesday/.test(db.S.alerts.get('tSM1').text)&&/<Response><\/Response>/.test(x));
 await P.phSmsIn(db,{MessageSid:'SM1',From:'+61412345678',Body:'Yes Tuesday is fine'},T);ok('the same text delivered twice is saved once',[...db.S.acts.values()].filter(a=>a.smsSid==='SM1').length===1);
 await P.phSmsIn(db,{MessageSid:'SM2',From:'+61412345678',Body:' STOP '},T);ok('STOP switches on do not disturb',db.S.contacts.get('k1').dnd===true&&/replied STOP/.test(db.S.alerts.get('tSM2').text));
 const n1=db.S.contacts.size;await P.phSmsIn(db,{MessageSid:'SM3',From:'+61488777666',Body:'Hi do you do hedges in Ryde?',NumMedia:'1'},T);const tn=[...db.S.contacts].find(([id,c])=>c.via==='text');
 ok('text from an unknown number makes a new contact with the message on it',db.S.contacts.size===n1+1&&tn[1].name==='Unknown number 0488 777 666'&&db.S.acts.get('sSM3').contactId===tn[0]&&/1 photo attached/.test(db.S.acts.get('sSM3').text),tn&&tn[1]);
 // calls out
 x=await P.phOut(db,{CallSid:'CO1',To:'0400 333 444',staff:'Harry'},B,T);ok('calling out shows the business number to the client',/<Dial callerId="\+61483963448"/.test(x)&&/<Number>\+61400333444<\/Number>/.test(x)&&db.S.calls.get('cCO1').contactId==='b1',x);
 x=await P.phOut(db,{CallSid:'CO2',To:'+61 400 111 222'},B,T);ok('calling a do-not-disturb client is refused',/do not disturb/.test(x)&&!/<Dial/.test(x));
 x=await P.phOut(db,{CallSid:'CO3',To:'abc'},B,T);ok('a bad number is refused',!/<Dial/.test(x));
 // texts out
 db=mkdb();const sent=[];const send=async m=>{sent.push(m);return m.body.includes('FAIL')?{ok:false,error:'Twilio said no'}:m.body.includes('LATER')?{ok:false,retry:true,error:'busy'}:{ok:true,sid:'SMx'+sent.length}};
 const put=(id,o)=>db.S.acts||db.put('acts','z',{}).then(()=>db.S.acts.delete('z'));await put();const A=(id,cid,text,x)=>db.S.acts.set(id,{type:'sms',dir:'out',contactId:cid,text,ts:T-1000,...x});
 A('o1','k1','Hi Kim');A('o2','d1','Hi Dee');A('o3','k1','FAIL this');A('o4','k1','LATER');A('o5','gone','Hi');A('o6','k1','old',{ts:T-40*3600e3});A('o7','k1','done',{sms:{status:'sent'}});db.S.acts.set('e1',{type:'email',dir:'out',contactId:'k1',text:'x',ts:T});
 r=await P.phSendDue(db,send,T);
 ok('a text written in the CRM goes out from the business number',sent[0].to==='+61412345678'&&sent[0].from==='+61483963448'&&sent[0].body==='Hi Kim'&&db.S.acts.get('o1').sms.status==='sent',sent[0]);
 ok('do-not-disturb, missing client, old and already-sent texts are not sent',sent.length===3&&db.S.acts.get('o2').sms.status==='failed'&&/do not disturb/.test(db.S.acts.get('o2').sms.error)&&db.S.acts.get('o5').sms.status==='failed'&&!db.S.acts.get('o6').sms,sent.map(s=>s.body));
 ok('a refused text is marked failed with an alert; a busy one is retried later',db.S.acts.get('o3').sms.status==='failed'&&[...db.S.alerts.values()].some(a=>/could not be sent: Twilio said no/.test(a.text))&&db.S.acts.get('o4').sms.status==='retry',r);
 const before=sent.length;await P.phSendDue(db,send,T+1000);ok('nothing is sent twice',sent.length===before);
 db.S.settings.set('phone',{on:false,number:'0483963448'});A('o9','k1','while off');r=await P.phSendDue(db,send,T);ok('switched off: nothing is sent',r.skipped==='off'&&sent.length===before);
 console.log(fails?fails+' FAILED':'ALL PASS')})();
