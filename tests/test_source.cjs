// Where each lead came from: run with  node tests/test_source.cjs  (needs jsdom)
const fs=require('fs'),path=require('path');let n=0,fails=0;const ok=(t,c,x)=>{n++;if(!c)fails++;console.log(c?'ok  ':'FAIL',t,c?'':JSON.stringify(x))};
const ts=fs.readFileSync(path.join(__dirname,'../supabase/functions/crm-web/index.ts'),'utf8');
const core=ts.slice(ts.indexOf('/* ---------- website -> CRM'),ts.indexOf('/* ---------- Supabase Edge Function wrapper'));
const m={exports:{}};new Function('module','crypto',core+'\nmodule.exports={webHandle};')(m,require('crypto').webcrypto);const {webHandle}=m.exports;
const mkdb=()=>{const S={},col=c=>S[c]||(S[c]=new Map()),cp=d=>JSON.parse(JSON.stringify(d));return {all:async c=>[...col(c)].map(([id,d])=>({id,data:cp(d)})),get:async(c,id)=>col(c).has(id)?cp(col(c).get(id)):null,put:async(c,id,d)=>{col(c).set(id,cp(d))},del:async(c,id)=>{col(c).delete(id)}}};
const T=Date.parse('2027-01-01T05:00:00Z');let ph=100;
const L=x=>({action:'lead',name:'Jane Citizen',phone:'0400 111 '+(ph++),email:'j'+ph+'@example.com',address:'12 Smith St, Wahroonga',hedgeHeight:'3-4',timeframe:'asap',source:'Website Quote Form',serviceSuburb:'Wahroonga',...x});
const AD={ch:'meta_ad',on:'Instagram',ad:'Hook 11',campaign:'January',adset:'North Shore',page:'/',at:T};
(async()=>{let db=mkdb();const save=async x=>{const r=await webHandle(db,L(x),T);return {r,c:await db.get('contacts',r.body.lead),note:(await db.all('acts')).filter(a=>a.data.contactId===r.body.lead).pop()?.data.text}};let x;
 for(const [ch,src] of Object.entries({meta_ad:'facebook',meta:'social',google:'google',google_ad:'gads',search:'search',flyer:'flyers',site:'other',direct:'website'})){x=await save({track:{first:{ch,at:T}}});ok('website says '+ch+' -> CRM source '+src,x.c.source===src&&x.c.srcInfo.first.ch===ch,x.c)}
 x=await save({track:{first:AD,last:{ch:'google',at:T}}});ok('ad, campaign, platform and the way back are kept',x.c.srcInfo.first.ad==='Hook 11'&&x.c.srcInfo.first.on==='Instagram'&&x.c.srcInfo.last.ch==='google',x.c);ok('timeline note names the ad',/Came from a Meta ad: "Hook 11"/.test(x.note),x.note);
 for(const [old,src] of [['Meta','social'],['Google (SEO)','google'],['Other','website'],[undefined,'website']]){x=await save({leadSource:old});ok('older website copy, '+old+' -> '+src,x.c.source===src,x.c)}
 for(const bad of [null,5,'x',[],{first:{ch:'constructor'}},{first:{ch:'__proto__'}},{first:null},{first:{ch:'meta_ad',ad:{a:1},on:'x'.repeat(5000),at:'soon'}}]){x=await save({track:bad,leadSource:'Other'});ok('odd tracking data never blocks a lead: '+JSON.stringify(bad)?.slice(0,40),x.r.status===200&&x.c&&JSON.stringify(x.c.srcInfo).length<400,x.r)}
 const again=async(c0,track)=>{await db.put('contacts','old00001',{name:'Old',phone:'0411222333',stage:'new',...c0});const r=await webHandle(db,L({phone:'0411222333',track}),T);return db.get('contacts',r.body.lead)};
 x=await again({source:'referral',refBy:'Sue'},{first:AD});ok('a known source is never overwritten',x.source==='referral'&&!x.srcInfo,x);
 x=await again({},{first:AD});ok('a blank source gets filled in',x.source==='facebook'&&x.srcInfo.first.ad==='Hook 11',x);
 x=await again({source:'website'},{first:AD});ok('"unknown" gets filled in',x.source==='facebook',x);
 x=await again({source:'website',srcHand:true},{first:AD});ok('a source picked by hand stays',x.source==='website',x);
 x=await again({source:'facebook',srcInfo:{first:AD}},{first:{ch:'google',at:T}});ok('an ad lead stays an ad lead',x.source==='facebook'&&x.srcInfo.first.ad==='Hook 11',x);
 x=await again({},{first:{ch:'direct',at:T}});ok('unknown is not written over a blank',!x.source,x);
 // the screens
 const {JSDOM,VirtualConsole}=require('jsdom');const errs=[],vc=new VirtualConsole();vc.on('jsdomError',e=>{if(!/Not implemented|Could not parse CSS/.test(e.message))errs.push(e.message)});
 const html=fs.readFileSync(process.env.APP||path.join(__dirname,'../src/app/index.html'),'utf8').replace('async function put(col,obj){','window.__ev=s=>eval(s);async function put(col,obj){');
 const w=new JSDOM(html,{url:'http://localhost/index.html',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.show=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false};w.scrollTo=()=>{};w.matchMedia=()=>({matches:false,addEventListener(){}})}}).window;
 const E=s=>w.__ev(s),S=E('S'),$=id=>w.document.getElementById(id),now=Date.now();const C=(id,x)=>({id,name:id,status:'lead',stage:'new',stageAt:now,created:now,score:'green',phone:'0400000000',...x});
 S.contacts=[C('ad',{source:'facebook',srcInfo:{first:AD,last:{ch:'google',at:now}}}),C('ad2',{source:'facebook',srcInfo:{first:{...AD,ad:'<b>Evil</b>'}},score:'yellow'}),C('noname',{source:'facebook',srcInfo:{first:{ch:'meta_ad'}}}),C('post',{source:'social',srcInfo:{first:{ch:'meta',on:'Facebook'}}}),C('seo',{source:'google',srcInfo:{first:{ch:'google',page:'/suburbs/gordon'}}}),C('unk',{source:'website',srcInfo:{first:{ch:'direct'}}}),
  C('oldmeta',{source:'website',web:{leadSource:'Meta'}}),C('oldseo',{source:'website',web:{leadSource:'Google (SEO)'}}),C('oldother',{source:'website',web:{leadSource:'Other'}}),C('ig',{source:'instagram'}),C('ref',{source:'referral',refBy:'Sue'}),C('none',{})];
 const so=id=>E('srcOf')(S.contacts.find(c=>c.id===id)),st=id=>E('srcStory')(S.contacts.find(c=>c.id===id)).replace(/<br>/g,' | ').replace(/<[^>]+>/g,'');
 ok('earlier website leads show the source they already had',so('oldmeta')==='social'&&so('oldseo')==='google'&&so('oldother')==='website');
 ok('ad story',/Came from: Meta ad on Instagram, ad “Hook 11”, campaign “January”/.test(st('ad'))&&/Came back through: Google search or Maps \(SEO\)/.test(st('ad')),st('ad'));
 ok('ad without a name says so',/didn’t pass on its name/.test(st('noname')),st('noname'));ok('post or untagged is honest',/Facebook, can’t tell if it was an ad or a post/.test(st('post')),st('post'));
 ok('SEO story with landing page',/Google search or Maps \(SEO\) \| First page they opened: \/suburbs\/gordon/.test(st('seo')),st('seo'));ok('unknown story',/Unknown/.test(st('unk')));ok('referral story',/Referral: Sue/.test(st('ref')),st('ref'));ok('nothing recorded: no box',st('none')==='');
 ok('ad names are escaped',!E('srcStory')(S.contacts[1]).includes('<b>Evil'));
 for(const id of S.contacts.map(c=>c.id)){const h=E('cardInfo')(S.contacts.find(c=>c.id===id),'new').tags;ok('pipeline tag: '+id,!/undefined|null/.test(h)&&(so(id)?h.includes(E('SRC')[so(id)]):h.includes('Source unknown')),h);E('fillView')(id);ok('client view opens: '+id,(so(id)?!!$('v-lead').querySelector('[data-srcstory]'):true)&&!$('v-lead').innerHTML.includes('undefined'));E('contactForm')(S.contacts.find(c=>c.id===id));ok('edit form shows it: '+id,$('c-source').value===so(id),$('c-source').value)}
 const edit=async(id,src)=>{E('contactForm')(S.contacts.find(c=>c.id===id));if(src!==undefined)$('c-source').value=src;$('f-contact').dispatchEvent(new w.Event('submit',{cancelable:true}));await new Promise(r=>setTimeout(r,60));return S.contacts.find(c=>c.id===id)};
 x=await edit('ad');ok('saving a lead without touching the source keeps the ad',x.source==='facebook'&&x.srcInfo.first.ad==='Hook 11'&&!x.srcHand,x);
 x=await edit('oldmeta');ok('saving an older lead keeps its source showing',so('oldmeta')==='social'&&!x.srcHand,x);
 x=await edit('ig');ok('old Instagram source survives an edit',x.source==='instagram',x);
 x=await edit('oldseo','website');ok('a hand-picked source sticks',so('oldseo')==='website'&&x.srcHand,x);x=await edit('seo','referral');ok('changing it by hand keeps what the website saw',/Referral \| The website saw: Google search/.test(st('seo')),st('seo'));
 const d=new Date(now),f=E('ymd')(new Date(d-2*864e5)),t=E('ymd')(new Date(+d+2*864e5)),H=E('hCalc')(f,t);ok('Business Health counts by source',H.bySrc.facebook===3&&H.bySrc.social===2&&H.bySrc.unknown===1,H.bySrc);ok('Business Health counts by ad',H.byAd['Hook 11'].n===1&&H.byAd['<b>Evil</b>'].n===1&&H.byAd[''].n===1&&H.byAd['Hook 11'].g===1,H.byAd);
 E('hP="month"');try{E('rHealth')()}catch(e){errs.push(e.message)}const hb=$('h-body').innerHTML;ok('Business Health shows the ad table',/Meta ad<\/th>/.test(hb)&&/Hook 11/.test(hb)&&!hb.includes('<b>Evil'));
 ok('no page errors',!errs.length,errs);console.log(n+' checks, '+(fails?fails+' FAILED':'ALL PASS'));process.exit(fails?1:0)})();
