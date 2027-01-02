
{
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const today=()=>ymd(new Date());
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const mins=t=>{const[h,m]=(t||'0:0').split(':').map(Number);return h*60+m};
const t12=t=>{if(!t)return'';let[h,m]=t.split(':').map(Number);const ap=h>=12?'pm':'am';h=h%12||12;return h+':'+pad(m)+ap};
const FDC=new Map();const fdate=s=>{if(!s)return '';let v=FDC.get(s);if(v===undefined){v=parse(s).toLocaleDateString('en-AU',{weekday:'short',day:'numeric',month:'short'});if(FDC.size>4000)FDC.clear();FDC.set(s,v)}return v};
const money=n=>(+n||0).toLocaleString('en-AU',{style:'currency',currency:'AUD'});
const ago=ts=>{const s=(Date.now()-ts)/1000;if(s<60)return'just now';if(s<3600)return Math.floor(s/60)+' min ago';if(s<86400)return Math.floor(s/3600)+' h ago';return new Date(ts).toLocaleDateString('en-AU',{day:'numeric',month:'short'})};
const ini=n=>(n||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
const telN=p=>(p||'').replace(/[^\d+]/g,'');
const isIOS=/iP(hone|ad|od)/.test(navigator.userAgent);
const smsHref=(p,b)=>'sms:'+telN(p)+(isIOS?'&':'?')+'body='+encodeURIComponent(b||'');
const mapHref=a=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(a);
const I={
 call:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
 sms:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
 book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/></svg>',
 doc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/></svg>'
};
const COLORS=[['#e0115f','Pink'],['#1f7ae0','Blue'],['#0b9a5b','Green'],['#f08c00','Orange'],['#7a3fe0','Purple'],['#0aa2b5','Teal'],['#5a6788','Slate']];
const DEF_TPL=[
 {id:'d1',key:'confirm',name:'Booking confirmation',body:'Hi {name}, you’re booked in for {service} on {date} at {time}. Reply YES to confirm. – {business}'},
 {id:'d2',key:'remind',name:'Day-before reminder',body:'Hi {name}, a reminder that {tech} is coming for your {service} tomorrow ({date}) at {time}. Need to change it? Just reply. – {business}'},
 {id:'d5',key:'omw',name:'On my way',body:'Hi {name}, {tech} from {business} is on the way to {address} now.'},
 {id:'d6',key:'quote',name:'Quote ready',body:'Hi {name}, here’s your quote {number} for {service}: {total}. Reply YES to approve and we’ll get you booked in. – {business}'},
 {id:'d7',key:'invoice',name:'Invoice',body:'Hi {name}, thanks for choosing {business}. Invoice {number} for {total} is due {due}. {payinfo}'},
 {id:'d3',key:'thanks',name:'Thanks & review',body:'Thanks for having us today, {name}! We’d love to hear how it went. – {business}'},
 {id:'d4',key:'lead',name:'Lead follow-up',body:'Hi {name}, it’s {business} following up on your enquiry. Would you like us to book a time?'}
];
const ST={
 request:{new:['New','amber'],booked:['Visit booked','blue'],quoted:['Quoted','blue'],converted:['Converted','green'],archived:['Archived','grey']},
 quote:{draft:['Draft','grey'],sent:['Awaiting response','amber'],approved:['Approved','blue'],declined:['Declined','red'],converted:['Converted','green']},
 job:{booked:['Scheduled','blue'],confirmed:['Confirmed','blue'],inprogress:['In progress','amber'],done:['Completed','green'],noshow:['No-show','red'],cancelled:['Cancelled','strike']},
 invoice:{draft:['Draft','grey'],sent:['Awaiting payment','amber'],paid:['Paid','green'],overdue:['Overdue','red']},
 campaign:{draft:['Draft','grey'],scheduled:['Scheduled','blue'],sent:['Sent','green']},
 contact:{lead:['Lead','red'],customer:['Customer','green'],inactive:['Inactive','grey']}
};
const STAGES=[['new','New lead','#F2B705'],['qbooked','Quote booked','#F08C2E'],['quoted','Quote provided','#3B82F6'],['jbooked','Job booked','#6366F1'],['jdone','Job completed','#14B8A6'],['invoiced','Invoice sent','#E4572E'],['paid','Paid','#4FB849'],['nurture','Seasonal nurture','#8B5CF6'],['lost','Lost','#9CA3AF'],['outside','Outside service area','#64748B']];
const STG=Object.fromEntries(STAGES.map(x=>[x[0],x]));
const tag=(k,s)=>{const x=ST[k][s];return x?`<span class="tag t-${x[1]}">${esc(x[0])}</span>`:''};
const PFX={quotes:'Q-',bookings:'J-',invoices:'INV-'};

let db=null,loaded=false;
const S={contacts:[],bookings:[],acts:[],templates:[],requests:[],quotes:[],invoices:[],team:[],services:[],automations:[],campaigns:[],plans:[],timesheets:[],alerts:[],tssubs:[],staffmsgs:[],reviews:[],settings:{biz:'All Aspects Landscapes',gst:true,terms:14}};
let view='home',wkStart=null,selDay=today();
const F={marketing:'auto',requests:'open',quotes:'all',jobs:'active',invoices:'all',clients:'all',tech:'all',col:'all'};
const FILTERS={
 marketing:[['auto','Automations'],['camp','Campaigns']],
 requests:[['open','Open'],['facebook','Facebook'],['new','New'],['quoted','Quoted'],['converted','Converted'],['archived','Archived'],['all','All']],
 quotes:[['all','All'],['draft','Draft'],['sent','Awaiting'],['approved','Approved'],['converted','Converted'],['declined','Declined']],
 jobs:[['active','Active'],['unscheduled','Unscheduled'],['toinvoice','To invoice'],['done','Completed'],['all','All']],
 invoices:[['all','All'],['owing','Owing'],['overdue','Overdue'],['draft','Draft'],['paid','Paid']],
 clients:[['all','All'],['lead','Leads'],['customer','Customers'],['inactive','Inactive']]
};

/* ---------- data ---------- */
const COLNAME={quotes:'quote',bookings:'job',invoices:'invoice',contacts:'contact',plans:'plan'};
async function put(col,obj){
  const id=obj.id||uid();let data={...obj};delete data.id;
  for(const k in data)if(data[k]===undefined)delete data[k];
  data=JSON.parse(JSON.stringify(data));
  const a=S[col],i=a.findIndex(x=>x.id===id),old=i>=0?a[i]:null;
  if(col==='contacts'&&!old&&!data.stage&&data.status!=='customer'){data.stage='new';data.stageAt=Date.now();if(!data.score&&outsideArea(data.address)){data.score='yellow';data.lq={...(data.lq||{}),suburb:'other'}}}
  if(i>=0)a[i]={id,...data};else a.push({id,...data});
  if(db){try{await db.doc(col+'/'+id).set(data)}catch(e){flash('Couldn’t save: '+(e.message||e));alertBar('Couldn’t save that '+(COLNAME[col]||'change')+': '+(e.message||e)+'. Please try again.')}}
  else render();
  track(col,old,{id,...data});
  return id;
}
async function patch(col,id,fields){const a=S[col],i=a.findIndex(x=>x.id===id);if(i<0)return;const f=JSON.parse(JSON.stringify(fields));a[i]={...a[i],...f};
  if(db){try{const d=db.doc(col+'/'+id);if(typeof d.update==='function')await d.update(f);else await d.set((({id,...r})=>r)(a[i]))}catch(e){console.warn('patch',e)}}}
/* referrals picked up from what clients write */
const REL="friend|neighbou?r|next door neighbou?r|mate|sister|brother|mum|mom|mother|dad|father|cousin|colleague|workmate|boss|aunt|auntie|uncle|son|daughter|partner|wife|husband|nan|nanna|grandma|grandmother|grandad|grandfather|in-law|sister-in-law|brother-in-law|mother-in-law|father-in-law|old boss|landlord|real estate agent|agent|builder";
const NM="((?:[\\p{Lu}][\\p{Ll}'’-]+)(?:\\s+[\\p{Lu}][\\p{Ll}'’-]+){0,2})";
const ci=w=>w.replace(/[a-z]/g,ch=>'['+ch+ch.toUpperCase()+']');
const PRE=`(?:${ci('my')}|${ci('our')}|${ci('a')})\\s+`;
const RP=[
 `${ci('referred')}\\s+(?:${ci('to')}\\s+(?:${ci('you')}|${ci('us')})\\s+)?${ci('by')}\\s+(?:${PRE})?(?:(${REL})\\s*,?\\s*)?${NM}?`,
 `${ci('recommended')}\\s+(?:${ci('to')}\\s+(?:${ci('me')}|${ci('us')})\\s+)?${ci('by')}\\s+(?:${PRE})?(?:(${REL})\\s*,?\\s*)?${NM}?`,
 `(?:${ci('got')}|${ci('found')}|${ci('have')}|${ci('had')}|${ci('received')})\\s+(?:${ci('your')}|${ci('ur')})\\s+(?:${ci('number')}|${ci('details')}|${ci('name')}|${ci('card')}|${ci('contact')}|${ci('info')}|${ci('details')})\\s+(?:${ci('from')}|${ci('off')}|${ci('through')}|${ci('via')})\\s+(?:${PRE})?(?:(${REL})\\s*,?\\s*)?${NM}?`,
 `${ci('heard')}\\s+(?:${ci('about')}|${ci('of')})\\s+(?:${ci('you')}|${ci('your')}\\s+\\w+)(?:\\s+${ci('guys')})?\\s+(?:${ci('from')}|${ci('through')}|${ci('via')})\\s+(?:${PRE})?(?:(${REL})\\s*,?\\s*)?${NM}?`,
 `(?:${PRE})(${REL})\\s*,?\\s*${NM}?\\s*,?\\s+(?:${ci('has')}\\s+|${ci('had')}\\s+)?(?:${ci('recommended')}|${ci('referred')}|${ci('suggested')}|${ci('told')}\\s+${ci('me')}\\s+${ci('about')}|${ci('told')}\\s+${ci('us')}\\s+${ci('about')}|${ci('gave')}\\s+${ci('me')}|${ci('passed')}|${ci('uses')}|${ci('used')})`,
 `()${NM}\\s+(?:${ci('has')}\\s+|${ci('had')}\\s+)?(?:${ci('recommended')}|${ci('referred')}|${ci('suggested')})\\s+(?:${ci('you')}|${ci('your')}|${ci('us')}|${ci('me')})`,
 `()${NM}\\s+(?:${ci('told')}\\s+(?:${ci('me')}|${ci('us')})\\s+${ci('about')}\\s+(?:${ci('you')}|${ci('your')})|${ci('gave')}\\s+(?:${ci('me')}|${ci('us')})\\s+(?:${ci('your')}|${ci('ur')}))`
].map(x=>new RegExp(x,'u'));
const NOTNAME=/^(I|We|You|They|He|She|It|The|This|That|Facebook|Instagram|Google|Hi|Hey|Hello|Thanks|Thank|Yes|No|Please|Can|Could|Would|Just|Also|And|But|So|My|Our|Your)$/;
function findReferrer(text){
  text=String(text||'').replace(/\s+/g,' ');
  for(const re of RP){const m=text.match(re);if(!m)continue;
    let rel=(m[1]||'').toLowerCase(),name=(m[2]||'').trim();
    name=name.split(' ').filter((w,i,a)=>!(NOTNAME.test(w)&&i===0)).join(' ').trim();
    if(NOTNAME.test(name))name='';
    if(name){const first=name.split(' ')[0].toLowerCase();const hits=S.contacts.filter(c=>(c.name||'').toLowerCase()===name.toLowerCase()||(!name.includes(' ')&&(c.name||'').toLowerCase().split(' ')[0]===first));if(hits.length===1)name=hits[0].name}
    if(!name&&!rel)continue;
    const R=rel?rel.charAt(0).toUpperCase()+rel.slice(1):'';
    return name?(R?name+' ('+R.toLowerCase()+')':name):R;
  }
  return '';
}
async function pickReferral(cid,text,where){
  const who=findReferrer(text);if(!who)return;
  const c=cById(cid);if(!c||c.refBy&&c.source==='referral')return;
  const paid=['facebook','instagram','social','gads'].includes(srcOf(c));
  await put('contacts',{...c,refBy:who,...(paid?{}:{source:'referral'})});
  log('note',cid,'Referral picked up from '+where+': '+who);
}
/* pipeline stages move on by themselves */
function track(col,o,n){
  const cid=col==='contacts'?n.id:n.contactId;if(!cid)return;
  if(col==='contacts'){if(!o&&n.need)pickReferral(n.id,n.need,'their enquiry');return}
  if(col==='acts'){if(!o&&(n.dir==='in'||n.type==='call'))pickReferral(cid,n.text,n.type==='call'?'call notes':n.type==='email'?'their email':'their text');return}
  if(col==='requests'&&!o&&n.details)pickReferral(cid,n.details,'their enquiry');
  const cur=cById(cid)?stageOf(cById(cid)):'';
  if(cur==='lost')return;
  if(col==='requests'&&!o){if(cur!=='outside')setStage(cid,'new')}
  else if(col==='bookings'){
    if(n.status==='cancelled'){if(o&&o.status!=='cancelled'&&!S.bookings.some(b=>b.contactId===cid&&b.id!==n.id&&!b.visit===!n.visit&&activeJ(b)&&b.status!=='done'&&(b.date||'9')>=today()))setStage(cid,'nurture');return}
    if(!o){if(n.planId){if(['new','qbooked','quoted','nurture'].includes(cur))setStage(cid,'jbooked')}else setStage(cid,n.visit?'qbooked':n.status==='done'?'jdone':'jbooked')}
    else if(!n.visit&&n.status==='done'&&o.status!=='done')setStage(cid,(n.planId&&nextVisit(cid))||(n.groupId&&S.bookings.some(b=>b.groupId===n.groupId&&b.id!==n.id&&activeJ(b)&&b.status!=='done'))?'jbooked':'jdone');
  }
  else if(col==='quotes'){if(n.status==='sent'&&o?.status!=='sent')setStage(cid,'quoted');else if(n.status==='declined'&&o?.status!=='declined')setStage(cid,'nurture')}
  else if(col==='invoices'){if(n.status==='paid'&&o?.status!=='paid')setStage(cid,'paid');else if(n.status==='sent'&&o?.status!=='sent')setStage(cid,'invoiced')}
}
function setStage(cid,st,manual){
  const c=cById(cid);if(!c||!STG[st]||stageOf(c)===st&&c.stage)return;
  const blk=st==='lost'||st==='outside',d={};if(blk&&!c.dnd){d.dnd=true;d.dndAuto=true}else if(!blk&&c.dnd&&c.dndAuto){d.dnd=false;d.dndAuto=false}
  if(blk&&manual){const op=S.bookings.filter(b=>b.contactId===cid&&activeJ(b)&&b.status!=='done'&&b.date&&b.date>=today());if(op.length)setTimeout(()=>alertBar(`${c.name} still has ${op.length===1?(op[0].visit?'a quote visit':'a job'):op.length+' bookings'} on the calendar (${fdate(op[0].date)}). Cancel ${op.length===1?'it':'them'} if they’re not going ahead.`),50)}
  put('contacts',{...c,...d,stage:st,stageAt:Date.now()});
  log('stage',cid,(manual?'Moved to ':'Now at ')+STG[st][1]+(d.dnd===true?' · Do not disturb on':d.dnd===false?' · Do not disturb off':''));
}
function autoStage(c){
  let best=null;const k=(ts,st)=>{ts=+ts||0;if(!best||ts>=best[0])best=[ts,st]};
  for(const r of S.requests)if(r.contactId===c.id)k(r.created,'new');
  for(const b of S.bookings)if(b.contactId===c.id&&!b.planId&&b.status!=='cancelled')k(b.status==='done'&&!b.visit?b.completed||b.created:b.created,b.visit?'qbooked':b.status==='done'?'jdone':'jbooked');
  for(const q of S.quotes)if(q.contactId===c.id){if(q.status==='sent'||q.status==='approved')k(q.sentAt||q.created,'quoted');else if(q.status==='declined')k(q.created,'nurture')}
  for(const i of S.invoices)if(i.contactId===c.id){if(i.status==='paid')k(i.paidAt||i.created,'paid');else if(i.status==='sent')k(i.sentAt||i.created,'invoiced')}
  return best||[c.created||0,c.status==='lead'?'new':'nurture'];
}
const AREA_STATES=/\b(NSW|VIC|QLD|SA|WA|TAS|ACT|NT)\b/i;
const AREA_ADD=['East Killara', 'East Lindfield', 'Gordon', 'Killara', 'Lindfield', 'North Turramurra', 'North Wahroonga', 'Pymble', 'Roseville', 'Roseville Chase', 'South Turramurra', 'St Ives', 'St Ives Chase', 'Turramurra', 'Wahroonga', 'Warrawee', 'West Pymble', 'Hornsby', 'Waitara', 'Asquith', 'Hornsby Heights', 'Normanhurst', 'Thornleigh', 'Westleigh', 'Pennant Hills', 'Artarmon', 'Belrose', 'Cammeray', 'Castle Cove', 'Castlecrag', 'Chatswood', 'Chatswood West', 'Cremorne', 'Cremorne Point', 'Crows Nest', 'Davidson', 'Forestville', 'Frenchs Forest', 'Greenwich', 'Killarney Heights', 'Kirribilli', 'Lavender Bay', 'McMahons Point', 'Middle Cove', 'Mosman', 'Naremburn', 'Neutral Bay', 'North Sydney', 'Northbridge', 'St Leonards', 'Waverton', 'Willoughby', 'Willoughby East', 'Wollstonecraft', 'Lane Cove', 'Lane Cove North', 'Lane Cove West', 'Longueville', 'Riverview', 'Northwood', 'Linley Point', 'Macquarie Park', 'Marsfield', 'North Ryde', 'Ryde', 'East Ryde', 'West Ryde', 'Putney', 'Gladesville', 'Meadowbank', 'Tennyson Point', 'Baulkham Hills', 'Castle Hill', 'Cherrybrook', 'West Pennant Hills', 'Beecroft', 'Carlingford', 'North Rocks', 'Northmead', 'Oatlands', 'North Epping', 'Epping', 'Cheltenham'];
const DEF_AREA='Chatswood, Mosman, Lane Cove, Willoughby, 2067, 2088, 2066, 2068, Artarmon, Naremburn, Castlecrag, Middle Cove, North Willoughby, Castle Cove, Roseville, Lindfield, Northbridge, Cammeray, Crows Nest, St Leonards, Greenwich, Riverview, Longueville, Lane Cove North, Lane Cove West, Neutral Bay, Cremorne, Cremorne Point, North Sydney, Wollstonecraft, Waverton, Killara, Hunters Hill, Belrose, '+AREA_ADD.join(', ');
let techFixing=false;
async function techTidy(){if(techFixing||TECH||db&&!loaded||(S.settings.techV||0)>=1||!S.team.length)return;techFixing=true;try{
  const td=today();for(const j of [...S.bookings]){if((j.techs||[]).length<2||j.status==='done'||j.status==='cancelled'||(j.date&&j.date<td))continue;
    const ids=j.techs,ppl=ids.map(id=>tById(id)).filter(Boolean);let keep=null;
    if(j.visit){const reps=ppl.filter(isRep);keep=reps.length===1?[reps[0].id]:null}
    else{const sc=teamNames().map(n=>({n,ms:teamMembers(n).map(m=>m.id)})).map(x=>({...x,k:x.ms.filter(id=>ids.includes(id)).length})).filter(x=>x.k).sort((a,b)=>b.k-a.k);
      if(sc.length&&(sc.length===1||sc[0].k>sc[1].k))keep=sc[0].ms}
    if(keep){if(keep.length!==ids.length||keep.some(id=>!ids.includes(id)))await put('bookings',{...j,techs:keep})}
    else await put('alerts',{id:'tidy-'+j.id,kind:'tidy',text:'Job has more than one team or person on it. Open it and pick one: '+(cById(j.contactId)?.name||'client')+', '+fdate(j.date),contactId:j.contactId,ts:Date.now(),read:false})}
  S.settings={...S.settings,techV:1};setFilled=false;await saveSettings()}finally{techFixing=false}}
let areaFixing=false;
async function areaUpgrade(){if(areaFixing||TECH||db&&!loaded||(S.settings.areaV||0)>=3)return;areaFixing=true;try{
  const cur=(S.settings.area??DEF_AREA).split(/[,\n;]+/).map(x=>x.trim()).filter(Boolean),have=new Set(cur.map(x=>x.toLowerCase()));const add=AREA_ADD.filter(x=>!have.has(x.toLowerCase()));
  S.settings={...S.settings,area:[...cur,...add].join(', '),areaV:3};setFilled=false;await saveSettings();
  for(const c of [...S.contacts]){if(stageOf(c)!=='outside'||c.score==='red'||!(c.address||'').trim()||outsideArea(c.address))continue;if(S.acts.some(a=>a.contactId===c.id&&(a.res==='out'||a.res==='nf'||/Harry decided: not for us|Booking page: hedge under 3m/.test(a.text||''))))continue;
    const n={...c,stage:'new',stageAt:Date.now()};if(n.dndAuto){n.dnd=false;n.dndAuto=false}await put('contacts',n);await put('acts',{type:'note',contactId:c.id,text:'Moved back to New lead: '+(suburbOf(c.address)||'their suburb')+' is now in the service area',ts:Date.now()})}
  }finally{areaFixing=false}}
function areaList(){return (S.settings.area??DEF_AREA).split(/[,\n;]+/).map(x=>x.trim().toLowerCase()).filter(Boolean)}
function suburbOf(addr){addr=(addr||'').trim();if(!addr)return '';
  const m=addr.match(/(?:^|,)\s*([A-Za-z][A-Za-z' .-]*?)\s+(?:NSW|VIC|QLD|SA|WA|TAS|ACT|NT)\b/i);if(m)return m[1].trim().replace(/^\d+\s+/,'');
  const parts=addr.split(',').map(x=>x.replace(AREA_STATES,'').replace(/\b\d{4}\b/,'').trim()).filter(Boolean);
  const last=parts[parts.length-1]||'';return parts.length>1||!/\d/.test(last)?last.replace(/^\d+\S*\s+/,''):''}
function outsideArea(addr){const L=areaList();if(!L.length||!(addr||'').trim())return false;const a=' '+addr.toLowerCase().replace(/[^a-z0-9]+/g,' ')+' ';return !L.some(x=>a.includes(' '+x.replace(/[^a-z0-9]+/g,' ').trim()+' '))}
function checkArea(cid){const c=cById(cid);if(c&&outsideArea(c.address))setStage(cid,'outside')}
const nextVisit=cid=>{const t=today();return sortJ((PIX?PIX.bookings.get(cid)||[]:S.bookings).filter(b=>b.contactId===cid&&!b.visit&&activeJ(b)&&b.status!=='done'&&b.date&&b.date>=t))[0]};
let sweeping=false;
function sweep(){if(sweeping||db&&!loaded)return;sweeping=true;
  try{for(const c of S.contacts){if(c.stage==='paid'&&c.stageAt&&Date.now()-c.stageAt>864e5){const nv=nextVisit(c.id);setStage(c.id,nv&&nv.planId?'jbooked':'nurture')}}}finally{sweeping=false}}
const stageOf=c=>c.stage&&STG[c.stage]?c.stage:autoStage(c)[1];
const stageAt=c=>c.stage&&c.stageAt?c.stageAt:autoStage(c)[0]||c.created||Date.now();
const stgTag=c=>{const x=STG[stageOf(c)];return `<span class="tag stg" style="--sc:${x[2]};background:color-mix(in srgb,${x[2]} 14%,#fff);color:#17241a">${esc(x[1])}</span>`};
async function del(col,id){
  if(db){try{await db.doc(col+'/'+id).delete()}catch(e){flash('Couldn’t delete: '+(e.message||e))}}
  else{S[col]=S[col].filter(x=>x.id!==id);render()}
}
async function saveSettings(){if(db){try{await db.doc('settings/main').set({...S.settings})}catch(e){flash('Couldn’t save settings')}}render()}
function log(type,contactId,text){return put('acts',{type,contactId,text:text||'',ts:Date.now()})}
function flash(m){$('sync').textContent=m}
/* invoices carry on from the accounting system's last number (Settings: next invoice number) */
const nextNum=col=>Math.max(S[col].reduce((m,x)=>Math.max(m,+x.num||0),0)+1,col==='invoices'?Math.floor(+S.settings.invStart||562):1);
const ref=(col,r)=>r&&r.num?PFX[col]+(col==='invoices'?String(r.num).padStart(6,'0'):r.num):'';

let CIX=null,CIXa=null,CIXn=-1;function cById(id){const a=S.contacts;if(CIX&&CIXa===a&&CIXn===a.length){const i=CIX.get(id);if(i!==undefined){const c=a[i];if(c&&c.id===id)return c}else if(id==null||!a.length)return undefined}
  CIX=new Map();for(let i=0;i<a.length;i++)CIX.set(a[i].id,i);CIXa=a;CIXn=a.length;const j=CIX.get(id);return j===undefined?undefined:a[j]}
const tById=id=>S['team'].find(t=>t.id===id);
const LT=()=>S['team'].filter(t=>!t.archived);
const offOn=(m,d)=>!!d&&(m?.timeOff||[]).some(x=>d>=x.from&&d<=(x.to||x.from));
const upJobs=id=>S.bookings.filter(b=>b.date&&b.date>=today()&&activeJ(b)&&b.status!=='done'&&(b.techs||[]).includes(id));
const liveOn=b=>(b.techs||[]).map(tById).filter(m=>m&&!m.archived&&!offOn(m,b.date)).length;
const held=j=>j.status==='done'&&!!j.completion&&!!j.completion.approved&&j.completion.approved!=='yes'&&!j.resolved;
const cName=id=>cById(id)?.name||'Unknown client';
const tpls=()=>S.templates.length?S.templates:DEF_TPL;
const tplKey=k=>tpls().find(t=>t.key===k)||DEF_TPL.find(t=>t.key===k);
const activeJ=b=>b.status!=='cancelled'&&b.status!=='noshow';
const itemsOf=r=>r?.items?.length?r.items:(r?.price?[{desc:r.service||'Service',qty:1,price:+r.price}]:[]);
function totals(items){const total=items.reduce((s,x)=>s+(+x.qty||0)*(+x.price||0),0);const gst=S.settings.gst!==false?Math.round(total/11*100)/100:0;return{sub:total-gst,gst,total}}
const totalOf=r=>totals(itemsOf(r)).total;
const invSt=i=>i.status==='sent'&&i.due&&i.due<today()?'overdue':i.status||'draft';
const techNames=j=>(j.techs||[]).map(id=>tById(id)?.name).filter(Boolean);
const toInvoice=j=>j.status==='done'&&!j.invoiceId&&!j.visit&&(!j.groupId||j.part===j.parts);

/* ---------- line-item editor ---------- */
function ItemsEd(box,totBox,addBtn){
  let items=[];
  const blank=()=>({desc:'',qty:1,price:''});
  function tot(){const t=totals(items);totBox.innerHTML=`<div class="big"><span>Total</span><span>${money(t.total)}</span></div>${S.settings.gst!==false?`<div><span>Includes GST</span><span>${money(t.gst)}</span></div>`:''}`}
  function draw(){box.innerHTML=items.map((it,i)=>`<div class="it" data-i="${i}"><input class="d" list="svc-list" placeholder="Service or item" value="${esc(it.desc)}" aria-label="Item ${i+1}"><input class="q" type="number" min="0" step="any" inputmode="decimal" value="${esc(it.qty)}" aria-label="Quantity"><input class="p" type="number" min="0" step="0.01" inputmode="decimal" placeholder="$" value="${esc(it.price)}" aria-label="Unit price"><button type="button" class="x" aria-label="Remove item">×</button></div>`).join('');tot()}
  box.addEventListener('input',e=>{const r=e.target.closest('.it');if(!r)return;const it=items[+r.dataset.i];const cl=e.target.classList;
    if(cl.contains('d')){it.desc=e.target.value;const s=S.services.find(s=>s.name===it.desc);if(s&&!(+it.price)){it.price=s.price;r.querySelector('.p').value=s.price}}
    else if(cl.contains('q'))it.qty=e.target.value;else it.price=e.target.value;tot()});
  box.addEventListener('click',e=>{const x=e.target.closest('.x');if(!x)return;items.splice(+x.parentElement.dataset.i,1);if(!items.length)items.push(blank());draw()});
  addBtn.addEventListener('click',()=>{items.push(blank());draw();box.lastElementChild?.querySelector('.d')?.focus()});
  return{set(a){items=(a||[]).map(x=>({...x}));if(!items.length)items.push(blank());draw()},get(){return items.filter(x=>String(x.desc).trim()||+x.price).map(x=>({desc:String(x.desc).trim()||'Item',qty:+x.qty||1,price:+x.price||0}))}};
}
const qEd=ItemsEd($('q-items'),$('q-tot'),$('q-add'));
const jEd=ItemsEd($('j-items'),$('j-tot'),$('j-add'));
const iEd=ItemsEd($('i-items'),$('i-tot'),$('i-add'));

/* ---------- rows ---------- */
const sortJ=a=>a.sort((x,y)=>((x.date||'9')+(x.time||'')).localeCompare((y.date||'9')+(y.time||'')));
const PG={};
function paged(key,list,row,size=50){const lim=PG[key]||size,left=list.length-lim;return list.slice(0,lim).map(row).join('')+(left>0?`<li class="pgmore"><button type="button" data-pgmore="${key}" data-pgsize="${size}">Show ${Math.min(size,left)} more <small>(${left} not shown)</small></button></li>`:'')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-pgmore]');if(!b)return;const k=b.dataset.pgmore,sz=+b.dataset.pgsize||50;PG[k]=(PG[k]||sz)+sz;const y=window.scrollY;VIEWS[view]();window.scrollTo(0,y)});
const later=(fn,ms=180)=>{let t=0;return()=>{clearTimeout(t);t=setTimeout(fn,ms)}};
function empty(title,sub,btn){return `<li class="empty"><div style="width:100%"><b>${title}</b>${sub||''}${btn?`<div style="margin-top:12px"><button class="btn p" data-new="${btn[0]}">${btn[1]}</button></div>`:''}</div></li>`}
const commBtns=(c,ctx)=>c&&c.phone?`<button class="ic c" data-call="${esc(c.id)}" aria-label="Call ${esc(c.name)}">${I.call}</button><button class="ic" data-sms="${esc(c.id)}"${ctx?` data-ctx="${esc(ctx)}"`:''} aria-label="Text ${esc(c.name)}">${I.sms}</button>`:'';
function jobUnits(j){const ids=j.techs||[];if(!ids.length)return [];let best=null,bn=0;
  if(!j.visit)for(const n of teamNames()){const ms=teamMembers(n),k=ms.filter(m=>ids.includes(m.id)).length;if(k>bn){bn=k;best={name:n,color:hexOk(ms[0]?.color)}}}
  if(best)return [best];const ppl=ids.map(id=>tById(id)).filter(Boolean);const pick=j.visit?(ppl.filter(isRep).slice(0,1).length?ppl.filter(isRep).slice(0,1):ppl.slice(0,1)):ppl.slice(0,1);
  return pick.map(t=>({name:t.name,color:/^#[0-9a-f]{6}$/i.test(t.color||'')?t.color:'#5a6788'}))}
function jobRow(j,showDate){
  const c=cById(j.contactId);const techs=jobUnits(j);
  const dots=techs.length?`<div>${techs.map(t=>`<i class="tchip" style="--tc:${t.color}">${esc(t.name)}</i>`).join('')}</div>`:'';
  const when=j.date?(j.time?t12(j.time):'Any time'):'Unscheduled';
  const sub=[j.service||'Job',j.address].filter(Boolean).join(' · ');
  const dfc=diffOf(j);
  return `<li${dfc?` class="dfl ${dfc}"`:''}><div class="time">${esc(when)}<small>${showDate&&j.date?esc(fdate(j.date)):esc(ref('bookings',j))}</small></div>
  <button class="rowbtn grow" data-rec="job:${esc(j.id)}"><div><b>${esc(cName(j.contactId))}${j.planId?'<span class="tag t-green">Plan</span>':''}${j.visit?'<span class="tag t-amber">Quote visit</span>':''}${tag('job',j.status||'booked')}${diffTag(j)}${toInvoice(j)?'<span class="tag t-amber">To invoice</span>':''}</b><span>${esc(sub)}</span>${dots}</div></button>
  <div class="acts">${commBtns(c,'job:'+j.id)}</div></li>`;
}
function docRow(kind,col,r,sub,amt,st){
  return `<li><button class="rowbtn" data-rec="${kind}:${esc(r.id)}"><div class="num">${esc(ref(col,r))}</div><div class="grow"><b>${esc(cName(r.contactId))}${tag(kind,st)}${kind==='quote'?diffTag(r):''}</b><span>${esc(sub)}</span></div>${amt!=null?`<span class="amt">${money(amt)}</span>`:''}</button></li>`;
}
const quoteRow=q=>docRow('quote','quotes',q,(q.title||'Quote')+' · '+fdate(ymd(new Date(q.created||Date.now()))),totalOf(q),q.status||'draft');
const invRow=i=>docRow('invoice','invoices',i,'Issued '+fdate(i.issued)+' · due '+fdate(i.due),totalOf(i),invSt(i));
function reqRow(r){const c=cById(r.contactId);return `<li><button class="rowbtn" data-rec="request:${esc(r.id)}"><div class="av">${esc(ini(c?.name))}</div><div class="grow"><b>${esc(cName(r.contactId))}${tag('request',r.status||'new')}${srcTag(r.source)}</b><span>${esc((r.details||'').slice(0,90))}${r.pref?' · wants '+esc(fdate(r.pref)):''}</span></div></button><div class="acts">${commBtns(c)}</div></li>`}
function cRow(c){
  const last=c.lastTouch?'Last contact '+ago(c.lastTouch):'Not contacted yet';
  return `<li><button class="rowbtn" data-oc="${esc(c.id)}"><div class="av">${esc(ini(c.name))}</div><div class="grow"><b>${esc(c.name)}${stgTag(c)}${scTag(c)}</b><span>${esc(c.address||c.phone||c.email||'No details')} · ${esc(last)}</span></div></button><div class="acts">${commBtns(c)}</div></li>`;
}
const SRC={facebook:'Meta ad',instagram:'Instagram',social:'Facebook or Instagram',google:'Google (SEO)',gads:'Google ad',search:'Other search engine',phone:'Inbound call',referral:'Referral',website:'Website, source unknown',flyers:'Flyers',repeat:'Returning customer',other:'Other'};
/* where a lead came from. Website leads saved before tracking was switched on only kept the website's guess (web.leadSource), so read that for them */
const srcOf=c=>c&&c.source==='website'&&!c.srcInfo&&!c.srcHand?({Meta:'social','Google (SEO)':'google'})[c.web?.leadSource]||'website':c?.source||'';
const srcCol=s=>({facebook:'#1877F2',social:'#1877F2',instagram:'#1877F2',google:'#F2B600',gads:'#F2B600',search:'#F2B600',referral:'#4FB849',phone:'#F08C2E'})[s]||'#64748B';
const SRC_CH={google:'Google search or Maps (SEO)',google_ad:'Google ad',search:'Other search engine',flyer:'Flyer',site:'Another website'};
const CH_SRC={meta_ad:'facebook',meta:'social',google:'google',google_ad:'gads',search:'search',flyer:'flyers',site:'other',direct:'website'};
function visitText(v){const by=[v.ad?'ad “'+v.ad+'”':'',v.campaign?'campaign “'+v.campaign+'”':''].filter(Boolean).join(', ');
  if(v.ch==='meta_ad')return 'Meta ad'+(v.on?' on '+v.on:'')+(v.ad?', '+by:', the ad didn’t pass on its name'+(by?' ('+by+')':''));
  if(v.ch==='meta')return (v.on||'Facebook or Instagram')+', can’t tell if it was an ad or a post'+(by?' ('+by+')':'');
  if(v.ch==='direct')return 'Unknown, they typed the address or their browser didn’t say';
  return (SRC_CH[v.ch]||v.ch)+(v.on?': '+v.on:'')+(by?' ('+by+')':'')}
/* the full story for one lead, as HTML: its source, and what the website saw */
function srcStory(c){const k=srcOf(c),v=c?.srcInfo?.first;if(!k&&!v)return '';const same=v&&CH_SRC[v.ch]===k,L=[];
  L.push('<b>Came from:</b> '+esc(same?visitText(v):(SRC[k]||k||'Not recorded')+(k==='referral'&&c.refBy?': '+c.refBy:'')));
  if(v&&!same&&v.ch!=='direct')L.push('The website saw: '+esc(visitText(v)));
  if(v?.page&&v.page!=='/')L.push('First page they opened: '+esc(v.page));
  if(c.srcInfo?.last)L.push('Came back through: '+esc(visitText(c.srcInfo.last)));
  return `<div class="ans" style="margin-top:8px" data-srcstory>${L.join('<br>')}</div>`}
const srcTag=s=>s?`<span class="tag ${s==='facebook'||s==='social'?'t-blue':'t-grey'}">${esc(SRC[s]||s)}</span>`:'';
const AL={stage:'Pipeline',email:'Email',call:'Call',sms:'Text',booking:'Job',job:'Job',quote:'Quote',invoice:'Invoice',request:'New lead',note:'Note'};
function aRow(a){const c=cById(a.contactId);return `<li><div class="ic" aria-hidden="true">${a.type==='call'?I.call:a.type==='sms'||a.type==='email'?I.sms:a.type==='quote'||a.type==='invoice'?I.doc:I.book}</div><div class="grow"><b>${esc(AL[a.type]||'Activity')}${c?' · '+esc(c.name):''}</b><span>${esc(String(a.text).slice(0,140))}</span></div><span class="note">${esc(ago(a.ts))}</span></li>`}

/* ---------- views ---------- */
function stats(){
  const t=today();
  const quotesWaiting=S.quotes.filter(q=>q.status==='sent');
  const owing=S.invoices.filter(i=>i.status==='sent');
  const owed=owing.reduce((s,i)=>s+totalOf(i),0);
  $('p-req').textContent=S.contacts.filter(c=>stageOf(c)==='new').length;
  {const leads=S.contacts.length,bkSet=new Set(S.bookings.filter(b=>!b.visit&&b.status!=='cancelled').map(b=>b.contactId)),booked=S.contacts.filter(c=>bkSet.has(c.id)).length;
   $('p-lead-tot').textContent=leads;$('p-conv').textContent=leads?Math.round(booked/leads*100)+'%':'0%';$('p-conv-sub').textContent=booked+' of '+leads;
   const qs=S.quotes.filter(q=>q.status&&q.status!=='draft');$('p-quo-tot').textContent=qs.length;
   const jb=S.bookings.filter(b=>!b.visit&&b.status!=='cancelled'&&b.status!=='noshow');$('p-jb').textContent=jb.length;$('p-jb-amt').textContent=money(jb.reduce((s,j)=>s+totalOf(j),0)).replace(/\.00$/,'')}
  $('p-quo').textContent=quotesWaiting.length;$('p-quo-amt').textContent=money(quotesWaiting.reduce((s,q)=>s+totalOf(q),0)).replace(/\.00$/,'');
  $('p-job').textContent=S.bookings.filter(toInvoice).length;
  $('p-inv').textContent=money(owed).replace(/\.00$/,'');$('p-over').textContent=owing.filter(i=>invSt(i)==='overdue').length+' overdue';
  $('biz').textContent=S.settings.biz||'All Aspects Landscapes';
  if(/^#[0-9a-f]{6}$/i.test(S.settings.color||'')&&!['#3b5bdb','#1a7f4b','#2e8b3a','#14412a','#17241a'].includes(S.settings.color.toLowerCase()))document.documentElement.style.setProperty('--brand',S.settings.color);else document.documentElement.style.removeProperty('--brand');
  {const h=new Date().getHours();$('greet').textContent=(h<12?'Good morning':h<17?'Good afternoon':'Good evening')}
  $('today-lbl').textContent=new Date().toLocaleDateString('en-AU',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  $('svc-list').innerHTML=S.services.map(s=>`<option value="${esc(s.name)}">${esc(money(s.price))}</option>`).join('');
}
/* ---------- VA: calls, scripts, scorecard ---------- */
const DAYMS=864e5;
const SCR=[['guide','Start here'],['c1','Call 1: New lead'],['c2','Call 2: Confirmation call'],['c3','Call 3: Follow-up call'],['vm','No answer: voicemail, texts, emails'],['obj','Objections'],['notes','Notes for every call']];
const DEF_SCRIPTS={
guide:`WHICH CALL ARE YOU MAKING?
New lead, first time calling: Call 1: New lead
Lead booked themselves online: Call 2: Confirmation call
Lead hasn't answered yet (days 2 to 7): Call 3: Follow-up call
No answer: Voicemail + text
Lead asks a question or pushes back: Objections page
Anything unusual (partner, holiday, old client, stop calling...): Notes for every call page

LEAD COLOURS
Green: in our area, hedge over 3 metres and not just price shopping. Book them.
Yellow: something needs checking first (suburb, hedge 3 metres or under, or just price shopping). Call them, sort it out, then book.
Red: 3 metres or under and just price shopping, or outside our area. Don't call.
Harry to decide: borderline suburb or special case. Tap it, tell them you'll call back today, and wait for Harry.
Every lead's card tells you what to do for that lead. Set the colour after the call.

YOUR AFTERNOON (1pm to 5pm), IN THIS ORDER
1. New leads since 5pm yesterday, newest first
2. Any new lead that comes in during your shift: drop everything, call within 5 minutes
3. Self-booked leads that need a confirmation call (Call 2)
4. Day 2 and 3 leads (Call 3)
5. Day 4 to 7 leads (Call 3, once each)
6. 4:30pm: second try at everyone who didn't answer today

BEFORE EVERY CALL
• Start with a smile. They can hear it.
• Have this script in front of you, and the lead's CRM record open.
• Assume it's the right person. Don't say "Hey, is this John?" Say "John!?"
• No multitasking. Give the call your full attention.
• Start with energy. Every call is a first impression on a possible lifelong client.
• If they answer, finish the conversation. The chance of reaching them again drops a lot.
• Double dial. No answer? Hang up and call straight back. Phones often block the first call from an unknown number.
• After every call, tap the result in the CRM so the next step is scheduled.`,
c1:`Goal: check they're a fit in the first minute, understand the problem, then book Harry within the next 36 hours.

STEP 1: OPENER
VA: Hey (name)!?
Lead: Yeah, this is (name).
VA: Hey (name), it's (your name) from All Aspects Landscapes. How have you been?
Lead: Good, how are you?
VA: Doing great, thanks! I'm the coordinator here at All Aspects, and I'm calling because you responded to our Facebook ad about help with your tall hedges. Is now a bad time?

If it's a bad time: book a callback
"No worries at all. When's better, (time today) or tomorrow morning?"
Put that exact time in the CRM. Never end with "I'll try you later."

STEP 2: QUALIFY FIRST (suburb and height)
VA: Perfect. Just so I'm on the right track, which suburb are you in?
Check it against the service area list in the CRM.
VA: And roughly how tall would you say the hedge is?

Out of service area: end the call here
"Unfortunately that's outside the area we currently service. Would you like me to let you know if we start covering (suburb)?"
Mark the lead Outside service area in the CRM.

Under 3 metres, or not a hedge job: end the call here
"Just to confirm, we only look after tall hedges over 3 metres. We don't do general gardening or smaller hedges. A local gardener is the best fit for that, and if it ever grows taller, we're here."
If they still want to go ahead because it's actually taller, keep going.

"Not sure" on height
"No problem. I'll email you straight after this call. Could you just reply with a quick photo of the hedge? It helps Harry come prepared." Then keep going.

STEP 3: UNDERSTAND THE JOB
VA: Great, that's right in our wheelhouse. The purpose of this call is just to learn a bit more about your hedges, how tall and overgrown they are, and to share how we work, to see if we can help. Can you give me a quick overview of the hedges and what needs doing?
Lead: (Summary of the job.)
VA: (Custom compliment.) So what's made you look at it now? Is it the neighbours, privacy, light?
Lead: (Why they need help now.)
VA: Good that we're getting in touch now then. Have you tried to do any of it yourself, or had someone look at it?
Lead: (What they've tried. If they had a go themselves, compliment them, it's not easy.)
VA: And zooming out, what do you want the hedge to look like long term?
Lead: (Their goal. Repeat it back.)
VA: And how soon are you hoping to have it done?
Lead: (Their timing. If there's a reason, like an event, guests or selling, note it in the CRM. It's what will motivate them.)
VA: OK, I appreciate you sharing all that. It sounds like a good fit and we should be able to help. Do you mind if I share my 2 cents?

STEP 4: THE 2 CENTS
VA: We see this all the time with homeowners with tall hedges. They plant them for privacy, then a few busy years go by. Maybe they don't have the time or the gear, or their gardener can't reach it anymore, and before you know it nobody can reach it. It slowly turns into a tree and thins out at the bottom, and you lose all those years of privacy. So imagine if we bring it down to a manageable height and then maintain it a few times a year. The yard would look great again, right?
Lead: Yeah, that sounds good.

STEP 5: BOOK HARRY (within 36 hours)
VA: Great. I'd like to send Harry, our specialist, out to have a look, walk you through exactly how he'd do it and give you a fixed price. I've got (soonest slot) or (next slot). Which suits better?
Always offer 2 options, both within the next 36 hours. Only go further out if neither works, and never more than 3 days.
Lead: (Picks a time.)
VA: Real quick while I'm booking you in. Are you the one who decides what needs doing, or does your partner want it to look a certain way too?

If a partner is involved
"Perfect. We'd love them on the walkthrough as well. With the kind of work we do, we like to make sure you're both on the same page so there's no mix-up when we start the job."

Holiday rush (Christmas, Easter, Australia Day)
If we're fully booked before the holiday:
"Unfortunately the actual work can't be done before (holiday). Would you still like Harry to come out and quote, so if there's a cancellation we can contact you first to fit you in?"

STEP 6: LOCK IT IN
VA: Before we finish up, can I grab your full street address so Harry knows where to go, and your email so we can send through the estimate and our insurance details?
Lead: (Address and email.)
VA: Let me read that back to confirm. (Read back.) Is that right?
VA: And just out of interest, how did you hear about us?
If a gardener or friend referred them, put the name in the CRM so they get credit.
VA: Is there any reason you might not be able to make (day and time)?
VA: I'm sending you a text right now with the time and Harry's number. Did that come through?
Send the confirmation text while you're still on the call.
VA: You'll also get an email from us with the booking details. If you can, just reply to it with a photo of the hedge so Harry comes prepared. Perfect. Harry will see you (day and time). Have a great day!
Photos always go by email, never by text. Lead photos land on their CRM record.

Old clients
If a past client wants work done and we have no maintenance records for them: explain that we now only do tall hedges, and Harry needs to come out and requote so we have accurate records for future visits.`,
c2:`Goal: check they qualify, try to move the visit sooner, and confirm. Call as soon as you see the booking.

VA: Hey (name)!? It's (your name) from All Aspects Landscapes. I saw you booked a quote with Harry for (day), and I'm just calling to confirm a couple of details. Is now a bad time?
Lead: No, go ahead.
VA: Great. You're in (suburb), is that right?
VA: And roughly how tall is the hedge?
VA: And what's got you looking at it now?
Lead: (Their reason.)
VA: Got it. Good news, that's exactly what we do. Even better, I've actually got a spot open (today at X / tomorrow at X) so we can get you sorted sooner. Unless you'd rather keep (booked day)?

OUTCOMES
They take the earlier slot: Move the booking in the CRM and send a new confirmation text.
They keep their time: "No worries, we always like to offer more options. You're all set for (day and time). Any reason you might not make it?" Then send the confirmation text.
Out of area or under 3m: Use the wording from Call 1, Step 2. Cancel the booking politely so the slot is free for someone else.
Bad time, not sure of height, partner, holiday, old client, wants to cancel: See Notes for every call.
Questions or pushback: See the Objections page.
No answer: Double dial, leave a voicemail, send a text. Try again at 4:30pm.`,
c3:`For leads you haven't reached yet. Keep it light and friendly.

VA: Hey (name)!? It's (your name) from All Aspects Landscapes. You asked about your hedges the other day and we keep missing each other! Got two minutes?
Lead: Yeah, sure.
Go straight into Call 1, Step 2 (suburb and height) and carry on from there. Use the Notes for every call and Objections pages as needed.

CONTACT SCHEDULE
Stop the moment they reply, book, or say they're not interested.
Day 1. Calls: within 5 min of the lead arriving (if on shift), then 1pm and 4:30pm, double dial each time. Texts: instant automatic text, then after each voicemail.
Days 2 and 3. Calls: 1pm and 4:30pm. Texts: one automatic morning text, one after your afternoon call.
Days 4 to 7. Calls: one call a day. Texts: one text a day.
Day 8+. Stop calling. Moves to monthly nurture automatically.`,
vm:`VOICEMAIL (under 20 seconds)
"Hi (name), it's (your name) from All Aspects Landscapes, about your hedge quote. I'll text you from this number so you've got it saved. Talk soon!"

TEXTS TO SEND AFTER A MISSED CALL
Short and casual, like a real person. Send a few short texts rather than one long one.
Day 1, after voicemail: Hi (name), (your name) from All Aspects here 👋 Just tried calling about your hedges. When's a good time for a quick chat?
Day 1, afternoon: Got a quote spot free tomorrow in (suburb). Want me to lock it in?
Day 1, evening: Quick one, roughly how tall is the hedge? Just so Harry brings the right gear 🌳
Day 2: Hi (name), just sent you an email with a hedge we did in (nearby suburb) last week. Check your inbox! Happy to do the same for yours. Morning or afternoon better?
Day 3: Still keen to sort the hedge? Reply YES and I'll send you some times.
Days 4 to 6: Rotate: "Just emailed you what one of our (suburb) clients said about us, have a look!", "Sent you another before and after by email", or an either/or question ("today or Saturday?").
Day 7 (last one): No worries if the timing's not right (name). I'll leave it here, just reply anytime and we'll get you sorted. Cheers, Harry

PHOTO EMAILS (send at the same time as the matching text)
All photos go by email. The text's only job is to say "check your email". Keep emails short: one photo, two lines, one question.

Before and after
Subject: Your hedge in (suburb)
Hi (name), here's a hedge we did in (nearby suburb) last week [before/after photo]. Yours could look like this in a day. Want to book Harry for a quick look? Just reply with a time. Cheers, Harry

Google review
Subject: What (suburb) clients say
Hi (name), thought you'd like to see this from one of our clients [review screenshot]. We've got a quote spot free this week. Reply and I'll lock it in. Cheers, Harry

Booking confirmation
Subject: Harry's coming (day) at (time)
Hi (name), you're booked for (day) at (time) at (address). Harry will call from (number). Reply to this email with a photo of the hedge so he comes prepared. Cheers, Harry

No email address?
Ask for it on the call: "What's the best email? I'll send you a couple of photos of similar jobs we've done." If there's still no email, skip the photo and send the text without it.

WHEN THEY REPLY: Acknowledge, Compliment, Ask
Them: "It's about 5m, the neighbours are complaining."
You: "Ah yep, that's a common one." (acknowledge) "Good on you for getting onto it before it gets taller." (compliment) "Are you home tomorrow arvo for a quick look?" (ask)`,
obj:`OBJECTIONS AND QUESTIONS
Use these on any call. Golden rule: never give a price, minimum or estimate over the phone. Everything comes back to booking Harry's visit.

"How much, roughly?" / "What's your minimum?"
"I wish I could, but every hedge is different: the access, how thick it is, how much it's grown. Harry gives you a fixed price on the spot, so there's no guessing and no surprises later. It's free, so which suits better, (slot) or (slot)?"

"Can you just quote from photos?"
"We don't quote off photos, because access, thickness and growth change the price a lot. We'd rather give you a fixed price than a guess."
Past client? "Let me check with Harry and I'll get back to you today." Harry decides.

"I can't be home" / "Can Harry just look without me?"
"We do need you there. Harry walks you through exactly what he'll do so you both agree on how it'll look. That way there are no surprises on the day. When are you usually home?" Then offer 2 slots around that.

"I've already got other quotes"
"Smart, most people compare. Harry will show you exactly what he'll do, so you can compare apples with apples. We give a fixed price, we're fully insured, and we've got over 115 five-star Google reviews. Which suits, (slot) or (slot)?"

"Can you remove it completely?"
"Yes, we can cut it down to the ground. Just so you know, we don't do stump grinding, so you'd need a stump grinding company after. Harry will go through it on the visit."

"Do you take the green waste?"
"Yes, we can include it. Harry needs to see how much there is first, then it's built into the fixed price."

"Can you do the rest of the garden too?"
"We only do tall hedges, so Harry would quote the hedge. For the rest, a local gardener is your best bet."

Several hedges, some short
"No problem, Harry will look at them all on the visit and let you know what we can do."

Tree, stump or palm work
"That's a job for an arborist, as we only do hedges. If you've got a tall hedge as well, we'd love to help with that."

"No rush, maybe later in the year"
"Totally fine. The quote's free and there's no obligation, so you'll have the price ready. Hedges grow fast this time of year, and the taller they get, the more they cost. Shall we get Harry out this week?"

"Let me think about it" / "I'll talk to my partner"
"Of course. The visit is just to get you a fixed price, nothing to commit to. When are you both home? Let's book it for then."

"I need it done before (event / sale)"
"Harry will give you job dates on the visit. Let's get him out as soon as possible: (slot) or (slot)?"

"Are you insured?" / safety at heights
"Yes, fully insured. We'll email the insurance details with your estimate."

"Is it allowed? Council / protected tree?"
"Harry can't give council advice over the phone, but he'll look at it on the visit. If you're unsure, your council can confirm." Never promise it's allowed.`,
notes:`NOTES FOR EVERY CALL
Bad time: "No worries. When's better, (time today) or tomorrow morning?" Put the exact time in the CRM.
Not sure of height: "No problem, I'll email you after this call. Just reply with a quick photo of the hedge." Keep going.
Doesn't remember the ad: "You filled in a form on our Facebook ad a few days ago about getting help with tall hedges."
Wrong number / never filled in a form: Apologise, thank them, mark Wrong number in the CRM. That stops all calls and texts.
"Stop calling me": "Sorry about that, I'll take you off our list right now." Mark Do not contact straight away (Spam Act).
Borderline suburb: "Let me check with Harry and I'll call you back today." Flag it for Harry in the CRM. Harry decides.
Partner should be there: "We'd love them on the walkthrough too, so you're both on the same page." Book a time when both are home.
Renter, strata or landlord: "Who approves work on the property?" Book the visit with the person who decides, or with both.
Neighbour's hedge or boundary: "Is the hedge yours or your neighbour's? Can we get to both sides?" Note access in the CRM. Harry checks on the visit.
Commercial or strata site: Get the name and number of the person who approves, book the visit with them, flag it for Harry.
Holiday rush: "The actual work can't be done before (holiday), but would you still like Harry to quote? If there's a cancellation we'll call you first."
No slot within 36 hours: "We're pretty booked this week, the soonest is (day). I'll lock you in, and if anything opens earlier I'll call you first." Never more than 3 days out if you can help it.
Only free on weekends / after hours: Offer the earliest weekend or late slot. If there isn't one, take their best times and check with Harry.
Wants to cancel or reschedule: "No problem, what's changed?" Offer 2 new times within 3 days. If they cancel, mark Lost with the reason.
Old client: Explain we now only do tall hedges, and Harry needs to come out and requote so we have accurate records.
Elderly or hard to understand: Slow down, short sentences. Offer to speak to a family member. Confirm the booking by text and email.
No email address: "What's the best email? I'll send you a couple of photos of similar jobs." If none, skip photo emails.
Lead calls back: Answer with their name if the CRM shows it: "Hi (name), thanks for calling back!" Go to Call 1, Step 2. Return missed calls first thing in your shift.

AFTER EVERY CALL: TAP A RESULT IN THE CRM
Booked: Sends confirmation and reminders, stops the follow-up sequence
Callback booked: Adds the call to your list at that time
No answer / voicemail: Schedules the next call and text
Not interested: Moves to Lost, stops everything
Outside area / under 3m: Moves to Outside service area, stops everything`};
const scHead=x=>/^STEP \d/.test(x)||(/^[^a-z]{5,}$/.test(x.replace(/\([^)]*\)/g,''))&&/[A-Z]{4}/.test(x));
function scrSecs(t){const out=[{h:'',b:[]}];for(const l of t.split('\n')){if(scHead(l.trim()))out.push({h:l.trim(),b:[]});else out[out.length-1].b.push(l)}return out.map(x=>({h:x.h,b:x.b.join('\n').trim()})).filter(x=>x.h||x.b)}
function callSteps(sk){const c1=scrSecs(scriptOf('c1')),st1=c1.filter(x=>/^STEP \d/.test(x.h));
  if(sk==='c1')return st1.length>1?{intro:c1.filter(x=>!x.h).map(x=>x.b).join('\n'),steps:st1}:{intro:'',steps:[{h:'',b:scriptOf('c1')}]};
  if(sk==='c3'){const s3=scrSecs(scriptOf('c3')),op=s3.find(x=>!x.h)||s3[0]||{b:''};return {intro:'',steps:[{h:'OPENER',b:op.b},...st1.slice(1)]}}
  return {intro:'',steps:[{h:'',b:scriptOf(sk)}]}}
let ccSt=0,ccSk='c1',ccFor='';
function ccScript(){const {intro,steps}=callSteps(ccSk),n=steps.length;ccSt=Math.max(0,Math.min(ccSt,n-1));const x=steps[ccSt];
  $('cc-script').innerHTML=(intro&&ccSt===0?fmtS(intro,ccSk):'')+(n>1?`<div class="stnav">${steps.map((q,i)=>`<button type="button" data-stgo="${i}" aria-pressed="${i===ccSt}" aria-label="Step ${i+1}">${i+1}</button>`).join('')}</div>`:'')+(x.h?`<h4>${esc(n>1&&!/^STEP/.test(x.h)?'STEP '+(ccSt+1)+': '+x.h:x.h)}</h4>`:'')+fmtS(x.b,ccSk)
    +(n>1?`<div class="stft"><button type="button" class="btn g s" data-stgo="${ccSt-1}"${ccSt?'':' disabled'}>Back</button><span>Step ${ccSt+1} of ${n}</span>${ccSt<n-1?`<button type="button" class="btn p s" data-stgo="${ccSt+1}">Next step</button>`:'<b class="stend">Now tap the result below</b>'}</div>`:'')}
function ccHelp(){const ob=scriptOf('obj').split(/\n\s*\n/).map(b=>b.split('\n').map(l=>l.trim()).filter(Boolean)).filter(b=>b.length);
  $('cc-obj').innerHTML=ob.map(b=>scHead(b[0])?fmtS(b.slice(1).join('\n'),'acc'):`<details class="sacc"><summary>${esc(b[0])}</summary>${fmtS(b.slice(1).join('\n'),'acc')}</details>`).join('');
  const ns=scrSecs(scriptOf('notes')),nt=ns.find(x=>/NOTES/.test(x.h))||ns[0]||{b:''};
  $('cc-note').innerHTML=nt.b.split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{const m=l.match(/^("[^"]+"|[^:"]{2,70}): (.+)$/);return m?`<details class="sacc"><summary>${esc(m[1])}</summary>${fmtS(m[2],'acc')}</details>`:fmtS(l,'acc')}).join('');
  $('cc-objw').open=false;$('cc-notew').open=false}
function fmtS(t,k){const KEY=/(within 5 minutes|within the next 36 hours|36 hours|never|Never|Double dial|double dial|4:30pm|drop everything|Golden rule|Spam Act|fixed price)/g;
  const part=x=>esc(x).replace(KEY,'<b class="sk">$1</b>').replace(/\(([^()<>]{2,48})\)/g,'<i class="sp">($1)</i>');
  const inl=x=>x.split(/("[^"]*")/).map((q,i)=>i%2?`<span class="sq">“${part(q.slice(1,-1))}”</span>`:part(q)).join('');
  const say=x=>part(x.replace(/^"|"$/g,''));
  const L=t.split('\n'),o=[];let m;
  const head=scHead;
  for(let i=0;i<L.length;i++){const x=L[i].trim();if(!x)continue;const first=i===0||!L[i-1].trim(),nxt=(L[i+1]||'').trim();
    const hot=/\bNever\b|never by text|[Gg]olden rule|Stop the moment|Spam Act|drop everything/.test(x)?' hot':'';
    if(head(x))o.push(`<h4>${esc(x)}</h4>`);
    else if(m=x.match(/^(VA|You): (.*)$/))o.push(`<div class="sv"><span class="who">You say</span>${say(m[2])}</div>`);
    else if(m=x.match(/^(Lead|Them): (.*)$/))o.push(`<div class="sl"><span class="who">They say</span>${say(m[2])}</div>`);
    else if(/^• /.test(x))o.push(`<div class="sb${hot}">${inl(x)}</div>`);
    else if(m=x.match(/^(\d)\. (.*)$/))o.push(`<div class="sb${hot}"><b>${m[1]}.</b> ${inl(m[2])}</div>`);
    else if(k==='obj'&&first&&nxt)o.push(`<div class="sl ask"><span class="who">They say</span>${part(x)}</div>`);
    else if(/^"[^"]*"$/.test(x))o.push(`<div class="sv"><span class="who">You say</span>${say(x)}</div>`);
    else if(k!=='obj'&&k!=='acc'&&first&&nxt&&!/^Goal:/.test(x))o.push(`<div class="sbr">${esc(x)}</div>`);
    else if(m=x.match(/^("[^"]+"|[^:"]{2,70}): (.+)$/))o.push(`<div class="sn${hot}"><b>${esc(m[1])}:</b> ${inl(m[2])}</div>`);
    else o.push(`<div class="st${hot}">${inl(x)}</div>`)}
  return o.join('')}
const scriptOf=k=>(S.settings.vaScripts||{})[k]||DEF_SCRIPTS[k]||'';
/* short, tidy links for anything sent to a client (the live site turns /b/, /q/ and /f/ into the full page) */
const SHORT=()=>!!window.aalHost;
const bookLink=c=>SHORT()?location.origin+(c?'/b?'+encodeURIComponent(c.id):'/book'):new URL('book.html'+(c?'?c='+encodeURIComponent(c.id):''),location.href).href;
const REACHED=['ans','booked','cb','ni','nf','out','stop','conf','moved','keep','wrong','cancel','hd'];
const callsOf=()=>{const m=new Map();for(const a of S.acts)if(a.type==='call'&&a.res){const l=m.get(a.contactId);if(l)l.push(a);else m.set(a.contactId,[a])}return m};
const leadAge=c=>Math.round((parse(sydDate(Date.now()))-parse(sydDate(c.stageAt||c.created||Date.now())))/DAYMS)+1;
function callList(){const now=Date.now(),td=sydDate(now),CM=callsOf(),sp=sydParts(now),late=sp.h*60+sp.m>=16*60+30,q=($('cl-q')?.value||'').trim().toLowerCase();
  const G={cb:[],fresh:[],second:[],follow:[],confirm:[],sooner:[],found:[],hd:[]};
  for(const c of S.contacts){if(c.dnd||stageOf(c)!=='new'||!colOk(c)||colOf(c)==='red')continue;if(c.hd){G.hd.push({c,kind:'lead',age:leadAge(c),tries:(CM.get(c.id)||[]).length,held:true});continue}const cs=CM.get(c.id)||[],tdy=cs.filter(a=>sydDate(a.ts)===td),age=leadAge(c);
    const row={c,kind:'lead',age,tries:cs.length,last:cs.length?Math.max(...cs.map(a=>a.ts)):0};
    if(c.cbAt){if(sydDate(c.cbAt)<=td)G.cb.push(row);continue}
    if(!cs.length){G.fresh.push(row);continue}
    if(age>7)continue;
    if(!tdy.length)G.follow.push(row);else if(tdy.length<(age<=3?2:1)){row.wait=!late;G.second.push(row)}}
  for(const b of S.bookings){if(!b.visit||!activeJ(b)||b.status==='done'||!b.date||b.date<td)continue;const c=cById(b.contactId);if(!c||c.dnd||!colOk(c))continue;
    if(b.selfBooked&&!b.confirmedAt){if(apptTs(b)>now)G.confirm.push({c,b,kind:'confirm'})}
    else if(!b.soonerAt){const d=Math.round((parse(b.date)-parse(td))/DAYMS);if(d>=2&&d<=3)G.sooner.push({c,b,kind:'sooner'})}}
  const rk=c=>c.score==='yellow'?0:1;
  G.fresh.sort((a,b)=>rk(a.c)-rk(b.c)||(b.c.created||0)-(a.c.created||0));G.cb.sort((a,b)=>a.c.cbAt-b.c.cbAt);G.follow.sort((a,b)=>a.age-b.age||a.last-b.last);
  if(q)G.found=S.contacts.filter(c=>[c.name,c.phone].join(' ').toLowerCase().includes(q)).slice(0,20).map(c=>({c,kind:'lead',any:true,age:leadAge(c),tries:(CM.get(c.id)||[]).length}));
  return G}
const COLN={green:'Green',yellow:'Yellow',red:'Red'};
const colOf=c=>COLN[c?.score]?c.score:'';
const scTag=c=>(colOf(c)?`<i class="sc ${colOf(c)}">${COLN[c.score]}</i>`:'')+(c?.hd?'<i class="sc hd">Harry to decide</i>':'');
const colOk=c=>true;
function colChips(){const L=[['all','All colours'],['green','Green'],['yellow','Yellow'],['red','Red'],['none','No colour']],k=F.col||'all';document.querySelectorAll('[data-colf]').forEach(el=>{el.innerHTML=L.map(([v,l])=>`<button type="button" data-colk="${v}" class="${v}" aria-pressed="${k===v}">${l}</button>`).join('')})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-colk]');if(!b)return;F.col=b.dataset.colk;delete PG.clients;render()});
const QH={'3-or-under':'3 metres or under','3-4':'3–4 metres','4plus':'4+ metres',under3:'3 metres or under',['3to5']:'3–4 metres',['5plus']:'4+ metres',unsure:'Not sure'},QT={asap:'As soon as possible','2-4-weeks':'Next 2–4 weeks','price-shopping':'Just price shopping'},qhNorm=h=>({under3:'3-or-under',['3to5']:'3-4',['5plus']:'4plus',unsure:''})[h]??(h||''),QJ={trim:'Trim',reduce:'Reduce height',remove:'Cut down to the ground',other:'Other'};
const lqText=c=>{const q=c?.lq;if(!q)return '';return [q.suburb?'Suburb: '+(q.suburb==='other'?'Other (not on our list)':q.suburb):'',q.height?'Height: '+(QH[q.height]||q.height):'',q.time?'When: '+(QT[q.time]||q.time):'',q.job?'Needs: '+(QJ[q.job]||q.job):'',q.home?'Can be home: '+(q.home==='yes'?'Yes':'No'):''].filter(Boolean).join(' · ')};
/* same rule as the website lead form: 3 metres or under AND just price shopping = red; either one = yellow; otherwise green (yellow if the suburb is off our list) */
function lqScore(q,addr){if(!q)return '';const h=qhNorm(q.height),t=q.time||'';
  if(h&&t){const k=h==='3-or-under'&&t==='price-shopping'?'red':h==='3-or-under'||t==='price-shopping'?'yellow':'green';return k==='green'&&(q.suburb==='other'||!(addr||'').trim()||outsideArea(addr))?'yellow':k}
  if(!q.height||!q.job||!q.home)return '';if(q.height==='under3')return 'red';return q.height==='unsure'||q.job==='other'||q.home==='no'||q.suburb==='other'||!(addr||'').trim()||outsideArea(addr)?'yellow':'green'}
function leadTodo(c,b,kind){const q=c.lq||{},o=[];
  if(c.hd)return ['<b>Waiting on Harry.</b> Don’t call until he decides. He’ll send them back to your Call backs list or mark them out of area.'];
  if(kind==='confirm'){o.push(`<b>They booked online for ${esc(whenV(b))}.</b> Run Call 2: check the suburb and height, offer a sooner time, then tap Confirmed or Moved to a sooner time.`);o.push(c.photos?.length?'They sent a photo. Look at it first (it’s on their contact page).':'No photo yet. Ask them to reply to the confirmation email with a photo of the hedge.');return o}
  if(kind==='sooner'){return [`<b>Booked for ${esc(whenV(b))}.</b> Offer a sooner time. If they keep theirs, tap Keeps their time.`]}
  const k=colOf(c);
  if(k==='red')return ['<b>Red: not a fit.</b> 3 metres or under and just price shopping, or outside our area. Don’t call unless they contact us.'];
  if(k==='green')return ['<b>Green: in our area, over 3 metres, not just price shopping.</b> Go straight for the booking. Offer the two soonest times.'];
  if(k==='yellow'){
    if(q.suburb==='other'||(c.address&&outsideArea(c.address)))o.push('<b>Suburb isn’t on our list.</b> Ask which suburb. On the list: carry on and book. Close to our area: tap <b>Harry to decide</b> and tell them you’ll call back today. Clearly outside: tap Out of area.');
    if(qhNorm(q.height)==='3-or-under')o.push('<b>Said the hedge is 3 metres or under.</b> Ask roughly how tall it is. Over 3m: book. 3m or under: tap Under 3 m / wrong job.');
    if(q.time==='price-shopping')o.push('<b>Said they’re just price shopping.</b> Run Call 1 and go for the on-site quote booking. No prices over the phone.');
    if(q.height==='unsure')o.push('<b>Not sure of the height.</b> Ask roughly how tall it is. 3m or more: book. Under 3m: tap Under 3 m / wrong job. Still not sure: keep going, book it, and ask for a photo by email.');
    if(q.job==='other')o.push('<b>They chose “Other”.</b> Ask what needs doing. Tall hedge work: book. Garden, tree, stump or palm work: use the Objections wording, then tap Under 3 m / wrong job.');
    if(q.home==='no')o.push('<b>Said they can’t be home.</b> Use the “I can’t be home” answer under Objections, then book a time when they are home.');
    if(!o.length)o.push('<b>Yellow: needs a call before booking.</b> Run Call 1 from the start and check suburb and height first.');
    o.push('After the call, set the colour: Green if you booked them, Red if they’re not a fit.');return o}
  return ['<b>No colour yet.</b> Run Call 1. Suburb and height (Step 2) decide the colour, then set it here after the call.']}
async function setHd(cid,on,why){const c=cById(cid);if(!c)return;const n={...c};if(on){n.hd=true;n.hdAt=Date.now();delete n.cbAt}else{delete n.hd;delete n.hdAt}await put('contacts',n);
  if(on){await put('alerts',{ts:Date.now(),text:`Harry to decide: ${c.name}${suburbOf(c.address)?' ('+suburbOf(c.address)+')':''}${why?' – '+why:''}`,contactId:cid,read:false});await put('acts',{type:'note',contactId:cid,text:'Flagged “Harry to decide”'+(why?': '+why:''),ts:Date.now()})}}
async function setCol(cid,k){const c=cById(cid);if(!c||(c.score||'')===k)return;const n={...c,scoreBy:'manual'};if(k)n.score=k;else delete n.score;await put('contacts',n);await put('acts',{type:'note',contactId:cid,text:'Lead colour set to '+(COLN[k]||'no colour')+(meT()?' by '+first(meT()):''),ts:Date.now()})}
const whenV=b=>fdate(b.date)+(b.time?' '+t12(b.time):'');
function vaScore(){const w0=(d=>{d.setHours(0,0,0,0);return d.getTime()})(new Date(empWkStart(new Date()))),w1=w0+7*DAYMS;
  const calls=S.acts.filter(a=>a.type==='call'&&a.res&&a.ts>=w0),reached=calls.filter(a=>REACHED.includes(a.res)).length;
  const leads=S.contacts.filter(c=>(c.created||0)>=w0&&c.status!=='customer'),CM=callsOf();
  const sp=leads.map(c=>{const f=(CM.get(c.id)||[]).map(a=>a.ts).sort((a,b)=>a-b)[0];return f?(f-c.created)/60000:null}).filter(x=>x!==null&&x>=0).sort((a,b)=>a-b),med=sp.length?sp[Math.floor(sp.length/2)]:null;
  const vs=S.bookings.filter(b=>b.visit&&b.date&&parse(b.date).getTime()>=w0&&parse(b.date).getTime()<w1),done=vs.filter(b=>b.status==='done').length,ns=vs.filter(b=>b.status==='noshow').length;
  const booked=calls.filter(a=>a.res==='booked').length,self=S.bookings.filter(b=>b.selfBooked&&(b.created||0)>=w0).length;
  return [[leads.length,'New leads this week'],[calls.length,'Calls made'],[calls.length?Math.round(reached/calls.length*100)+'%':'–','Calls answered'],[booked+self,`Quotes booked (${self} online)`],[med===null?'–':med<90?Math.round(med)+' min':(med/60).toFixed(1)+' h','Speed to first call'],[done+ns?Math.round(done/(done+ns)*100)+'%':'–','Quote show rate']]}
function rCalls(){colChips();roleTiles();const G=callList(),q=($('cl-q').value||'').trim();$('cl-scripts').textContent=TECH?'Scripts':'Edit scripts';
  $('cl-score').innerHTML=vaScore().map(([v,l])=>`<div><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join('');
  {const w0=empWkStart(new Date()),p=vaPerf(ymd(w0),ymd(addD(w0,6)));$('cl-bonus').innerHTML=`<div class="clbonus ${vaGrade(p)}"><b>${p.pct===null?'5-minute bonus':p.pct+'% called within '+VA_MIN+' minutes · '+vaLbl(vaGrade(p))}</b><span>${p.pct===null?`Call every new lead that arrives in your shift within ${VA_MIN} minutes. ${VA_TARGET}% or more for the week earns $${VA_BONUS}.`:`${p.ok} of ${p.n} in-shift lead${p.n===1?'':'s'} this week. ${p.earned?`On track for the $${VA_BONUS} bonus.`:`You need ${VA_TARGET}% or more for the $${VA_BONUS} bonus.`}`}</span></div>`}
  const row=r=>{const c=r.c,sub=r.kind==='confirm'?'Booked online for '+whenV(r.b):r.kind==='sooner'?'Booked for '+whenV(r.b):[c.phone||'No mobile',suburbOf(c.address),r.c.cbAt&&!r.any?'Call back '+new Date(c.cbAt).toLocaleString('en-AU',{weekday:'short',hour:'numeric',minute:'2-digit'}):'',r.any?(STG[stageOf(c)]?.[1]||''):'Day '+r.age,r.tries?r.tries+' call'+(r.tries===1?'':'s'):'Not called yet',r.wait?'after 4:30pm':'',colOf(c)==='yellow'&&c.lq?[c.lq.suburb==='other'&&'check suburb',(c.lq.height==='unsure'||qhNorm(c.lq.height)==='3-or-under')&&'check height',c.lq.time==='price-shopping'&&'price shopping',c.lq.job==='other'&&'check the job',c.lq.home==='no'&&'can’t be home'].filter(Boolean).join(', '):''].filter(Boolean).join(' · ');
    return `<li><button class="rowbtn" data-vc="${r.kind}:${esc(r.b?r.b.id:c.id)}"${r.wait?' style="opacity:.6"':''}><div class="av">${esc(ini(c.name))}</div><div class="grow"><b>${esc(c.name)}${scTag(c)}</b><span>${esc(sub)}</span></div></button></li>`};
  const sec=(t,l)=>l.length?`<h3>${esc(t)}<em>${l.length}</em></h3><div class="card"><ul class="list">${l.slice(0,40).map(row).join('')}${l.length>40?`<li class="note" style="padding:10px 12px;color:#4a584d">and ${l.length-40} more</li>`:''}</ul></div>`:'';
  const html=q?(sec('Search results',G.found)||`<div class="card"><ul class="list">${empty('No matches','Try a name or mobile number.')}</ul></div>`)
    :sec('Call backs',G.cb)+sec('New leads: call within 5 minutes',G.fresh)+sec('Confirm self-booked quotes',G.confirm)+sec('Follow-up calls',G.follow)+sec('Second calls today (from 4:30pm)',G.second)+sec('Offer a sooner spot',G.sooner)+sec('Waiting on Harry: don’t call yet',G.hd);
  $('cl-list').innerHTML=html||`<div class="card"><ul class="list">${empty('No calls due right now','New leads, call backs and follow-ups show here as they come up.')}</ul></div>`}
$('cl-q').addEventListener('input',later(rCalls));
let cc=null;
function quoteSlots(skip,n=3){const out=[],now=new Date(),reps=LT().filter(isRep);
  for(let i=0;i<n;i++){const d=addD(now,i),k=ymd(d),wd=(d.getDay()+6)%7,seen=new Set(),day=[];
    for(const r of reps){const a=(r.avail||[])[wd];if((a&&!a.on)||offOn(r,k))continue;const st0=a?mins(a.from):480,en0=a?mins(a.to):1020;
      const busy=S.bookings.filter(b=>b.date===k&&b.time&&activeJ(b)&&b.id!==skip&&(b.techs||[]).includes(r.id));
      for(let x=st0;x+50<=en0;x+=50){if(i===0&&x<now.getHours()*60+now.getMinutes()+30)continue;if(seen.has(x)||busy.some(b=>mins(b.time)<x+50&&mins(b.time)+(b.dur||60)>x))continue;seen.add(x);day.push({date:k,time:hm(x),rep:r.id})}}
    day.sort((a,b)=>a.time.localeCompare(b.time));if(day.length)out.push({date:k,slots:day})}
  return out}
const TXT=[["Day 1, after voicemail", "Hi (name), (me) from All Aspects here 👋 Just tried calling about your hedges. When's a good time for a quick chat?"], ["Day 1, afternoon", "Got a quote spot free tomorrow in (suburb). Want me to lock it in?"], ["Day 1, evening", "Quick one, roughly how tall is the hedge? Just so Harry brings the right gear 🌳"], ["Day 2 (send the before and after email first)", "Hi (name), just sent you an email with a hedge we did in (nearby suburb) last week. Check your inbox! Happy to do the same for yours. Morning or afternoon better?"], ["Day 3", "Still keen to sort the hedge? Reply YES and I'll send you some times."], ["Days 4 to 6: review email", "Just emailed you what one of our (suburb) clients said about us, have a look!"], ["Days 4 to 6: before and after email", "Sent you another before and after by email"], ["Days 4 to 6: either/or", "Today or Saturday?"], ["Day 7 (last one)", "No worries if the timing's not right (name). I'll leave it here, just reply anytime and we'll get you sorted. Cheers, Harry"], ["Booking link", "Hi (name), you can pick a time for your free hedge quote here: (link)"]];
const txtFill=(t,c)=>t.replace(/\(name\)/g,first(c)).replace(/\(me\)/g,meT()?first(meT()):'Harry').replace(/\(suburb\)/g,suburbOf(c.address)||'your area').replace(/\(link\)/g,bookLink(c));
function callCard(kind,id){const b=kind==='lead'?null:S.bookings.find(x=>x.id===id),c=cById(kind==='lead'?id:b?.contactId);if(!c)return;
  const tries=(callsOf().get(c.id)||[]).length;cc={kind,cid:c.id,bid:b?.id||null};
  $('cc-name').textContent=c.name;$('cc-meta').textContent=[[c.phone,c.email].filter(Boolean).join(' · '),c.address,needOf(c)].filter(Boolean).join('\n');
  $('cc-tags').innerHTML=scTag(c)+(srcOf(c)?ptag(SRC[srcOf(c)]||srcOf(c),srcCol(srcOf(c))):'')+(kind==='lead'?ptag(STG[stageOf(c)]?.[1]||'','#1f3326')+(stageOf(c)==='new'?ptag('Day '+leadAge(c),'#64748B'):''):ptag((b.selfBooked?'Booked online: ':'Quote: ')+whenV(b),'#F08C2E'))+dndTag(c);
  $('cc-col').innerHTML='Colour: '+['green','yellow','red'].map(k=>`<button type="button" class="${k}" data-ccol="${k}" aria-pressed="${c.score===k}">${COLN[k]}</button>`).join('');
  $('cc-todo').innerHTML='<h4>What to do with this lead</h4>'+leadTodo(c,b,kind).map(x=>`<p>${x}</p>`).join('')+(lqText(c)?`<div class="ans"><b>Their answers:</b> ${esc(lqText(c))}</div>`:'')+srcStory(c)+(c.photos?.length?`<div class="vph">${c.photos.map(ph=>`<a href="/_blob/${encodeURIComponent(ph.id)}" target="_blank" rel="noopener"><img src="/_blob/${encodeURIComponent(ph.id)}" alt="Photo of the hedge" loading="lazy"></a>`).join('')}</div>`:'');
  const tel=$('cc-tel');if(c.phone){tel.href='tel:'+c.phone.replace(/[^\d+]/g,'');tel.textContent='Call '+c.phone;tel.hidden=false}else tel.hidden=true;$('cc-textbtn').hidden=!c.phone;
  const sk=kind==='lead'?(tries?'c3':'c1'):'c2';$('cc-stype').textContent=SCR.find(x=>x[0]===sk)[1];if(ccSk!==sk||ccFor!==c.id){ccSt=0}ccSk=sk;ccFor=c.id;ccScript();ccHelp();$('cc-scriptw').open=true;
  const RES=kind==='lead'?[['booked','Booked a quote','go'],['na','No answer'],['vm','Left voicemail'],['cb','Call back later'],['ni','Not interested'],['nf','Under 3 m / wrong job'],['out','Out of area'],['hd','Harry to decide'],['wrong','Wrong number'],['stop','Do not contact','bad']]
    :kind==='confirm'?[['conf','Confirmed','go'],['moved','Moved to a sooner time'],['na','No answer'],['vm','Left voicemail'],['cancel','Wants to cancel'],['nf','Not a fit – cancel visit','bad']]
    :[['moved','Moved to a sooner time','go'],['keep','Keeps their time'],['na','No answer'],['cancel','Wants to cancel']];
  $('cc-res').innerHTML=RES.map(([k,l,cls])=>`<button type="button" data-res="${k}" class="${cls||''}">${esc(l)}</button>`).join('');
  ['cc-book','cc-cb','cc-txt'].forEach(i=>$(i).hidden=true);$('cc-notes').value=c.notes||'';
  $('cc-tpl').innerHTML=TXT.map(([l],i)=>`<option value="${i}">${esc(l)}</option>`).join('');
  const hist=S.acts.filter(a=>a.contactId===c.id).sort((a,b)=>b.ts-a.ts).slice(0,8);
  $('cc-hist').innerHTML=hist.length?hist.map(a=>`<li><div class="grow"><b>${esc(a.type==='call'?'Call':a.type==='sms'?(a.dir==='in'?'Text from them':'Text sent'):a.type==='email'?'Email':'Note')}</b><span>${esc(String(a.text||'').slice(0,140))}</span><span>${esc(ago(a.ts))}</span></div></li>`).join(''):'<li class="note" style="padding:10px 0;color:#4a584d">Nothing yet</li>';
  open('d-vcall')}
$('cc-script').addEventListener('click',e=>{const b=e.target.closest('[data-stgo]');if(!b||b.disabled)return;ccSt=+b.dataset.stgo;ccScript();$('cc-scriptw').scrollIntoView({block:'start',behavior:'smooth'})});
$('cl-list').addEventListener('click',e=>{const b=e.target.closest('[data-vc]');if(!b)return;const[k,id]=b.dataset.vc.split(':');callCard(k,id)});
async function ccLog(res,text){await put('acts',{type:'call',contactId:cc.cid,text,ts:Date.now(),dir:'out',res,by:meT()?.id||''})}
async function ccUp(fn){const cur=cById(cc.cid);if(!cur)return;const n={...cur};fn(n);await put('contacts',n)}
function ccDone(msg){$('d-vcall').close();if(msg)alertBar(msg);if(view==='calls')rCalls()}
function ccSlots(lbl,n=3){const days=quoteSlots(cc.bid,n);$('cc-booklbl').textContent=lbl;$('cc-book').hidden=false;
  $('cc-slots').innerHTML=days.length?days.map(d=>`<div class="ccday">${esc(parse(d.date).toLocaleDateString('en-AU',{weekday:'long',day:'numeric',month:'short'}))}</div><div class="ccslots">${d.slots.map(x=>`<button type="button" data-sd="${x.date}" data-st="${x.time}" data-sr="${esc(x.rep)}">${esc(t12(x.time))}</button>`).join('')}</div>`).join(''):'<p class="note" style="color:#4a584d">No quote times are free in the next '+n+' days. Tap Call back later, or ask Harry.</p>';
  $('cc-book').scrollIntoView({block:'nearest'})}
function ccText(i){const c=cById(cc.cid);$('cc-txt').hidden=false;$('cc-tpl').value=String(i);$('cc-body').value=txtFill(TXT[i][1],c);$('cc-txt').scrollIntoView({block:'nearest'})}
$('cc-textbtn').addEventListener('click',()=>ccText(0));
$('cc-tpl').addEventListener('change',e=>{$('cc-body').value=txtFill(TXT[+e.target.value][1],cById(cc.cid))});
$('cc-send').addEventListener('click',async()=>{const t=$('cc-body').value.trim();if(!t||!cc)return;if(await sendSms(cc.cid,t)){$('cc-txt').hidden=true;alertBar('Text sent to '+cName(cc.cid));callCard(cc.kind,cc.bid||cc.cid)}});
$('cc-notes').addEventListener('change',()=>{if(cc)ccUp(n=>{n.notes=$('cc-notes').value.trim()})});
$('cc-res').addEventListener('click',async e=>{const btn=e.target.closest('[data-res]');if(!btn||!cc)return;const r=btn.dataset.res,c=cById(cc.cid),b=cc.bid?S.bookings.find(x=>x.id===cc.bid):null,nm=c.name;
  if(r==='booked'){ccSlots('Pick a quote time (next 7 days)',7);return}
  if(r==='moved'){ccSlots('Pick the sooner time');return}
  if(r==='cb'){const d=new Date(Date.now()+3600000);d.setMinutes(0,0,0);$('cc-cbat').value=ymd(d)+'T'+pad(d.getHours())+':00';$('cc-cb').hidden=false;$('cc-cb').scrollIntoView({block:'nearest'});return}
  if(r==='hd'){const why=$('cc-notes').value.trim();if(!why){alertBar('Type what Harry needs to decide in Notes first (for example the suburb), then tap Harry to decide');$('cc-notes').focus();return}await ccLog('hd','Called – flagged for Harry to decide: '+why);await ccUp(n=>{n.notes=why});await setHd(cc.cid,true,why);ccDone(nm+' is waiting on Harry. He’s been notified');return}
  if(r==='na'){await ccLog('na','Called – no answer');if(c.cbAt)await ccUp(n=>{delete n.cbAt});ccDone('Logged: no answer')}
  else if(r==='vm'){await ccLog('vm','Called – left a voicemail');if(c.cbAt)await ccUp(n=>{delete n.cbAt});if(c.phone){callCard(cc.kind,cc.bid||cc.cid);ccText(0)}else ccDone('Logged: voicemail')}
  else if(r==='ni'){await ccLog('ni','Called – not interested');await ccUp(n=>{delete n.cbAt});setStage(cc.cid,'lost',true);ccDone(nm+' moved to Lost')}
  else if(r==='wrong'){await ccLog('wrong','Called – wrong number');await ccUp(n=>{delete n.cbAt;n.dnd=true;n.dndAuto=false});setStage(cc.cid,'lost',true);ccDone(nm+' marked Wrong number. No more calls or texts')}
  else if(r==='cancel'){const why=$('cc-notes').value.trim();if(!why){alertBar('Type the reason in Notes first, then tap Wants to cancel');$('cc-notes').focus();return}await ccLog('cancel','Called – cancelled the quote visit. Reason: '+why);await ccUp(n=>{delete n.cbAt;n.notes=why});if(b)await put('bookings',{...b,status:'cancelled'});setStage(cc.cid,'lost',true);ccDone(nm+' moved to Lost and the time is free again')}
  else if(r==='out'){await ccLog('out','Called – outside our service area');await ccUp(n=>{delete n.cbAt;n.score='red'});setStage(cc.cid,'outside',true);ccDone(nm+' moved to Outside service area')}
  else if(r==='stop'){await ccLog('stop','Called – asked us to stop contacting them');await ccUp(n=>{delete n.cbAt;n.dnd=true;n.dndAuto=false});setStage(cc.cid,'nurture',true);ccDone(nm+' is now on Do not disturb')}
  else if(r==='nf'){await ccLog('nf',b?'Called – not a fit, quote visit cancelled':'Called – under 3 m or wrong job');await ccUp(n=>{delete n.cbAt;n.score='red'});if(b)await put('bookings',{...b,status:'cancelled'});setStage(cc.cid,'outside',true);ccDone((b?'Visit cancelled. ':'')+nm+' moved to Outside service area')}
  else if(r==='conf'){await put('bookings',{...b,confirmedAt:Date.now()});await ccLog('conf','Called – quote visit confirmed for '+whenV(b));ccDone('Visit confirmed')}
  else if(r==='keep'){await put('bookings',{...b,soonerAt:Date.now(),confirmedAt:b.confirmedAt||Date.now()});await ccLog('keep','Called – keeping '+whenV(b));ccDone('Logged')}});
$('cc-cbsave').addEventListener('click',async()=>{const v=$('cc-cbat').value;if(!v||!cc)return;const t=new Date(v).getTime();await ccUp(n=>{n.cbAt=t});await ccLog('cb','Called – asked for a call back '+new Date(t).toLocaleString('en-AU',{weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}));ccDone('Call back saved')});
$('cc-slots').addEventListener('click',async e=>{const x=e.target.closest('[data-sd]');if(!x||!cc)return;const c=cById(cc.cid),date=x.dataset.sd,time=x.dataset.st,rep=x.dataset.sr,when=fdate(date)+' '+t12(time);
  if(cc.bid){const b=S.bookings.find(y=>y.id===cc.bid);if(!b)return;await put('bookings',{...b,date,time,techs:[rep],confirmedAt:Date.now(),soonerAt:Date.now()});await ccLog('moved','Called – quote visit moved to '+when);ccDone('Visit moved to '+when);return}
  if(c.cbAt)await ccUp(n=>{delete n.cbAt});
  await put('bookings',{created:Date.now(),num:nextNum('bookings'),contactId:c.id,visit:true,service:'Quote for '+c.name,address:c.address||'',date,time,dur:50,status:'booked',techs:[rep],notes:needOf(c)||'',confirmedAt:Date.now(),bookedBy:meT()?.id||''});
  await ccLog('booked','Called – booked a quote for '+when);if(colOf(cById(c.id))!=='green')await patch('contacts',c.id,{score:'green'});ccDone('Quote booked for '+when)});
$('cc-col').addEventListener('click',async e=>{const b=e.target.closest('[data-ccol]');if(!b||!cc)return;await setCol(cc.cid,b.dataset.ccol);callCard(cc.kind,cc.bid||cc.cid);rCalls()});
let scKey='c1';
function scOpen(){$('sc-tabs').innerHTML=SCR.map(([k,l])=>`<button type="button" data-sck="${k}" aria-pressed="${k===scKey}">${esc(l)}</button>`).join('');$('sc-body').value=scriptOf(scKey);$('sc-view').innerHTML=fmtS(scriptOf(scKey),scKey);scMode(false);open('d-scripts');$('sc-view').scrollTop=0}
function scMode(ed){$('sc-view').hidden=ed;$('sc-body').hidden=!ed;$('sc-save').hidden=!ed;$('sc-edit').hidden=TECH;$('sc-edit').textContent=ed?'Cancel':'Edit wording'}
$('sc-edit').addEventListener('click',()=>{if($('sc-body').hidden)scMode(true);else scOpen()});
$('cl-scripts').addEventListener('click',scOpen);
$('sc-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-sck]');if(!b)return;scKey=b.dataset.sck;scOpen()});
$('sc-save').addEventListener('click',async()=>{S.settings.vaScripts={...(S.settings.vaScripts||{}),[scKey]:$('sc-body').value};await saveSettings();alertBar('Script saved');scOpen()});
$('cl-link').addEventListener('click',async()=>{const l=bookLink();try{await navigator.clipboard.writeText(l);alertBar('Booking link copied: '+l)}catch(e){alertBar('Booking link: '+l)}});
let knownNew=null;
function leadPing(){if(db&&!loaded)return;const ids=new Set(S.contacts.filter(c=>!c.dnd&&stageOf(c)==='new').map(c=>c.id));
  if(knownNew&&VA()){const fresh=[...ids].filter(i=>!knownNew.has(i));if(fresh.length){alertBar('New lead: '+cName(fresh[0])+'. Call within 5 minutes.');try{const ac=new (window.AudioContext||window.webkitAudioContext)(),o=ac.createOscillator(),g=ac.createGain();o.connect(g);g.connect(ac.destination);o.frequency.value=880;g.gain.value=.08;o.start();o.stop(ac.currentTime+.35)}catch(e){}}}
  knownNew=ids}
function attention(){const t=today(),now=Date.now(),D=864e5,C=new Map(S.contacts.map(c=>[c.id,c]));
  const touched=new Set();for(const a of S.acts)if(a.dir==='out'||a.type==='call')touched.add(a.contactId);for(const b of S.bookings)touched.add(b.contactId);for(const q of S.quotes)touched.add(q.contactId);
  return {
    hd:S.contacts.filter(c=>c.hd),
    leads:lateLeads(),unconf:unconfVisits(),planlate:S.bookings.filter(b=>b.planId&&!b.visit&&b.date&&b.date<t&&activeJ(b)&&b.status!=='done'&&C.has(b.contactId)).sort((a,b)=>a.date.localeCompare(b.date)),
    late:S.bookings.filter(b=>b.date&&b.date<t&&!b.planId&&activeJ(b)&&b.status!=='done'&&C.has(b.contactId)).sort((a,b)=>a.date.localeCompare(b.date)),
    unhappy:S.bookings.filter(j=>held(j)&&C.has(j.contactId)),
    toinv:S.bookings.filter(j=>toInvoice(j)&&!held(j)&&C.has(j.contactId)),
    drafts:S.invoices.filter(i=>(i.status||'draft')==='draft'&&i.planAuto&&C.has(i.contactId)),
    overdue:S.invoices.filter(i=>invSt(i)==='overdue'&&C.has(i.contactId)&&stageOf(C.get(i.contactId))!=='lost').sort((a,b)=>(a.due||'').localeCompare(b.due||'')),
    short:S.bookings.filter(b=>!b.visit&&b.date&&b.date>=t&&activeJ(b)&&b.status!=='done'&&liveOn(b)<2&&C.has(b.contactId)).sort((a,b)=>a.date.localeCompare(b.date))}}
const attnOpen=new Set();
const m0=v=>money(v).replace(/\.00$/,'');
/* ---------- owner numbers: home tiles, role tiles, business health ---------- */
const PRIV=()=>S.priv||{};
const rateOf=id=>+((PRIV().rates||{})[id])||0;
async function savePriv(p){const n={...PRIV(),...p};delete n.id;S.priv=n;if(db)await db.doc('invoices/_costs').set(n);renderSoon()}
const wallOf=ts=>{const k=sydDate(ts),q=sydParts(ts);return {k,m:q.h*60+q.m+q.s/60}};
/* minutes of VA shift (weekdays 1pm to 5pm) between two moments */
function vaMins(a,b){if(!(b>a))return 0;const A=wallOf(a),B=wallOf(b);let tot=0,k=A.k,g=0;while(k<=B.k&&g++<400){const wd=parse(k).getDay();if(wd!==0&&wd!==6){const st=Math.max(VA_FROM,k===A.k?A.m:0),en=Math.min(VA_TO,k===B.k?B.m:1440);if(en>st)tot+=en-st}k=addDays(k,1)}return tot}
function leadSpeed(f,t){const CM=callsOf(),now=Date.now(),rows=[];let ooh=0;
  for(const c of S.contacts){const cr=+c.created||0;if(!cr||!c.phone||c.source==='repeat')continue;const w=wallOf(cr),wd=parse(w.k).getDay(),inShift=wd!==0&&wd!==6&&w.m>=VA_FROM&&w.m<VA_TO;
    let k=w.k;if(wd===0||wd===6||w.m>=VA_TO)k=addDays(k,1);{let g=0;while([0,6].includes(parse(k).getDay())&&g++<3)k=addDays(k,1)}
    if(k<f||k>t)continue;const first=(CM.get(c.id)||[]).map(a=>a.ts).filter(x=>x>=cr-60000).sort((a,b)=>a-b)[0]||0;
    if(!first&&(c.dnd||c.score==='red'||stageOf(c)!=='new'))continue;if(S.bookings.some(b=>b.contactId===c.id&&b.selfBooked&&Math.abs((b.created||0)-cr)<120000))continue;
    if(!inShift)ooh++;rows.push({c,cr,first,inShift,mins:vaMins(cr,first||now),called:!!first})}
  const done=rows.filter(r=>r.called);return {rows,avg:done.length?done.reduce((a,r)=>a+r.mins,0)/done.length:null,called:done.length,waiting:rows.filter(r=>!r.called),ooh}}
function lateLeads(){const t=today();return leadSpeed(addDays(t,-10),t).waiting.filter(r=>r.mins>VA_MIN).map(r=>r.c)}
function unconfVisits(){const tm=ymd(addD(new Date(),1));return sortJ(S.bookings.filter(b=>b.visit&&b.date===tm&&activeJ(b)&&b.status!=='done'&&b.status!=='confirmed'&&!b.confirmedAt&&cById(b.contactId)&&!(b.selfBooked&&vaMins(b.created||0,sydTs(b.date,b.time||'08:00'))===0)))}
function workAhead(){const t=today();const hrs=S.bookings.filter(b=>!b.visit&&b.date&&b.date>=t&&activeJ(b)&&b.status!=='done').reduce((a,b)=>a+(+b.dur||60),0)/60;
  const units=schedUnits().filter(u=>!u.ids.some(id=>isRep(tById(id))));let cap=0;const ws=empWkStart(new Date());
  for(const u of units)for(let i=0;i<5;i++){const d=ymd(addD(ws,i)),ms=u.ids.map(tById).filter(Boolean);if(ms.length&&!ms.some(m=>{const a=(m.avail||[])[i];return (a&&!a.on)||offOn(m,d)}))cap+=8}
  return {hrs,cap,weeks:cap?hrs/cap:null,units:units.length}}
const exGst=r=>totals(itemsOf(r)).sub;
const revIn=(f,t)=>S.invoices.filter(i=>i.status==='paid'&&i.paidAt&&(k=>k>=f&&k<=t)(sydDate(i.paidAt))).reduce((a,i)=>a+totalOf(i),0);
const fmtMin=m=>m===null||m===undefined?'–':m<90?Math.round(m)+' min':(m/60).toFixed(1)+' h';
function speedTile(){const t=today(),sp=leadSpeed(t,t),late=sp.waiting.filter(r=>r.mins>VA_MIN).length;const cls=sp.avg===null?(late?'bad':''):sp.avg<=VA_MIN&&!late?'ok':sp.avg<=15&&!late?'warn':'bad';
  return `<a class="kpi ${cls}" href="#calls"><small>Speed to lead today</small><b>${sp.avg===null?'–':fmtMin(sp.avg)}</b><span>${sp.called} called${sp.waiting.length?' · '+sp.waiting.length+' waiting':''}${sp.ooh?' · '+sp.ooh+' arrived out of hours':''}</span><span>Counts VA hours only</span></a>`}
function aheadTile(){const w=workAhead();const cls=w.weeks===null?'':w.weeks>=2?'ok':w.weeks>=1?'warn':'bad';
  return `<a class="kpi ${cls}" href="#schedule"><small>Work booked ahead</small><b>${w.weeks===null?'–':(Math.round(w.weeks*10)/10)+' weeks'}</b><span>${Math.round(w.hrs)} h booked · ${w.cap} h a week across ${w.units} team${w.units===1?'':'s'}</span></a>`}
function rKpis(){const el=$('kpis');if(!el)return;if(TECH){el.innerHTML='';return}const t=today(),mk=t.slice(0,7),rev=revIn(mk+'-01',mk+'-31'),tg=+S.settings.revTarget||0,pc=tg?Math.round(rev/tg*100):0;
  const dim=new Date(+mk.slice(0,4),+mk.slice(5,7),0).getDate(),pace=tg?Math.round(+t.slice(8)/dim*100):0;const od=S.invoices.filter(i=>invSt(i)==='overdue'),odT=od.reduce((a,i)=>a+totalOf(i),0);
  setHTML(el,`<button type="button" class="kpi ${!tg?'':pc>=pace?'ok':pc>=pace-15?'warn':'bad'}" id="kpi-rev"><small>Revenue this month</small><b>${m0(rev)}</b><span>${tg?pc+'% of '+m0(tg)+' target':'Tap to set a monthly target'}</span>${tg?`<div class="bar2"><i style="width:${Math.min(100,pc)}%"></i></div>`:''}</button>`
    +speedTile()+aheadTile()
    +`<a class="kpi ${od.length?'bad':'ok'}" href="#invoices" data-gof="overdue"><small>Overdue invoices</small><b>${od.length}</b><span>${od.length?m0(odT)+' overdue · tap to open':'Nothing overdue'}</span></a>`)}
document.addEventListener('click',e=>{if(e.target.closest('#kpi-rev')&&!TECH){$('tg-val').value=S.settings.revTarget||'';open('d-target')}
  const hp=e.target.closest('[data-hp]');if(hp){hP=hp.dataset.hp;rHealth()}});
$('f-target').addEventListener('submit',async()=>{S.settings={...S.settings,revTarget:+$('tg-val').value||0};setFilled=false;await saveSettings();render()});
/* tiles and alerts for the other roles: no prices */
function roleTiles(){const va=$('va-tiles'),te=$('tech-tiles');if(te)te.innerHTML='';
  if(va){const late=lateLeads(),un=unconfVisits();setHTML(va,`<div class="rtiles">${speedTile()}</div>`+(late.length?`<div class="ralert"><b>${late.length} new lead${late.length===1?'':'s'} not called within ${VA_MIN} minutes:</b> ${esc(late.slice(0,5).map(c=>c.name).join(', '))}${late.length>5?' and '+(late.length-5)+' more':''}</div>`:'')+(un.length?`<div class="ralert"><b>${un.length} quote visit${un.length===1?'':'s'} tomorrow not confirmed:</b> ${esc(un.slice(0,5).map(b=>cName(b.contactId)+' '+t12(b.time)).join(', '))}</div>`:''))}
  if(te&&TECH&&!VA()){const me=meT();if(SALES()){const un=unconfVisits().filter(b=>(b.techs||[]).includes(me?.id));te.innerHTML=un.length?`<div class="ralert"><b>${un.length} of your quote visit${un.length===1?'':'s'} tomorrow ${un.length===1?'is':'are'} not confirmed:</b> ${esc(un.map(b=>cName(b.contactId)+' '+t12(b.time)).join(', '))}</div>`:''}
    else te.innerHTML=`<div class="rtiles">${aheadTile()}</div>`}}

let hP='month';
function hRange(p,back){const d=new Date(),y=d.getFullYear(),m=d.getMonth(),ym=(Y,M)=>[ymd(new Date(Y,M,1)),ymd(new Date(Y,M+1,0))];
  if(p==='week'){const st=addD(empWkStart(d),back?-7:0);return [ymd(st),ymd(addD(st,6))]}
  if(p==='month')return ym(y,m-(back?1:0));if(p==='last')return ym(y,m-1-(back?1:0));return [(y-(back?1:0))+'-01-01',(y-(back?1:0))+'-12-31']}
function hCalc(f,t){const inD=k=>!!k&&k>=f&&k<=t,inT=ts=>!!ts&&inD(sydDate(ts)),days=Math.round((parse(t)-parse(f))/DAYMS)+1,avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null,div=(a,b)=>b?a/b:null;
  const C=new Map(S.contacts.map(c=>[c.id,c])),jobs=S.bookings.filter(b=>!b.visit&&b.status!=='cancelled'&&C.has(b.contactId));
  const firstJob=new Map();for(const b of jobs){const x=firstJob.get(b.contactId);if(!x||(b.created||0)<(x.created||0))firstJob.set(b.contactId,b)}
  const won=[...firstJob.values()].filter(b=>inT(b.created)),leads=S.contacts.filter(c=>inT(c.created)&&c.source!=='repeat');
  const AS=S.settings.adSpend||{},spendOf=src=>{let tot=0;for(const mk in AS){const Y=+mk.slice(0,4),M=+mk.slice(5,7),a=mk+'-01',b=ymd(new Date(Y,M,0)),dim=new Date(Y,M,0).getDate(),s0=a>f?a:f,e0=b<t?b:t;if(e0<s0)continue;const ov=Math.round((parse(e0)-parse(s0))/DAYMS)+1;for(const k in AS[mk])if(!src||k===src)tot+=(+AS[mk][k]||0)*ov/dim}return tot};
  const spend=spendOf(),cac=spend&&won.length?spend/won.length:null;
  const parts=j=>j.groupId?S.bookings.filter(b=>b.groupId===j.groupId):[j],hrsOf=j=>parts(j).reduce((a,b)=>a+(+b.completion?.hours||0),0);
  const costOf=j=>{let tot=0;for(const b of parts(j)){const ids=b.techs||[],h=+b.completion?.hours||0;if(!ids.length||!h||ids.some(id=>!rateOf(id)))return null;tot+=h*ids.reduce((a,id)=>a+rateOf(id),0)+(+((PRIV().jobCost||{})[b.id])||0)}return tot};
  const gpOf=j=>{const c=costOf(j);return c===null?null:exGst({items:itemsOf(j).length?itemsOf(j):itemsOf(parts(j).find(b=>itemsOf(b).length)||j)})-c};
  const doneAll=jobs.filter(j=>j.status==='done'&&lastPart(j)),doneJ=doneAll.filter(j=>inD(j.date)),gps=doneJ.map(gpOf),gpKnown=gps.filter(x=>x!==null);
  const gp30=won.map(b=>{const lim=addDays(b.date||sydDate(b.created),30),l=doneAll.filter(j=>j.contactId===b.contactId&&j.date<=lim).map(gpOf);return l.length&&!l.includes(null)?l.reduce((x,y)=>x+y,0):null}).filter(x=>x!==null);
  const paidBy=new Map();for(const i of S.invoices)if(i.status==='paid')paidBy.set(i.contactId,(paidBy.get(i.contactId)||0)+exGst(i));
  const ltvRev=avg([...paidBy.values()]);const gpBy=new Map();let gpAll=true;for(const j of doneAll){const g=gpOf(j);if(g===null){gpAll=false;break}gpBy.set(j.contactId,(gpBy.get(j.contactId)||0)+g)}const ltvGp=gpAll&&gpBy.size?avg([...gpBy.values()]):null;
  const t0=today(),y1=addDays(t0,365),plansA=S.plans.filter(p=>p.active!==false&&C.has(p.contactId)),mrr=plansA.reduce((a,p)=>a+(+p.price||0)*S.bookings.filter(b=>b.planId===p.id&&activeJ(b)&&b.date>=t0&&b.date<=y1).length/12,0);
  const bySrc={},byCol={green:0,yellow:0,red:0,none:0};const byAd={};for(const c of leads){const k=srcOf(c)||'unknown';if(k==='facebook'&&c.srcInfo){const n=c.srcInfo.first.ad||'';const a=byAd[n]=byAd[n]||{n:0,g:0,w:0};a.n++;if(c.score==='green')a.g++;if(firstJob.has(c.id))a.w++}bySrc[k]=(bySrc[k]||0)+1;byCol[c.score||'none']=(byCol[c.score||'none']||0)+1}
  const visitsOf=new Set(S.bookings.filter(b=>b.visit).map(b=>b.contactId)),booked=leads.filter(c=>visitsOf.has(c.id)).length;
  const vs=S.bookings.filter(b=>b.visit&&inD(b.date)),shown=vs.filter(b=>b.status==='done').length,nosh=vs.filter(b=>b.status==='noshow').length;
  const qs=S.quotes.filter(q=>q.status&&q.status!=='draft'&&inT(q.sentAt||q.created)&&C.has(q.contactId)),wonQ=q=>q.status==='approved'||q.status==='converted'||jobs.some(j=>j.contactId===q.contactId&&(j.created||0)>=(q.sentAt||q.created||0));
  const who=q=>{const m=tById(q.by);if(m)return m.name;const v=S.bookings.filter(b=>b.visit&&b.contactId===q.contactId).sort((a,b)=>(b.created||0)-(a.created||0))[0];return tById((v?.techs||[])[0])?.name||'Not recorded'};
  const closeBy={};for(const q of qs){const n=who(q);closeBy[n]=closeBy[n]||{n:0,w:0};closeBy[n].n++;if(wonQ(q))closeBy[n].w++}
  const planOf=cid=>S.plans.find(p=>p.contactId===cid),wonPlan=won.filter(b=>planOf(b.contactId)),planNames={};for(const b of wonPlan){const n=planOf(b.contactId).name||'Plan';planNames[n]=(planNames[n]||0)+1}
  const waiting=S.quotes.filter(q=>q.status==='sent'&&C.has(q.contactId)),old=waiting.filter(q=>Date.now()-(q.sentAt||q.created||0)>7*DAYMS);
  const revJobs=doneJ.reduce((a,j)=>a+jobVal(j),0),crewDays=new Set(jobs.filter(j=>j.status==='done'&&inD(j.date)).map(j=>(jobUnits(j)[0]?.name||'?')+'|'+j.date)).size;
  const reb=doneJ.filter(j=>j.completion?.rebook),rebY=reb.filter(j=>j.completion.rebook==='yes').length;
  const back=new Set();for(const j of jobs)if(inT(j.created)&&jobs.some(x=>x.contactId===j.contactId&&x.status==='done'&&(x.completed||0)<(j.created||0))&&S.acts.some(a=>a.contactId===j.contactId&&a.type==='stage'&&a.ts<j.created&&/Seasonal nurture|Lost/.test(a.text||'')))back.add(j.contactId);
  const rv=S.reviews.filter(r=>inD(r.date)),teams={};for(const j of jobs.filter(j=>j.status==='done'&&inD(j.date)&&lastPart(j))){const n=jobUnits(j)[0]?.name||'Unassigned';teams[n]=(teams[n]||0)+1}
  const qa=doneJ.filter(j=>+j.estimate?.result?.totalTime>0&&hrsOf(j)>0),qH=qa.reduce((a,j)=>a+ +j.estimate.result.totalTime,0),aH=qa.reduce((a,j)=>a+hrsOf(j),0);
  const sp=leadSpeed(f,t),calls=S.acts.filter(a=>a.type==='call'&&a.res&&inT(a.ts)),reached=calls.filter(a=>REACHED.includes(a.res)).length,vaBooked=calls.filter(a=>a.res==='booked').length+S.bookings.filter(b=>b.selfBooked&&inT(b.created)).length;
  let tsN=0,tsOk=0;for(let w=empWkStart(parse(f));ymd(w)<=t;w=addD(w,7)){const fri=ymd(addD(w,4));if(!inD(fri)||fri>=t0)continue;const due=sydTs(fri,'23:59');for(const m of LT()){tsN++;const sb=subOf(m.id,ymd(w));if(sb&&(sb.submittedAt||0)<=due)tsOk++}}
  return {days,leads:leads.length,won:won.length,spend,cac,gp30:avg(gp30),gp30n:gp30.length,ltvRev,ltvGp,plans:plansA.length,mrr,bySrc,byAd,byCol,spendOf,
    bookRate:div(booked,leads.length),showRate:div(shown,shown+nosh),shown,nosh,closeRate:div(qs.filter(wonQ).length,qs.length),qn:qs.length,closeBy,avgQuote:avg(qs.map(totalOf)),avgJob:avg(doneJ.map(jobVal)),
    planPct:div(wonPlan.length,won.length),planNames,waiting:waiting.length,old:old.length,waitVal:waiting.reduce((a,q)=>a+totalOf(q),0),rev:revIn(f,t),gpAvg:avg(gpKnown),gpMiss:gps.length-gpKnown.length,jobsDone:doneJ.length,
    perCrewDay:div(revJobs,crewDays),crewDays,cancels:S.plans.filter(p=>p.active===false&&inT(p.cancelledAt)).length,rebPct:div(rebY,reb.length),rebN:reb.length,back:back.size,
    rvN:rv.length,rvAvg:avg(rv.map(r=>+r.stars||0)),teams,qH,aH,qaN:qa.length,speed:sp.avg,ooh:sp.ooh,contactRate:div(reached,calls.length),calls:calls.length,vaBookRate:div(vaBooked,leads.length),tsPct:div(tsOk,tsN),tsN}}
function rHealth(){if(TECH)return;const [f,t]=hRange(hP),[pf,pt]=hRange(hP,true),H=hCalc(f,t),P=hCalc(pf,pt);
  $('h-per').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.hp===hP));
  const fd=k=>parse(k).toLocaleDateString('en-AU',{day:'numeric',month:'short',year:'numeric'});$('h-range').textContent=`${fd(f)} to ${fd(t)}, compared with ${fd(pf)} to ${fd(pt)}.`;
  const pc=v=>v===null?'–':Math.round(v*100)+'%',mo=v=>v===null?'–':m0(Math.round(v)),nu=v=>v===null?'–':(Math.round(v*10)/10)+'',x2=v=>v===null?'–':(Math.round(v*10)/10)+'×';
  const dl=(a,b,kind)=>{if(a===null||b===null||a===undefined||b===undefined)return 'no earlier figure to compare';if(kind==='pc'){const d=Math.round((a-b)*100);return d===0?'same as the previous period':(d>0?'up ':'down ')+Math.abs(d)+' points on the previous period'}if(!b)return a?'up from 0 in the previous period':'same as the previous period';const d=Math.round((a-b)/Math.abs(b)*100);return d===0?'same as the previous period':(d>0?'up ':'down ')+Math.abs(d)+'% on the previous period'};
  const row=(l,v,sub)=>`<div class="hrow"><span>${esc(l)}${sub?`<em>${esc(sub)}</em>`:''}</span><b>${esc(v)}</b></div>`,miss=x=>`<div class="hmiss"><b>Needs data:</b> ${esc(x)}</div>`,sec=(h,body)=>`<div class="hsec"><h3>${esc(h)}</h3>${body}</div>`;
  const noRates=LT().filter(m=>m.role!=='va'&&!isRep(m)&&!rateOf(m.id)).length,ltv=H.ltvGp??H.ltvRev,r30=H.gp30!==null&&H.cac?H.gp30/H.cac:null,rl=ltv!==null&&H.cac?ltv/H.cac:null;
  const key=(l,v,sub,cls)=>`<div class="hkey ${cls||''}"><small>${esc(l)}</small><b>${esc(v)}</b><span>${esc(sub)}</span></div>`;
  let h=`<div class="hkeys">`+key('Cost to get a client (CAC)',mo(H.cac),H.cac===null?(H.spend?'No new clients won in this period':'Enter ad spend below to see this'):`${m0(Math.round(H.spend))} ad spend ÷ ${H.won} new client${H.won===1?'':'s'} · ${dl(H.cac,P.cac)}`)
    +key('30-day gross profit per new client ÷ CAC',x2(r30),r30===null?(noRates?'Needs hourly costs for your team (below)':'Needs ad spend and finished jobs for new clients'):`${mo(H.gp30)} profit in the first 30 days · target 2× or more`,r30===null?'':r30>=2?'ok':'bad')
    +key('Lifetime value ÷ CAC',rl===null?'–':(Math.round(rl*10)/10)+' : 1',rl===null?'Needs ad spend and paid invoices':`${mo(ltv)} per client so far${H.ltvGp===null?' (revenue, not profit, until costs are entered)':' (gross profit)'} · target 3 : 1 or more`,rl===null?'':rl>=3?'ok':'bad')
    +key('Active maintenance plans',H.plans+'',`${mo(H.mrr)} a month in booked plan visits`)+`</div>`;
  const SL={...SRC,unknown:'Source not recorded'},srcRows=Object.entries(H.bySrc).sort((a,b)=>b[1]-a[1]).map(([k,n])=>{const sp=H.spendOf(k);return `<tr><td>${esc(SL[k]||k)}</td><td class="r">${n}</td><td class="r">${sp?m0(Math.round(sp)):'–'}</td><td class="r">${sp&&n?m0(Math.round(sp/n)):'–'}</td></tr>`}).join('');
  h+=sec('Leads and sales',row('New leads',H.leads+'',dl(H.leads,P.leads))
    +(srcRows?`<table class="htbl"><thead><tr><th>Source</th><th class="r">Leads</th><th class="r">Ad spend</th><th class="r">Cost per lead</th></tr></thead><tbody>${srcRows}</tbody></table>`:'')
    +(Object.keys(H.byAd).length?`<table class="htbl"><thead><tr><th>Meta ad</th><th class="r">Leads</th><th class="r">Green</th><th class="r">Became clients</th></tr></thead><tbody>${Object.entries(H.byAd).sort((a,b)=>b[1].n-a[1].n).map(([k,a])=>`<tr><td>${esc(k||'Ad name not passed on')}</td><td class="r">${a.n}</td><td class="r">${a.g}</td><td class="r">${a.w}</td></tr>`).join('')}</tbody></table>`:'')
    +miss('Cost per lead by individual ad. The leads above show which Meta ad they came from, but what each ad cost stays in Meta Ads Manager until Facebook is connected.')
    +row('Leads by colour',`Green ${H.byCol.green} · Yellow ${H.byCol.yellow} · Red ${H.byCol.red} · None ${H.byCol.none}`)
    +row('Booking rate',pc(H.bookRate),'Leads that booked a quote visit · '+dl(H.bookRate,P.bookRate,'pc'))
    +row('Show rate',pc(H.showRate),`${H.shown} quote visits went ahead, ${H.nosh} no-shows · `+dl(H.showRate,P.showRate,'pc'))
    +row('Close rate',pc(H.closeRate),`${H.qn} quote${H.qn===1?'':'s'} sent · `+dl(H.closeRate,P.closeRate,'pc'))
    +Object.entries(H.closeBy).map(([n,x])=>row('   '+n,pc(x.n?x.w/x.n:null),`${x.w} won of ${x.n} quotes sent`)).join('')
    +row('Average quote value',mo(H.avgQuote),dl(H.avgQuote,P.avgQuote))+row('Average job value',mo(H.avgJob),dl(H.avgJob,P.avgJob))
    +row('New clients choosing a maintenance plan',pc(H.planPct),Object.keys(H.planNames).length?Object.entries(H.planNames).map(([n,c])=>n+' '+c).join(' · '):`${H.won} new client${H.won===1?'':'s'} in this period`)
    +row('Quotes awaiting a decision (now)',H.waiting+'',`${mo(H.waitVal)} in total · ${H.old} older than 7 days`));
  {const d=new Date(),rows=[];for(let i=0;i<12;i++){const a=new Date(d.getFullYear(),d.getMonth()-i,1),k=ymd(a).slice(0,7),ly=ymd(new Date(a.getFullYear()-1,a.getMonth(),1)).slice(0,7),v=revIn(k+'-01',k+'-31'),lv=revIn(ly+'-01',ly+'-31');rows.push(`<tr><td>${esc(a.toLocaleDateString('en-AU',{month:'long',year:'numeric'}))}</td><td class="r">${m0(Math.round(v))}</td><td class="r">${lv?m0(Math.round(lv)):'–'}</td></tr>`)}
   h+=sec('Money',row('Revenue (paid invoices)',mo(H.rev),dl(H.rev,P.rev))
    +row('Gross profit per job',mo(H.gpAvg),H.gpAvg===null?`${H.jobsDone} job${H.jobsDone===1?'':'s'} finished`:`${H.jobsDone-H.gpMiss} of ${H.jobsDone} finished jobs have costs · `+dl(H.gpAvg,P.gpAvg))
    +(noRates||H.gpMiss?miss(`Gross profit needs what each person costs per hour${noRates?' ('+noRates+' not entered yet, see “Numbers you enter” below)':''}. Tip fees and other costs go on each job. Jobs finished without hours or costs are left out.`):'')
    +row('Revenue per crew-day',mo(H.perCrewDay),`${H.crewDays} crew-day${H.crewDays===1?'':'s'} worked · `+dl(H.perCrewDay,P.perCrewDay))
    +row('Lifetime value per client',mo(ltv),H.ltvGp===null?'Revenue before GST per paying client so far':'Gross profit per client so far')
    +`<table class="htbl" style="margin-top:8px"><thead><tr><th>Month</th><th class="r">Revenue</th><th class="r">Same month last year</th></tr></thead><tbody>${rows.join('')}</tbody></table>`
    +miss('Same month last year is blank until the CRM holds a year of paid invoices.'))}
  h+=sec('Retention',row('Maintenance plan cancellations',H.cancels+'',dl(H.cancels,P.cancels))
    +row('Finished jobs with the next visit booked before the crew left',pc(H.rebPct),H.rebN?`${H.rebN} job${H.rebN===1?'':'s'} answered`:'Crews are now asked this when they finish a job')
    +row('Past clients won back',H.back+'','Past clients in Seasonal nurture or Lost who booked again')
    +row('New Google reviews logged',H.rvN+'',(H.rvAvg===null?'':'Average '+nu(H.rvAvg)+' stars · ')+dl(H.rvN,P.rvN))
    +row('Overall Google rating',S.settings.gRating?S.settings.gRating+' stars':'–','Entered by hand until Google is connected')
    +miss('Plan cancellations are counted from today on; earlier ones had no date saved.'));
  const wk=Math.max(1,H.days/7);
  h+=sec('Team',(Object.keys(H.teams).length?Object.entries(H.teams).map(([n,c])=>row('Jobs completed: '+n,c+'',(Math.round(c/wk*10)/10)+' a week')).join(''):row('Jobs completed per team','0'))
    +row('Quoted vs actual hours',H.qaN?`${nu(H.qH)} h quoted · ${nu(H.aH)} h actual`:'–',H.qaN?(H.aH>H.qH?Math.round((H.aH/H.qH-1)*100)+'% over':Math.round((1-H.aH/H.qH)*100)+'% under or on time')+` across ${H.qaN} job${H.qaN===1?'':'s'}`:'Needs finished jobs that came from a calculator quote')
    +row('VA: speed to lead',fmtMin(H.speed),'Average, counting VA hours only'+(H.ooh?' · '+H.ooh+' leads arrived out of hours':''))
    +row('VA: contact rate',pc(H.contactRate),`${H.calls} call${H.calls===1?'':'s'} made · `+dl(H.contactRate,P.contactRate,'pc'))
    +row('VA: booking rate',pc(H.vaBookRate),'Quote visits booked by phone or online ÷ new leads')
    +row('VA: show rate',pc(H.showRate),`${H.shown} went ahead, ${H.nosh} no-shows`)
    +row('Timesheets submitted on time',pc(H.tsPct),H.tsN?`By midnight Friday, ${H.tsN} due`:'No finished weeks in this period'));
  setHTML($('h-body'),h);
  if(!$('h-in').dataset.filled||$('h-in').dataset.filled!==hKey()){hFill()}}
const hKey=()=>JSON.stringify([S.settings.revTarget,S.settings.gRating,S.settings.adSpend,PRIV().rates,LT().map(m=>m.id)]);
const AD_SRC=['facebook','instagram','google','gads','flyers','other'];
function hFill(){if(document.activeElement&&document.activeElement.closest('#h-in'))return;$('h-in').dataset.filled=hKey();$('h-target').value=S.settings.revTarget||'';$('h-rating').value=S.settings.gRating||'';if(!$('h-mon').value)$('h-mon').value=today().slice(0,7);
  const A=(S.settings.adSpend||{})[$('h-mon').value]||{};$('h-spend').innerHTML=AD_SRC.filter(k=>k!=='instagram'||Object.values(S.settings.adSpend||{}).some(m=>+m?.instagram>0)).map(k=>`<div><label for="h-sp-${k}">${esc(SRC[k]||k)}</label><input id="h-sp-${k}" data-sp="${k}" type="number" min="0" step="1" inputmode="numeric" value="${esc(A[k]??'')}"></div>`).join('');
  $('h-rates').innerHTML=LT().filter(m=>m.role!=='va').map(m=>`<div><label for="h-rt-${esc(m.id)}">${esc(m.name)}</label><input id="h-rt-${esc(m.id)}" data-rt="${esc(m.id)}" type="number" min="0" step="any" inputmode="decimal" value="${esc((PRIV().rates||{})[m.id]??'')}"></div>`).join('')||'<p class="note" style="color:#17241a">Add employees first.</p>'}
$('h-mon').addEventListener('change',()=>{const A=(S.settings.adSpend||{})[$('h-mon').value]||{};$('h-spend').querySelectorAll('[data-sp]').forEach(i=>{i.value=A[i.dataset.sp]??''})});
$('h-save').addEventListener('click',async()=>{if(TECH)return;const mk=$('h-mon').value||today().slice(0,7),sp={};$('h-spend').querySelectorAll('[data-sp]').forEach(i=>{if(+i.value>0)sp[i.dataset.sp]=+i.value});
  const rates={...(PRIV().rates||{})};$('h-rates').querySelectorAll('[data-rt]').forEach(i=>{if(+i.value>0)rates[i.dataset.rt]=+i.value;else delete rates[i.dataset.rt]});
  S.settings={...S.settings,revTarget:+$('h-target').value||0,gRating:+$('h-rating').value||0,adSpend:{...(S.settings.adSpend||{}),[mk]:sp}};setFilled=false;await saveSettings();await savePriv({rates});document.activeElement&&document.activeElement.blur();alertBar('Numbers saved');render()});

function rAttn(){const el=$('attn');if(!el)return;const A=attention();
  const G=[['leads','New leads not called within 5 minutes (VA hours)',c=>[`data-oc="${esc(c.id)}"`,c.name,c.phone||'No mobile'],1],
    ['unconf','Quote visits tomorrow not confirmed',b=>[`data-rec="job:${esc(b.id)}"`,cName(b.contactId),t12(b.time)+' · '+(techNames(b)[0]||'No rep assigned')],1],
    ['toinv','Jobs finished with no invoice sent',b=>[`data-rec="job:${esc(b.id)}"`,cName(b.contactId),(b.service||'Job')+' · '+fdate(b.date)],1],
    ['planlate','Maintenance plan visits overdue',b=>[`data-rec="job:${esc(b.id)}"`,cName(b.contactId),(b.service||'Plan visit')+' · was due '+fdate(b.date)],1],
    ['hd','Harry to decide',c=>[`data-oc="${esc(c.id)}"`,c.name,[suburbOf(c.address),c.notes].filter(Boolean).join(' · ')||'Open to decide']],['late','Jobs and quote visits past their date, not finished',b=>[`data-rec="job:${esc(b.id)}"`,cName(b.contactId),(b.visit?'Quote visit · ':'Job · ')+fdate(b.date)]],
    ['unhappy','Client didn’t approve, or wasn’t home',b=>[`data-rec="job:${esc(b.id)}"`,cName(b.contactId),fdate(b.date)+' · '+(b.completion.approved==='no'?'did not approve':'not home')+' · invoice on hold']],
    ['drafts','Maintenance invoices ready to send',i=>[`data-rec="invoice:${esc(i.id)}"`,cName(i.contactId),ref('invoices',i)+' · '+money(totalOf(i))]],
    ['overdue','Overdue invoices',i=>[`data-rec="invoice:${esc(i.id)}"`,cName(i.contactId),ref('invoices',i)+' · '+money(totalOf(i))+' · due '+fdate(i.due)]],
    ['short','Upcoming jobs with fewer than 2 people',b=>[`data-rec="job:${esc(b.id)}"`,cName(b.contactId),fdate(b.date)+' · '+(techNames(b).join(' & ')||'Unassigned')]]];
  const html=G.filter(g=>A[g[0]].length).map(([k,l,row,hot])=>{const L=A[k];return `<details data-atg="${k}"${hot?' class="hot"':''}${attnOpen.has(k)?' open':''}><summary><b>${L.length}</b>${esc(l)}</summary><ul class="list">${L.slice(0,8).map(x=>{const[at,a,b]=row(x);return `<li><button class="rowbtn" ${at}><div class="grow"><b>${esc(a)}</b><span>${esc(b)}</span></div></button></li>`}).join('')}${L.length>8?`<li class="note" style="padding:10px 12px;color:#4a584d">and ${L.length-8} more</li>`:''}</ul></details>`}).join('');
  el.hidden=!html;el.innerHTML=html?'<h3>Needs attention</h3>'+html:''}
document.addEventListener('toggle',e=>{const d=e.target;if(d?.dataset?.atg){if(d.open)attnOpen.add(d.dataset.atg);else attnOpen.delete(d.dataset.atg)}},true);
async function attnAlerts(){const A=attention(),now=Date.now();
  if(window.aalHost)for(const j of S.bookings.filter(b=>b.planId&&!b.visit&&b.status==='done'&&!b.invoiceId&&!held(b)).slice(0,20))await planInvoice(j.id);
  const names=(l,f)=>l.slice(0,3).map(f).join(', ')+(l.length>3?` and ${l.length-3} more`:'');
  const go=async(list,col,flag,text,nm)=>{const fresh=list.filter(x=>!x[flag]);if(!fresh.length)return;await put('alerts',{ts:now,text:text(fresh.length)+': '+names(fresh,nm),read:false});for(const x of fresh)await patch(col,x.id,{[flag]:now})};
  await go(A.leads,'contacts','alN',n=>`${n} new lead${n===1?' wasn’t':'s weren’t'} called within 5 minutes`,c=>c.name);
  await go(A.late,'bookings','alL',n=>`${n} job${n===1?'':'s'} or quote visit${n===1?'':'s'} passed the booked date without being finished`,b=>cName(b.contactId));
  await go(A.toinv,'bookings','alI',n=>`${n} finished job${n===1?' has':'s have'} no invoice yet`,b=>cName(b.contactId));
  {const od=A.overdue,fresh=od.filter(i=>!i.alW),last=od.reduce((m,i)=>Math.max(m,i.alW||0),0);
   if(od.length&&((fresh.length&&now-last>864e5)||now-last>7*864e5)){const lead=[...fresh,...od.filter(i=>i.alW)];await put('alerts',{ts:now,text:`${od.length} invoice${od.length===1?' is':'s are'} overdue`+(fresh.length&&fresh.length<od.length?` (${fresh.length} new)`:'')+': '+names(lead,i=>cName(i.contactId)+' '+money(totalOf(i))),read:false});for(const i of od)await patch('invoices',i.id,{alW:now})}}
  {const CM=callsOf();for(const c of S.contacts){if(!c.dnd&&!c.cbAt&&stageOf(c)==='new'&&CM.has(c.id)&&leadAge(c)>7){setStage(c.id,'nurture');await put('acts',{type:'note',contactId:c.id,text:'No contact after 7 days of calls – moved to Seasonal nurture',ts:now})}
    else if(c.dnd&&!c.hd&&stageOf(c)==='new'&&leadAge(c)>3){setStage(c.id,'lost');await put('acts',{type:'note',contactId:c.id,text:'Do not disturb lead left in New lead for 3 days – moved to Lost',ts:now})}}}
  for(const m of LT()){const e=m.contract?.end;if(e&&m.alEnd!==e){const d=Math.round((parse(e)-parse(today()))/864e5);if(d>=0&&d<=7){await put('alerts',{ts:now,text:`${m.name}’s ${m.contract.type==='Paid trial'?'paid trial':'contract'} ends on ${fdate(e)}`,read:false,memberId:m.id});await patch('team',m.id,{alEnd:e})}}}}
function rHome(){
  rKpis();rAttn();
  {const st=addD(new Date(),-((new Date().getDay()+6)%7));const days=[...Array(7)].map((_,i)=>ymd(addD(st,i)));const sums=days.map(()=>0);
   for(const inv of S.invoices)if(inv.status==='paid'&&inv.paidAt){const k=ymd(new Date(inv.paidAt)),i=days.indexOf(k);if(i>=0)sums[i]+=totalOf(inv)}
   const mx=Math.max(...sums);$('rev-total').textContent=money(sums.reduce((a,b)=>a+b,0)).replace(/\.00$/,'');
   $('rev-bars').innerHTML=days.map((k,i)=>`<i class="${k===today()?'t':''}" style="height:${mx?Math.max(4,Math.round(sums[i]/mx*100)):4}%" title="${esc(money(sums[i]))}"></i>`).join('')}
  const t=today(),wk=ymd(addD(new Date(),8));
  const td=sortJ(S.bookings.filter(b=>b.date===t));
  $('today-list').innerHTML=td.length?paged('today',td,b=>jobRow(b),25):empty('No visits today',S.contacts.length?'Schedule a job to fill the day.':'Start by adding your first client, then book a job.',S.contacts.length?['job','New job']:['contact','Add first client']);
  const soon=sortJ(S.bookings.filter(b=>b.date>t&&b.date<wk&&activeJ(b)));
  $('soon-list').innerHTML=soon.length?paged('soon',soon,b=>jobRow(b,true),25):empty('Clear week ahead','Jobs for the next 7 days show here.');
  const rec=[...S.acts].sort((a,b)=>b.ts-a.ts).slice(0,8);
  $('recent-list').innerHTML=rec.length?rec.map(aRow).join(''):empty('No activity yet','Leads, quotes, jobs, invoices, calls and texts appear here.');
}
function techChips(){
  const us=schedUnits();
  $('tech-chips').innerHTML=us.length?[{id:'all',name:'Everyone'},...us,{id:'none',name:'Unassigned'}].map(u=>`<button data-tech="${esc(u.id)}" aria-pressed="${F.tech===u.id||(u.ids||[]).includes(F.tech)}">${u.color?`<span class="dot" style="background:${esc(u.color)}"></span>`:''}${esc(u.name)}</button>`).join(''):'';
}
const techMatch=j=>F.tech==='all'||(F.tech==='none'?!(j.techs||[]).length:unitIds(F.tech).some(id=>(j.techs||[]).includes(id)));
function meBar(){const t=meT();$('me-bar').innerHTML=t?`<span class="dot" style="background:${esc(t.color)}"></span><b>${esc(t.name)}’s calendar</b><span class="r">${roleL(t.role)}</span>`:''}
function rSchedule(){if(TECH){const t=meT();F.tech=t?t.id:'all';meBar();tsNag('ts-nag')}roleTiles();
  if(!wkStart){const d=new Date();wkStart=addD(d,-((d.getDay()+6)%7))}
  const t=today();const days=[...Array(7)].map((_,i)=>addD(wkStart,i));
  techChips();
  $('wk-title').textContent=days[0].toLocaleDateString('en-AU',{day:'numeric',month:'short'})+' – '+days[6].toLocaleDateString('en-AU',{day:'numeric',month:'short',year:'numeric'});
  $('week').innerHTML=days.map(d=>{const k=ymd(d),n=S.bookings.filter(b=>b.date===k&&activeJ(b)&&techMatch(b)).length;
    return `<button data-day="${k}" aria-pressed="${k===selDay}" class="${k===t?'now':''}"><span>${d.toLocaleDateString('en-AU',{weekday:'short'})}</span><b>${d.getDate()}</b><i>${n||''}</i></button>`}).join('');
  $('day-title').textContent=parse(selDay).toLocaleDateString('en-AU',{weekday:'long',day:'numeric',month:'long'});
  const list=sortJ(S.bookings.filter(b=>b.date===selDay&&techMatch(b)));
  $('day-list').innerHTML=list.length?list.map(b=>jobRow(b)).join(''):empty('Nothing scheduled','',['job','Book a job this day']);
  const crewOn=schMode!=='list';$('crew').hidden=!crewOn;$('day-card').hidden=crewOn;
  document.querySelectorAll('#sch-mode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===schMode));
  $('week').style.display=schMode==='week'?'none':'';
  if(schMode==='week'){$('day-title').textContent=meT()?'My week':'Team week';rWeek(days)}else if(crewOn)rCrew();
  if(TECH)rMyDay();
  const un=S.bookings.filter(b=>!b.date&&activeJ(b)&&b.status!=='done'&&techMatch(b));
  $('unsched-list').innerHTML=un.length?(unAll?un:un.slice(0,3)).map(b=>jobRow(b)).join(''):empty('All jobs are scheduled','');
  {const m=$('un-more');m.hidden=un.length<=3;m.textContent=unAll?'Show less':'Show all '+un.length;m.setAttribute('aria-expanded',unAll)}
}
function chips(scope){const el=document.querySelector(`.chips[data-scope="${scope}"]`);el.innerHTML=FILTERS[scope].map(([k,l])=>`<button data-f="${k}" data-scope="${scope}" aria-pressed="${F[scope]===k}">${l}</button>`).join('')}
function rRequests(){chips('requests');const f=F.requests;
  const l=S.requests.filter(r=>{const s=r.status||'new';return f==='all'||(f==='facebook'?r.source==='facebook':f==='open'?s==='new'||s==='booked'||s==='quoted':s===f)}).sort((a,b)=>(b.created||0)-(a.created||0));
  $('req-list').innerHTML=l.length?l.map(reqRow).join(''):empty(S.requests.length?'Nothing here':'No leads yet','Log enquiries as they come in. Once Facebook is connected, ad leads land here automatically.',['lead','New lead'])}
function rQuotes(){chips('quotes');const f=F.quotes;
  const me=SALES()?meT():null,mine=q=>!me||q.by===me.id||S.bookings.some(b=>b.visit&&b.contactId===q.contactId&&(b.techs||[]).includes(me.id));
  const l=S.quotes.filter(q=>mine(q)&&(f==='all'||(q.status||'draft')===f)).sort((a,b)=>(b.num||0)-(a.num||0));
  $('quote-list').innerHTML=l.length?paged('quotes',l,quoteRow):empty(S.quotes.length?'Nothing here':'No quotes yet','Price up a job with line items, text it to the client and turn it into a job once approved.',['quote','New quote'])}
function rJobs(){chips('jobs');const f=F.jobs;
  const me=meT();const l=S.bookings.filter(j=>{if(me&&!(j.techs||[]).includes(me.id))return false;const s=j.status||'booked';return f==='all'?true:f==='active'?activeJ(j)&&s!=='done':f==='unscheduled'?!j.date&&activeJ(j)&&s!=='done':f==='toinvoice'?toInvoice(j):s===f});
  sortJ(l);if(f==='done'||f==='all')l.reverse();
  $('job-list').innerHTML=l.length?paged('jobs',l,j=>jobRow(j,true)):empty(S.bookings.length?'Nothing here':'No jobs yet','Schedule work, assign your technicians and track it through to the invoice.',['job','New job'])}
function rInvoices(){chips('invoices');const f=F.invoices;
  const l=S.invoices.filter(i=>{const s=invSt(i);return f==='all'||(f==='owing'?s==='sent'||s==='overdue':s===f)}).sort((a,b)=>(b.num||0)-(a.num||0));
  $('inv-list').innerHTML=l.length?paged('invoices',l,invRow):empty(S.invoices.length?'Nothing here':'No invoices yet','Create one from a completed job, text it to the client and mark it paid.',['invoice','New invoice'])}
function rClients(){chips('clients');
  const q=$('q').value.trim().toLowerCase();
  colChips();const list=S.contacts.filter(c=>colOk(c)&&(F.clients==='all'||c.status===F.clients)&&(!q||[c.name,c.phone,c.email,c.address,c.notes].join(' ').toLowerCase().includes(q))).sort((a,b)=>(a.name||'').localeCompare(b.name||''));
  $('contact-list').innerHTML=list.length?paged('clients',list,cRow):(S.contacts.length?empty('No matches','Try another search or filter.'):empty('No clients yet','Add your clients and leads to quote, book, call and text them.',['contact','Add first client']))}
function rMsgsOld(){const l=[...S.acts].filter(a=>a.type==='call'||a.type==='sms').sort((a,b)=>b.ts-a.ts);
  $('log-list').innerHTML=l.length?l.map(aRow).join(''):empty('No calls or texts logged','Use the call and text buttons on any client or job and they’re recorded here.')}
let setFilled=false;
let MAIL={};
function smsTag(a){if(a.type!=='sms'||a.dir!=='out')return'';const m=a.sms;if(!m)return PH&&PH.cfg&&PH.cfg.on&&a.ts>=(PH.cfg.since||Infinity)&&Date.now()-a.ts<36*3600e3?'<i class="mst wait">Sending…</i>':'';return m.status==='sent'?'<i class="mst ok">✓ Sent to '+esc(m.to||'client')+'</i>':m.status==='retry'?'<i class="mst wait">Trying again…</i>':'<i class="mst bad">Not sent: '+esc(m.error||'unknown problem')+'</i>'}
function mailTag(a){if(a.type!=='email'||a.dir!=='out')return'';const m=a.mail,on=MAIL.mode==='test'||MAIL.mode==='live';
  if(!m)return on&&a.ts>=(MAIL.since||Infinity)&&Date.now()-a.ts<36*3600e3?'<i class="mst wait">Sending…</i>':'';
  const ms=m.missing&&m.missing.length?'<i class="mst bad">Went without: '+esc(m.missing.join(', '))+'. Upload these again in Settings.</i>':'';
  if(m.status==='sent')return'<i class="mst ok">✓ Sent to '+esc(m.to||'client')+'</i>'+ms;
  if(m.status==='test')return'<i class="mst test">Test only: went to '+esc(m.to||'you')+', not the client</i>'+ms;
  if(m.status==='retry')return'<i class="mst wait">Trying again shortly</i>';
  return'<i class="mst bad">Not sent: '+esc(m.error||'unknown problem')+'</i>'}
async function mailBox(){const box=$('mail-box');if(!box)return;if(TECH||!window.aalHost||!db||VA()){box.hidden=true;return}box.hidden=false;
  let st=null;try{const a=await db.doc('settings/mailstat').get();st=a?.exists?a.data():null}catch(e){}
  const ae=document.activeElement;if(!(ae&&box.contains(ae))){$('ml-mode').value=MAIL.mode==='live'||MAIL.mode==='test'?MAIL.mode:'off';$('ml-from').value=MAIL.from||S.settings.email||'';$('ml-test').value=MAIL.testTo||S.settings.email||'';$('ml-reply').value=MAIL.replyTo||''}
  const md=MAIL.mode==='live'?'<b>Live.</b> Clients receive the CRM’s emails.':MAIL.mode==='test'?'<b>Test mode.</b> Every email the CRM sends comes to '+esc(MAIL.testTo||S.settings.email||'your test address')+' instead of the client.':'<b>Off.</b> Emails are only recorded in the CRM. Nothing is really sent.';
  let t=md;const lt=st?.lastTest;
  if(lt)t+='<br>Last test email ('+esc(new Date(lt.at).toLocaleString('en-AU',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}))+'): '+(lt.ok?'<span style="color:#12411c;font-weight:700">sent to '+esc(lt.to||'')+'. Check that inbox.</span>':'<span style="color:#8a1c13;font-weight:700">not sent. '+esc(lt.error||'')+'</span>');
  if(st?.lastError&&MAIL.mode&&MAIL.mode!=='off')t+='<br><span style="color:#8a1c13;font-weight:600">Last problem: '+esc(st.lastError)+'</span>';
  if(MAIL.replyTo){const li=st?.lastIn;t+='<br><b>Replies:</b> come into the CRM Inbox. Only emails from people who aren’t in the CRM are sent on to your email.'+(li?' Last one '+esc(new Date(li.at).toLocaleString('en-AU',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}))+' from '+esc(li.from||'')+(li.kept?'.':' (not added: '+esc(li.why||'')+').'):' None received yet.')}
  else t+='<br><b>Replies:</b> go to your normal email, not the CRM Inbox.';
  setHTML($('ml-st'),t)}
let XR_ACC=null,XR_ST=null,XR_RET=null;try{const q=new URLSearchParams(location.search);if(q.get('xero')){XR_RET={ok:q.get('xero')==='ok',m:(q.get('m')||'').slice(0,300)};history.replaceState(null,'',location.pathname+location.hash)}}catch(e){}
const xrMsg=(t,bad)=>{const m=$('xr-msg');m.hidden=!t;m.textContent=t||'';m.style.color=bad?'#8a1c13':'#12411c';m.style.fontWeight=bad?'600':'400'};
async function xeroBox(){const box=$('xero-box');if(!box)return;const H=window.aalHost;if(TECH||!H||H.role!=='owner'||!H.xero||!db){box.hidden=true;return}box.hidden=false;
  let st=null;try{const a=await db.doc('settings/xero').get();st=a?.exists?a.data():null}catch(e){}XR_ST=st;
  const on=!!(st&&st.connected),need=!!(st&&st.needsReconnect),mapped=!!(st&&st.map&&st.map.sales&&st.map.transfer&&st.map.cash),n=Date.now();
  const ago=t=>{const x=Math.max(0,Math.round((n-t)/1000));return x<90?'just now':x<5400?Math.round(x/60)+' minutes ago':x<172800?Math.round(x/3600)+' hours ago':Math.round(x/86400)+' days ago'};
  let t;if(!on)t='<b>Not connected.</b> Connect to copy clients and invoices into Xero and record payments there.';
  else if(need)t='<b>Xero needs to be connected again.</b> Nothing is being copied until you press Reconnect. Invoices sent in the meantime will go across afterwards.';
  else if(!mapped)t='<b>Connected to '+esc(st.org||'Xero')+'.</b> Choose the three accounts below and save. Nothing is copied until you do.';
  else{t='<b>Connected to '+esc(st.org||'Xero')+'.</b> Invoices are copied when you send them, and payments when you mark them paid.'+(st.lastSync?' Last copied '+ago(st.lastSync)+'.':' Nothing copied yet.')+' '+(st.pushed||0)+' invoice'+((st.pushed||0)===1?'':'s')+' and '+(st.paid||0)+' payment'+((st.paid||0)===1?'':'s')+' so far.';
    if(st.waiting)t+=' '+st.waiting+' waiting.';if(st.problems)t+='<br><span style="color:#8a1c13;font-weight:600">'+st.problems+' invoice'+(st.problems===1?'':'s')+' could not be copied. Open '+(st.problems===1?'it':'them')+' in Payment to see why.</span>'}
  if(on&&st.lastError&&!need)t+='<br><span style="color:#8a1c13;font-weight:600">'+esc(st.lastError)+'</span>';
  if(XR_RET){xrMsg(XR_RET.m||(XR_RET.ok?'Xero is connected.':'Xero was not connected.'),!XR_RET.ok);XR_RET=null}
  setHTML($('xr-st'),t);$('xr-connect').textContent=need?'Reconnect to Xero':on?'Connect a different organisation':'Connect to Xero';$('xr-connect').hidden=on&&!need&&mapped;$('xr-off').hidden=!on;$('xr-sync').hidden=!(on&&!need&&mapped);
  const showMap=on&&!need;$('xr-map').hidden=!showMap;$('xr-save').hidden=!showMap;
  if(showMap&&!XR_ACC&&!box.dataset.loading){box.dataset.loading='1';try{XR_ACC=await H.xero('accounts')}catch(e){xrMsg(e.message||'Couldn’t read your Xero accounts.',true)}delete box.dataset.loading}
  if(showMap&&XR_ACC){const fill=(id,list,cur,what)=>{const el=$(id);if(document.activeElement===el)return;el.innerHTML='<option value="">Choose '+what+'</option>'+list.map(a=>`<option value="${esc(a.id)}">${esc(a.label)}</option>`).join('');el.value=list.some(a=>a.id===cur)?cur:''};
    fill('xr-sales',XR_ACC.sales||[],st.map?.sales,'the sales account');fill('xr-transfer',XR_ACC.money||[],st.map?.transfer,'an account');fill('xr-cash',XR_ACC.money||[],st.map?.cash,'an account')}}
$('xr-connect').addEventListener('click',async()=>{if(locked('xrc',4000))return;xrMsg('Opening Xero…');try{const r=await window.aalHost.xero('start');XR_ACC=null;location.href=r.url}catch(e){xrMsg(e.message||'Couldn’t start the Xero connection.',true)}});
$('xr-save').addEventListener('click',async()=>{if(locked('xrs',2000))return;const v=id=>$(id).value,nm=id=>$(id).selectedOptions[0]?.textContent||'';if(!v('xr-sales')||!v('xr-transfer')||!v('xr-cash')){xrMsg('Choose all three accounts first.',true);return}
  try{await window.aalHost.xero('map',{map:{sales:v('xr-sales'),transfer:v('xr-transfer'),cash:v('xr-cash')},names:{sales:nm('xr-sales'),transfer:nm('xr-transfer'),cash:nm('xr-cash')}});xrMsg('Accounts saved. Invoices you send from now on are copied to Xero.');xeroBox()}catch(e){xrMsg(e.message||'Couldn’t save the accounts.',true)}});
$('xr-sync').addEventListener('click',async()=>{if(locked('xry',5000))return;xrMsg('Copying…');try{const r=await window.aalHost.xero('sync');xrMsg(r.skipped?'Nothing to copy ('+r.skipped+').':'Copied '+(r.invoices||0)+' invoice'+((r.invoices||0)===1?'':'s')+' and '+(r.payments||0)+' payment'+((r.payments||0)===1?'':'s')+'.'+(r.problems?' '+r.problems+' could not be copied.':'')+(r.waiting?' '+r.waiting+' still waiting.':''),!!r.problems);xeroBox()}catch(e){xrMsg(e.message||'Couldn’t copy to Xero.',true)}});
$('xr-off').addEventListener('click',()=>armDel($('xr-off'),async()=>{try{await window.aalHost.xero('disconnect');XR_ACC=null;xrMsg('Xero is disconnected. Nothing more will be copied.');xeroBox()}catch(e){xrMsg(e.message||'Couldn’t disconnect.',true)}}));
/* ---------- results sent to Meta: good leads and won jobs (the server does the sending, this shows it) ---------- */
let METAL=[];const MT_SHARE={email:'email (scrambled)',mobile:'mobile (scrambled)',click:'Facebook’s ad click number',browser:'Facebook’s browser number'};
function metaResults(){const box=$('meta-box');if(!box)return;const H=window.aalHost;if(TECH||!H||H.role!=='owner'||!db){box.hidden=true;return}box.hidden=false;
  const get=id=>db.doc('settings/'+id).get().then(a=>a?.exists?a.data()||{}:{}).catch(()=>({}));
  Promise.all([get('meta'),get('metastat')]).then(([m,st])=>{const mode=m.mode==='live'||m.mode==='test'?m.mode:'off',test=window.AAL_ENV==='staging',sel=$('mt-mode');
    if(document.activeElement!==sel)sel.value=mode;[...sel.options].forEach(o=>{if(o.value==='live')o.disabled=test});
    const when=t=>new Date(t).toLocaleString('en-AU',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
    let t=mode==='live'?'<b>Live.</b> Good leads and won jobs are sent to Meta.':mode==='test'?'<b>Practice.</b> The list below shows what would be sent. Nothing goes to Meta.':'<b>Off.</b> Nothing is shared with Meta.';
    t+='<br>When someone from Facebook or Instagram turns out to be a good lead (green) or books a job, this tells Meta, so your ads can look for more people like them.<br><b>Shared:</b> their email and mobile, scrambled so Meta can only match people it already knows, Facebook’s own click and browser numbers, the date, and the price of a won job. <b>Never shared:</b> their name, address, notes, photos or messages.<br><b>Who:</b> only new website leads from Facebook or Instagram'+(mode==='off'?' from the day it’s switched on':m.since?' since '+esc(when(m.since)):'')+'. Nobody already in the CRM, nobody on Do not disturb, and nobody who asked to be left out (tick it on their client page).';
    if(test)t+='<br><b>This is the test CRM, so it can’t send to Meta.</b>';
    if(st.lastError&&mode==='live')t+='<br><span style="color:#8a1c13;font-weight:600">Last problem: '+esc(st.lastError)+'</span>';
    setHTML($('mt-st'),t);
    const L=[...METAL].filter(x=>x.contactId).sort((a,b)=>(b.done||b.seen||0)-(a.done||a.seen||0)).slice(0,15);
    const word=x=>x.status==='sent'?['Sent '+when(x.done),'#12411c']:x.status==='practice'?['Practice only, not sent. '+when(x.done),'#5a4200']:x.status==='skipped'?['Not sent: '+(x.why||''),'#8a1c13']:x.status==='retry'?['Trying again. '+(x.why||''),'#8a1c13']:[x.why?x.why[0].toUpperCase()+x.why.slice(1):'Waiting until '+when(x.due||(x.seen||0)+18e5)+', in case it changes','#3a463d'];
    setHTML($('mt-list'),mode==='off'&&!L.length?'':'<b>Latest</b>'+(L.length?'<ul style="list-style:none;margin:6px 0 0;padding:0">'+L.map(x=>{const [w,c]=word(x);return `<li style="padding:9px 0;border-top:1px solid #d5dccf;color:#17241a;font-size:14.5px;line-height:1.4"><b>${esc(cName(x.contactId))}</b>: ${x.kind==='won'?'won job'+(x.value>0?', '+money(x.value):''):'good lead'}<br><span style="color:${c};font-weight:600">${esc(w)}</span>${x.shared?`<br><span style="color:#3a463d">${x.status==='sent'?'Shared':'Would share'}: ${esc([...x.shared.map(k=>MT_SHARE[k]||k),...(x.kind==='won'?['price']:[])].join(', '))}</span>`:''}</li>`}).join('')+'</ul>':'<p style="margin:6px 0 0;color:#3a463d">Nothing yet.</p>'))})}
$('mt-save').addEventListener('click',async()=>{const mode=$('mt-mode').value;let m={};try{const a=await db.doc('settings/meta').get();m=a?.exists?a.data()||{}:{}}catch(e){}const was=m.mode==='live'||m.mode==='test'?m.mode:'off';
  if(mode==='live'&&window.AAL_ENV==='staging'){alertBar('The test CRM can’t send to Meta');return}
  if(mode==='live'&&was!=='live'&&!confirm('Start sending good leads and won jobs to Meta? From now on, new Facebook and Instagram leads have their email and mobile shared with Meta, scrambled.'))return;
  const o={...m,mode};if(mode!=='off'&&mode!==was)o.since=Date.now();
  try{await db.doc('settings/meta').set(o);flash(mode==='live'?'Sending to Meta is on':mode==='test'?'Practice mode is on':'Nothing is shared with Meta')}catch(e){flash("Couldn’t save that")}metaResults()});
async function mailSave(){const mode=$('ml-mode').value,from=$('ml-from').value.trim(),testTo=$('ml-test').value.trim(),okA=x=>/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(x);
  const replyTo=$('ml-reply').value.trim();if(replyTo&&!okA(replyTo)){alertBar('That reply address doesn’t look right');return}
  if(mode!=='off'&&!okA(from)){alertBar('Enter the email address to send from');return}
  if(mode==='test'&&!okA(testTo)){alertBar('Enter the address test emails should go to');return}
  const was=MAIL.mode==='live'||MAIL.mode==='test'?MAIL.mode:'off';
  if(mode==='live'&&was!=='live'&&!confirm('Turn on LIVE email? From now on clients will really receive every email the CRM sends, including automatic follow-ups.'))return;
  const o={...MAIL,mode,from,testTo};if(replyTo)o.replyTo=replyTo;else delete o.replyTo;if(mode!=='off'&&mode!==was)o.since=Date.now();
  try{await db.doc('settings/mail').set(o);MAIL=o;flash(mode==='live'?'Live email is on':mode==='test'?'Test mode is on':'Email sending is off')}catch(e){flash('Couldn’t save email settings')}mailBox()}
async function mailTest(){if(locked('mailtest',8000))return;const at=Date.now();try{await db.doc('settings/mailtest').set({at})}catch(e){flash('Couldn’t ask for a test email');return}
  setHTML($('ml-st'),'Sending a test email… this can take up to a minute.');
  for(let i=0;i<24;i++){await new Promise(r=>setTimeout(r,3000));try{const a=await db.doc('settings/mailstat').get();if(a?.exists&&a.data().lastTest?.reqAt===at)break}catch(e){}}
  mailBox()}
async function srvStatus(){const box=$('srv-box');if(!box)return;if(TECH||!window.aalHost||!db){box.hidden=true;return}box.hidden=false;
  let sv=null,lk=null;try{const a=await db.doc('settings/server').get();sv=a?.exists?a.data():null;const b=await db.doc('settings/autolock').get();lk=b?.exists?b.data():null}catch(e){}
  const n=Date.now(),agoS=t=>{const x=Math.max(0,Math.round((n-t)/1000));return x<90?x+' seconds ago':x<5400?Math.round(x/60)+' minutes ago':x<172800?Math.round(x/3600)+' hours ago':Math.round(x/86400)+' days ago'};
  let t;if(sv&&sv.at&&n-sv.at<180000)t='<b>Running on the server, around the clock.</b> Last check '+agoS(sv.at)+'. Reminders and follow-ups go out whether or not anyone has the CRM open.';
  else if(sv&&sv.at)t='<b>The server has stopped checking.</b> Its last check was '+agoS(sv.at)+'. Until it is back, automations only run while your CRM is open.';
  else t='<b>Running on this device only.</b> Automations are checked while your CRM is open. Server automations are not set up yet.';
  if(sv&&sv.lastError&&(!sv.at||(sv.lastErrorAt||0)>sv.at-600000))t+='<br><span style="color:#8a1c13;font-weight:600">Last server problem ('+agoS(sv.lastErrorAt||n)+'): '+esc(sv.lastError)+'</span>';
  try{const k=await db.doc('settings/backup').get(),bk=k?.exists?k.data():null;
    if(bk&&bk.last)t+='<br><b>Backups:</b> last saved '+agoS(bk.at||n)+' ('+(bk.rows||0)+' records, '+(bk.kept||1)+' night'+((bk.kept||1)===1?'':'s')+' kept).';
    else if(sv&&sv.at)t+='<br><b>Backups:</b> none saved yet. The first one is made overnight.';
    if(bk&&bk.last)t+=bk.mailedAt?' A copy was emailed to you '+agoS(bk.mailedAt)+'.':' A copy is emailed to you once a week.';
    if(bk&&bk.mailNote)t+='<br><span style="color:#8a1c13;font-weight:600">'+esc(bk.mailNote)+'</span>';
    if(bk&&bk.ok===false&&bk.error)t+='<br><span style="color:#8a1c13;font-weight:600">Last backup problem: '+esc(bk.error)+'</span>'}catch(e){}
  if(window.aalHost?.version)t+='<br><span style="color:#3a463d">Version: '+esc(window.aalHost.version)+'</span>';
  setHTML($('srv-st'),t)}
window.addEventListener('aal-version',()=>{try{srvStatus()}catch(e){}});
function rSettings(){techWho();srvStatus();mailBox();xeroBox();metaResults();phoneBox();
  const s=S.settings;
  if(!setFilled){$('s-biz').value=s.biz||'';$('s-abn').value=s.abn||'';$('s-bphone').value=s.phone||'';$('s-bemail').value=s.email||'';$('s-baddr').value=s.address||'';$('s-gst').checked=s.gst!==false;$('s-terms').value=s.terms??14;$('s-invstart').value=s.invStart||562;$('s-pay').value=s.payinfo||'';$('s-review').value=s.reviewUrl||'';$('s-web').value=s.website??'https://allaspectslandscape.com.au/';$('s-area').value=s.area??DEF_AREA;$('s-color').value=/^#[0-9a-f]{6}$/i.test(s.color||'')&&!['#3b5bdb','#1a7f4b','#2e8b3a','#14412a','#17241a'].includes(s.color.toLowerCase())?s.color:'#1f3326';setFilled=true}
  $('qdocs').innerHTML=(S.settings.quoteDocs||[]).map((d,i)=>`<li style="display:flex;align-items:center;gap:8px;padding:8px 0;color:#111"><a href="/_blob/${esc(encodeURIComponent(d.id))}" target="_blank" rel="noopener" style="flex:1;color:#111;font-weight:600">📎 ${esc(d.name)}</a><button type="button" class="btn g s" data-qdoc-rm="${i}" style="color:#111">Remove</button></li>`).join('')||'<li class="note" style="color:#333">None yet</li>';
  $('team-list').innerHTML=LT().length?LT().map(t=>`<li><button class="rowbtn" data-team="${esc(t.id)}"><span class="dot" style="background:${esc(t.color)};width:16px;height:16px"></span><div class="grow"><b>${esc(t.name)}</b><span>${roleL(t.role)} · ${esc(t.phone||'No mobile')} · ${(n=>n+(t.role==='sales'?' upcoming quote':' upcoming job')+(n===1?'':'s'))(S.bookings.filter(j=>(j.techs||[]).includes(t.id)&&j.date>=today()&&activeJ(j)&&j.status!=='done'&&(t.role!=='sales'||j.visit)).length)}</span></div></button></li>`).join(''):empty('No technicians yet','Add your team so you can assign and filter jobs.');
  $('svc-list-ui').innerHTML=S.services.length?[...S.services].sort((a,b)=>a.name.localeCompare(b.name)).map(v=>`<li><button class="rowbtn" data-svc="${esc(v.id)}"><div class="grow"><b>${esc(v.name)}</b></div><span class="amt">${money(v.price)}</span></button></li>`).join(''):empty('No saved services','Add what you charge for, like a call-out fee or hourly labour.');
  $('conn-list').innerHTML=CONNS.map(([k,t,d])=>`<li><div class="grow"><b>${t}${S.settings.conn?.[k]?'<span class="tag t-green">Connected</span>':'<span class="tag t-grey">Not connected</span>'}</b><span>${d}</span></div></li>`).join('')+'<li><span class="note" style="margin:0">These switch on once your server is set up. Until then, texts and emails go from whichever phone or email app you use.</span></li>';
  $('tpl-list').innerHTML=tpls().map(t=>`<li><button class="rowbtn" data-tpl="${esc(t.id)}"><div class="grow"><b>${esc(t.name)}</b><span>${esc(t.body)}</span></div></button></li>`).join('');
}
const VIEWS={reps:rReps,ranking:rRanking,health:rHealth,calls:rCalls,timesheet:rTimesheet,employees:rEmployees,pipeline:rPipeline,plans:()=>{rPlans();if(!TECH)rJobs()},home:rHome,inbox:rInbox,schedule:rSchedule,quotes:()=>{rQuotes();if(!TECH)rInvoices()},jobs:()=>{rJobs();if(!TECH)rPlans()},invoices:()=>{rInvoices();if(!TECH)rQuotes()},clients:rClients,marketing:rMarketing,settings:rSettings};
let rsT=0;let pressAt=0,upAt=0,mvAt=0;
addEventListener('pointerdown',()=>{pressAt=Date.now();upAt=0},true);['pointerup','pointercancel'].forEach(t=>addEventListener(t,()=>{pressAt=0;upAt=Date.now()},true));addEventListener('click',()=>{upAt=0},true);
addEventListener('focusin',e=>{if(e.target&&e.target.matches&&e.target.matches('select[data-mv]'))mvAt=Date.now()},true);addEventListener('change',()=>{mvAt=0},true);
/* never rebuild the screen under a finger: wait until the press (and the tap it produces) has finished */
function busy(){const n=Date.now(),el=document.activeElement;return (pressAt&&n-pressAt<5000)||(upAt&&n-upAt<120)||(mvAt&&n-mvAt<8000&&el&&el.tagName==='SELECT'&&el.dataset.mv!==undefined)}
function renderSoon(){if(rsT)return;rsT=setTimeout(function go(){if(busy()){rsT=setTimeout(go,120);return}rsT=0;render()},40)}
function setHTML(el,html){if(el.__h===html)return false;el.innerHTML=html;el.__h=html;return true}
function render(){if(window.__SERVER)return;if(busy()){renderSoon();return}
  salesCls();sweep();stats();rBell();leadPing();tsRemind();setTimeout(runAutos,500);setTimeout(areaUpgrade,800);setTimeout(techTidy,2500);VIEWS[view]();
  if($('d-view').open&&openC)fillView(openC);
  if($('d-rec').open&&recOpen)fillRec();
}

/* ---------- pipeline ---------- */
$('c-source').addEventListener('change',()=>{$('c-refw').hidden=$('c-source').value!=='referral'});
$('r-source').addEventListener('change',()=>{$('r-refw').hidden=$('r-source').value!=='referral'});
const needOf=c=>c?(c.need||(S.requests.filter(r=>r.contactId===c.id&&r.details).sort((a,b)=>(b.created||0)-(a.created||0))[0]?.details)||''):'';
function visitForm(cid){const c=cById(cid),need=needOf(c);jobForm(null,{contactId:cid,service:'Quote visit',notes:need,visit:true,dur:50,date:today()})}
let PIX=null;const plShow={};
function pix(){const m={bookings:new Map(),quotes:new Map(),invoices:new Map()};for(const col in m)for(const x of S[col]){const a=m[col].get(x.contactId);if(a)a.push(x);else m[col].set(x.contactId,[x])}return m}
function latest(col,cid,fn){const src=PIX&&PIX[col]?(PIX[col].get(cid)||[]):S[col].filter(x=>x.contactId===cid);let best=null;for(const x of src)if((!fn||fn(x))&&(!best||(x.created||0)>(best.created||0)))best=x;return best||undefined}
const ptag=(txt,col)=>`<i class="ptg" style="--tc:${col}">${esc(txt)}</i>`;
const pipeQuote=cid=>latest('quotes',cid,q=>q.status==='sent'||q.status==='approved')||latest('quotes',cid,q=>q.status!=='declined'&&q.status!=='draft')||latest('quotes',cid);
function cardInfo(c,st){
  const id=c.id;let sub='',val=null,next=null,tags='';
  const need=needOf(c);
  const onPlan=S.plans.some(p=>p.contactId===id&&p.active!==false);
  const when=j=>j.date?fdate(j.date)+(j.time?' · '+t12(j.time):''):'Not scheduled';
  const techTags=j=>jobUnits(j).map(t=>ptag(t.name,t.color)).join('');
  if(st==='new'){const src=srcOf(c),rb=c.refBy;sub=need||c.notes||'';tags=`<button type="button" class="ptgb" data-src="${esc(id)}" title="Change source" aria-label="Change lead source">`+(src?ptag(SRC[src]+(src==='referral'&&rb?' · '+rb:''),srcCol(src)):ptag('Source unknown','#9CA3AF'))+'</button>'+(rb&&src!=='referral'?ptag('Referred by '+rb,'#4FB849'):'');{const va=LT().find(t=>t.role==='va');if(va)tags+=ptag(va.name,/^#[0-9a-f]{6}$/i.test(va.color||'')?va.color:'#5a6788')}next=['visit','Book quote visit']}
  else if(st==='qbooked'){const v=sortJ(S.bookings.filter(b=>b.contactId===id&&b.visit&&activeJ(b)&&b.status!=='done'))[0]||latest('bookings',id,b=>b.visit);sub=need||c.address||'';if(v){tags=ptag(when(v),'#F08C2E')+techTags(v)}next=['quote','Create quote']}
  else if(st==='quoted'){const q=pipeQuote(id);if(q){sub=(q.title||'Quote')+' · '+ref('quotes',q)+(q.status==='approved'?' · approved':'');val=totalOf(q);tags=diffTag(q)}next=['book','Book job']}
  else if(st==='jbooked'){const j=nextVisit(id)||latest('bookings',id,b=>!b.visit&&activeJ(b)&&b.status!=='done');if(j){sub=j.service||'Job';val=jobVal(j)||null;tags=ptag(when(j),'#6366F1')+techTags(j)+(j.planId||onPlan?ptag('Maintenance plan','#4FB849'):'')+diffTag(j)}else if(onPlan)tags=ptag('Maintenance plan','#4FB849');next=['job','View job']}
  else if(st==='jdone'){const j=latest('bookings',id,b=>!b.visit&&b.status==='done');if(j){sub=j.service||'Job';val=jobVal(j)||null;tags=techTags(j)+(j.planId?ptag('Maintenance plan','#4FB849'):'')}next=j&&!j.invoiceId?['invoice','Create invoice']:null}
  else if(st==='invoiced'||st==='paid'){const i=latest('invoices',id,i=>st==='paid'?i.status==='paid':i.status==='sent');if(i){sub=ref('invoices',i)+(st==='paid'?' · paid '+fdate(ymd(new Date(i.paidAt||i.created))):' · due '+fdate(i.due));val=totalOf(i)}next=st==='invoiced'?['paid','Mark paid']:['nurture','Nurture']}
  else if(st==='nurture'){sub=c.address||'';next=['visit','Book quote visit']}
  else if(st==='outside'){sub=need;tags=ptag(suburbOf(c.address)||'Area unknown','#64748B')}
  else {sub=c.address||need;tags=ptag('Do not work for','#DC2626')}
  if(st==='paid'&&onPlan)tags+=ptag('Maintenance plan','#4FB849');
  return{sub,val,next,tags};
}
function rConv(){
  const FUN=['new','qbooked','quoted','jbooked','jdone','invoiced','paid'];
  const lbl=k=>(STAGES.find(x=>x[0]===k)||[k,k])[1];
  const PX=PIX||pix();
  const reach=S.contacts.map(c=>{const id=c.id;let r=Math.max(0,FUN.indexOf(stageOf(c)));
    const bk=PX.bookings.get(id)||[];
    if(bk.some(b=>b.visit))r=Math.max(r,1);
    if((PX.quotes.get(id)||[]).some(q=>q.status&&q.status!=='draft'))r=Math.max(r,2);
    if(bk.some(b=>!b.visit))r=Math.max(r,3);
    if(bk.some(b=>!b.visit&&b.status==='done'))r=Math.max(r,4);
    const iv=PX.invoices.get(id)||[];
    if(iv.some(i=>i.status&&i.status!=='draft'))r=Math.max(r,5);
    if(iv.some(i=>i.status==='paid'))r=Math.max(r,6);
    return r});
  const n=FUN.map((_,i)=>reach.filter(r=>r>=i).length);
  const pct=(a,b)=>b?Math.round(a/b*100)+'%':'–';
  $('pl-conv').innerHTML=FUN.slice(1).map((k,i)=>`<div><span>${esc(lbl(FUN[i]))} → ${esc(lbl(k))}</span><b>${pct(n[i+1],n[i])}</b><small>${n[i+1]} of ${n[i]}</small></div>`).join('')+`<div class="all"><span>${esc(lbl('new'))} → ${esc(lbl('paid'))}</span><b>${pct(n[6],n[0])}</b><small>${n[6]} of ${n[0]}</small></div>`;
}
function dndTag(c){return c.dnd?'<i class="ptg" style="--tc:#DC2626">Do not disturb</i>':''}
function pdfBtns(c){const q=latest('quotes',c.id,q=>q.status!=='declined'),i=latest('invoices',c.id);
  if(!q&&!i)return '';return `<div class="pdfs">${q?`<button type="button" data-pdf="quote:${esc(q.id)}">📄 Quote ${esc(ref('quotes',q))}</button>`:''}${i?`<button type="button" data-pdf="invoice:${esc(i.id)}">📄 Invoice ${esc(ref('invoices',i))}</button>`:''}</div>`}
function rPipeline(){
  const by={};STAGES.forEach(x=>by[x[0]]=[]);
  colChips();for(const c of S.contacts)if(colOk(c))by[stageOf(c)].push(c);
  for(const k in by)by[k].sort((a,b)=>stageAt(b)-stageAt(a));
  const info={};PIX=pix();try{rConv();
  $('pl-sum').innerHTML=STAGES.map(([k,l,col])=>`<button type="button" data-jump="${k}" style="--sc:${col}"><i></i>${esc(l)} <em>${by[k].length}</em></button>`).join('');
  setHTML($('board'),STAGES.map(([k,l,col])=>{
    const lim=plShow[k]||20,hasVal=['quoted','jbooked','jdone','invoiced','paid'].includes(k);if(hasVal)for(const c of by[k])info[c.id]=cardInfo(c,k);
    const left=by[k].length-lim,more=left>0?`<button type="button" class="pmore" data-more="${k}">Show ${Math.min(20,left)} more <small>(${left} not shown)</small></button>`:'';
    const cards=by[k].slice(0,lim).map(c=>{const n=info[c.id]||(info[c.id]=cardInfo(c,k));const d=Math.floor((Date.now()-stageAt(c))/864e5);
      return `<div class="pc" draggable="true" data-pcid="${esc(c.id)}"><button class="rowbtn" data-oc="${esc(c.id)}"><b>${esc(c.name)}${scTag(c)}</b>${c.email?`<span class="pci">${esc(c.email)}</span>`:''}${c.phone?`<span class="pci">${esc(c.phone)}</span>`:''}${c.address?`<span class="pci">${esc(c.address)}</span>`:''}${n.sub&&n.sub!==c.address?`<span>${esc(n.sub)}</span>`:''}</button>${n.tags?`<div class="ptags">${n.tags}</div>`:''}
      <div class="pa">${n.val?`<b class="pv">${money(n.val).replace(/\.00$/,'')}</b>`:''}${n.next?`<button type="button" class="btn ${k==='paid'||k==='nurture'?'g':'p'}" data-pn="${esc(c.id)}" data-step="${n.next[0]}">${esc(n.next[1])}</button>`:''}<select data-mv="${esc(c.id)}" aria-label="Move ${esc(c.name)} to another stage"><option value="" selected disabled hidden>Move</option></select></div>${c.dnd?`<div class="ptags">${dndTag(c)}</div>`:''}${pdfBtns(c)}</div>`}).join('');
    const tot=by[k].reduce((s,c)=>s+(info[c.id]?.val||0),0);
    let extra='';if(k==='outside'&&by[k].length){const ar={};by[k].forEach(c=>{const a=suburbOf(c.address)||'Unknown';ar[a]=(ar[a]||0)+1});extra=`<div class="areas">${Object.entries(ar).sort((a,b)=>b[1]-a[1]).map(([a,n])=>`<span>${esc(a)} <b>${n}</b></span>`).join('')}</div>`}
    if(k==='new'&&by[k].length){const sr={};by[k].forEach(c=>{const s=SRC[srcOf(c)]||'Unknown';sr[s]=(sr[s]||0)+1});extra=`<div class="areas">${Object.entries(sr).sort((a,b)=>b[1]-a[1]).map(([a,n])=>`<span>${esc(a)} <b>${n}</b></span>`).join('')}</div>`}
    const money0=v=>money(v).replace(/\.00$/,'');
    return `<div class="pcol" id="col-${k}" data-col="${k}" style="--sc:${col}"><header><i></i><b>${esc(l)}</b><span>${by[k].length}</span></header>${['quoted','jbooked','jdone','invoiced','paid'].includes(k)?`<div class="ptot">${money0(tot)}<small>total value</small></div>`:''}${extra}<div class="cards">${cards||'<div class="none">No one here</div>'}${more}</div></div>`}).join(''));
  }finally{PIX=null}
}
document.addEventListener('change',e=>{
  const m=e.target.closest('[data-mv]');if(m){if(!m.value)return;setStage(m.dataset.mv,m.value,true);if(!db)render();return}
  if(e.target.id==='v-stage'&&openC){setStage(openC,e.target.value,true);if(!db)render()}
  if(e.target.id==='v-dnd'&&openC){const c=cById(openC);if(c){put('contacts',{...c,dnd:e.target.checked,dndAuto:false});log('note',c.id,'Do not disturb turned '+(e.target.checked?'on':'off'))}if(!db)render()}
});
var unAll=false;
$('un-more').addEventListener('click',()=>{unAll=!unAll;rSchedule()});
const fillMv=e=>{const s=e.target.closest?.('select[data-mv]');if(!s||s.options.length>1)return;const k=s.closest('.pcol')?.dataset.col;for(const x of STAGES)if(x[0]!==k)s.add(new Option(x[1],x[0]))};
['pointerdown','touchstart','mousedown','focusin','keydown'].forEach(t=>$('board').addEventListener(t,fillMv,{capture:true,passive:true}));
$('board').addEventListener('click',e=>{const b=e.target.closest('[data-more]');if(!b)return;const k=b.dataset.more;plShow[k]=(plShow[k]||20)+20;const y=window.scrollY,bx=$('board').scrollLeft;rPipeline();$('board').scrollLeft=bx;window.scrollTo(0,y)});
$('pl-sum').addEventListener('click',e=>{const b=e.target.closest('[data-jump]');if(b)$('col-'+b.dataset.jump)?.scrollIntoView({behavior:'smooth',inline:'start',block:'nearest'})});
let pdfCur=null,pdfUrl=null;
async function viewPdf(kind,id){const col=kind==='invoice'?'invoices':'quotes',r=S[col].find(x=>x.id===id);if(!r)return;
  $('pdf-title').textContent=(kind==='invoice'?'Invoice ':'Estimate ')+ref(col,r);$('pdf-msg').hidden=false;$('pdf-msg').textContent='Making the PDF…';$('pdf-frame').removeAttribute('src');open('d-pdf');
  try{const blob=await estimatePdf(r,kind);pdfCur={blob,name:pdfName(r,kind)};if(pdfUrl)URL.revokeObjectURL(pdfUrl);pdfUrl=URL.createObjectURL(blob);
    try{$('pdf-frame').hidden=true;await drawPdf(blob)}catch(e2){$('pdf-pages').hidden=true;$('pdf-frame').hidden=false;$('pdf-frame').src=pdfUrl}
    $('pdf-msg').hidden=true}
  catch(err){$('pdf-msg').textContent=err.message||String(err)}}
let pdfjsP=null;
function loadPdfjs(){if(window.pdfjsLib)return Promise.resolve();return pdfjsP||(pdfjsP=new Promise((ok,no)=>{const sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';sc.onload=()=>{window.pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';ok()};sc.onerror=()=>{pdfjsP=null;no(new Error('Couldn’t load the PDF viewer.'))};document.head.appendChild(sc)}))}
async function drawPdf(blob){await loadPdfjs();const doc=await window.pdfjsLib.getDocument({data:new Uint8Array(await blob.arrayBuffer())}).promise;const box=$('pdf-pages');box.innerHTML='';box.hidden=false;
  const w=Math.min(860,(box.clientWidth||window.innerWidth)-24),dpr=Math.min(3,window.devicePixelRatio||1);
  for(let i=1;i<=doc.numPages;i++){const pg=await doc.getPage(i),v0=pg.getViewport({scale:1}),v=pg.getViewport({scale:w/v0.width*dpr}),cv=document.createElement('canvas');cv.width=Math.round(v.width);cv.height=Math.round(v.height);box.appendChild(cv);await pg.render({canvasContext:cv.getContext('2d'),viewport:v}).promise}}
$('pdf-close').addEventListener('click',()=>$('d-pdf').close());
$('pdf-dl').addEventListener('click',()=>{if(pdfCur)savePdf(pdfCur.blob,pdfCur.name)});
$('board').addEventListener('click',e=>{const b=e.target.closest('[data-pdf]');if(!b)return;e.stopPropagation();const[k,id]=b.dataset.pdf.split(':');viewPdf(k,id)},true);
$('board').addEventListener('click',async e=>{
  const sb=e.target.closest('[data-src]');if(sb){const sc=cById(sb.dataset.src);if(!sc)return;contactForm(sc);return}
  const b=e.target.closest('[data-pn]');if(!b)return;const cid=b.dataset.pn,c=cById(cid);if(!c)return;
  const step=b.dataset.step,need=needOf(c);
  if(step==='visit')visitForm(cid);
  else if(step==='quote')quoteForm(null,{contactId:cid,title:need.split('\n')[0].slice(0,60)});
  else if(step==='book'){const q=pipeQuote(cid);jobForm(null,q?{contactId:cid,service:q.title,items:q.items,quoteId:q.id,requestId:q.requestId,notes:q.notes,date:''}:{contactId:cid})}
  else if(step==='job'){const j=nextVisit(cid)||latest('bookings',cid,b=>!b.visit);if(j)showRec('job',j.id)}
  else if(step==='invoice'){const j=latest('bookings',cid,b=>!b.visit&&b.status==='done'&&!b.invoiceId);if(j)invoiceForm(null,{contactId:cid,items:itemsOf(j),jobId:j.id})}
  else if(step==='paid'){const i=latest('invoices',cid,i=>i.status==='sent');if(i){await put('invoices',{...i,status:'paid',paidAt:Date.now()});log('invoice',cid,'Invoice '+ref('invoices',i)+' paid – '+money(totalOf(i)))}}
  else if(step==='nurture')setStage(cid,'nurture',true);
  if(!db)render();
});
{let dragId=null;const bd=$('board');
 bd.addEventListener('dragstart',e=>{const c=e.target.closest('.pc');if(!c)return;dragId=c.dataset.pcid;c.classList.add('drag');e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',dragId)});
 bd.addEventListener('dragend',e=>{e.target.closest('.pc')?.classList.remove('drag');bd.querySelectorAll('.over').forEach(x=>x.classList.remove('over'));dragId=null});
 bd.addEventListener('dragover',e=>{const col=e.target.closest('.pcol');if(!col||!dragId)return;e.preventDefault();bd.querySelectorAll('.over').forEach(x=>x!==col&&x.classList.remove('over'));col.classList.add('over')});
 bd.addEventListener('drop',e=>{const col=e.target.closest('.pcol');if(!col||!dragId)return;e.preventDefault();setStage(dragId,col.dataset.col,true);if(!db)render()});
}

/* ---------- employees ---------- */
const empWkStart=d=>{const x=new Date(d);x.setHours(12,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return x};
let empWk=0,empOpen=null;
const tsOf=id=>S.timesheets.filter(t=>t.memberId===id);
const hrsIn=(id,from,to)=>tsOf(id).filter(t=>t.date>=from&&t.date<=to).reduce((a,t)=>a+(+t.hours||0),0);
const fmtH=h=>(Math.round(h*100)/100)+' h';
function rEmployees(){{const w0=addD(empWkStart(new Date()),empWk*7);rPerf(ymd(w0),ymd(addD(w0,6)))}
  const ws=addD(empWkStart(new Date()),empWk*7),we=addD(ws,6),f=ymd(ws),t=ymd(we),fw=x=>x.toLocaleDateString('en-AU',{day:'numeric',month:'short'});
  $('emp-week').innerHTML=`<button type="button" data-ew="-1">‹ Prev</button><button type="button" aria-pressed="true">${esc(fw(ws))} – ${esc(fw(we))}</button><button type="button" data-ew="1">Next ›</button>`;
  if(!S['team'].length){$('emp-list').innerHTML=`<div class="card">${empty('No employees yet','Add your employees to see their teams, contracts and timesheets.')}</div>`;return}
  const groups={};S['team'].forEach(m=>{const k=m.archived?'Archived':(m.crew||'').trim()||'No team yet';(groups[k]=groups[k]||[]).push(m)});
  const rank=k=>k==='Archived'?2:k==='No team yet'?1:0;
  const keys=Object.keys(groups).sort((a,b)=>rank(a)-rank(b)||a.localeCompare(b,undefined,{numeric:true}));
  $('emp-list').innerHTML=keys.map(k=>{const wh=m=>subOf(m.id,f)?.total??hrsIn(m.id,f,t);const ms=groups[k],tot=ms.reduce((a,m)=>a+wh(m),0);
    return `<div class="emp-crew"><h3>${esc(k)}</h3><span>${ms.length} ${ms.length===1?'person':'people'} · ${esc(fmtH(tot))} this week${rank(k)===0&&ms.length<2?' · <b style="color:#b42318">⚠ needs a second person</b>':''}</span></div><div class="emp-grid">${ms.map(m=>{const aw=m.contract?.type?[{title:m.contract.type}]:[];
      return `<button type="button" class="emp" data-emp="${esc(m.id)}"><span class="av2" style="background:${esc(/^#[0-9a-f]{6}$/i.test(m.color||'')?m.color:'#5a6788')};color:${inkOn(/^#[0-9a-f]{6}$/i.test(m.color||'')?m.color:'#5a6788')}">${esc(ini(m.name))}</span><span><b>${esc(m.name)}</b><small>${roleL(m.role)}${m.phone?' · '+esc(m.phone):''}</small>${aw.map(a=>`<span class="awb">📄 ${esc(a.title)}</span>`).join('')}</span><span class="hrs">${esc(fmtH(wh(m)))}<small class="${subOf(m.id,f)?'tsok':'tsno'}">${subOf(m.id,f)?'✓ Submitted':'Not submitted'}</small></span></button>`}).join('')}</div>`}).join('');
}
$('emp-week').addEventListener('click',e=>{const b=e.target.closest('[data-ew]');if(!b)return;empWk+=+b.dataset.ew;rEmployees()});
$('emp-list').addEventListener('click',e=>{const b=e.target.closest('[data-emp]');if(b)empView(b.dataset.emp)});
$('emp-add').addEventListener('click',()=>teamForm());
function empView(id){empOpen=id;$('em-form').hidden=true;fillEmp();$('ct-form').hidden=true;$('ct-view').hidden=false;$('ts-form').hidden=true;open('d-emp')}
const free0=(L,m)=>L.filter(x=>x.role!=='owner'&&(!x.member_id||x.role==='pending'||!x.active)&&x.member_id!==m.id);
async function elInvite(){const m=tById(empOpen),H=window.aalHost,em=$('el-email').value.trim(),b=$('el-invite'),msg=$('el-msg');if(!m||!H||!H.invite)return;if(locked('elinv',4000))return;
  if(!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(em)){msg.textContent='Enter their email address first.';msg.style.color='#8a1c13';return}
  const was=b.textContent;b.disabled=true;b.textContent='Sending…';msg.style.color='#3a463d';
  try{const r=await H.invite(m.id,em);msg.style.color='#12411c';msg.textContent='✓ Email sent to '+r.email+'. They choose their own password from the link.';if(!m.email)await put('team',{...m,email:em})}catch(e){msg.style.color='#8a1c13';msg.textContent=e.message||'Couldn’t send the invite.'}
  b.disabled=false;b.textContent=was;const el=$('el-now');try{const L=await H.logins(),mine=L.find(x=>x.member_id===m.id&&x.role!=='pending'&&x.active);el.textContent=mine?'Login: '+mine.email:'No login yet.';$('el-off').hidden=!mine;if(mine)b.textContent='Email a new password link'}catch(e){}}
async function fillLogin(m){const el=$('emp-login'),H=window.aalHost;if(!H||H.role!=='owner'){el.hidden=true;return}el.hidden=false;$('el-now').textContent='Checking…';
  try{const L=await H.logins(),mine=L.find(x=>x.member_id===m.id&&x.role!=='pending'&&x.active);$('el-now').textContent=mine?'Login: '+mine.email:'No login yet.';$('el-off').hidden=!mine;$('el-invite').textContent=mine?'Email a new password link':'Email them an invite';if(document.activeElement!==$('el-email'))$('el-email').value=mine?.email||m.email||'';$('el-adv').hidden=!free0(L,m).length;
    const free=L.filter(x=>x.role!=='owner'&&(!x.member_id||x.member_id===m.id||x.role==='pending'||!x.active));$('el-pick').innerHTML=free.length?free.map(x=>`<option value="${esc(x.user_id)}"${x.member_id===m.id?' selected':''}>${esc(x.email||x.user_id)}${x.member_id&&x.member_id!==m.id?' (linked to '+esc(tById(x.member_id)?.name||'someone else')+')':''}</option>`).join(''):'<option value="">No unlinked logins</option>';$('el-save').disabled=!free.length}catch(e){$('el-now').textContent='Couldn’t load logins: '+(e.message||e)}}
function fillEmp(){const m=tById(empOpen);if(!m){$('d-emp').close();return}fillLogin(m);
  $('emp-title').textContent=m.name;$('emp-meta').textContent=[roleL(m.role),m.crew?'Team: '+m.crew:'No team yet',m.phone,m.email].filter(Boolean).join(' · ');
  fillCt(m);
  {const l=[...(m.timeOff||[])].sort((a,b)=>b.from.localeCompare(a.from)).slice(0,12);$('to-list').innerHTML=l.length?l.map(x=>`<li style="color:#111"><div class="grow"><b style="color:#111">${esc(fdate(x.from))}${x.to&&x.to!==x.from?' – '+esc(fdate(x.to)):''}</b><span style="color:#333">${esc(x.note||'Time off')}</span></div><button type="button" class="btn g s" data-torm="${esc(x.id)}" style="color:#111">Remove</button></li>`).join(''):'<li class="note" style="padding:12px;color:#333">No time off booked</li>'}
  const ms=S.staffmsgs.filter(x=>x.memberId===m.id).sort((a,b)=>(b.ts||0)-(a.ts||0)).slice(0,10);
  $('em-list').innerHTML=ms.length?ms.map(x=>`<li style="color:#111"><div class="grow"><b style="color:#111">${x.type==='email'?'✉️ Email':'💬 Text'}${x.subject?' · '+esc(x.subject):''}</b><span style="display:block;white-space:pre-wrap;color:#333">${esc(x.text)}</span><span style="display:block;color:#555;font-size:12px;margin-top:2px">${esc(new Date(x.ts).toLocaleString('en-AU',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}))}</span></div></li>`).join(''):'<li class="note" style="padding:12px;color:#333">No messages yet</li>';
  $('em-sms').disabled=!m.phone;$('em-mail').disabled=!m.email;$('em-sms').title=m.phone?'':'Add a mobile number first';$('em-mail').title=m.email?'':'Add an email first';
  const ts=tsOf(m.id).sort((a,b)=>(b.date||'').localeCompare(a.date||'')||(b.created||0)-(a.created||0));
  if(!ts.length){$('ts-items').innerHTML='<p class="note">No hours logged yet. Hours are added automatically when they finish a job.</p>';return}
  const wk={};ts.forEach(t=>{const k=ymd(empWkStart(parse(t.date)));(wk[k]=wk[k]||[]).push(t)});
  $('ts-items').innerHTML=Object.keys(wk).sort().reverse().slice(0,8).map(k=>{const L=wk[k],tot=L.reduce((a,t)=>a+(+t.hours||0),0);
    return `<div class="tsw"><span>Week of ${esc(parse(k).toLocaleDateString('en-AU',{day:'numeric',month:'short'}))}</span><span>${esc(fmtH(tot))}</span></div><ul class="list card">${L.map(t=>`<li><div class="grow"><b>${esc(fdate(t.date))} · ${esc(fmtH(+t.hours||0))}</b><span>${esc(t.jobId?(cName(t.contactId)+' · '+(S.bookings.find(j=>j.id===t.jobId)?.service||'Job')):(t.note||'Other work'))}</span></div><button type="button" class="btn g s" data-tsdel="${esc(t.id)}">Remove</button></li>`).join('')}</ul>`}).join('');
}
$('emp-edit').addEventListener('click',()=>{const m=tById(empOpen);$('d-emp').close();teamForm(m)});
$('to-add').addEventListener('click',()=>{$('to-from').value=today();$('to-to').value='';$('to-note').value='';$('to-form').hidden=false});
$('to-cancel').addEventListener('click',()=>$('to-form').hidden=true);
$('to-save').addEventListener('click',async()=>{const m=tById(empOpen),f=$('to-from').value;if(!m||!f)return;let t=$('to-to').value||f;if(t<f)t=f;
  await put('team',{...m,timeOff:[...(m.timeOff||[]),{id:uid(),from:f,to:t,note:$('to-note').value.trim()}]});$('to-form').hidden=true;
  const hit=S.bookings.filter(b=>b.date&&b.date>=f&&b.date<=t&&activeJ(b)&&b.status!=='done'&&(b.techs||[]).includes(m.id));
  if(hit.length){alertBar(`${m.name} is booked on ${hit.length} job${hit.length===1?'':'s'} in that time. They’re listed under Needs attention on Home.`);await put('alerts',{ts:Date.now(),text:`${m.name} has time off ${fdate(f)}${t!==f?' – '+fdate(t):''} but is booked on ${hit.length} job${hit.length===1?'':'s'}: ${hit.slice(0,3).map(b=>cName(b.contactId)+' '+fdate(b.date)).join(', ')}${hit.length>3?' and more':''}`,read:false,memberId:m.id})}
  fillEmp();if(!db)render()});
$('to-list').addEventListener('click',async e=>{const b=e.target.closest('[data-torm]');const m=tById(empOpen);if(!b||!m)return;await put('team',{...m,timeOff:(m.timeOff||[]).filter(x=>x.id!==b.dataset.torm)});fillEmp();if(!db)render()});
let emType='sms';
function emOpen(t){const m=tById(empOpen);if(!m)return;emType=t;$('em-to').textContent=(t==='email'?'Email to ':'Text to ')+m.name+' · '+(t==='email'?m.email:m.phone);$('em-subw').hidden=t!=='email';$('em-sub').value='';$('em-body').value='';$('em-form').hidden=false;$('em-body').focus()}
$('em-sms').addEventListener('click',()=>emOpen('sms'));$('em-mail').addEventListener('click',()=>emOpen('email'));
$('em-cancel').addEventListener('click',()=>$('em-form').hidden=true);
$('em-send').addEventListener('click',async()=>{const m=tById(empOpen),t=$('em-body').value.trim();if(!m||!t)return;await put('staffmsgs',{memberId:m.id,type:emType,to:emType==='email'?m.email:m.phone,subject:emType==='email'?$('em-sub').value.trim():'',text:t,ts:Date.now()});$('em-form').hidden=true;alertBar((emType==='email'?'Email':'Text')+' sent to '+m.name);fillEmp();if(!db)render()});
let ctFile=null;
function fillCt(m){const c=m.contract||{};const rows=[['Employment type',c.type],['Start date',c.start&&fdate(c.start)],['End date',c.end&&fdate(c.end)],['Pay rate',c.rate?money(+c.rate)+' per hour':''],['Notes',c.notes]].filter(x=>x[1]);
  $('ct-view').innerHTML=(rows.length?rows.map(([k,v])=>`<div style="display:flex;gap:10px;padding:4px 0;color:#111"><span style="min-width:120px;color:#333">${esc(k)}</span><b style="white-space:pre-wrap;color:#111">${esc(v)}</b></div>`).join(''):'<p class="note" style="margin:0;color:#333">No contract details yet. Tap Edit contract.</p>')+(c.file?`<a href="/_blob/${esc(encodeURIComponent(c.file.id))}" target="_blank" rel="noopener" style="display:inline-block;margin-top:8px;color:#111;font-weight:700">📎 ${esc(c.file.name)}</a>`:'')}
$('ct-edit').addEventListener('click',()=>{const c=tById(empOpen)?.contract||{};$('ct-type').value=c.type||'';$('ct-start').value=c.start||'';$('ct-end').value=c.end||'';$('ct-rate').value=c.rate||'';$('ct-notes').value=c.notes||'';ctFile=c.file||null;$('ct-file').innerHTML=ctFile?`📎 ${esc(ctFile.name)}`:'<span class="note" style="color:#333">None uploaded</span>';$('ct-form').hidden=false;$('ct-view').hidden=true});
$('ct-cancel').addEventListener('click',()=>{$('ct-form').hidden=true;$('ct-view').hidden=false});
$('ct-up').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;$('ct-file').textContent='Uploading…';try{const a=await claude.use('assets');const up=await a.upload(new Blob([await f.arrayBuffer()],{type:f.type||'application/pdf'}));ctFile={id:up.id,name:f.name};$('ct-file').textContent='📎 '+f.name}catch(x){$('ct-file').textContent='Couldn’t upload that file'}});
$('ct-save').addEventListener('click',async()=>{const m=tById(empOpen);if(!m)return;await put('team',{...m,contract:{type:$('ct-type').value,start:$('ct-start').value,end:$('ct-end').value,rate:$('ct-rate').value,notes:$('ct-notes').value.trim(),file:ctFile||null}});$('ct-form').hidden=true;$('ct-view').hidden=false;fillEmp();if(!db)render()});
$('ts-add').addEventListener('click',()=>{$('ts-form').hidden=false;$('ts-date').value=today();$('ts-hours').value='';$('ts-note').value=''});
$('el-invite').addEventListener('click',elInvite);
$('el-save').addEventListener('click',async()=>{const m=tById(empOpen),u=$('el-pick').value;if(!m||!u||!window.aalHost)return;const role=['va','sales','crew','trial'].includes(m.role)?m.role:'tech';try{await window.aalHost.link(u,m.id,role);alertBar('Login linked to '+m.name+' as '+roleL(m.role))}catch(e){alertBar('Couldn’t link that login: '+(e.message||e))}fillLogin(m)});
$('el-off').addEventListener('click',async()=>{const m=tById(empOpen);if(!m||!window.aalHost)return;try{await window.aalHost.unlink(m.id);alertBar(m.name+' can no longer sign in')}catch(e){alertBar('Couldn’t remove access: '+(e.message||e))}fillLogin(m)});
$('ts-cancel').addEventListener('click',()=>$('ts-form').hidden=true);
$('ts-save').addEventListener('click',async()=>{const h=+$('ts-hours').value;if(!(h>0)||h>24||!$('ts-date').value)return;await put('timesheets',{memberId:empOpen,date:$('ts-date').value,hours:h,note:$('ts-note').value.trim(),created:Date.now()});$('ts-form').hidden=true;fillEmp();if(!db)render()});
$('d-emp').addEventListener('click',async e=>{const a=e.target.closest('[data-awdel]');if(a){const m=tById(empOpen);const aw=[...(m.awards||[])];aw.splice(+a.dataset.awdel,1);await put('team',{...m,awards:aw});fillEmp();if(!db)render();return}
  const t=e.target.closest('[data-tsdel]');if(t){await del('timesheets',t.dataset.tsdel);S.timesheets=S.timesheets.filter(x=>x.id!==t.dataset.tsdel);fillEmp();if(!db)render()}});

/* ---------- finish job ---------- */
let finJ=null,finFiles=[],finAppr='';
function finishForm(id){const j=S.bookings.find(x=>x.id===id);if(!j)return;if(TECH&&ME&&!(j.techs||[]).includes(ME)){alertBar('Only the team on this job can finish it');return}finJ=j;finFiles=[];finAppr='';$('fin-rebook').value='';$('d-rec').close();
  $('fin-title').textContent='Finish job for '+cName(j.contactId);$('fin-prev').innerHTML='';$('fin-hours').value=j.dur?Math.round(j.dur/15)/4:'';$('fin-notes').value='';$('fin-err').hidden=true;
  $('fin-appr').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));open('d-finish')}
$('fin-photos').addEventListener('change',e=>{for(const f of e.target.files)finFiles.push(f);e.target.value='';$('fin-prev').innerHTML=finFiles.map(f=>`<img src="${esc(URL.createObjectURL(f))}" alt="">`).join('')});
$('fin-appr').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b)return;finAppr=b.dataset.v;$('fin-appr').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))});
$('f-finish').addEventListener('submit',async e=>{e.preventDefault();const j=finJ;if(!j)return;const h=+$('fin-hours').value,err=t=>{$('fin-err').textContent=t;$('fin-err').hidden=false};
  if(!finFiles.length)return err('Add at least one photo of the finished job.');if(!(h>0))return err('Enter how many hours the job took.');if(!finAppr)return err('Choose whether the client approved the work.');
  const btn=$('fin-go');btn.disabled=true;const photos=[];
  try{let a=null;try{a=await claude.use('assets')}catch(x){}
    for(let i=0;i<finFiles.length;i++){err(`Uploading photo ${i+1} of ${finFiles.length}…`);const f=finFiles[i];
      if(a){try{const up=await a.upload(new Blob([await f.arrayBuffer()],{type:f.type||'image/jpeg'}));photos.push({id:up.id,name:f.name})}catch(x){}}}
    if(a&&!photos.length){btn.disabled=false;return err('The photos couldn’t be uploaded. Check your connection and try again.')}
    const by=meT()?.id||'';const techs=(j.techs||[]).length?j.techs:(by?[by]:[]);
    const cur=S.bookings.find(x=>x.id===j.id)||j;
    await put('bookings',{...cur,status:'done',completed:Date.now(),completion:{photos,hours:h,approved:finAppr,rebook:$('fin-rebook').value||undefined,notes:$('fin-notes').value.trim(),by,at:Date.now()}});
    for(const o of S.timesheets.filter(x=>x.jobId===j.id))await del('timesheets',o.id);
    for(const t of techs)await put('timesheets',{memberId:t,date:j.date||today(),hours:h,jobId:j.id,contactId:j.contactId,created:Date.now()});
    log('job',j.contactId,`Job ${ref('bookings',j)} finished – ${h} h, client ${finAppr==='yes'?'approved':finAppr==='no'?'did not approve':'not home'}, ${photos.length} photo${photos.length===1?'':'s'}`);
    if(finAppr!=='yes')await put('alerts',{ts:Date.now(),text:`${cName(j.contactId)} ${finAppr==='no'?'did not approve':'was not home for'} job ${ref('bookings',j)}. The invoice is on hold until you mark it resolved.`,contactId:j.contactId,jobId:j.id,read:false});
    else await planInvoice(j.id);
    $('d-finish').close();alertBar('Job submitted – moved to Job completed');
  }finally{btn.disabled=false}
});
function doneHtml(r){const d=r.completion;if(!d)return '';const A={yes:'✅ Client approved',no:'❌ Client did not approve',away:'Client not home'};
  return `<div class="donebox"><b>Job finished</b><p class="specs" style="margin:4px 0 0">${esc(fmtH(+d.hours||0))} · ${esc(A[d.approved]||'')}${d.by&&tById(d.by)?' · by '+esc(tById(d.by).name):''}</p>${d.notes?`<p style="margin:6px 0 0;white-space:pre-wrap">${esc(d.notes)}</p>`:''}${(d.photos||[]).length?`<div class="ph">${d.photos.map(p=>`<a href="/_blob/${esc(encodeURIComponent(p.id))}" target="_blank" rel="noopener"><img src="/_blob/${esc(encodeURIComponent(p.id))}" alt="Job photo" loading="lazy"></a>`).join('')}</div>`:''}</div>`}

/* ---------- review QR ---------- */
let qrP=null,rvC=null;
function loadQR(){if(window.qrcode)return Promise.resolve();return qrP||(qrP=new Promise((ok,no)=>{const sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';sc.onload=ok;sc.onerror=()=>{qrP=null;no(new Error('Couldn’t load the QR code. Check your connection.'))};document.head.appendChild(sc)}))}
const rvUrl=()=>S.settings.reviewUrl||'https://g.page/r/CS9JCdqLGwjNEAE/review';
async function reviewQR(cid){rvC=cid;const url=rvUrl();{const a=$('rv-sms'),b2=$('rv-email');a.disabled=false;b2.disabled=false;a.textContent=a.dataset.lbl0||(a.dataset.lbl0=a.textContent);b2.textContent=b2.dataset.lbl0||(b2.dataset.lbl0=b2.textContent)}$('rv-qr').innerHTML='';open('d-review');
  const c=cById(cid);$('rv-sms').hidden=!(c?.phone)||!url;$('rv-email').hidden=!(c?.email)||!url;
  if(!url){$('rv-msg').textContent='Add your Google review link in Settings first (Google Business Profile → Ask for reviews → copy link).';return}
  $('rv-msg').textContent=S.settings.biz||'All Aspects Landscapes';
  try{await loadQR();const q=qrcode(0,'M');q.addData(url);q.make();$('rv-qr').innerHTML=q.createSvgTag({cellSize:8,margin:2,scalable:true})}catch(e){$('rv-msg').textContent=e.message}
  log('note',cid,'Review requested (QR code shown)')}
$('rv-sms').addEventListener('click',async()=>{const c=cById(rvC);if(await sendSms(rvC,`Hi ${first(c)}, thanks for choosing ${S.settings.biz||'All Aspects Landscapes'}! We'd love a quick Google review: ${rvUrl()}`)){alertBar('Review link texted to '+c.name);const b=$('rv-sms');b.textContent='✓ Texted';b.disabled=true}});
$('rv-email').addEventListener('click',async()=>{const c=cById(rvC);if(await sendEmail(rvC,`How did we do? – ${S.settings.biz||'All Aspects Landscapes'}`,`Hi ${first(c)},\n\nThanks for choosing us. If you were happy with the job, we'd really appreciate a quick Google review:\n${rvUrl()}`+sig())){alertBar('Review link emailed to '+c.name);const b=$('rv-email');b.textContent='✓ Emailed';b.disabled=true}});

/* ---------- notifications ---------- */
let seenAlerts=null;
function rBell(){const un=S.alerts.filter(a=>!a.read);$('bell-n').hidden=!un.length;$('bell-n').textContent=un.length;
  if(seenAlerts){const fresh=un.filter(a=>!seenAlerts.has(a.id));if(fresh.length)alertBar(fresh[fresh.length-1].text)}
  seenAlerts=new Set(un.map(a=>a.id));if($('d-alerts').open)fillAlerts()}
function fillAlerts(){const L=[...S.alerts].sort((a,b)=>b.ts-a.ts).slice(0,50);
  $('al-list').innerHTML=L.length?L.map(a=>`<li class="${a.read?'':'al-new'}"><button class="rowbtn" data-al="${esc(a.id)}"><div class="grow"><b>${a.read?'':'● '}${esc(a.text)}</b><span>${esc(new Date(a.ts).toLocaleString('en-AU',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}))}</span></div></button></li>`).join(''):'<li class="note" style="padding:12px">No notifications yet</li>'}
$('bell').addEventListener('click',()=>{fillAlerts();open('d-alerts')});
$('al-read').addEventListener('click',async()=>{for(const a of S.alerts.filter(a=>!a.read))await put('alerts',{...a,read:true});fillAlerts();rBell()});
$('al-list').addEventListener('click',async e=>{const b=e.target.closest('[data-al]');if(!b)return;const a=S.alerts.find(x=>x.id===b.dataset.al);if(!a)return;if(!a.read)await put('alerts',{...a,read:true});$('d-alerts').close();if(a.quoteId)showRec('quote',a.quoteId);else if(a.jobId)showRec('job',a.jobId)});
const approveLink=q=>SHORT()?location.origin+'/q?'+encodeURIComponent(q.id):new URL('approve.html?q='+encodeURIComponent(q.id),location.href).href;

/* ---------- tech: my day ---------- */
function rMyDay(){const me=meT();const L=sortJ(S.bookings.filter(b=>b.date===selDay&&activeJ(b)&&(!me||(b.techs||[]).includes(me.id))));
  const mins2=b=>b.time?mins(b.time):420;let h0=6,h1=18;L.forEach(b=>{const st=mins2(b),en=st+(b.dur||60);h0=Math.min(h0,Math.floor(st/60));h1=Math.max(h1,Math.ceil(en/60))});
  const PX=72,tot=L.reduce((a,b)=>a+(b.dur||60),0)/60,hl=h=>(h%12||12)+(h<12?'am':'pm');
  let ev=L.map(b=>{const st=mins2(b),du=b.dur||60,top=(st-h0*60)/60*PX,ht=Math.max(54,du/60*PX-4),c=cById(b.contactId),col=me?.color||'#4FB849',sub=(b.address||c?.address||'').split(',')[0];
    return `<button type="button" class="ev${b.status==='done'?' done':''}${diffOf(b)?' df-'+diffOf(b):''}" data-rec="job:${esc(b.id)}" style="--tc:${esc(/^#[0-9a-f]{6}$/i.test(col)?col:'#4FB849')};top:${top+2}px;height:${ht}px"><span class="tm">${diffTag(b)}${esc(b.time?t12(b.time)+' – '+t12(hm(st+du)):'Any time')}${b.status==='done'?' · ✓ Done':''}</span><b>${esc(cName(b.contactId))}</b><small>${esc([b.visit?'Quote visit':b.planId?'Maintenance plan':(b.service||'Job'),sub].filter(Boolean).join(' · '))}</small></button>`}).join('');
  let now='';if(selDay===today()){const n=new Date(),m=n.getHours()*60+n.getMinutes();if(m>=h0*60&&m<=h1*60)now=`<div class="now" style="top:${(m-h0*60)/60*PX}px"></div>`}
  const hrs=[...Array(h1-h0)].map((_,i)=>h0+i);
  $('myday').innerHTML=`<div class="dayhd"><h3>${esc(parse(selDay).toLocaleDateString('en-AU',{weekday:'long',day:'numeric',month:'long'}))}</h3><span>${L.length?`${L.length} job${L.length===1?'':'s'} · ${Math.round(tot*10)/10} h`:'Nothing booked'}</span></div>
  <div class="tl"><div class="hrs2">${hrs.map(h=>`<div>${hl(h)}</div>`).join('')}</div><div class="lane">${hrs.map(()=>'<div class="ln"></div>').join('')}${now}${ev}${L.length?'':'<div class="free">No jobs this day</div>'}</div></div>`;
}

/* ---------- VA weekly performance: in-shift leads called within 5 minutes ---------- */
const VA_FROM=13*60,VA_TO=17*60,VA_MIN=5,VA_TARGET=90,VA_OK=80,VA_BONUS=20;const vaGrade=p=>p.pct===null?'':p.pct>=VA_TARGET?'gold':p.pct>=VA_OK?'orange':'red';const vaLbl=g=>g==='gold'?'Gold':g==='orange'?'Average, needs work':g==='red'?'Underperforming':'';
function vaPerf(f,t){const CM=callsOf(),rows=[];
  for(const c of S.contacts){const cr=+c.created||0;if(!cr||!c.phone)continue;const k=sydDate(cr);if(k<f||k>t)continue;const wd=parse(k).getDay();if(wd===0||wd===6)continue;const sp=sydParts(cr),m=sp.h*60+sp.m;if(m<VA_FROM||m>=VA_TO-VA_MIN)continue;
    const calls=(CM.get(c.id)||[]).map(a=>a.ts).filter(x=>x>=cr-60000).sort((a,b)=>a-b),first=calls[0]||0;
    if(!first&&(c.dnd||c.score==='red'))continue;if(S.bookings.some(b=>b.contactId===c.id&&b.selfBooked&&Math.abs((b.created||0)-cr)<120000))continue;
    rows.push({c,cr,first,mins:first?Math.max(0,(first-cr)/60000):null,ok:!!first&&first-cr<=VA_MIN*60000})}
  const n=rows.length,ok=rows.filter(r=>r.ok).length,pct=n?Math.round(ok/n*1000)/10:null;
  return {n,ok,pct,earned:pct!==null&&pct>=VA_TARGET,missed:rows.filter(r=>!r.ok).sort((a,b)=>a.cr-b.cr)}}
function vaPerfHtml(f,t){const vas=LT().filter(m=>m.role==='va');if(!vas.length)return '';const p=vaPerf(f,t),ended=t<today();
  const late=r=>r.mins===null?'not called yet':r.mins<90?'called after '+Math.round(r.mins)+' min':'called after '+(r.mins/60).toFixed(1)+' h';
  return `<div class="card perf"><h3>VA performance</h3><p>New leads that arrive during the VA’s shift (Monday to Friday, 1pm to 5pm) should get a call within ${VA_MIN} minutes. ${VA_TARGET}% or more for the week is gold and earns a $${VA_BONUS} bonus. ${VA_OK}% to ${VA_TARGET-1}% is orange: average, needs work. Below ${VA_OK}% is red: underperforming.</p>
    <div class="pfrow ${vaGrade(p)}"><div class="pfh"><b>${esc(vas.map(m=>m.name).join(', '))}</b><span class="pfg">${p.pct===null?'No in-shift leads this week':vaLbl(vaGrade(p))+' · '+(p.earned?(ended?`bonus earned: $${VA_BONUS}`:`on track for the $${VA_BONUS} bonus`):(ended?'no bonus this week':'no bonus so far'))}</span></div>
    <div class="pfn">${p.pct===null?'Nothing to measure yet.':`<b>${p.pct}% called within ${VA_MIN} minutes</b> · ${p.ok} of ${p.n} in-shift lead${p.n===1?'':'s'}`}
    ${p.missed.length?`<small>Missed: ${esc(p.missed.slice(0,8).map(r=>r.c.name+' ('+new Date(r.cr).toLocaleString('en-AU',{timeZone:'Australia/Sydney',weekday:'short',hour:'numeric',minute:'2-digit'})+', '+late(r)+')').join('; '))}${p.missed.length>8?' and '+(p.missed.length-8)+' more':''}</small>`:''}</div></div></div>`}
/* ---------- weekly team performance and review bonus ---------- */
const REV_BONUS=50;
function teamPerf(n,f,t){const ms=teamMembers(n),ids=new Set(ms.map(m=>m.id));
  const jobs=S.bookings.filter(b=>!b.visit&&b.date&&b.date>=f&&b.date<=t&&b.status!=='cancelled'&&b.status!=='noshow'&&(b.techs||[]).some(x=>ids.has(x)));
  const byDay={};for(const j of jobs)(byDay[j.date]=byDay[j.date]||[]).push(j);let work=0,extra=0;
  for(const d in byDay){const l=byDay[d],w=l.reduce((a,j)=>a+(+j.dur||60),0);work+=w;extra+=l.length>1?GAP1+(l.length-2)*GAPN:(w>=DAYMAX?30:0)}
  const subs=ms.map(m=>({m,sub:subOf(m.id,f)})),got=subs.filter(x=>x.sub),actual=got.length?got.reduce((a,x)=>a+(+x.sub.total||0),0)/got.length:null,alloc=(work+extra)/60;
  const pct=actual!==null&&alloc>0?Math.round((actual-alloc)/alloc*1000)/10:null;
  const tots=got.map(x=>+x.sub.total||0),mis=got.length>1&&Math.max(...tots)-Math.min(...tots)>0.01,dd=new Set();
  if(mis)for(const x of got)for(const y of got)for(const k of new Set([...Object.keys(x.sub.days||{}),...Object.keys(y.sub.days||{})]))if(Math.abs((+x.sub.days?.[k]||0)-(+y.sub.days?.[k]||0))>0.01)dd.add(k);
  const misTxt=mis?got.map(x=>x.m.name+' '+fmtH(+x.sub.total||0)).join(', ')+(dd.size?' (different on '+[...dd].sort().map(k=>parse(k).toLocaleDateString('en-AU',{weekday:'short'})).join(', ')+')':''):'';
  return {n,ms,jobs:jobs.length,work:work/60,extra:extra/60,alloc,subs,got:got.length,actual,pct,mis,misTxt,grade:pct===null?'':pct>10?'red':pct>0?'orange':'gold'}}
const perfLbl=p=>p.grade==='red'?`Over by ${p.pct}%: needs fixing`:p.grade==='orange'?`Over by ${p.pct}%: acceptable, needs work`:p.grade==='gold'?(p.pct===0?'On time':`Under by ${Math.abs(p.pct)}%`):'';
const revTeam=txt=>{const x=' '+(txt||'').toLowerCase().replace(/[^a-z]+/g,' ')+' ';let best='',bn=0;for(const n of teamNames()){const c=teamMembers(n).filter(m=>x.includes(' '+String(m.name||'').trim().split(/\s+/)[0].toLowerCase()+' ')).length;if(c>bn){bn=c;best=n}}return best};
const revsIn=(f,t)=>S.reviews.filter(r=>r.date>=f&&r.date<=t).sort((a,b)=>(a.date||'').localeCompare(b.date||''));
function qtrOf(f){const d=parse(f),m0=Math.floor(d.getMonth()/3)*3,qs=new Date(d.getFullYear(),m0,1),qe=new Date(d.getFullYear(),m0+3,0);const mn=x=>x.toLocaleDateString('en-AU',{month:'short'});
  return {from:ymd(qs),to:ymd(qe),label:mn(qs)+' to '+mn(qe)+' '+qe.getFullYear()}}
function qtrWeeks(q){const out=[];let w=empWkStart(parse(q.from));if(ymd(w)<q.from)w=addD(w,7);for(;ymd(w)<=q.to;w=addD(w,7))out.push([ymd(w),ymd(addD(w,6))]);return out}
function rankQtr(n,q){const td=today();let on=0,late=0,miss=0,wait=0,over=0;
  for(const [a,b] of qtrWeeks(q)){if(a>td)break;const p=teamPerf(n,a,b);if(!p.jobs)continue;
    if(p.grade==='gold')on++;else if(p.grade){late++;over+=p.pct}else if(b<td)miss++;else wait++}
  const counted=on+late+miss;return {n,on,late,miss,wait,counted,rate:counted?on/counted:null,over:late?over/late:0,perfect:counted>0&&on===counted}}
function rankBoard(q){const tn=teamNames();
  const ord=tn.map(n=>rankQtr(n,q)).sort((a,b)=>b.on-a.on||(a.late+a.miss)-(b.late+b.miss)||a.over-b.over||a.n.localeCompare(b.n,undefined,{numeric:true}));
  const same=(a,b)=>a.on===b.on&&(a.late+a.miss)===(b.late+b.miss)&&a.over===b.over;let pos=0;ord.forEach((x,i)=>{if(!i||!same(x,ord[i-1]))pos=i+1;x.pos=pos});return ord}
function rankPast(q,n=4){const out=[];let d=parse(q.from);for(let i=0;i<n;i++){d=addD(d,-1);const pq=qtrOf(ymd(d));d=parse(pq.from);const b=rankBoard(pq),w=b.filter(x=>x.pos===1&&x.on>0);if(w.length)out.push({q:pq,w})}return out}
function rankHtml(f,t,mine){const tn=teamNames();if(tn.length<2)return'';const q=qtrOf(f),cur=qtrOf(today()),live=q.from===cur.from,ord=rankBoard(q);
  const ordL=p=>p===1?'1st':p===2?'2nd':p===3?'3rd':p+'th';
  const rows=ord.map(x=>{const cls=x.on>0&&x.pos<=3?' p'+x.pos:'';
    const why=[x.late?x.late+' week'+(x.late===1?'':'s')+' over time':'',x.miss?x.miss+' week'+(x.miss===1?'':'s')+' hours not submitted':'',x.wait?'this week still open':''].filter(Boolean).join(' · ')||(x.counted?'No weeks missed':'No finished weeks with jobs yet');
    return `<li class="${cls.trim()}${mine&&x.n===mine?' me':''}"><span class="rkpos">${x.on>0?ordL(x.pos):'-'}</span><span class="rkteam"><b>${esc(x.n)}${mine&&x.n===mine?' <i>Your team</i>':''}</b><small>${esc(why)}</small></span><span class="rkpts"><b>${x.on}</b><small>gold week${x.on===1?'':'s'}</small></span></li>`}).join('');
  const lead=ord.filter(x=>x.pos===1&&x.on>0).map(x=>x.n),past=rankPast(q);
  const head=live?(lead.length?(lead.length>1?'Tied for the lead: ':'Leading now: ')+esc(lead.join(', ')):'No gold weeks yet this quarter'):(lead.length?(lead.length>1?'Joint winners: ':'Winner: ')+esc(lead.join(', ')):'No winner this quarter');
  return `<div class="card perf rank"><h3>Team ranking: ${esc(q.label)}</h3><p>A team earns a gold week when it finishes the week at or under the hours its jobs were given. Most gold weeks wins the quarter. The count starts again each quarter.</p><div class="rklead">${head}</div><ol class="rkl">${rows}</ol>
    ${past.length?`<div class="rkpast"><b>Past winners</b>${past.map(x=>`<span>${esc(x.q.label)}: <b>${esc(x.w.map(y=>y.n).join(', '))}</b> · ${x.w[0].on} gold week${x.w[0].on===1?'':'s'}</span>`).join('')}</div>`:''}</div>`}
function rPerf(f,t){const el=$('emp-perf');if(!el)return;const tn=teamNames(),revs=revsIn(f,t),five=revs.filter(r=>+r.stars===5);let pot=0;
  const rows=tn.map(n=>{const p=teamPerf(n,f,t),rv=five.filter(r=>r.team===n).length,bonus=rv*REV_BONUS;pot+=bonus;const wait=p.subs.filter(x=>!x.sub).map(x=>x.m.name);
    const badge=p.grade?perfLbl(p):!p.jobs?'No jobs this week':p.got?'':'Waiting on hours';
    return `<div class="pfrow ${p.grade}"><div class="pfh"><b>${esc(n)}</b>${badge?`<span class="pfg">${esc(badge)}</span>`:''}</div>
      <div class="pfn">${p.actual!==null?`<b>Worked ${esc(fmtH(p.actual))}</b>`:'<b>Hours not submitted yet</b>'} · <b>Allocated ${esc(fmtH(p.alloc))}</b>
      <small>${p.got?esc(p.subs.filter(x=>x.sub).map(x=>x.m.name+' '+fmtH(+x.sub.total||0)).join(', '))+(p.got>1?' (team average used)':''):''}${wait.length?(p.got?' · ':'')+'Waiting on '+esc(wait.join(', ')):''}</small>
      ${p.mis?`<div class="pfmis">⚠ Team hours don’t match: ${esc(p.misTxt)}. They should be the same.</div>`:''}
      <small>${p.jobs} job${p.jobs===1?'':'s'}: ${esc(fmtH(p.work))} of job time + ${esc(fmtH(p.extra))} travel and breaks</small></div>
      <div class="pfrev">★ ${rv} five-star review${rv===1?'':'s'}${rv?` · ${money(bonus).replace(/\.00$/,'')} bonus${p.ms.length?' · '+money(bonus/p.ms.length).replace(/\.00$/,'')+' each ('+esc(p.ms.map(m=>String(m.name).split(' ')[0]).join(', '))+')':''}`:''}</div></div>`}).join('');
  const unc=five.filter(r=>!tn.includes(r.team)).length;
  el.innerHTML=tn.length?`<div class="card perf"><h3>Team performance</h3><p>Hours each team submitted against the hours their jobs were given, including travel and breaks. Red is more than 10% over, orange is over by up to 10%, gold is on time or under.</p>${rows}
    <div class="pfrev" style="border-top:0">Review bonuses this week: ${money(pot).replace(/\.00$/,'')} (${five.length} five-star review${five.length===1?'':'s'} at $${REV_BONUS} each${unc?`, ${unc} not credited to a team`:''})</div>
    ${revs.length?`<ul class="pfrevs">${revs.map(r=>`<li><span><b>${'★'.repeat(Math.max(1,Math.min(5,+r.stars||0)))} ${esc(r.name||'Google review')}</b> · ${esc(fdate(r.date))}${r.src==='google'?' · from Google':''}<small style="color:#3a463d">${esc(String(r.text||'').slice(0,400))||'(stars only, no words)'}</small><label style="display:flex;align-items:center;gap:8px;margin-top:6px;font-size:13.5px;color:#17241a;font-weight:600">Team<select data-rvteam="${esc(r.id)}" aria-label="Team credited for this review" style="flex:1;min-width:0;max-width:220px;padding:6px 8px;color:#17241a;background:#fff;border:1px solid ${+r.stars===5&&!tn.includes(r.team)?'#b3261e':'#b9c6b3'};border-radius:8px"><option value="">No team${+r.stars===5&&!tn.includes(r.team)?' – pick one':''}</option>${tn.map(n=>`<option${n===r.team?' selected':''}>${esc(n)}</option>`).join('')}</select>${/^https:\/\/business\.google\.com\//.test(r.link||'')?`<a href="${esc(r.link)}" target="_blank" rel="noopener" style="color:#12411c;font-weight:600;white-space:nowrap">Open on Google</a>`:''}</label></span><button type="button" data-rvdel="${esc(r.id)}">Remove</button></li>`).join('')}</ul>`:'<p style="margin:8px 0 0;color:#17241a">No Google reviews this week yet. They appear here by themselves when Google emails you about a new review.</p>'}</div>`:'';
  el.innerHTML=rankHtml(f,t)+el.innerHTML+(S.team.some(m=>m.role==='sales'&&isRep(m))?repRankHtml(qtrOf(f),repOpps(),'',true):'')+vaPerfHtml(f,t);
  const sel=$('rv-team'),sig=tn.join('|');if(sel.dataset.sig!==sig){const cur=sel.value;sel.innerHTML='<option value="">No team</option>'+tn.map(n=>`<option>${esc(n)}</option>`).join('');sel.value=tn.includes(cur)?cur:'';sel.dataset.sig=sig}
  const d=$('rv-date');if(!d.value||d.dataset.wk!==f){const td=today();d.value=td>=f&&td<=t?td:t;d.dataset.wk=f}d.min=f;d.max=t;$('rv-box').hidden=!tn.length}
$('rv-text').addEventListener('input',later(()=>{if(!$('rv-team').dataset.man)$('rv-team').value=revTeam($('rv-text').value)},250));$('rv-team').addEventListener('change',()=>{$('rv-team').dataset.man='1'});
$('rv-save').addEventListener('click',async()=>{const date=$('rv-date').value,text=$('rv-text').value.trim(),name=$('rv-name').value.trim();if(!date){alertBar('Pick the date of the review');return}if(!name&&!text){alertBar('Add the reviewer’s name or paste the review');return}
  const team=$('rv-team').dataset.man?$('rv-team').value:revTeam(text);delete $('rv-team').dataset.man;$('rv-team').value='';await put('reviews',{date,stars:+$('rv-stars').value,name,text,team,created:Date.now()});$('rv-name').value='';$('rv-text').value='';$('rv-stars').value='5';alertBar('Review saved'+(team?' for '+team:' with no team credited'));if(db)rEmployees()});
$('emp-perf').addEventListener('change',async e=>{const sel=e.target.closest('[data-rvteam]');if(!sel)return;const r=S.reviews.find(x=>x.id===sel.dataset.rvteam);if(!r)return;await put('reviews',{...r,team:sel.value});alertBar(sel.value?'Review credited to '+sel.value:'Review left with no team');if(db)rEmployees()});
$('emp-perf').addEventListener('click',async e=>{const b=e.target.closest('[data-rvdel]');if(!b)return;await del('reviews',b.dataset.rvdel);if(db)rEmployees()});
/* ---------- sales reps: dashboard and ranking (quote visits, jobs won, maintenance plans sold) ---------- */
const REP_MIN=5,REP_GAP=90;
const visitRep=b=>(b.techs||[]).find(id=>{const m=tById(id);return m&&isRep(m)})||'';
/* One chance to sell per client visited: a return visit within 90 days, with nothing won in between, belongs to the same chance.
   A job, an accepted quote or a plan goes to the last quote visit before it. A visit counts as done once its day has passed, unless it was a no-show or cancelled. */
function repOpps(){const td=today(),C=new Map(S.contacts.map(c=>[c.id,c])),V=new Map(),E=new Map(),add=(m,k,v)=>{const a=m.get(k);if(a)a.push(v);else m.set(k,[v])},out=[];
  for(const b of S.bookings){if(!C.has(b.contactId))continue;
    if(b.visit){if(b.date&&b.status!=='cancelled')add(V,b.contactId,b)}
    else if(!b.planId)add(E,b.contactId,{k:activeJ(b)?'job':'dead',d:sydDate(b.created||0)})}
  if(!V.size)return out;
  for(const q of S.quotes)if((q.status==='approved'||q.status==='converted')&&V.has(q.contactId))add(E,q.contactId,{k:'yes',d:sydDate(q.sentAt||q.created||0)});
  for(const p of S.plans)if(V.has(p.contactId)&&(p.offer?p.agree?.status==='signed':p.active!==false))add(E,p.contactId,{k:'plan',d:sydDate(p.agree?.signedAt||p.created||0)});
  for(const [cid,vs] of V){const ev=(E.get(cid)||[]).sort((a,b)=>a.d.localeCompare(b.d)),L=[];let cur=null;
    for(const b of sortJ(vs)){const r=visitRep(b),went=b.status==='done'||(b.status!=='noshow'&&(b.date<td||(b.date===td&&ev.some(e=>e.d===td&&e.k!=='dead'))));
      if(!cur||cur.rep!==r||parse(b.date)-parse(cur.last.date)>REP_GAP*DAYMS+36e5||(cur.went&&ev.some(e=>e.k!=='dead'&&e.d>=cur.went&&e.d<b.date)))L.push(cur={cid,rep:r,went:'',live:0,dead:0,yes:0,plan:false});
      cur.last=b;if(went&&!cur.went)cur.went=b.date}
    for(const e of ev){let o=null;for(const x of L)if(x.went&&x.went<=e.d)o=x;if(!o)continue;if(e.k==='job')o.live++;else if(e.k==='dead')o.dead++;else if(e.k==='yes')o.yes++;else o.plan=true}
    for(const o of L){o.won=!!o.went&&(o.live>0||o.plan||(o.yes>0&&!o.dead));o.at=o.went||o.last.date;
      o.st=o.won?'won':o.went?(['lost','nurture','outside'].includes(stageOf(C.get(cid)))?'not':'open'):o.last.status==='noshow'?'noshow':'coming';out.push(o)}}
  return out}
function repStats(id,f,t,O){const l=O.filter(o=>o.rep===id&&o.at>=f&&o.at<=t),n=s=>l.filter(o=>o.st===s).length,won=n('won'),done=won+n('not')+n('open'),noshow=n('noshow'),plans=l.filter(o=>o.plan).length,div=(a,b)=>b?a/b:null;
  return {id,l,booked:l.length,done,noshow,coming:n('coming'),won,plans,rate:div(won,done),show:div(done,done+noshow),planRate:div(plans,won),ranked:done>=REP_MIN}}
function repBoard(q,O){const live=q.to>=today(),L=S.team.filter(m=>m.role==='sales'&&isRep(m)).map(m=>({m,name:m.name||'Sales rep',...repStats(m.id,q.from,q.to,O)})).filter(x=>!x.m.archived||(!live&&x.booked));
  L.sort((a,b)=>b.ranked-a.ranked||(a.ranked?b.rate-a.rate||b.won-a.won||b.plans-a.plans:b.done-a.done||b.won-a.won)||a.name.localeCompare(b.name));
  L.forEach((x,i)=>{const p=L[i-1];x.pos=!x.ranked||!x.won?0:p&&p.pos&&p.rate===x.rate&&p.won===x.won&&p.plans===x.plans?p.pos:i+1});return L}
const pct1=v=>v===null?'–':Math.round(v*100)+'%',plu=(n,w)=>n+' '+w+(n===1?'':'s');
function repRankHtml(q,O,mine,owner,self){const B=repBoard(q,O),live=q.from===qtrOf(today()).from,ordL=p=>p===1?'1st':p===2?'2nd':p===3?'3rd':p+'th';
  const lead=B.filter(x=>x.pos===1).map(x=>x.name),past=[];{let d=parse(q.from);for(let i=0;i<4;i++){const pq=qtrOf(ymd(addD(d,-1)));d=parse(pq.from);const w=repBoard(pq,O).filter(x=>x.pos===1);if(w.length)past.push({q:pq,w})}}
  const head=live?(lead.length?(lead.length>1?'Tied for the lead: ':'Leading now: ')+esc(lead.join(', ')):'No one is ranked yet this quarter'):(lead.length?(lead.length>1?'Joint winners: ':'Winner: ')+esc(lead.join(', ')):'No winner this quarter');
  const rows=B.map(x=>{const me=mine&&x.id===mine,left=REP_MIN-x.done;
    const detail=[`${plu(x.booked,'quote visit')} booked, ${x.done} done${x.coming?', '+x.coming+' coming up':''}${x.noshow?', '+plu(x.noshow,'no-show'):''}`,`${plu(x.won,'job')} won`,`${plu(x.plans,'maintenance plan')} sold${x.won?' ('+pct1(x.planRate)+' of jobs won)':''}`];
    return `<li class="${[x.pos&&x.pos<=3?'p'+x.pos:'',me?'me':''].join(' ').trim()}"><span class="rkpos">${x.pos?ordL(x.pos):'-'}</span><span class="rkteam"><b>${esc(x.name)}${me&&self?' <i>You</i>':''}</b>${detail.map(d=>`<small>${esc(d)}</small>`).join('')}${x.ranked?'':`<small><strong>${live?`Ranked after ${REP_MIN} visits done, ${left} to go`:`Not ranked, fewer than ${REP_MIN} visits done`}</strong></small>`}${owner?`<button type="button" class="btn g s rkopen" data-repsee="${esc(x.id)}" data-repq="${q.to<today()?'last':'quarter'}">Open dashboard</button>`:''}</span><span class="rkpts"><b>${pct1(x.rate)}</b><small>closing rate</small></span></li>`}).join('');
  const none=owner?O.filter(o=>!o.rep&&o.at>=q.from&&o.at<=q.to).length:0;
  return `<div class="card perf rank reprank"><h3>Sales rep ranking: ${esc(q.label)}</h3><p>Closing rate is jobs won out of quote visits done. The highest rate wins the quarter, once a rep has done ${REP_MIN} visits. The count starts again each quarter.</p>${B.length?`<div class="rklead">${head}</div><ol class="rkl">${rows}</ol>`:'<div class="rklead">No sales reps yet. Add one under Employees with the role Sales rep.</div>'}
    ${none?`<p class="rpnone">${plu(none,'quote visit')} this quarter ${none===1?'has':'have'} no sales rep on ${none===1?'it':'them'}, so ${none===1?'it counts':'they count'} for no one.</p>`:''}
    ${past.length?`<div class="rkpast"><b>Past winners</b>${past.map(x=>`<span>${esc(x.q.label)}: <b>${esc(x.w.map(y=>y.name).join(', '))}</b> · ${pct1(x.w[0].rate)} closing rate</span>`).join('')}</div>`:''}</div>`}
let rpP='quarter',rpWho='';
function rpRange(){const q=qtrOf(today()),t=today();if(rpP==='month'){const d=parse(t);return {from:ymd(new Date(d.getFullYear(),d.getMonth(),1)),to:ymd(new Date(d.getFullYear(),d.getMonth()+1,0)),label:d.toLocaleDateString('en-AU',{month:'long',year:'numeric'}),q}}
  if(rpP==='last'){const p=qtrOf(ymd(addD(parse(q.from),-1)));return {...p,q:p}}return {...q,q}}
const RPST={won:['Won','t-green'],open:['Waiting on client','t-amber'],not:['Not won','t-grey'],noshow:['No-show','t-red'],coming:['Coming up','t-blue']};
function rReps(){const me=SALES()?meT():null,sel=$('rp-who'),reps=LT().filter(isRep);sel.hidden=!!me||!reps.length;
  if(!me){if(!reps.some(m=>m.id===rpWho))rpWho=reps[0]?.id||'';setHTML(sel,reps.map(m=>`<option value="${esc(m.id)}">${esc(m.name)}</option>`).join(''));sel.value=rpWho}
  const who=me||tById(rpWho);$('rp-per').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.rp===rpP));
  if(!who){setHTML($('rp-body'),'<div class="card" style="padding:16px;background:#fff;color:#17241a"><b>No sales reps yet</b><p style="margin:6px 0 0;color:#3a463d">Add one under Employees with the role Sales rep and their numbers show here.</p></div>');return}
  const R=rpRange(),O=repOpps(),x=repStats(who.id,R.from,R.to,O),tile=(l,v,a,b)=>`<div class="kpi"><small>${esc(l)}</small><b>${esc(v)}</b><span>${esc(a)}</span>${b||''}</div>`;
  const L=[...x.l].sort((a,b)=>(b.last.date+(b.last.time||'')).localeCompare(a.last.date+(a.last.time||'')));
  setHTML($('rp-body'),`<p class="hnote">${esc(R.label)}</p><div class="rptiles">`
    +tile('Closing rate',pct1(x.rate),x.done?`${plu(x.won,'job')} won from ${plu(x.done,'quote visit')} done`:'Shows after your first quote visit is done'.replace('your',me?'your':'their'),`<div class="bar2"><i style="width:${x.rate===null?0:Math.round(x.rate*100)}%"></i></div>`)
    +tile('Quote visits booked',x.booked+'',[x.done+' done',x.coming?x.coming+' coming up':'',x.noshow?plu(x.noshow,'no-show'):''].filter(Boolean).join(' · '))
    +tile('Visits that went ahead',pct1(x.show),x.show===null?'No visits done yet':plu(x.noshow,'no-show'))
    +tile('Jobs won',x.won+'',x.done?pct1(x.rate)+' of visits done':'No visits done yet')
    +tile('Maintenance plans sold',x.plans+'',x.won?pct1(x.planRate)+' of jobs won':'No jobs won yet')+'</div>'
    +repRankHtml(R.q,O,who.id,false,!!me)
    +`<h3 class="rph">Clients behind these numbers</h3><ul class="list card">${L.length?paged('reps',L,o=>`<li><button class="rowbtn" data-rec="job:${esc(o.last.id)}"><div class="grow"><b>${esc(cName(o.cid))}<span class="tag ${RPST[o.st][1]}">${RPST[o.st][0]}</span>${o.plan?'<span class="tag t-green">Plan sold</span>':''}</b><span>${esc('Quote visit '+fdate(o.last.date)+(o.last.address?' · '+o.last.address:''))}</span></div></button></li>`,25):'<li class="empty"><div style="width:100%"><b>No quote visits in this period</b></div></li>'}</ul>`)}
$('rp-per').addEventListener('click',e=>{const b=e.target.closest('[data-rp]');if(!b)return;rpP=b.dataset.rp;delete PG.reps;rReps()});
$('rp-who').addEventListener('change',e=>{rpWho=e.target.value;delete PG.reps;rReps()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-repsee]');if(b&&!TECH){rpWho=b.dataset.repsee;rpP=b.dataset.repq||'quarter';delete PG.reps;location.hash='#reps';scrollTo(0,0)}});
/* ---------- timesheets ---------- */
let tswWk=0,tswWho='';
const tsWeekKey=d=>ymd(empWkStart(d));
const subOf=(mid,wk)=>S.tssubs.find(x=>x.memberId===mid&&x.week===wk);
function friDue(){const ws=empWkStart(new Date());const f=addD(ws,4);f.setHours(14,30,0,0);return f}
function tsNag(el){const me=meT(),b=$(el);if(!b)return;const wk=tsWeekKey(new Date());const due=new Date()>=friDue();
  b.hidden=!(me&&due&&!subOf(me.id,wk));if(!b.hidden)b.innerHTML=`<span>⏰ Please submit your hours for this week.</span>${el==='ts-nag'?'<a class="btn p s" href="#timesheet">Submit</a>':''}`}
const RANKME=()=>{const m=meT();return !!m&&(m.role==='tech'||m.role==='crew'||m.role==='trial')};
function rRanking(){const me=meT(),tm=me?(me.crew||'').trim():'';const h=rankHtml(today(),today(),tm||undefined);setHTML($('rk-body'),h||'<div class="card" style="padding:16px;background:#fff;color:#17241a"><b style="color:#17241a">No ranking yet</b><p style="margin:6px 0 0;color:#3a463d">The ranking starts once there are two or more teams.</p></div>')}
function rTimesheet(){
  const me=meT();$('tsw-who').hidden=!!me;
  if(!me){$('tsw-who').innerHTML=LT().map(t=>`<option value="${esc(t.id)}">${esc(t.name)}</option>`).join('');if(!tswWho||!tById(tswWho))tswWho=LT()[0]?.id||'';$('tsw-who').value=tswWho}
  const mid=me?me.id:tswWho;
  const ws=addD(empWkStart(new Date()),tswWk*7),wk=ymd(ws),fw=x=>x.toLocaleDateString('en-AU',{day:'numeric',month:'short'});
  $('tsw-week').innerHTML=`<button type="button" data-tw="-1">‹ Prev</button><button type="button" aria-pressed="true">${esc(fw(ws))} – ${esc(fw(addD(ws,6)))}</button><button type="button" data-tw="1"${tswWk>=0?' disabled':''}>Next ›</button>`;
  tsNag('tsw-nag');
  if(!mid){$('tsw-days').innerHTML='<p class="note">Add employees first.</p>';$('tsw-submit').hidden=true;return}
  $('tsw-submit').hidden=false;
  const sub=subOf(mid,wk);
  $('tsw-days').innerHTML=[...Array(7)].map((_,i)=>{const d=addD(ws,i),k=ymd(d);const jobs=tsOf(mid).filter(t=>t.date===k&&t.jobId);const auto=jobs.reduce((a,t)=>a+(+t.hours||0),0);const v=sub?(sub.days?.[k]??''):'';
    return `<div class="tsday"><span><b>${esc(d.toLocaleDateString('en-AU',{weekday:'long',day:'numeric',month:'short'}))}</b><small>${jobs.length?`${jobs.length} job${jobs.length===1?'':'s'} finished · ${fmtH(auto)}`:'No jobs finished'}</small></span><input type="number" min="0" max="24" step="0.25" inputmode="decimal" data-tsd="${k}" value="${esc(v)}" placeholder="0" aria-label="Hours on ${esc(d.toLocaleDateString('en-AU',{weekday:'long'}))}"></div>`}).join('');
  $('tsw-note').value=sub?.note||'';tswTot();
  $('tsw-status').innerHTML=sub?`<span class="tsok">✓ Submitted ${esc(new Date(sub.submittedAt).toLocaleString('en-AU',{weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}))}</span> · you can change and resubmit`:'<span class="tsno">Not submitted yet</span>';
  $('tsw-submit').textContent=sub?'Resubmit hours':(me?'Submit my hours':'Submit hours for '+(tById(mid)?.name||''));
}
function tswTot(){const t=[...document.querySelectorAll('[data-tsd]')].reduce((a,i)=>a+(+i.value||0),0);$('tsw-total').textContent=fmtH(t);return t}
$('tsw-days').addEventListener('input',tswTot);
$('tsw-week').addEventListener('click',e=>{const b=e.target.closest('[data-tw]');if(!b||b.disabled)return;tswWk+=+b.dataset.tw;rTimesheet()});
$('tsw-who').addEventListener('change',e=>{tswWho=e.target.value;rTimesheet()});
$('tsw-submit').addEventListener('click',async()=>{const me=meT(),mid=me?me.id:tswWho;if(!mid)return;const wk=ymd(addD(empWkStart(new Date()),tswWk*7));
  const days={};document.querySelectorAll('[data-tsd]').forEach(i=>{if(i.value!=='')days[i.dataset.tsd]=+i.value||0});if(Object.values(days).some(h=>h<0||h>24)){alertBar('Hours for each day must be between 0 and 24. Please fix and submit again.');return}const total=tswTot();
  const old=subOf(mid,wk);await put('tssubs',{...(old||{}),id:mid+'_'+wk,memberId:mid,week:wk,days,total,note:$('tsw-note').value.trim(),submittedAt:Date.now()});
  await put('alerts',{ts:Date.now(),text:`${tById(mid)?.name||'An employee'} ${old?'updated':'submitted'} their hours: ${fmtH(total)} for the week of ${parse(wk).toLocaleDateString('en-AU',{day:'numeric',month:'short'})}`,read:false,memberId:mid});
  {const m=tById(mid),tn=(m?.crew||'').trim();if(tn){const p0=teamPerf(tn,wk,ymd(addD(parse(wk),6)));if(p0.mis)await put('alerts',{ts:Date.now(),text:`${tn} hours don’t match for the week of ${parse(wk).toLocaleDateString('en-AU',{day:'numeric',month:'short'})}: ${p0.misTxt}. They should be the same`,read:false})}if(tn&&teamMembers(tn).every(x=>subOf(x.id,wk))){const p=teamPerf(tn,wk,ymd(addD(parse(wk),6)));if(p.grade)await put('alerts',{ts:Date.now(),text:`${tn} week of ${parse(wk).toLocaleDateString('en-AU',{day:'numeric',month:'short'})}: worked ${fmtH(p.actual)} against ${fmtH(p.alloc)} allocated. ${p.grade==='red'?'RED':p.grade==='orange'?'ORANGE':'GOLD'} – ${perfLbl(p)}`,read:false})}}
  alertBar('Hours submitted – thanks!');rTimesheet()});
/* Friday 2:30pm reminders (sent from the office device once the time passes) */
async function tsRemind(){if(TECH||!loaded&&db||!LT().length)return;const due=friDue();if(new Date()<due)return;const wk=tsWeekKey(new Date());if(S.settings.tsRemWeek===wk)return;
  S.settings.tsRemWeek=wk;await saveSettings();
  const late=LT().filter(t=>!subOf(t.id,wk));if(!late.length)return;
  await put('alerts',{ts:Date.now(),text:`Timesheet reminder texted to ${late.map(t=>t.name).join(', ')} (Friday 2:30pm)`,read:false});
  for(const t of late)await put('staffmsgs',{memberId:t.id,type:'sms',to:t.phone||'',text:'Reminder: please submit your hours for this week in the Timesheet tab today.',ts:Date.now(),auto:true});
}

/* ---------- routing ---------- */
const OLD={today:'home',calendar:'schedule',contacts:'clients',messages:'inbox',leads:'pipeline',requests:'pipeline'};
let TECH=false,ME='';try{TECH=localStorage.getItem('aal_mode')==='tech';ME=localStorage.getItem('aal_me')||''}catch(e){}
const meT=()=>TECH&&ME?tById(ME):null;
const SALES=()=>meT()?.role==='sales';
const VA=()=>meT()?.role==='va';
function salesCls(){document.body.classList.toggle('sales',SALES());document.body.classList.toggle('va',VA())}
document.body.classList.toggle('tech',TECH);setTimeout(()=>{exitLbl();salesCls()},0);
function setTech(on,who){TECH=on;ME=on?(who||''):'';F.tech='all';try{if(on){localStorage.setItem('aal_mode','tech');localStorage.setItem('aal_me',ME)}else{localStorage.removeItem('aal_mode');localStorage.removeItem('aal_me')}}catch(e){}exitLbl();document.body.classList.toggle('tech',on);document.querySelectorAll('dialog[open]').forEach(d=>d.close());const home=on&&tById(who)?.role==='va'?'#calls':'#schedule';if(location.hash!==home)location.hash=home;else route()}
$('tech-on').addEventListener('click',()=>{const w=$('tech-who').value;if(!w){alertBar('Add your techs and sales reps under Team first.');return}setTech(true,w)});
function exitLbl(){const t=meT();$('tech-exit').textContent=(t?t.name:'Tech mode')+' · Exit'}
function techWho(){const el=$('tech-who');if(!el)return;const cur=el.value;el.innerHTML=LT().length?LT().map(t=>`<option value="${esc(t.id)}">${esc(t.name)} · ${roleL(t.role)}</option>`).join(''):'<option value="">No team members yet</option>';if(cur&&LT().some(t=>t.id===cur))el.value=cur}
{let armed=null;$('tech-exit').addEventListener('click',e=>{const b=e.currentTarget;if(!armed){b.textContent='Tap again to exit';b.classList.add('confirm');armed=setTimeout(()=>{armed=null;b.classList.remove('confirm');exitLbl()},3000);return}clearTimeout(armed);armed=null;b.classList.remove('confirm');exitLbl();b.classList.remove('confirm');setTech(false);location.hash='#home'})}
function route(){
  let h=location.hash.slice(1);h=OLD[h]||h;view=h==='payment'?'quotes':VIEWS[h]?h:'home';if(TECH&&VA()){if(!['calls','timesheet','pipeline','clients','inbox'].includes(view))view='calls'}else if(!TECH&&0){}else if(TECH&&view!=='schedule'&&view!=='jobs'&&view!=='timesheet'&&!(view==='quotes'&&SALES())&&!(view==='reps'&&SALES())&&!(view==='ranking'&&RANKME()))view='schedule';
  const pay=!TECH&&(view==='quotes'||view==='invoices'),jp=!TECH&&(view==='jobs'||view==='plans');for(const v in VIEWS)$('v-'+v).hidden=v!==view&&!(pay&&(v==='quotes'||v==='invoices'))&&!(jp&&(v==='jobs'||v==='plans'));
  let ex=false;document.querySelectorAll('#tabs a').forEach(a=>{const hr=a.getAttribute('href'),on=pay?hr==='#payment':jp?hr==='#jobs':hr==='#'+view;a.toggleAttribute('aria-current',on);if(on&&a.classList.contains('x'))ex=true});$('more-btn').toggleAttribute('aria-current',ex);$('d-more').open&&$('d-more').close();$('d-create').open&&$('d-create').close();
  render();
}
addEventListener('hashchange',route);
addEventListener('hashchange',()=>{if(!TECH&&location.hash==='#invoices')$('v-invoices').scrollIntoView();if(!TECH&&location.hash==='#plans')$('v-plans').scrollIntoView()});

/* ---------- dialogs ---------- */
const open=id=>{const d=$(id);if(!d.open)d.showModal()};
document.addEventListener('click',e=>{const x=e.target.closest('[data-close]');if(x)x.closest('dialog').close()});
let armed=null;
function armDel(btn,fn){const lbl=btn.dataset.lbl||(btn.dataset.lbl=btn.textContent);if(armed===btn){armed=null;btn.textContent=lbl;fn()}else{armed=btn;btn.textContent='Tap again to confirm';setTimeout(()=>{if(armed===btn){armed=null;btn.textContent=lbl}},3000)}}
function clientSelect(sel,val){sel.innerHTML='<option value="">Choose a client…</option>'+[...S.contacts].sort((a,c)=>a.name.localeCompare(c.name)).map(c=>`<option value="${esc(c.id)}"${c.id===val?' selected':''}>${esc(c.name)}</option>`).join('')+'<option value="__new">+ New client…</option>'}
let afterContact=null;
function needClient(sel,kind,pre){if(sel.value!=='__new')return false;sel.closest('dialog').close();afterContact={kind,pre};contactForm();return true}

/* client */
let editC=null;
function contactForm(c,pre){
  editC=c||null;$('fc-title').textContent=c?'Edit contact':pre?.lead?'New lead':'New contact';
  $('c-name').value=c?.name||'';$('c-status').value=c?.status||'lead';$('c-phone').value=c?.phone||'';$('c-email').value=c?.email||'';$('c-addr').value=c?.address||'';{const k=srcOf(c),sel=$('c-source');sel.querySelector('[data-old]')?.remove();if(k&&![...sel.options].some(o=>o.value===k))sel.insertAdjacentHTML('beforeend',`<option value="${esc(k)}" data-old>${esc(SRC[k]||k)}</option>`);sel.value=k}$('c-ref').value=c?.refBy||'';$('c-refw').hidden=$('c-source').value!=='referral';$('c-mkt').checked=!!c?.marketing;$('c-unsub').checked=!!c?.unsub;$('c-notes').value=c?.notes||'';$('c-need').value=c?.need||'';$('c-qh').value=qhNorm(c?.lq?.height);$('c-qt').value=c?.lq?.time||'';$('c-qj').value=c?.lq?.job||'';$('c-qm').value=c?.lq?.home||'';$('c-col').value=c?.scoreBy==='manual'?colOf(c):'';
  $('c-del').hidden=!c;dupCheck();open('d-contact');setTimeout(()=>$('c-name').focus(),50);
}
$('f-contact').addEventListener('submit',async e=>{
  e.preventDefault();const name=$('c-name').value.trim();if(!name)return;
  const o={...(editC||{created:Date.now()}),name,status:$('c-status').value,phone:$('c-phone').value.trim(),email:$('c-email').value.trim(),address:$('c-addr').value.trim(),source:$('c-source').value,refBy:$('c-source').value==='referral'?$('c-ref').value.trim():'',marketing:$('c-mkt').checked,unsub:$('c-unsub').checked,notes:$('c-notes').value.trim(),need:$('c-need').value.trim()};
  {const lq={...(editC?.lq||{}),height:$('c-qh').value||(editC?.lq?.height==='unsure'?'unsure':''),time:$('c-qt').value,job:$('c-qj').value,home:$('c-qm').value};lq.suburb=o.address&&outsideArea(o.address)?'other':(suburbOf(o.address)||(lq.suburb==='other'?'':lq.suburb)||'');if(lq.height||lq.time||lq.job||lq.home||lq.suburb==='other')o.lq=lq;if(!editC&&!$('c-col').value&&lq.suburb==='other'&&!lqScore(o.lq,o.address))o.score='yellow';const man=$('c-col').value,auto=lqScore(o.lq,o.address);if(man){o.score=man;o.scoreBy='manual'}else if(auto){o.score=auto;delete o.scoreBy;if(!editC&&auto==='red'){o.stage='outside';o.stageAt=Date.now();o.dnd=true;o.dndAuto=true}}}
  if(editC){if(o.source===srcOf(editC)&&!editC.srcInfo)o.source=editC.source||o.source;else if(o.source!==srcOf(editC))o.srcHand=true}
  $('d-contact').close();const id=await put('contacts',o);
  if(!o.phone&&!o.email)alertBar(`${name} was saved with no mobile or email, so texts and emails can’t reach them.`);
  if(!editC){log('request',id,'New lead'+(o.source?' ('+SRC[o.source]+')':''));$('f-contact').reset();if(afterContact){const{kind,pre}=afterContact;afterContact=null;FORMS[kind](null,{...(pre||{}),contactId:id})}}
});
function dupCheck(){const ph=$('c-phone').value.replace(/\D/g,'').replace(/^61/,'0'),em=$('c-email').value.trim().toLowerCase();
  const m=(ph.length>=8||em)?S.contacts.find(c=>c.id!==editC?.id&&((ph.length>=8&&(c.phone||'').replace(/\D/g,'').replace(/^61/,'0')===ph)||(em&&(c.email||'').toLowerCase()===em))):null;
  $('c-dup').hidden=!m;$('c-dup').innerHTML=m?`Already in your CRM: <b>${esc(m.name)}</b> (${esc(STG[stageOf(m)]?.[1]||'')}) has this ${(em&&(m.email||'').toLowerCase()===em)?'email':'mobile'}. <button type="button" class="btn g s" data-dupopen="${esc(m.id)}">Open ${esc(first(m))}</button>`:''}
$('c-phone').addEventListener('input',dupCheck);$('c-email').addEventListener('input',dupCheck);
$('c-dup').addEventListener('click',e=>{const b=e.target.closest('[data-dupopen]');if(!b)return;$('d-contact').close();viewContact(b.dataset.dupopen)});
$('c-del').addEventListener('click',e=>{const id=editC.id,n=(k,one,many)=>k?k+' '+(k===1?one:many):'';
  const work=[n(S.bookings.filter(b=>b.contactId===id&&activeJ(b)&&b.status!=='done').length,'open job or visit','open jobs or visits'),n(S.quotes.filter(q=>q.contactId===id&&['sent','approved'].includes(q.status)).length,'open quote','open quotes'),n(S.invoices.filter(i=>i.contactId===id&&i.status==='sent').length,'unpaid invoice','unpaid invoices')].filter(Boolean);
  if(work.length){alertBar(`${editC.name} can’t be deleted yet: they have ${work.join(', ')}. Cancel or finish those first, or move them to Lost instead.`);return}
  armDel(e.currentTarget,async()=>{$('d-contact').close();$('d-view').close();await del('contacts',id)})});

/* request */
let editR=null;
function requestForm(r,pre){
  editR=r||null;$('fr-title').textContent=r?'Edit request':'New request';
  clientSelect($('r-contact'),r?.contactId||pre?.contactId||'');
  $('r-details').value=r?.details||'';$('r-source').value=r?.source||pre?.source||srcOf(cById(r?.contactId||pre?.contactId))||'';if(r?.source&&!$('r-source').value){$('r-source').insertAdjacentHTML('beforeend',`<option value="${esc(r.source)}">${esc(SRC[r.source]||r.source)}</option>`);$('r-source').value=r.source}$('r-pref').value=r?.pref||'';$('r-ref').value=r?.refBy||cById(r?.contactId||pre?.contactId)?.refBy||'';$('r-refw').hidden=$('r-source').value!=='referral';$('r-status').value=r?.status||'new';
  $('r-del').hidden=!r;open('d-request');
}
$('r-contact').addEventListener('change',e=>needClient(e.target,'request',{details:$('r-details').value}));
$('f-request').addEventListener('submit',async e=>{
  e.preventDefault();const cid=$('r-contact').value;if(!cid||cid==='__new'){$('r-contact').focus();return}
  const o={...(editR||{created:Date.now()}),contactId:cid,details:$('r-details').value.trim(),source:$('r-source').value,refBy:$('r-source').value==='referral'?$('r-ref').value.trim():'',pref:$('r-pref').value,status:$('r-status').value};
  $('d-request').close();{const c=cById(cid);if(c&&o.source&&!c.source)await put('contacts',{...c,source:o.source,refBy:o.refBy})}await put('requests',o);if(!editR)log('request',cid,'New lead'+(o.source?' ('+SRC[o.source]+')':'')+': '+o.details.slice(0,100));
});
$('r-del').addEventListener('click',e=>armDel(e.currentTarget,async()=>{const id=editR.id;$('d-request').close();$('d-rec').close();await del('requests',id)}));

/* add an existing contact to the pipeline */
const PL_WORK=['new','qbooked','quoted','jbooked','jdone','invoiced','paid'];
function pipeForm(){
  const cs=[...S.contacts].sort((a,b)=>(a.name||'').localeCompare(b.name||''));
  let free=0;
  $('p-contact').innerHTML='<option value="">Choose a contact…</option>'+cs.map(c=>{const st=stageOf(c),on=PL_WORK.includes(st);if(!on)free++;return `<option value="${esc(c.id)}"${on?' disabled':''}>${esc(c.name)} · ${on?'already in ':''}${esc(STG[st][1])}</option>`}).join('')+'<option value="__new">+ New contact…</option>';
  $('p-none').hidden=!!free;
  $('p-stage').innerHTML=STAGES.map(x=>`<option value="${x[0]}">${esc(x[1])}</option>`).join('');$('p-stage').value='new';
  open('d-pipe');
}
$('pl-add').addEventListener('click',pipeForm);
$('p-contact').addEventListener('change',e=>{if(e.target.value!=='__new')return;$('d-pipe').close();afterContact=null;contactForm(null,{lead:true})});
$('f-pipe').addEventListener('submit',e=>{
  e.preventDefault();const cid=$('p-contact').value;if(!cid||cid==='__new'){$('p-contact').focus();return}
  const st=$('p-stage').value;$('d-pipe').close();setStage(cid,st,true);if(!db)render();
  setTimeout(()=>$('col-'+st)?.scrollIntoView({behavior:'smooth',inline:'start',block:'nearest'}),150);
});

/* quote */
let editQ=null,preQ=null;
/* ---------- estimates calculator ---------- */
let qEst=null,assetsNS;
const EPL={standard:'Standard',leighton:'Leighton Green',bamboo:'Bamboo'},EHT={low:'2.5 m & under',mid:'2.5–4 m',high:'4 m+'},ETR={maintenance:'Maintenance',overgrown:'Overgrown',reduction:'Reduction'};
const hName=(x,i)=>(x.name||'').trim()||'Hedge '+(i+1);
const estName=(x,i)=>{const n=hName(x,i);return x.trim==='reduction'?'Reduction of '+n:x.trim==='overgrown'?'Trimming overgrown '+n:'Trimming '+n};
const hSides=x=>['front','back','top'].filter(k=>x.sides&&x.sides[k]).map(k=>k[0].toUpperCase()+k.slice(1)).join(', ')||'No sides';
const hSpec=x=>!x.length&&!x.height&&!x.trim?'':`${x.length||0} m · ${hSides(x)} · ${EPL[x.plant]||'Standard'} · ${EHT[x.height]||''} · ${ETR[x.trim]||''} trim${x.pool?' · pool/difficult access':''}${x.oneOff?' · one off':''}`;
const vidSrc=v=>v&&v.id?'/_blob/'+encodeURIComponent(v.id):(v&&/^(https:|\/_blob\/)/.test(v.url||'')?v.url:'');
function estSummary(){const b=$('q-est');const e=qEst;if($('q-diff')){diffOpts($('q-diff'),$('q-diff').value||editQ?.diff,diffAuto(e));$('q-diffwhy').textContent=diffWhy}
  if(!e){b.innerHTML=`<div class="esth"><div><b>Estimates calculator</b><p>Measure the hedges, add a video for each and fill this quote in automatically.</p></div><button type="button" class="btn p s" id="q-calc">Open</button></div>`;return}
  const inc=e.items.filter(x=>!x.shadowed),vids=e.items.filter(x=>x.video).length,r=e.result||{};
  b.innerHTML=`<div class="esth"><div><b>Estimate: ${inc.length} hedge${inc.length===1?'':'s'} · ${vids} video${vids===1?'':'s'}</b><p>${esc(r.schedule||hrsTxt(r.totalTime))}${planTxt(r)}</p></div><button type="button" class="btn g s" id="q-calc">Edit</button></div>`;
}
const hrsTxt=h=>(h||0)+' hr';
function planTxt(r){const p=r.plans||{},L=[];if(p.plan3&&!p.plan3.hidden&&p.plan3.price)L.push('3×/yr '+money(p.plan3.price).replace(/\.00$/,''));if(p.plan2&&p.plan2.price)L.push('2×/yr '+money(p.plan2.price).replace(/\.00$/,''));if(p.plan1&&p.plan1.price)L.push('1×/yr '+money(p.plan1.price).replace(/\.00$/,''));return L.length?' · Plans: '+L.join(', '):''}
function calcMsg(t){const m=$('calc-msg');m.hidden=!t;m.textContent=t||''}
$('q-est').addEventListener('click',e=>{if(!e.target.closest('#q-calc'))return;calcMsg('');delete $('calc-use').dataset.noFiles;const f=$('calc-frame');f.onload=()=>{try{if(qEst)f.contentWindow.calcAPI.setState(qEst)}catch(err){}};f.src='calc.html?embed=1&t='+Date.now();open('d-calc')});
$('calc-cancel').addEventListener('click',()=>$('d-calc').close());
function guessType(n){const e=(String(n||'').split('.').pop()||'').toLowerCase();return({mp4:'video/mp4',mov:'video/quicktime',m4v:'video/x-m4v',webm:'video/webm','3gp':'video/3gpp',avi:'video/x-msvideo',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',gif:'image/gif',webp:'image/webp',heic:'image/heic',heif:'image/heif',pdf:'application/pdf',txt:'text/plain',csv:'text/csv'})[e]||'application/octet-stream'}
$('calc-use').addEventListener('click',async()=>{
  const btn=$('calc-use');let api;try{api=$('calc-frame').contentWindow.calcAPI}catch(e){}if(!api)return;
  const st=api.getState(),r=st.result||{};
  if(!st.items.some(x=>Number(x.length)>0)){calcMsg('Enter the length of at least one hedge first.');return}
  const pending=st.items.filter(x=>x.video);
  if(pending.length){
    if(!assetsNS){try{assetsNS=await claude.use('assets')}catch(e){assetsNS=null}}
    if(!assetsNS){if(!btn.dataset.noFiles){btn.dataset.noFiles='1';calcMsg('Files can’t be uploaded from this device right now. Tap Use estimate again to save the estimate without them, or try again from the CRM opened in a browser.');return}calcMsg('')}
    btn.disabled=true;
    for(let i=0;i<pending.length;i++){const x=pending[i];
      if(!assetsNS)break;
      if(x.video.size>32*1024*1024){calcMsg(`${hName(x,st.items.indexOf(x))}: video is over 32 MB, so it was skipped.`);continue}
      calcMsg(`Uploading video ${i+1} of ${pending.length}…`);
      try{const f=x.video,type=f.type||guessType(f.name);const blob=new Blob([await f.arrayBuffer()],{type});const a=await assetsNS.upload(blob);x.videoRef={id:a.id,url:a.url,name:f.name||'file',size:a.sizeBytes,type:a.contentType||type}}
      catch(err){btn.disabled=false;calcMsg(hName(x,st.items.indexOf(x))+': this file couldn’t be uploaded ('+(err&&err.message||err)+'). Try again, or remove that file.');return}
    }
    btn.disabled=false;
  }
  qEst={items:st.items.map(x=>({name:x.name||'',length:x.length,sides:x.sides,plant:x.plant,height:x.height,trim:x.trim,pool:x.pool,shadowed:x.shadowed,oneOff:x.oneOff,video:x.videoRef||null})),
    waste:{trailer:st.wasteEnabled,trailers:st.trailerCount,council:st.councilEnabled,cutting:st.wasteCuttingEnabled},
    result:{trimHours:r.trimHours,trimPrice:r.trimPrice,selectedPrice:r.selectedPrice,totalTime:r.totalTime,schedule:r.schedule,hourShares:r.hourShares,priceShares:r.priceShares,plans:r.plans},savedAt:Date.now()};
  const lines=[];st.items.forEach((x,i)=>{if(x.shadowed||!(Number(x.length)>0))return;lines.push({desc:estName(x,i),qty:1,price:(r.priceShares||[])[i]||0})});
  if(st.wasteEnabled)lines.push({desc:'Green waste removal (trailer)',qty:st.trailerCount,price:800});
  if(st.councilEnabled)lines.push({desc:'Council pickup',qty:1,price:0});
  if(st.wasteCuttingEnabled)lines.push({desc:'Waste cutting',qty:1,price:0});
  qEd.set(lines);
  estSummary();calcMsg('');$('d-calc').close();
});
function fileHtml(f,src){const t=f.type||guessType(f.name);
  if(/^image\//.test(t))return `<img src="${esc(src)}" alt="${esc(f.name||'Photo')}" style="display:block;width:100%;max-height:320px;object-fit:contain;border-radius:10px;background:#f3f6f1;margin-top:10px">`;
  if(/^video\//.test(t)||!f.name)return `<video controls playsinline preload="metadata" src="${esc(src)}"></video>`;
  return `<p style="margin:10px 0 0"><a href="${esc(src)}" target="_blank" rel="noopener">📎 ${esc(f.name)}</a></p>`}
const DIFF={easy:'Easy',medium:'Medium',hard:'Hard'};
function diffAuto(e){if(!e||!e.items)return '';const it=e.items.filter(x=>!x.shadowed&&(x.trim||x.length));if(!it.length)return '';const red=it.some(x=>x.trim==='reduction'),waste=!!(e.waste&&e.waste.trailer),pool=it.some(x=>x.pool);return red&&waste?'hard':pool||red?'medium':'easy'}
function diffOf(r){if(!r||r.visit)return '';if(DIFF[r.diff])return r.diff;const q=r.quoteId?S.quotes.find(x=>x.id===r.quoteId):null;if(q&&DIFF[q.diff])return q.diff;return diffAuto(r.estimate||q?.estimate)}
const diffTag=r=>{const d=diffOf(r);return d?`<span class="df ${d}">${DIFF[d]}</span>`:''};
const diffWhy='Hard: a reduction with green waste taken away. Medium: a pool is involved, or a reduction without waste. Easy: maintenance and overgrown trims only.';
function diffOpts(sel,cur,auto){sel.innerHTML=`<option value="">Set automatically${auto?': '+DIFF[auto]:''}</option>`+Object.entries(DIFF).map(([k,l])=>`<option value="${k}">${l}</option>`).join('');sel.value=DIFF[cur]?cur:'';sel.className='dfsel '+(DIFF[cur]?cur:auto||'')}
function estOf(r){return r?.estimate||(r?.quoteId?S.quotes.find(q=>q.id===r.quoteId)?.estimate:null)||null}
function estHtml(e,forTech){if(!e||!e.items)return '';const r=e.result||{},w=e.waste||{};
  const hs=e.items.map((x,i)=>{const v=vidSrc(x.video);return `<div class="jh${x.shadowed?' shadow':''}"><b>${esc(hName(x,i))}${x.shadowed?' (not included)':''}</b><p class="specs">${esc(hSpec(x))}</p>${!x.shadowed&&(r.hourShares||[])[i]?`<div class="chips2"><span>${esc((r.hourShares[i])+' hr')}</span>${forTech?'':`<span>${esc(money((r.priceShares||[])[i]||0).replace(/\.00$/,''))}</span>`}</div>`:''}${v?fileHtml(x.video,v):'<p class="note" style="margin:8px 0 0">No video or file</p>'}</div>`}).join('');
  const waste=[w.trailer?w.trailers+' trailer'+(w.trailers==1?'':'s')+' of green waste':'',w.council?'Council pickup':'',w.cutting?'Waste cutting':''].filter(Boolean);
  return `<section class="jdesc"><h3>Job description</h3><div class="jsum"><span><b>Total time:</b> ${esc(r.schedule||hrsTxt(r.totalTime))}</span>${waste.length?`<span>Waste: ${esc(waste.join(', '))}</span>`:''}</div>${hs}</section>`;
}
/* ---------- estimate PDF ---------- */
let jsPdfP=null,logoP=null;
function loadJsPDF(){if(window.jspdf)return Promise.resolve();return jsPdfP||(jsPdfP=new Promise((ok,no)=>{const sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';sc.onload=ok;sc.onerror=()=>{jsPdfP=null;no(new Error('Couldn’t load the PDF maker. Check your connection and try again.'))};document.head.appendChild(sc)}))}
function logoData(){return logoP||(logoP=fetch('logo.png').then(r=>r.blob()).then(b=>new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=()=>ok(null);f.readAsDataURL(b)})).catch(()=>null))}
const pdfT=t=>String(t??'').replace(/[–—]/g,'-').replace(/[’‘]/g,"'").replace(/[“”]/g,'"').replace(/²/g,'2').replace(/×/g,'x').replace(/[^\x20-\x7E\n]/g,'');
const aud=n=>'AU$'+(Number(n)||0).toLocaleString('en-AU',{minimumFractionDigits:2,maximumFractionDigits:2});
const longD=d=>{const x=d instanceof Date?d:parse(d);return x.toLocaleDateString('en-AU',{day:'numeric',month:'long',year:'numeric'})};
async function estimatePdf(q,kind){const isInv=kind==='invoice';
  await loadJsPDF();const logo=await logoData();const {jsPDF}=window.jspdf;
  const doc=new jsPDF({unit:'pt',format:'a4'}),W=doc.internal.pageSize.getWidth(),H=doc.internal.pageSize.getHeight(),M=48,st=S.settings,c=cById(q.contactId)||{};
  const ink=[17,17,17],grey=[91,100,112],blue=[42,157,244];
  const T=(t,x,y,o)=>doc.text(pdfT(t),x,y,o||{});
  doc.setFont('helvetica','bold');doc.setFontSize(16);doc.setTextColor(...ink);T(isInv?(S.settings.gst!==false?'TAX INVOICE':'INVOICE'):'ESTIMATE',W-M,58,{align:'right'});
  doc.setDrawColor(...ink);doc.setLineWidth(0.8);doc.line(M,66,W-M,66);
  if(logo){try{doc.addImage(logo,'PNG',M+30,82,130,130*450/520)}catch(e){}}
  let y=90;doc.setFont('helvetica','normal');doc.setFontSize(9.5);doc.setTextColor(...grey);
  const comp=[st.biz||'All Aspects Landscapes',st.abn?'ABN '+st.abn:'',st.phone,st.email,...String(st.address||'').split(/\n|,/).map(x=>x.trim()),'AU'].filter(Boolean);
  comp.forEach(l=>{T(l,W-M,y,{align:'right'});y+=15});
  const web=st.website??'https://allaspectslandscape.com.au/';if(web){doc.setTextColor(...blue);T(web,W-M,y,{align:'right'});y+=15;doc.setTextColor(...grey)}
  let top=Math.max(y,200)+24;
  doc.setFont('helvetica','bold');doc.setFontSize(10);doc.setTextColor(...ink);T('Billed to',M,top);
  doc.setFont('helvetica','normal');doc.setFontSize(9.5);doc.setTextColor(...grey);
  let by=top+20;[c.name||cName(q.contactId),...String(c.address||'').split(/\n|,/).map(x=>x.trim()),c.email,c.phone].filter(Boolean).forEach(l=>{T(l,M,by);by+=18});
  const x2=M+225,x3=M+355,issued=isInv&&q.issued?parse(q.issued):new Date(q.sentAt||q.created||Date.now());
  doc.setFont('helvetica','bold');doc.setFontSize(10);doc.setTextColor(...ink);T(isInv?'Invoice Number':'Estimate Number',x2,top);T('Issue Date',x3,top);T(isInv?'Due Date':'Expiry Date',x3,top+42);
  doc.setFont('helvetica','normal');doc.setFontSize(9.5);doc.setTextColor(...grey);T(ref(isInv?'invoices':'quotes',q),x2,top+16);T(longD(issued),x3,top+16);T(longD(isInv&&q.due?parse(q.due):addD(issued,30)),x3,top+58);
  let ty=Math.max(by,top+80)+30;
  const cP=M+275,cQ=M+330,cT=M+405;
  const head=()=>{doc.setFont('helvetica','bold');doc.setFontSize(7.5);doc.setTextColor(...ink);T('ITEM NAME',M,ty);T('PRICE',cP,ty,{align:'right'});T('QUANTITY',cQ,ty,{align:'center'});T('TAX',cT,ty,{align:'center'});T('SUBTOTAL',W-M,ty,{align:'right'});doc.setDrawColor(...blue);doc.setLineWidth(1.3);doc.line(M,ty+10,W-M,ty+10);ty+=30};
  head();doc.setFont('helvetica','normal');doc.setFontSize(9.5);
  const items=itemsOf(q),gst=S.settings.gst!==false;
  for(const it of items){const lines=doc.splitTextToSize(pdfT(it.desc||'Item'),200);const hgt=Math.max(1,lines.length)*13;
    if(ty+hgt>H-120){doc.addPage();ty=60;head();doc.setFont('helvetica','normal');doc.setFontSize(9.5)}
    doc.setTextColor(...grey);doc.text(lines,M,ty);T(aud(it.price),cP,ty,{align:'right'});T(String(it.qty??1),cQ,ty,{align:'center'});T(gst?'GST incl.':'-',cT,ty,{align:'center'});T(aud((+it.qty||0)*(+it.price||0)),W-M,ty,{align:'right'});ty+=hgt+12}
  doc.setDrawColor(230,233,236);doc.setLineWidth(0.8);doc.line(M,ty-4,W-M,ty-4);
  const tot=items.reduce((a,it)=>a+(+it.qty||0)*(+it.price||0),0),bx=W-M-260;let yy=ty+18;
  if(yy>H-110){doc.addPage();yy=70}
  doc.setFont('helvetica','bold');doc.setFontSize(10);doc.setTextColor(...ink);T('Subtotal',bx+20,yy);doc.setFont('helvetica','normal');doc.setTextColor(...grey);T(aud(tot),W-M,yy,{align:'right'});
  if(gst){yy+=20;doc.setFont('helvetica','normal');doc.setTextColor(...grey);T('Includes GST (10%)',bx+20,yy);T(aud(tot/11),W-M,yy,{align:'right'})}
  yy+=12;doc.setDrawColor(230,233,236);doc.line(bx,yy,W-M,yy);yy+=22;
  doc.setFont('helvetica','bold');doc.setTextColor(...ink);T('Amount Due (AUD)',bx+20,yy);T(aud(tot),W-M,yy,{align:'right'});
  let ny=yy+40;
  if(q.notes){doc.setFont('helvetica','bold');doc.setFontSize(10);T('Notes',M,ny);doc.setFont('helvetica','normal');doc.setFontSize(9.5);doc.setTextColor(...grey);const nl=doc.splitTextToSize(pdfT(q.notes),W-2*M);doc.text(nl,M,ny+16);ny+=16+nl.length*13}
  if(isInv&&S.settings.payinfo){if(ny>H-160){doc.addPage();ny=70}doc.setFillColor(243,247,241);const pl=doc.splitTextToSize(pdfT(S.settings.payinfo).replace(/\n{2,}/g,'\n'),W-2*M-28);const bh=34+pl.length*13;doc.roundedRect(M,ny-6,W-2*M,bh,6,6,'F');doc.setFont('helvetica','bold');doc.setFontSize(10);doc.setTextColor(...ink);T('Payment details',M+14,ny+12);doc.setFont('helvetica','normal');doc.setFontSize(9.5);doc.setTextColor(...grey);doc.text(pl,M+14,ny+30);doc.setFont('helvetica','bold');doc.setTextColor(...ink);T('Reference: '+ref('invoices',q),W-M-14,ny+12,{align:'right'});ny+=bh+14}
  doc.setFont('helvetica','normal');doc.setFontSize(8.5);doc.setTextColor(...grey);T(isInv?`Payment is due by ${longD(q.due?parse(q.due):addD(issued,14))}. Please use the invoice number as your payment reference.`:'This estimate is valid for 30 days from the issue date.',M,H-40);
  return doc.output('blob');
}
let sqQ=null;
function tplText(key,cid,ctx){smsC=cById(cid);smsCtx=ctx||null;const t=tplKey(key);return t?fillTpl(t.body):''}
const first=c=>(c?.name||'').split(' ')[0]||'there';
const sig=()=>`\n\nKind regards,\n${S.settings.biz||'All Aspects Landscapes'}${S.settings.phone?'\n'+S.settings.phone:''}`;
const dndStop=c=>{if(c?.dnd){alertBar(`${c.name} is on Do not disturb, so nothing was sent. Turn it off on their contact card first.`);return true}return false};
async function sendSms(cid,body){const c=cById(cid);if(!c?.phone||!body||dndStop(c))return false;{const n=Date.now();if(S.acts.some(a=>a.contactId===cid&&a.type==='sms'&&a.dir==='out'&&a.text===body&&n-a.ts<30000)){alertBar('That text was already sent to '+c.name+' a moment ago');return false}}await put('acts',{type:'sms',contactId:cid,text:body,ts:Date.now(),dir:'out'});return true}
async function sendEmail(cid,subject,body,att){const c=cById(cid);if(!c?.email||dndStop(c))return false;{const n=Date.now();if(S.acts.some(a=>a.contactId===cid&&a.type==='email'&&a.dir==='out'&&a.subject===subject&&a.text===body&&n-a.ts<30000))return false}const o={type:'email',contactId:cid,subject,text:body,ts:Date.now(),dir:'out'};if(Array.isArray(att)){const l=att.filter(x=>x&&x.name);if(l.length){o.attachment=l[0];o.attachments=l}}else if(att)o.attachment=att;await put('acts',o);return true}
async function sendQuote(qid){if(sending.has('q'+qid))return;sending.add('q'+qid);setTimeout(()=>sending.delete('q'+qid),8000);const q=S.quotes.find(x=>x.id===qid);if(!q)return;const c=cById(q.contactId)||{};if(dndStop(c))return;
  if(!c.email&&!c.phone){alertBar(`Add an email or mobile number for ${c.name||'this client'} to send the estimate.`);return}
  let f={name:pdfName(q,'quote'),id:null,link:''};try{f=await storePdf(q,'quote')}catch(e){}
  const tot=money(totalOf(q))+(S.settings.gst!==false?' inc GST':''),to=[];
  if(c.email){await sendEmail(q.contactId,`Your estimate ${ref('quotes',q)} from ${S.settings.biz||'All Aspects Landscapes'}`,`Hi ${first(c)},\n\nPlease find your estimate ${ref('quotes',q)} attached, for ${tot}. It's valid for 30 days.\n\nView and accept your estimate online: ${approveLink(q)}${(po=>po?`\n\nWant your hedges kept that way all year? See our maintenance plans and join here: ${planLink(po)}`:'')(planOffer(q.contactId))}\n\nJust reply to this email if you'd like to go ahead or have any questions.${(S.settings.quoteDocs||[]).length?'\n\nWe’ve also attached our insurance certificates of currency for your records.':''}`+sig(),[{name:f.name,id:f.id},...(S.settings.quoteDocs||[])]);to.push(c.email)}
  if(c.phone){await sendSms(q.contactId,`Hi ${first(c)}, here's your estimate ${ref('quotes',q)} from ${S.settings.biz||'All Aspects Landscapes'} for ${tot}. View and accept it here: ${approveLink(q)}${(po=>po?` Maintenance plans: ${planLink(po)}`:'')(planOffer(q.contactId))}`);to.push(c.phone)}{const po=planOffer(q.contactId);if(po&&to.length&&po.agree?.status==='ready')await put('plans',{...po,agree:{...po.agree,status:'sent',sentAt:Date.now()}})}
  const cur=S.quotes.find(x=>x.id===q.id);if(cur)await put('quotes',{...cur,status:(cur.status||'draft')==='draft'?'sent':cur.status,sentAt:cur.sentAt||Date.now(),pdf:f.id?{id:f.id,name:f.name}:cur.pdf});
  put('contacts',{...cById(q.contactId),lastTouch:Date.now()});
  alertBar(`Estimate ${ref('quotes',q)} sent by ${to.map(x=>x.includes('@')?'email':'text').join(' and ')}`);
}
async function sendInvoice(iid){if(sending.has('i'+iid))return;sending.add('i'+iid);setTimeout(()=>sending.delete('i'+iid),8000);const i=S.invoices.find(x=>x.id===iid);if(!i)return;const c=cById(i.contactId)||{};if(dndStop(c))return;
  if(!c.email&&!c.phone){alertBar(`Add an email or mobile number for ${c.name||'this client'} to send the invoice.`);return}
  let f={name:pdfName(i,'invoice'),id:null,link:''};try{f=await storePdf(i,'invoice')}catch(e){}
  const tot=money(totalOf(i))+(S.settings.gst!==false?' inc GST':''),to=[];
  if(c.email){await sendEmail(i.contactId,`Invoice ${ref('invoices',i)} from ${S.settings.biz||'All Aspects Landscapes'}`,`Hi ${first(c)},\n\nPlease find your invoice ${ref('invoices',i)} attached, for ${tot}, due ${fdate(i.due)}.${f.link?'\n\nView it online: '+f.link:''}${S.settings.payinfo?'\n\nPayment details:\n'+S.settings.payinfo+'\nReference: '+ref('invoices',i):''}\n\nThanks for choosing us.`+sig(),{name:f.name,id:f.id});to.push(c.email)}
  if(c.phone){await sendSms(i.contactId,`Hi ${first(c)}, here's your invoice ${ref('invoices',i)} from ${S.settings.biz||'All Aspects Landscapes'} for ${tot}, due ${fdate(i.due)}.${f.link?' View it and the payment details here: '+f.link:''}`);to.push(c.phone)}
  const cur=S.invoices.find(x=>x.id===i.id);if(cur)await put('invoices',{...cur,status:(cur.status||'draft')==='draft'?'sent':cur.status,sentAt:cur.sentAt||Date.now(),pdf:f.id?{id:f.id,name:f.name}:cur.pdf});
  put('contacts',{...cById(i.contactId),lastTouch:Date.now()});
  alertBar(`Invoice ${ref('invoices',i)} sent by ${to.map(x=>x.includes('@')?'email':'text').join(' and ')}`);
}

function sendQuoteOld(qid){const q=S.quotes.find(x=>x.id===qid);if(!q)return;sqQ=q;const c=cById(q.contactId)||{};
  $('sq-to').textContent=`${c.name||'Client'} · ${c.email||'no email saved'}${c.phone?' · '+c.phone:''}`;
  $('sq-email').hidden=!c.email;$('sq-text').hidden=!c.phone;$('sq-mail').hidden=true;
  $('sq-msg').textContent=c.email?'':'Add an email address to this client to email the PDF.';open('d-sendq')}
const pdfName=(q,kind)=>`${kind==='invoice'?'Invoice '+ref('invoices',q):'Estimate '+ref('quotes',q)} - ${pdfT(cName(q.contactId))}.pdf`;
async function storePdf(r,kind){const blob=await estimatePdf(r,kind);const name=pdfName(r,kind);let id=null;try{const a=await claude.use('assets');if(a){const up=await a.upload(new Blob([await blob.arrayBuffer()],{type:'application/pdf'}));id=up.id}}catch(e){}
  return {name,id,link:id?location.origin+(SHORT()?'/f/':'/_blob/')+encodeURIComponent(id):''}}
async function savePdf(blob,name){
  let dl=null;try{dl=await claude.use('downloads')}catch(e){}
  if(dl){try{await dl.save({filename:name,data:blob});return true}catch(e){}}
  try{const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);return true}catch(e){return false}
}
function mailHref(q){const c=cById(q.contactId)||{};const sub=`Your estimate ${ref('quotes',q)} from ${S.settings.biz||'All Aspects Landscapes'}`;
  const body=`Hi ${(c.name||'').split(' ')[0]||'there'},\n\nPlease find your estimate ${ref('quotes',q)} attached, for ${money(totalOf(q))}${S.settings.gst!==false?' inc GST':''}.\n\nJust reply to this email if you'd like to go ahead or have any questions.\n\nKind regards,\n${S.settings.biz||'All Aspects Landscapes'}${S.settings.phone?'\n'+S.settings.phone:''}`;
  return `mailto:${encodeURIComponent(c.email||'')}?subject=${encodeURIComponent(sub)}&body=${encodeURIComponent(body)}`}
async function markEmailed(q){await log('email',q.contactId,'Estimate '+ref('quotes',q)+' emailed as PDF');const cur=S.quotes.find(x=>x.id===q.id);if(cur&&(cur.status||'draft')==='draft')put('quotes',{...cur,status:'sent',sentAt:Date.now()})}
$('sq-email').addEventListener('click',async e=>{const b=e.currentTarget,q=sqQ;if(!q)return;b.disabled=true;$('sq-msg').textContent='Making the PDF…';
  try{const blob=await estimatePdf(q),name=pdfName(q),file=new File([blob],name,{type:'application/pdf'}),c=cById(q.contactId)||{};
    if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:name,text:`Estimate for ${c.name||''} (${c.email||''})`});$('sq-msg').textContent=`Shared. Send it to ${c.email}.`;await markEmailed(q);return}catch(err){if(err&&err.name==='AbortError'){$('sq-msg').textContent='';return}}}
    await savePdf(blob,name);$('sq-mail').href=mailHref(q);$('sq-mail').hidden=false;$('sq-msg').textContent='PDF saved. Tap “Open email to client”, attach the PDF and send.';await markEmailed(q);
  }catch(err){$('sq-msg').textContent=err.message||String(err)}finally{b.disabled=false}});
$('sq-dl').addEventListener('click',async e=>{const b=e.currentTarget,q=sqQ;if(!q)return;b.disabled=true;$('sq-msg').textContent='Making the PDF…';try{const blob=await estimatePdf(q);await savePdf(blob,pdfName(q));$('sq-msg').textContent='PDF saved.'}catch(err){$('sq-msg').textContent=err.message||String(err)}finally{b.disabled=false}});
$('sq-text').addEventListener('click',()=>{const q=sqQ;$('d-sendq').close();if(q)smsForm(q.contactId,'quote:'+q.id,'quote')});
function alertBar(m){let b=$('alertbar');if(!b){b=document.createElement('div');b.id='alertbar';b.setAttribute('role','status');b.style.cssText='position:fixed;left:12px;right:12px;bottom:96px;z-index:50;background:#1f3326;color:#fff;padding:12px 14px;border-radius:14px;font-size:14px;box-shadow:0 8px 24px #0004';document.body.appendChild(b)}b.textContent=m;b.hidden=false;clearTimeout(b._t);b._t=setTimeout(()=>b.hidden=true,5000)}
function quoteForm(q,pre){if(TECH&&!SALES())return;$('q-save').textContent=(!q||(q.status||'draft')==='draft')?'Save & send quote':'Save quote';
  qEst=q?.estimate||pre?.estimate||null;estSummary();
  editQ=q||null;preQ=pre||null;$('fq-title').textContent=q?'Edit quote '+ref('quotes',q):'New quote';
  clientSelect($('q-contact'),q?.contactId||pre?.contactId||'');
  $('q-title').value=q?.title||pre?.title||'';$('q-status').value=q?.status||'draft';$('q-notes').value=q?.notes||'';
  diffOpts($('q-diff'),q?.diff||'',diffAuto(qEst));$('q-diffwhy').textContent=diffWhy;
  qEd.set(q?.items||pre?.items);$('q-del').hidden=!q;open('d-quote');
}
$('q-diff').addEventListener('change',()=>{$('q-diff').className='dfsel '+($('q-diff').value||diffAuto(qEst)||'')});$('j-diff').addEventListener('change',()=>{const o=$('j-diff').options[0].textContent.split(': ')[1];$('j-diff').className='dfsel '+($('j-diff').value||(o||'').toLowerCase())});
$('q-contact').addEventListener('change',e=>needClient(e.target,'quote',{...(preQ||{}),title:$('q-title').value,items:qEd.get()}));
$('f-quote').addEventListener('submit',async e=>{
  e.preventDefault();const cid=$('q-contact').value;if(!cid||cid==='__new'){$('q-contact').focus();return}
  const isNew=!editQ;
  const o={...(editQ||{created:Date.now(),num:nextNum('quotes'),requestId:preQ?.requestId,by:meT()?.id||undefined}),contactId:cid,title:'Trimming job for '+cName(cid),status:$('q-status').value,notes:$('q-notes').value.trim(),items:qEd.get(),estimate:qEst||undefined,diff:$('q-diff').value||undefined};
  const send=(o.status||'draft')==='draft';if(send){o.status='sent';o.sentAt=Date.now()}
  $('d-quote').close();const qid=await put('quotes',o);
  if(send)sendQuote(qid);
  if(isNew){log('quote',cid,'Quote '+ref('quotes',o)+' created – '+money(totalOf(o)));const r=S.requests.find(x=>x.id===o.requestId);if(r&&(r.status||'new')==='new')put('requests',{...r,status:'quoted'})}
});
$('q-del').addEventListener('click',e=>armDel(e.currentTarget,async()=>{const id=editQ.id;$('d-quote').close();$('d-rec').close();await del('quotes',id)}));

/* job */
let editJ=null,preJ=null;
function jobForm(j,pre){if(TECH&&!VA())return;
  if(!S.contacts.length&&!pre?.contactId){afterContact={kind:'job',pre};contactForm();return}
  editJ=j||null;preJ=pre||null;
  const cid=j?.contactId||pre?.contactId||'';clientSelect($('j-contact'),cid);
  $('j-title').value=j?.service||pre?.service||'';
  $('j-addr').value=j?.address||pre?.address||cById(cid)?.address||'';
  $('j-date').value=j?j.date||'':pre?.date!==undefined?pre.date:(view==='schedule'?selDay:today());
  $('j-time').value=j?.time||pre?.time||'07:00';jQm=0;jCm=j?.dur||pre?.dur||120;jDm='custom';durOpts();
  $('j-status').value=j?.status||'booked';$('j-notes').value=j?.notes||pre?.notes||'';$('j-costw').hidden=!!TECH||!!(j?j.visit:pre?.visit);$('j-cost').value=(PRIV().jobCost||{})[j?.id]||'';$('j-visit').checked=!!(j?j.visit:pre?.visit);jTitle();
  {const qe=!j&&!pre?.visit?(pre?.estimate||S.quotes.find(q=>q.id===pre?.quoteId)?.estimate):null,qm=Math.round((qe?.result?.totalTime||0)*60);if(qm>0){jQm=qm;jDm='quote';durOpts();rAvail();checkClash()}}
  let sel=j?.techs||pre?.techs||(F.tech!=='all'&&F.tech!=='none'&&view==='schedule'?[F.tech]:[]);
  if(sel.length>1){const vis=!!(j?j.visit:pre?.visit),u=jobUnits({techs:sel,visit:vis})[0];if(u){const tm=teamNames().includes(u.name)&&!vis?teamMembers(u.name).map(m=>m.id):null;sel=tm&&tm.some(id=>sel.includes(id))?tm:[sel.find(id=>tById(id)?.name===u.name)||sel[0]]}}
  $('j-techs').classList.toggle('noreps',!LT().some(isRep));
  const tms=teamNames();
  $('j-techs').innerHTML=LT().length?tms.map(n=>{const ms=teamMembers(n);return `<label data-rep="0" data-teamrow><input type="checkbox" value="team:${esc(n)}"${ms.length&&ms.every(m=>sel.includes(m.id))?' checked':''}><b style="color:#111">${esc(n)}</b><small>${esc(ms.map(m=>m.name).join(' + '))}</small></label>`}).join('')+LT().map(t=>`<label data-rep="${isRep(t)?1:0}"${!isRep(t)&&((t.crew||'').trim()||t.role==='va')?' data-inteam':''}><input type="checkbox" id="j-tech-${esc(t.id)}" value="${esc(t.id)}"${sel.includes(t.id)?' checked':''}><span class="dot" style="background:${esc(t.color)}"></span>${esc(t.name)}<small>${esc(roleL(t.role))}</small></label>`).join(''):'<span class="note">Add technicians in Settings to assign jobs.</span>';
  $('j-diffw').hidden=!!(j?j.visit:pre?.visit);
  {const pq=S.quotes.find(q=>q.id===(j?.quoteId||pre?.quoteId));diffOpts($('j-diff'),j?.diff||'',(pq&&DIFF[pq.diff]&&pq.diff)||diffAuto(j?.estimate||pre?.estimate||pq?.estimate))}
  jEd.set(j?itemsOf(j):pre?.items);$('j-del').hidden=!j;$('j-black').hidden=!(cById(cid)&&stageOf(cById(cid))==='lost');checkClash();rAvail();open('d-job');
}
let jQm=0,jCm=120,jDm='custom';
function durOpts(){const el=$('j-dur'),hl=m=>{const x=m/60;return x===1?'1 hour':x+' hours'};el.innerHTML=(jQm>0?`<option value="${jQm}">${hl(jQm)} (from quote)</option>`:'')+`<option value="${jCm}" data-custom>Custom</option>`;el.selectedIndex=jDm==='quote'&&jQm>0?0:el.options.length-1;const c=$('j-cdur');c.hidden=!el.selectedOptions[0]?.hasAttribute('data-custom');c.value=String(jCm/60)}
function setDur(v){if(v){$('j-dur').innerHTML='<option value="50">50 min</option>';$('j-cdur').hidden=true}else durOpts()}
$('j-dur').addEventListener('change',()=>{jDm=$('j-dur').selectedOptions[0]?.hasAttribute('data-custom')?'custom':'quote';$('j-cdur').hidden=jDm!=='custom';if(jDm==='custom')$('j-cdur').focus();rAvail();checkClash()});
$('j-cdur').addEventListener('input',e=>{const v=Number(e.target.value);if(!(v>0))return;jCm=Math.round(v*60);const o=$('j-dur').querySelector('[data-custom]');if(o)o.value=String(jCm);rAvail();checkClash()});
const hm=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
function rAvail(){
  const box=$('j-avail'),v=$('j-visit').checked;box.hidden=!LT().length;if(box.hidden)return;const DUR=Number($('j-dur').value)||120,L=v?50:dayLen(DUR),SP=v?50:60,LONG=!v&&DUR>=SPLIT;
  const d=$('j-date').value;let reps=v?LT().filter(t=>t.role==='sales'):LT().filter(t=>!isRep(t));LT().forEach(t=>{if(t.role==='sales'&&/^alex\b/i.test(t.name||''))put('team',{...t,role:'tech'})});if(v)reps=reps.filter(t=>!/^alex\b/i.test(t.name||''));const none=!reps.length;if(none)reps=v?LT().filter(t=>!/^alex\b/i.test(t.name||'')):LT().slice();
  const mine=jTechs(),tm=$('j-time').value;if(mine.length)reps=LT().filter(t=>mine.includes(t.id));
  let units=reps.map(t=>({id:t.id,name:t.name,color:t.color,ms:[t]}));
  if(!v){const tn=teamNames();units=[...tn.map(n=>({id:'team:'+n,name:n,ms:teamMembers(n)})).filter(u=>u.ms.length).map(u=>({...u,color:u.ms[0].color,sub:u.ms.map(m=>m.name).join(' + ')})),
    ...LT().filter(t=>!isRep(t)&&t.role!=='va'&&!(t.crew||'').trim()).map(t=>({id:t.id,name:t.name,color:t.color,ms:[t]}))];
    if(mine.length)units=units.filter(u=>u.ms.some(m=>mine.includes(m.id)));}
  const wd0=d?parse(d):new Date(),ws=addD(wd0,-((wd0.getDay()+6)%7)),we=addD(ws,6),fw=x=>x.toLocaleDateString('en-AU',{day:'numeric',month:'short'});
  let h=`<header><b>${v?'Sales rep':'Team'} availability</b><span><button type="button" class="btn g s" data-ad="-7" aria-label="Previous week">‹</button><em>${esc(fw(ws))} – ${esc(fw(we))}</em><button type="button" class="btn g s" data-ad="7" aria-label="Next week">›</button></span></header>`;
  const td=today(),sel=d;
  const DAYS=[0,1,2,3,4,5,6].map(i=>{const d=ymd(addD(ws,i));if(d<td||(!v&&i>4))return{d,rows:''};const rows=units.map(t=>{const busy=sortJ(S.bookings.filter(b=>b.date===d&&b.time&&activeJ(b)&&b.id!==editJ?.id&&(b.techs||[]).some(x=>t.ms.some(m=>m.id===x))));
    const avs=t.ms.map(m=>(m.avail||[])[(parse(d).getDay()+6)%7]);if(avs.some(a=>a&&!a.on)||t.ms.some(m=>offOn(m,d)))return '';const hv=avs.filter(Boolean),st0=hv.length?Math.max(...hv.map(a=>mins(a.from))):420,en0=hv.length?Math.min(...hv.map(a=>mins(a.to))):1050,av=hv.length?{from:hm(st0),to:hm(en0)}:null;
    const bz=v?[]:busy.filter(b=>!b.visit).map(b=>({s:mins(b.time),e:mins(b.time)+(b.dur||60)}));
    const sl=[];for(let s=st0;s+L<=en0;s+=SP){if(!busy.some(b=>mins(b.time)<s+L&&mins(b.time)+(b.dur||60)>s)&&(v||gapsOk(bz,s,L))&&(!LONG||partsFit(t.ms.map(m=>m.id),d,s,DUR)))sl.push(s)}
    if(d===td){const n=new Date(),nm=n.getHours()*60+n.getMinutes(),k=sl.filter(s=>s>nm);sl.length=0;sl.push(...k)}if(!sl.length)return '';
    return `<div class="arow"><b><span class="dot" style="background:${esc(t.color)}"></span>${esc(t.name)}<small>${t.sub?esc(t.sub)+' · ':''}${busy.length?busy.length+' booked':'Free all day'}${av?' · '+esc(t12(av.from))+'–'+esc(t12(av.to)):''}</small></b><div class="slots">${busy.map(b=>`<i title="${esc(cName(b.contactId))}">${esc(t12(b.time))}–${esc(t12(hm(mins(b.time)+(b.dur||60))))} · ${b.visit?'Quote':'Job'}</i>`).join('')}${sl.map(s=>`<button type="button" data-slot="${s}" data-day="${d}" data-rep="${esc(t.id)}" aria-pressed="${t.ms.every(m=>mine.includes(m.id))&&tm===hm(s)&&d===sel}">${esc(t12(hm(s)))}</button>`).join('')}</div></div>`}).join('');return{d,rows}});
  h+=`<div class="adays">${[0,1,2,3,4,5,6].map(i=>{const x=addD(ws,i),k=ymd(x);return `<button type="button" data-aday="${k}" aria-pressed="${k===d}"${DAYS[i].rows?'':' disabled'}>${esc(x.toLocaleDateString('en-AU',{weekday:'short'}))}<b>${x.getDate()}</b></button>`}).join('')}</div>`;
  if(none&&!mine.length)h+=v?'<p class="note">No one is marked as a sales rep yet, so everyone is shown. Set roles in Settings, then Team.</p>':'<p class="note">No one is marked as a tech yet, so everyone is shown. Set roles in Settings, then Team.</p>';
  const avDays=DAYS.filter(x=>x.rows);
  h+=avDays.length?avDays.map(({d,rows})=>`<div class="aday" data-ahead="${d}">${esc(parse(d).toLocaleDateString('en-AU',{weekday:'long',day:'numeric',month:'short'}))}${d===td?' · Today':''}</div>`+rows).join(''):'<p class="note">No free times this week. Try the next week.</p>';
  if(0)[].map(t=>{const busy=[];
    const av=(t.avail||[])[(parse(d).getDay()+6)%7];if(av&&!av.on)return `<div class="arow"><b><span class="dot" style="background:${esc(t.color)}"></span>${esc(t.name)}<small>Not working this day</small></b></div>`;const st0=av?mins(av.from):420,en0=av?mins(av.to):1050;
    const sl=[];for(let s=st0;s+50<=en0;s+=50){if(!busy.some(b=>mins(b.time)<s+50&&mins(b.time)+(b.dur||60)>s))sl.push(s)}
    return `<div class="arow"><b><span class="dot" style="background:${esc(t.color)}"></span>${esc(t.name)}<small>${busy.length?busy.length+' booked':'Free all day'}${av?' · '+esc(t12(av.from))+'–'+esc(t12(av.to)):''}</small></b><div class="slots">${busy.map(b=>`<i title="${esc(cName(b.contactId))}">${esc(t12(b.time))}–${esc(t12(hm(mins(b.time)+(b.dur||60))))} · ${b.visit?'Quote':'Job'}</i>`).join('')}${sl.map(s=>`<button type="button" data-slot="${s}" data-day="${d}" data-rep="${esc(t.id)}" aria-pressed="${mine.includes(t.id)&&tm===hm(s)&&d===sel}">${esc(t12(hm(s)))}</button>`).join('')||''}</div></div>`});
  box.innerHTML=h;
}
$('j-avail').addEventListener('click',e=>{
  const dy=e.target.closest('[data-aday]');if(dy){$('j-date').value=dy.dataset.aday;checkClash();rAvail();const h=$('j-avail').querySelector(`[data-ahead="${dy.dataset.aday}"]`);h?.scrollIntoView({block:'nearest',behavior:'smooth'});return}
  const a=e.target.closest('[data-ad]');if(a){const d=$('j-date').value?parse($('j-date').value):new Date();$('j-date').value=ymd(addD(d,+a.dataset.ad));checkClash();rAvail();return}
  const b=e.target.closest('[data-slot]');if(!b)return;if(b.dataset.day)$('j-date').value=b.dataset.day;$('j-time').value=hm(+b.dataset.slot);const cb=[...$('j-techs').querySelectorAll('input')].find(i=>i.value===b.dataset.rep);if(cb)cb.checked=true;checkClash();rAvail();
});
['j-date','j-time','j-dur'].forEach(i=>$(i).addEventListener('input',rAvail));
function jTitle(){const v=$('j-visit').checked;setDur(v);rAvail();$('fj-title').textContent=editJ?(v?'Edit quote for ':'Edit job for ')+cName(editJ.contactId):(v?'New quote':'New job');checkClash()}
$('j-visit').addEventListener('change',jTitle);
const ROLE_L={tech:'Technician',crew:'Crew member',trial:'Paid trial employee',sales:'Sales rep',va:'VA'};const roleL=r=>ROLE_L[r]||'Technician';
const isRep=t=>t.role==='sales'&&!/^alex\b/i.test(t.name||'');
const jTechs=()=>[...new Set([...$('j-techs').querySelectorAll('input:checked')].filter(i=>!i.closest('label').hasAttribute('data-inteam')).filter(i=>$('j-visit').checked?($('j-techs').classList.contains('noreps')||i.closest('label').dataset.rep==='1')&&!i.value.startsWith('team:'):i.closest('label').dataset.rep!=='1').flatMap(i=>i.value.startsWith('team:')?teamMembers(i.value.slice(5)).map(m=>m.id):[i.value]))];
/* ---------- booking rules ---------- */
const GAP1=60,GAPN=30,DAYMAX=480,SPLIT=600;
const dayLen=d=>d>=SPLIT?DAYMAX:d;
function gapsOk(busy,s,L){const all=[...busy,{s,e:s+L}].sort((a,b)=>a.s-b.s);for(let i=1;i<all.length;i++){if(all[i].s-all[i-1].e<(i===1?GAP1:GAPN))return false}return true}
const jobSpans=(d,techs,skip)=>S.bookings.filter(b=>b.date===d&&b.time&&activeJ(b)&&!b.visit&&b.id!==skip&&techs.some(t=>(b.techs||[]).includes(t))).map(b=>({s:mins(b.time),e:mins(b.time)+(b.dur||60)}));
function dayFit(techs,d,dur,pref){const ms=techs.map(tById).filter(Boolean),wd=(parse(d).getDay()+6)%7,avs=ms.map(m=>(m.avail||[])[wd]);
  if(avs.some(a=>a&&!a.on)||ms.some(m=>offOn(m,d))||(!ms.length&&wd===6))return null;
  const hv=avs.filter(Boolean),st0=hv.length?Math.max(...hv.map(a=>mins(a.from))):420,en0=hv.length?Math.min(...hv.map(a=>mins(a.to))):1050;
  const all=S.bookings.filter(b=>b.date===d&&b.time&&activeJ(b)&&b.id!==editJ?.id&&techs.some(t=>(b.techs||[]).includes(t))).map(b=>({s:mins(b.time),e:mins(b.time)+(b.dur||60)})),jobs=jobSpans(d,techs,editJ?.id);
  const cand=[pref];for(let x=st0;x+dur<=en0;x+=30)cand.push(x);
  for(const x of cand){if(x>=st0&&x+dur<=en0&&!all.some(b=>b.s<x+dur&&b.e>x)&&gapsOk(jobs,x,dur))return hm(x)}return null}
/* the later days of a long job, on the days straight after the first; null if those days are not free */
function partsFit(techs,date,start,total){const wk=x=>{const g=parse(x).getDay();return g===0||g===6};if(wk(date))return null;const out=[];let left=total-DAYMAX,d=date;while(left>0){const dur=Math.min(DAYMAX,left);left-=dur;do{d=ymd(addD(parse(d),1))}while(wk(d));const t=dayFit(techs,d,dur,start);if(!t)return null;out.push({date:d,time:t,dur})}return out}
function teamFreeDay(techs,from,dur,pref){for(let i=1;i<=90;i++){const d=ymd(addD(parse(from),i)),t=dayFit(techs,d,dur,pref);if(t)return {date:d,time:t}}return {date:ymd(addD(parse(from),1)),time:hm(pref)}}
const jobVal=j=>totalOf(j)||(j.groupId?Math.max(0,...S.bookings.filter(b=>b.groupId===j.groupId).map(totalOf)):0);
const lastPart=j=>!j.groupId||j.part===j.parts;
function clashes(){
  const d=$('j-date').value;if(!d)return[];const s=mins($('j-time').value),en=s+dayLen(Number($('j-dur').value)),mine=jTechs();
  return S.bookings.filter(b=>b.date===d&&activeJ(b)&&b.id!==editJ?.id&&mins(b.time)<en&&mins(b.time)+(b.dur||60)>s&&(!mine.length||!(b.techs||[]).length||mine.some(t=>(b.techs||[]).includes(t))));
}
function offWork(){const d=$('j-date').value,tm=$('j-time').value;if(!d||!tm||$('j-status').value==='cancelled')return[];const s=mins(tm),en=s+Number($('j-dur').value||60),wd=(parse(d).getDay()+6)%7;
  const one=!$('j-visit').checked&&jTechs().length===1?['Only 1 person is assigned and jobs need 2']:[];if(!$('j-visit').checked&&wd>4)one.push('Teams only work Monday to Friday');
  if(!$('j-visit').checked&&jTechs().length){const L=dayLen(Number($('j-dur').value||60)),bz=jobSpans(d,jTechs(),editJ?.id);if(!bz.some(b=>b.s<s+L&&b.e>s)&&!gapsOk(bz,s,L))one.push('Too close to another job. Leave 1 hour after the first job of the day and 30 minutes between later jobs');
    const D0=Number($('j-dur').value||60);if(!editJ&&D0>=SPLIT&&!partsFit(jTechs(),d,s,D0))one.push([0,6].includes(parse(d).getDay())?'Jobs that take more than one day can only start Monday to Friday':'The team isn’t free on the following weekday'+(D0>DAYMAX*2?'s':'')+' to finish this job, so the days won’t be back to back')}
  return [...one,...jTechs().map(tById).filter(Boolean).map(m=>{if(offOn(m,d))return m.name+' has time off that day';const a=(m.avail||[])[wd];if(!a)return '';if(!a.on)return m.name+' doesn’t work '+parse(d).toLocaleDateString('en-AU',{weekday:'long'})+'s';if(s<mins(a.from)||en>mins(a.to))return m.name+' only works '+t12(a.from)+'–'+t12(a.to);return ''})].filter(Boolean)}
function checkClash(){
  const c=$('j-status').value==='cancelled'?[]:clashes(),ow=offWork();
  $('j-clash').hidden=!c.length&&!ow.length;
  $('j-clash').textContent=[c.length?'Overlaps with '+c.map(b=>cName(b.contactId)+' at '+t12(b.time)+(techNames(b).length?' ('+techNames(b).join(' & ')+')':'')).join(', ')+'.':'',ow.length?ow.join('; ')+'.':''].filter(Boolean).join(' ')+((c.length||ow.length)?' You can still save it.':'');
  {const el=$('j-split'),dur=Number($('j-dur').value),sp=!editJ&&!$('j-visit').checked&&dur>=SPLIT;if(el){el.hidden=!sp;if(sp){const n=Math.ceil(dur/DAYMAX),rem=dur-(n-1)*DAYMAX;el.textContent=`This is a ${dur/60}-hour job, so it will be booked over ${n} days: ${n>2?(n-1)+' days of 8 hours':'8 hours on this day'}, then ${rem/60} hour${rem===60?'':'s'} the next weekday. Only weekdays with the following weekday${n>2?'s':''} free are offered, and Friday runs on to Monday.`}}}
  $('j-save').textContent=c.length||ow.length?'Save anyway':$('j-visit').checked?'Save quote':editJ?'Save job':'Book job';
}
['j-date','j-time','j-dur','j-status'].forEach(i=>$(i).addEventListener('input',checkClash));
$('j-techs').addEventListener('change',e=>{const b=e.target;if(b&&b.type==='checkbox'&&b.checked)$('j-techs').querySelectorAll('input:checked').forEach(x=>{if(x!==b)x.checked=false});checkClash();rAvail()});
$('j-contact').addEventListener('change',e=>{if(needClient(e.target,'job',{...(preJ||{}),service:$('j-title').value,date:$('j-date').value,time:$('j-time').value,items:jEd.get()}))return;$('j-addr').value=cById(e.target.value)?.address||''});
$('f-job').addEventListener('submit',async e=>{
  e.preventDefault();const cid=$('j-contact').value;if(!cid||cid==='__new'){$('j-contact').focus();return}
  const isNew=!editJ;
  {const cl=$('j-status').value==='cancelled'||!$('j-date').value||!$('j-time').value?[]:clashes().filter(b=>b.time&&(b.techs||[]).length&&jTechs().some(t=>(b.techs||[]).includes(t)));
    const moved=!editJ||editJ.date!==$('j-date').value||editJ.time!==$('j-time').value||Number($('j-dur').value)!==editJ.dur||jTechs().join()!==(editJ.techs||[]).join();
    if(cl.length&&moved&&!confirm('This would double-book '+([...new Set(cl.flatMap(b=>(b.techs||[]).filter(t=>jTechs().includes(t)).map(t=>tById(t)?.name).filter(Boolean)))].join(' & ')||'this team')+'.\n\nIt overlaps with '+cl.slice(0,3).map(b=>cName(b.contactId)+' at '+t12(b.time)).join(', ')+(cl.length>3?' and '+(cl.length-3)+' more':'')+' on '+fdate($('j-date').value)+'.\n\nSave it anyway?'))return}
  const o={...(editJ||{created:Date.now(),num:nextNum('bookings'),quoteId:preJ?.quoteId,requestId:preJ?.requestId,estimate:preJ?.estimate||S.quotes.find(q=>q.id===preJ?.quoteId)?.estimate}),contactId:cid,service:$('j-visit').checked?'Quote for '+cName(cid):editJ&&editJ.service&&editJ.contactId===cid&&(editJ.groupId||!/^(Trimming job|Job) for /i.test(editJ.service))?editJ.service:'Trimming job for '+cName(cid),address:$('j-addr').value.trim()||cById(cid)?.address||'',date:$('j-date').value,time:$('j-date').value?$('j-time').value:'',dur:Number($('j-dur').value),status:$('j-status').value,techs:jTechs(),notes:$('j-notes').value.trim(),items:jEd.get(),visit:$('j-visit').checked||undefined,diff:$('j-diff').value||undefined};
  delete o.price;if(!o.num)o.num=nextNum('bookings');const jCostV=TECH?null:(+$('j-cost').value||0);
  let parts=null;if(isNew&&!o.visit&&o.date&&o.dur>=SPLIT){const n=Math.ceil(o.dur/DAYMAX),total=o.dur,items=o.items,base=o.service,gid=uid();parts=[];
    Object.assign(o,{dur:DAYMAX,groupId:gid,part:1,parts:n,items:[],service:base+` (day 1 of ${n})`});let prev=o.date,left=total-DAYMAX;
    const fit=partsFit(o.techs,o.date,mins(o.time||'08:00'),total);
    for(let k=2;k<=n;k++){const dur=Math.min(DAYMAX,left);left-=dur;const sl=fit?fit[k-2]:teamFreeDay(o.techs,prev,dur,mins(o.time||'08:00'));prev=sl.date;
      parts.push({...o,dur,date:sl.date,time:sl.time,part:k,items:k===n?items:[],service:base+` (day ${k} of ${n})`})}}
  const changed=editJ&&(editJ.date!==o.date||editJ.time!==o.time||editJ.status!==o.status);
  $('d-job').close();const jid=await put('bookings',o);if(jCostV!==null&&jid&&((PRIV().jobCost||{})[jid]||0)!==jCostV)savePriv({jobCost:{...(PRIV().jobCost||{}),[jid]:jCostV}});
  if(parts){for(const x of parts){await put('bookings',{...x,num:nextNum('bookings')})}
    alertBar(`Booked over ${parts.length+1} days: ${fdate(o.date)} ${t12(o.time)} (8 h), `+parts.map(x=>`${fdate(x.date)} ${t12(x.time)} (${x.dur/60} h)`).join(', ')+'. Open any day to move it.')}
  if(isNew||changed)log('job',cid,(isNew?'Job '+ref('bookings',o)+' booked: ':'Job updated: ')+(o.service||'job')+(o.date?' – '+fdate(o.date)+(o.time?' '+t12(o.time):''):' (unscheduled)')+(o.status!=='booked'?' · '+ST.job[o.status][0]:''));
  if(isNew&&o.visit){const r=S.requests.find(x=>x.id===o.requestId);if(r&&(r.status||'new')==='new')put('requests',{...r,status:'booked'})}
  else if(isNew){
    if(cById(cid)?.status==='lead')put('contacts',{...cById(cid),status:'customer'});
    const q=S.quotes.find(x=>x.id===o.quoteId);if(q)put('quotes',{...q,status:'converted',jobId:jid});
    const r=S.requests.find(x=>x.id===o.requestId);if(r)put('requests',{...r,status:'converted'});
  }
  if(o.date)selDay=o.date;
});
$('j-del').addEventListener('click',e=>armDel(e.currentTarget,async()=>{const id=editJ.id;$('d-job').close();$('d-rec').close();await del('bookings',id)}));

/* invoice */
let editI=null,preI=null;
function invoiceForm(i,pre){if(TECH)return;
  editI=i||null;preI=pre||null;$('fi-title').textContent=i?'Edit invoice '+ref('invoices',i):'New invoice';
  clientSelect($('i-contact'),i?.contactId||pre?.contactId||'');
  $('i-issued').value=i?.issued||today();$('i-due').value=i?.due||ymd(addD(new Date(),+(S.settings.terms??14)));
  $('i-status').value=i?.status||'draft';$('i-notes').value=i?.notes||'';$('i-statusw').hidden=!i;$('i-save').textContent=(!i||(i.status||'draft')==='draft')?'Save & send invoice':'Save invoice';
  iEd.set(i?.items||pre?.items);$('i-del').hidden=!i;open('d-invoice');
}
$('i-issued').addEventListener('change',()=>{if(!editI&&$('i-issued').value)$('i-due').value=ymd(addD(parse($('i-issued').value),+(S.settings.terms??14)))});
$('i-contact').addEventListener('change',e=>needClient(e.target,'invoice',{...(preI||{}),items:iEd.get()}));
$('f-invoice').addEventListener('submit',async e=>{
  e.preventDefault();const cid=$('i-contact').value;if(!cid||cid==='__new'){$('i-contact').focus();return}
  const isNew=!editI;
  const o={...(editI||{created:Date.now(),num:nextNum('invoices'),jobId:preI?.jobId}),contactId:cid,issued:$('i-issued').value,due:$('i-due').value,status:$('i-status').value,notes:$('i-notes').value.trim(),items:iEd.get()};
  if(o.status==='paid'&&!o.paidAt)o.paidAt=Date.now();
  const send=o.status==='draft';if(send){o.status='sent';o.sentAt=Date.now()}
  $('d-invoice').close();const id=await put('invoices',o);
  if(send)sendInvoice(id);
  if(isNew){log('invoice',cid,'Invoice '+ref('invoices',o)+' created – '+money(totalOf(o)));const j=S.bookings.find(x=>x.id===o.jobId);if(j)put('bookings',{...j,invoiceId:id})}
});
$('i-del').addEventListener('click',e=>armDel(e.currentTarget,async()=>{const inv=editI;$('d-invoice').close();$('d-rec').close();await del('invoices',inv.id);const j=S.bookings.find(x=>x.invoiceId===inv.id);if(j){const n={...j};delete n.invoiceId;put('bookings',n)}}));

const FORMS={plan:(x,p)=>planForm(null,p),automation:(x,p)=>autoForm(null),campaign:(x,p)=>campForm(null),contact:()=>contactForm(),lead:(x,p)=>contactForm(null,{lead:true}),request:(x,p)=>contactForm(null,{lead:true}),quote:quoteForm,job:jobForm,invoice:invoiceForm};

/* ---------- record view ---------- */
let recOpen=null;
const COLS={request:'requests',quote:'quotes',job:'bookings',invoice:'invoices'};
function itemsTable(r){
  const items=itemsOf(r);if(!items.length)return '<p class="note">No line items.</p>';
  const t=totals(items);
  return `<div class="scroll"><table class="rec-items"><thead><tr><th>Item</th><th class="r">Qty</th><th class="r">Price</th><th class="r">Total</th></tr></thead><tbody>${items.map(x=>`<tr><td>${esc(x.desc)}</td><td class="r">${esc(x.qty)}</td><td class="r">${money(x.price)}</td><td class="r">${money(x.qty*x.price)}</td></tr>`).join('')}</tbody></table></div>
  <div class="tot" style="margin-top:8px"><div><span>Subtotal</span><span>${money(t.sub)}</span></div>${S.settings.gst!==false?`<div><span>GST 10%</span><span>${money(t.gst)}</span></div>`:''}<div class="big"><span>Total</span><span>${money(t.total)}</span></div></div>`;
}
const metaBox=(l,v)=>v?`<div><span>${l}</span>${v}</div>`:'';
const clientLink=id=>TECH?esc(cName(id)):`<button class="link" data-oc="${esc(id)}">${esc(cName(id))}</button>`;
const omwToday=r=>!!r.omwAt&&sydDate(r.omwAt)===sydDate(Date.now());
const omwTime=r=>{const q=sydParts(r.omwAt);return t12(pad(q.h)+':'+pad(q.m))};
/* one tap, one action: a second tap on the same send or save button within a moment is ignored */
const tapLock=new Map(),sending=new Set();
function locked(key,ms){const n=Date.now();if((tapLock.get(key)||0)>n)return true;tapLock.set(key,n+(ms||1500));if(tapLock.size>200)for(const [k,v] of tapLock)if(v<n)tapLock.delete(k);return false}
document.addEventListener('submit',e=>{const f=e.target;if(!f||!f.id)return;let sig='';try{sig=[...f.querySelectorAll('input,select,textarea')].map(x=>x.type==='checkbox'||x.type==='radio'?(x.checked?1:0):x.type==='password'?'':x.value).join('|').slice(0,600)}catch(x){}if(locked('form:'+f.id+':'+sig,500)){e.preventDefault();e.stopImmediatePropagation()}},true);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act],[data-res],[data-pn],[data-hdyes],[data-hdno],#cc-send,#em-send,#rv-sms,#rv-email,#tsw-submit,#rv-save,#to-save,#ct-save,#cc-cbsave,#sq-email');if(!b||b===armed)return;
  if(b.dataset.act==='copy'||b.dataset.act==='pdf')return;const key=(b.id?b.id+':':'a:'+(b.dataset.act||b.dataset.res||(b.dataset.pn?'pn':'hd'))+':')+(b.dataset.pn||b.dataset.hdyes||b.dataset.hdno||(cc&&b.closest('dialog')&&b.closest('dialog').contains(document.getElementById('cc-send'))?'cc'+cc.cid+(cc.bid||''):'')||(b.closest('#d-emp')?empOpen:'')||recOpen?.id||'');if(locked(key)){e.preventDefault();e.stopImmediatePropagation()}},true);
function showRec(kind,id){recOpen={kind,id};fillRec();open('d-rec')}
function fillRec(){
  const{kind,id}=recOpen;const col=COLS[kind];const r=S[col].find(x=>x.id===id);if(!r){$('d-rec').close();return}
  const c=cById(r.contactId);let title,st,meta='',acts='',body='';
  const A=(act,label,p)=>`<button class="btn ${p?'p':'g'} s" data-act="${act}">${label}</button>`;
  if(kind==='request'){
    title='Request';st=tag('request',r.status||'new');
    meta=metaBox('Client',clientLink(r.contactId))+metaBox('Received',esc(new Date(r.created||Date.now()).toLocaleDateString('en-AU',{day:'numeric',month:'short',year:'numeric'})))+metaBox('Preferred date',esc(fdate(r.pref)));
    acts=A('r2v','Book quote visit',(r.status||'new')==='new')+A('r2q','Create quote',r.status==='booked')+A('r2j','Create job')+(r.status!=='archived'?A('archive','Archive'):'');
    body=`<p style="white-space:pre-wrap">${esc(r.details)}</p>`;
  }else if(kind==='quote'){
    const s=r.status||'draft';title='Quote for '+cName(r.contactId);st=tag('quote',s)+diffTag(r);
    meta=metaBox('Client',clientLink(r.contactId))+metaBox('For',esc(r.title))+metaBox('Total',`<b>${money(totalOf(r))}</b>`);
    acts=A('sendq',s==='draft'?'Send estimate':'Resend estimate',s==='draft')+A('pdf','Download PDF')+(s==='draft'||s==='sent'?A('approve','Mark approved',s==='sent')+A('decline','Declined'):'')+(TECH?'':(s!=='converted'&&s!=='declined'?A('q2j','Convert to job',s==='approved'):'')+(r.jobId&&S.bookings.some(j=>j.id===r.jobId)?A('openjob','View job'):'')+(s!=='declined'&&estPlans(r.contactId)?(po=>po?(po.agree?.status==='signed'?'':A('qpsign','Sign plan on this phone',true)+A('qpsend',po.agree?.status==='sent'?'Send plan link again':'Send plan link')):S.plans.some(x=>x.contactId===r.contactId&&x.active!==false)?'':A('qplan','Offer maintenance plan',true))(planOffer(r.contactId)):''));
    body=itemsTable(r)+(r.notes?`<p style="white-space:pre-wrap">${esc(r.notes)}</p>`:'')+estHtml(r.estimate,false);
  }else if(kind==='job'){
    const s=r.status||'booked';title=(r.visit?'Quote for ':'Job for ')+cName(r.contactId);st=tag('job',s)+diffTag(r);
    const techs=techNames(r);
    meta=metaBox('Client',clientLink(r.contactId))+(r.visit?'':metaBox('Job',esc(r.service||'')))+(r.visit?'':metaBox('When',esc(r.date?fdate(r.date)+(r.time?' · '+t12(r.time):'')+' · '+(r.dur||60)/60+' h':'Unscheduled')))+metaBox('Team',esc(techs.join(', ')||'Unassigned'))+(ad=>metaBox('Address',ad?`<a href="${esc(mapHref(ad))}" target="_blank" rel="noopener">${esc(ad)}</a>`:'No address saved'))(r.address||c?.address||'');
    const inv=S.invoices.find(i=>i.id===r.invoiceId);
    acts=(c?.phone?(omwToday(r)?`<button class="btn g s" data-act="omw" title="Tap twice to send it again">✓ On my way sent ${esc(omwTime(r))}</button>`:A('omw','On my way',s==='booked'||s==='confirmed'))+`<button class="btn g s" data-call="${esc(c.id)}">Call</button><button class="btn g s" data-sms="${esc(c.id)}" data-ctx="job:${esc(r.id)}">Text</button>`:'')
      +(!r.visit&&s!=='done'&&s!=='cancelled'?A('finish','Finish job',1):'')+(r.visit&&s!=='done'&&s!=='cancelled'&&s!=='noshow'?A('complete','Visit done')+A('noshow','No-show'):'')+(!r.visit&&s==='done'&&!held(r)&&lastPart(r)?A('review','Request review',1):'')
      +(TECH?(r.visit&&SALES()?A('v2q','Create quote',1):''):r.visit?A('v2q','Create quote',s==='done'):inv?A('openinv','View invoice'):s==='done'?(held(r)?A('resolve','Mark resolved',1):lastPart(r)?A('j2i','Create invoice',1):''):'');
    body=(held(r)&&!TECH?`<p class="clash" style="color:#7a2e00">${r.completion.approved==='no'?'The client did not approve this job.':'The client was not home.'} The invoice is on hold. Check with the client, then tap Mark resolved.</p>`:'')+doneHtml(r)+estHtml(estOf(r),true)+(TECH?'':itemsTable(r))+(r.notes?`<h3 style="margin-top:14px">Notes</h3><p style="white-space:pre-wrap">${esc(r.notes)}</p>`:'');
  }else{
    const s=invSt(r);title='Invoice '+ref('invoices',r);st=tag('invoice',s);
    meta=metaBox('Client',clientLink(r.contactId))+metaBox('Issued',esc(fdate(r.issued)))+metaBox('Due',esc(fdate(r.due)))+metaBox('Total',`<b>${money(totalOf(r))}</b>`)+(r.status==='paid'?metaBox('Paid',esc((r.paidAt?fdate(ymd(new Date(r.paidAt))):'Yes')+(PAIDBY[r.paidBy]?' · '+PAIDBY[r.paidBy]:''))):'')+(!TECH&&r.xero?metaBox('Xero',r.xero.error?'<span style="color:#8a1c13;font-weight:600">Not copied: '+esc(r.xero.error)+'</span>':r.xero.id?esc('Copied'+(r.xero.payId?' · payment recorded':r.xero.pay&&r.xero.pay.error?'':''))+(r.xero.pay&&r.xero.pay.error?'<br><span style="color:#8a1c13;font-weight:600">'+esc(r.xero.pay.error)+'</span>':'')+(r.xero.unpaidFlag?'<br><span style="color:#8a1c13;font-weight:600">Still shows paid in Xero</span>':''):''):'');
    acts=(s!=='paid'?A('textinv',s==='draft'?'Send invoice':'Resend invoice',s==='draft'):'')+A('pdf','Download PDF')+(s!=='paid'?A('paid','Mark paid',s!=='draft'):A('unpaid','Mark unpaid'))+(r.jobId&&S.bookings.some(j=>j.id===r.jobId)?A('openjob','View job'):'');
    body=itemsTable(r)+(r.notes?`<p style="white-space:pre-wrap">${esc(r.notes)}</p>`:'')+(S.settings.payinfo?`<p class="note" style="white-space:pre-wrap">${esc(S.settings.payinfo)}</p>`:'');
  }
  $('rec-edit').hidden=TECH&&kind!=='quote';
  $('rec-title').textContent=title;$('rec-tag').innerHTML=st;$('rec-meta').innerHTML=meta;$('rec-acts').innerHTML=acts;$('rec-body').innerHTML=body;
}
function docText(kind,r){
  const items=itemsOf(r),t=totals(items),s=S.settings;
  const head=[s.biz,s.abn?'ABN '+s.abn:'',s.phone,s.email,s.address].filter(Boolean).join('\n');
  const lines=items.map(x=>`${x.desc} — ${x.qty} × ${money(x.price)} = ${money(x.qty*x.price)}`).join('\n');
  const tot=`Subtotal: ${money(t.sub)}${s.gst!==false?`\nGST: ${money(t.gst)}`:''}\nTotal: ${money(t.total)}`;
  if(kind==='quote')return `${head}\n\nQUOTE ${ref('quotes',r)}\nFor: ${cName(r.contactId)}\n${r.title||''}\n\n${lines}\n\n${tot}${r.notes?'\n\n'+r.notes:''}`;
  return `${head}\n\n${s.gst!==false?'TAX INVOICE':'INVOICE'} ${ref('invoices',r)}\nBill to: ${cName(r.contactId)}${cById(r.contactId)?.address?'\n'+cById(r.contactId).address:''}\nIssued: ${fdate(r.issued)}  Due: ${fdate(r.due)}\n\n${lines}\n\n${tot}${s.payinfo?'\n\nHow to pay:\n'+s.payinfo:''}${r.notes?'\n\n'+r.notes:''}`;
}
$('rec-acts').addEventListener('click',async e=>{
  const b=e.target.closest('[data-act]');if(!b)return;const{kind,id}=recOpen;const col=COLS[kind];const r=S[col].find(x=>x.id===id);if(!r)return;
  const a=b.dataset.act;
  const go=(fn)=>{$('d-rec').close();fn()};
  if(a==='r2q')go(()=>quoteForm(null,{contactId:r.contactId,title:(r.details||'').split('\n')[0].slice(0,60),requestId:r.id}));
  else if(a==='r2v')go(()=>visitForm(r.contactId,r));
  else if(a==='v2q')go(()=>quoteForm(null,{contactId:r.contactId,title:(r.service||'').replace(/^Quote (visit:? ?|for .*)/,''),requestId:r.requestId}));
  else if(a==='r2j')go(()=>jobForm(null,{contactId:r.contactId,service:(r.details||'').split('\n')[0].slice(0,60),notes:r.details,requestId:r.id,date:r.pref||undefined}));
  else if(a==='archive')put('requests',{...r,status:'archived'});
  else if(a==='textquote'){if((r.status||'draft')==='draft')sendQuote(r.id);else armDel(b,()=>sendQuote(r.id))}
  else if(a==='sendq'){if((r.status||'draft')==='draft'){b.disabled=true;b.textContent='Sending…';sendQuote(r.id)}else armDel(b,()=>{b.disabled=true;b.textContent='Sending…';sendQuote(r.id)})}
  else if(a==='pdf'){try{const blob=await estimatePdf(r,kind);await savePdf(blob,pdfName(r,kind))}catch(err){alertBar(err.message||String(err))}}
  else if(a==='approve'){await put('quotes',{...r,status:'approved'});log('quote',r.contactId,'Quote '+ref('quotes',r)+' approved')}
  else if(a==='decline'){await put('quotes',{...r,status:'declined'});log('quote',r.contactId,'Quote '+ref('quotes',r)+' declined')}
  else if(a==='q2j')go(()=>jobForm(null,{contactId:r.contactId,service:r.title,items:r.items,quoteId:r.id,requestId:r.requestId,notes:r.notes,date:''}));
  else if(a==='qplan')go(()=>planForm(null,{contactId:r.contactId}));
  else if(a==='qpsign'){const po=planOffer(r.contactId);if(po)window.open(planLink(po),'_blank','noopener')}
  else if(a==='qpsend'){const po=planOffer(r.contactId);if(po)sendPlanLink(po,b)}
  else if(a==='openjob')showRec('job',r.jobId||S.bookings.find(j=>j.quoteId===r.id)?.id);
  else if(a==='omw'){const send=async()=>{b.disabled=true;if(await sendSms(r.contactId,tplText('omw',r.contactId,'job:'+r.id))){const cur=S.bookings.find(x=>x.id===r.id)||r;await put('bookings',{...cur,omwAt:Date.now(),omwBy:meT()?.id||''});alertBar('“On my way” text sent to '+cName(r.contactId));if(!db)render()}else b.disabled=false};if(omwToday(r))armDel(b,send);else await send()}
  else if(a==='start'){await put('bookings',{...r,status:'inprogress',started:Date.now()});log('job',r.contactId,'Job '+ref('bookings',r)+' started')}
  else if(a==='finish')finishForm(r.id);
  else if(a==='review')reviewQR(r.contactId);
  else if(a==='complete'){await put('bookings',{...r,status:'done',completed:Date.now()});log('job',r.contactId,'Job '+ref('bookings',r)+' completed');await planInvoice(r.id)}
  else if(a==='noshow'){await put('bookings',{...r,status:'noshow',noshowAt:Date.now()});log('job',r.contactId,'Quote visit marked No-show');alertBar('Marked No-show')}
  else if(a==='resolve'){await put('bookings',{...r,resolved:Date.now()});log('job',r.contactId,'Job '+ref('bookings',r)+' marked resolved – invoice released')}
  else if(a==='j2i')go(()=>invoiceForm(null,{contactId:r.contactId,items:itemsOf(r),jobId:r.id}));
  else if(a==='openinv')showRec('invoice',r.invoiceId);
  else if(a==='textinv'){if((r.status||'draft')==='draft'){b.disabled=true;b.textContent='Sending…';sendInvoice(r.id)}else armDel(b,()=>{b.disabled=true;b.textContent='Sending…';sendInvoice(r.id)})}
  else if(a==='paid'){paidAsk=r.id;$('pd-what').textContent='Invoice '+ref('invoices',r)+' · '+money(totalOf(r))+' · '+cName(r.contactId);open('d-paid')}
  else if(a==='unpaid'){const n={...r,status:'sent'};delete n.paidAt;delete n.paidBy;await put('invoices',n)}
  else if(a==='copy'){const txt=docText(kind,r);try{await navigator.clipboard.writeText(txt);b.textContent='Copied'}catch{b.textContent='Copy failed';$('rec-body').insertAdjacentHTML('beforeend',`<div class="preview">${esc(txt)}</div>`)}setTimeout(()=>{b.textContent='Copy as text'},1800)}
});
const PAIDBY={transfer:'Direct transfer',cash:'Cash'};let paidAsk=null;
$('d-paid').addEventListener('click',async e=>{const b=e.target.closest('[data-paidby]');if(!b||!paidAsk)return;const id=paidAsk,by=b.dataset.paidby;paidAsk=null;$('d-paid').close();if(locked('paid:'+id,3000))return;
  const r=S.invoices.find(x=>x.id===id);if(!r||r.status==='paid')return;await put('invoices',{...r,status:'paid',paidAt:Date.now(),paidBy:by});log('invoice',r.contactId,'Invoice '+ref('invoices',r)+' paid by '+PAIDBY[by].toLowerCase()+' – '+money(totalOf(r)));if($('d-rec').open&&recOpen&&recOpen.id===id)fillRec()});
$('rec-edit').addEventListener('click',()=>{const{kind,id}=recOpen;const r=S[COLS[kind]].find(x=>x.id===id);$('d-rec').close();FORMS[kind](r)});

/* ---------- client view ---------- */
let openC=null;
function fillView(id){
  const c=cById(id);if(!c){$('d-view').close();return}
  $('v-av').textContent=ini(c.name);$('v-name').textContent=c.name;
  setHTML($('v-unk'),c.unknownCaller&&(!TECH||VA())?`<div class="unkbox"><b>This number wasn’t in the CRM.</b> It was added because they ${c.via==='text'?'texted':'called'} the business number${c.via==='text'?'':' and nobody answered'}.<div class="acts"><button type="button" class="btn p s" data-unk="keep">Keep as a lead</button><button type="button" class="btn g s" data-unk="dnd">Do not disturb</button><button type="button" class="btn g s" data-unk="spam" style="color:#8a1c13;border-color:#b3261e">Spam: block and delete</button></div></div>`:'');
  $('v-meta').textContent=[ST.contact[c.status]?.[0],SRC[srcOf(c)],c.unsub?'Unsubscribed':c.marketing?'OK to market':''].filter(Boolean).join(' · ');
  $('v-dnd').checked=!!c.dnd;$('v-col').value=colOf(c);$('v-hd').checked=!!c.hd;
  $('v-hdbox').hidden=!c.hd||TECH;$('v-hdbox').innerHTML=c.hd?`<b>Waiting on your decision.</b> ${esc(c.notes||'')}<div class="acts"><button type="button" class="btn p s" data-hdyes>We’ll do it: VA to call back</button><button type="button" class="btn g s" data-hdno>Not for us: outside area</button></div>`:'';
  $('v-lead').innerHTML=(lqText(c)?`<div class="ans"><b>Qualifying answers:</b> ${esc(lqText(c))}</div>`:'')+srcStory(c)+(c.web?.meta?`<label class="ans" style="display:flex;align-items:center;gap:10px;margin-top:8px;cursor:pointer"><input type="checkbox" data-nometa style="width:20px;height:20px;flex:none"${c.noMeta?' checked':''}> <span>They asked us not to share their details with Meta</span></label>`:'')+(c.photos?.length?`<div class="vph">${c.photos.map(ph=>`<a href="/_blob/${encodeURIComponent(ph.id)}" target="_blank" rel="noopener"><img src="/_blob/${encodeURIComponent(ph.id)}" alt="Photo of the hedge" loading="lazy"></a>`).join('')}</div>`:'');
  $('v-stage').innerHTML=STAGES.map(x=>`<option value="${x[0]}"${x[0]===stageOf(c)?' selected':''}>${esc(x[1])}</option>`).join('');
  $('v-phone').innerHTML=c.phone?`<button type="button" class="link" data-call="${esc(c.id)}">${esc(c.phone)}</button>`:'No phone number';
  $('v-email').innerHTML=c.email?`<button type="button" class="link" data-conv="${esc(c.id)}" data-chan="email">${esc(c.email)}</button>`:'';
  $('v-addr').innerHTML=c.address?`<a href="${esc(mapHref(c.address))}" target="_blank" rel="noopener">${esc(c.address)}</a>`:'';
  $('v-acts').innerHTML=(c.phone?`<button class="btn p" data-call="${esc(c.id)}">Call</button><button class="btn g" data-conv="${esc(c.id)}" data-chan="sms">Text</button>`:'')+(c.email?`<button class="btn g" data-conv="${esc(c.id)}" data-chan="email">Email</button>`:'')+`<button class="btn g" data-new="quote" data-for="${esc(c.id)}">Quote</button><button class="btn g" data-new="job" data-for="${esc(c.id)}">Job</button><button class="btn g" data-new="invoice" data-for="${esc(c.id)}">Invoice</button>`;
  if(document.activeElement!==$('v-notes'))$('v-notes').value=c.notes||'';
  const mine=k=>S[k].filter(x=>x.contactId===id);
  const sec=(h,rows)=>rows.length?`<h3 style="margin-top:14px">${h}</h3><ul class="list card">${rows.join('')}</ul>`:'';
  const owed=mine('invoices').filter(i=>i.status==='sent').reduce((s,i)=>s+totalOf(i),0);
  const paidT=mine('invoices').filter(i=>i.status==='paid').reduce((s,i)=>s+totalOf(i),0);
  const valT=mine('invoices').reduce((s,i)=>s+totalOf(i),0)+mine('bookings').filter(j=>!j.visit&&!j.invoiceId&&j.status!=='cancelled'&&j.status!=='noshow').reduce((s,j)=>s+totalOf(j),0);
  $('v-money').innerHTML=metaBox('Total customer value',`<b>${money(valT)}</b>`)+metaBox('Total paid',`<b>${money(paidT)}</b>`);
  $('v-work').innerHTML=(owed?`<p><b>Owing: ${money(owed)}</b></p>`:'')
    +sec('Quotes',mine('quotes').sort((a,b)=>(b.num||0)-(a.num||0)).map(quoteRow))
    +sec('Maintenance plans',mine('plans').map(planRow))+(js=>sec('Jobs',(jobAll?js:js.slice(0,3)).map(j=>jobRow(j,true)))+(js.length>3?`<button type="button" class="link" id="v-jobmore" aria-expanded="${jobAll}" style="margin:8px 0 0 16px">${jobAll?'Show less':'Show all '+js.length}</button>`:''))(sortJ(mine('bookings')).reverse())+sec('Invoices',mine('invoices').sort((a,b)=>(b.num||0)-(a.num||0)).map(invRow));
  const tl=S.acts.filter(a=>a.contactId===id).sort((a,b)=>b.ts-a.ts);
  const tlB=$('v-tlmore');tlB.hidden=tl.length<=3;tlB.textContent=tlAll?'Show less':'Show all '+tl.length;tlB.setAttribute('aria-expanded',tlAll);
  $('v-tl').innerHTML=tl.length?(tlAll?tl:tl.slice(0,3)).map(a=>`<li><b>${esc(AL[a.type]||'Activity')}</b> ${esc(a.text)}<small>${esc(new Date(a.ts).toLocaleString('en-AU',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}))}</small></li>`).join(''):'<li class="note">Nothing logged yet</li>';
}
let tlAll=false,jobAll=false;
$('v-work').addEventListener('click',e=>{if(e.target.closest('#v-jobmore')){jobAll=!jobAll;fillView(openC)}});
function viewContact(id){if(TECH&&!VA())return;openC=id;tlAll=false;jobAll=false;fillView(id);open('d-view')}
$('v-tlmore').addEventListener('click',()=>{tlAll=!tlAll;fillView(openC)});
$('v-notes').addEventListener('change',()=>{const c=cById(openC);const n=$('v-notes').value.trim();if(c&&n!==(c.notes||''))put('contacts',{...c,notes:n})});
$('v-edit').addEventListener('click',()=>{$('d-view').close();contactForm(cById(openC))});
$('v-col').addEventListener('change',async()=>{await setCol(openC,$('v-col').value);fillView(openC)});
$('v-hd').addEventListener('change',async()=>{await setHd(openC,$('v-hd').checked,cById(openC)?.notes||'');fillView(openC)});
$('v-lead').addEventListener('change',async e=>{const c=cById(openC);if(!c||!e.target.matches('[data-nometa]'))return;const n={...c};if(e.target.checked)n.noMeta=true;else delete n.noMeta;await put('contacts',n);alertBar(e.target.checked?c.name+' is left out of what’s sent to Meta':c.name+' can be included again')});
$('v-hdbox').addEventListener('click',async e=>{const c=cById(openC);if(!c)return;if(e.target.closest('[data-hdyes]')){const n={...c,score:'green',scoreBy:'manual',cbAt:Date.now()};delete n.hd;delete n.hdAt;await put('contacts',n);await put('acts',{type:'note',contactId:c.id,text:'Harry decided: we’ll do it. VA to call back and book',ts:Date.now()});alertBar(c.name+' is back on the Workflow call-back list');fillView(openC)}else if(e.target.closest('[data-hdno]')){const n={...c,score:'red',scoreBy:'manual'};delete n.hd;delete n.hdAt;delete n.cbAt;await put('contacts',n);await put('acts',{type:'note',contactId:c.id,text:'Harry decided: not for us',ts:Date.now()});for(const v of S.bookings.filter(x=>x.contactId===c.id&&x.visit&&activeJ(x)&&x.status!=='done'))await put('bookings',{...v,status:'cancelled'});setStage(c.id,'outside',true);alertBar(c.name+' moved to Outside service area');fillView(openC)}});

/* ---------- texting & calling ---------- */
let smsC=null,smsCtx=null;
function ctxRec(ctx){if(!ctx)return{};const[k,id]=ctx.split(':');const r=S[COLS[k]]?.find(x=>x.id===id);return r?{kind:k,r}:{}}
function fillTpl(body){
  const c=smsC||{};const{kind,r}=ctxRec(smsCtx);
  const job=kind==='job'?r:sortJ(S.bookings.filter(x=>x.contactId===c.id&&x.date&&x.date>=today()&&activeJ(x)))[0];
  const techs=job?techNames(job):[];
  const num=kind==='quote'?ref('quotes',r):kind==='invoice'?ref('invoices',r):'';
  const total=kind==='quote'||kind==='invoice'?money(totalOf(r))+(S.settings.gst!==false?' inc GST':''):'';
  return body.replace(/\{name\}/g,(c.name||'').split(' ')[0]).replace(/\{date\}/g,job?.date?fdate(job.date):'[date]').replace(/\{time\}/g,job?.time?t12(job.time):'[time]')
    .replace(/\{service\}/g,(kind==='quote'?r.title:job?.service)||'your job').replace(/\{tech\}/g,techs.join(' & ')||'your technician').replace(/\{address\}/g,job?.address||c.address||'your place')
    .replace(/\{number\}/g,num).replace(/\{total\}/g,total).replace(/\{due\}/g,kind==='invoice'?fdate(r.due):'').replace(/\{payinfo\}/g,S.settings.payinfo||'').replace(/\{business\}/g,S.settings.biz||'').replace(/ {2,}/g,' ').trim();
}
function smsForm(cid,ctx,key){if(dndStop(cById(cid)))return;
  smsC=cById(cid);smsCtx=ctx||null;if(!smsC)return;
  $('s-to').textContent=smsC.name;$('s-phone').textContent=smsC.phone;
  $('s-tpl').innerHTML='<option value="">Write my own</option>'+tpls().map(t=>`<option value="${esc(t.id)}">${esc(t.name)}</option>`).join('');
  const{kind,r}=ctxRec(ctx);
  const k=key||(kind==='job'?(r.status==='done'?'thanks':'confirm'):kind==='quote'?'quote':kind==='invoice'?'invoice':smsC.status==='lead'?'lead':null);
  const t=k?tplKey(k):null;
  $('s-tpl').value=t&&tpls().includes(t)?t.id:'';$('s-body').value=t?fillTpl(t.body):'';updSms();open('d-sms');
}
function updSms(){const b=$('s-body').value;$('s-open').href=smsHref(smsC?.phone,b);const n=b.length;$('s-count').textContent=n+' characters · '+(n<=160?1:Math.ceil(n/153))+' SMS'}
$('s-tpl').addEventListener('change',()=>{const t=tpls().find(x=>x.id===$('s-tpl').value);$('s-body').value=t?fillTpl(t.body):'';updSms()});
$('s-body').addEventListener('input',updSms);
$('s-copy').addEventListener('click',async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText($('s-body').value);b.textContent='Copied'}catch{b.textContent='Select & copy'}setTimeout(()=>b.textContent='Copy',1800)});
$('f-sms').addEventListener('submit',async e=>{
  e.preventDefault();const body=$('s-body').value.trim();if(!body)return;$('d-sms').close();
  await put('acts',{type:'sms',contactId:smsC.id,text:body,ts:Date.now(),dir:'out'});put('contacts',{...smsC,lastTouch:Date.now()});alertBar('Text sent to '+smsC.name);
  const{kind,r}=ctxRec(smsCtx);
  if(kind==='quote'&&(r.status||'draft')==='draft')put('quotes',{...r,status:'sent',sentAt:Date.now()});
  if(kind==='invoice'&&(r.status||'draft')==='draft')put('invoices',{...r,status:'sent',sentAt:Date.now()});
});
let callC=null;
let callT=null;function callForm(cid){callC=cById(cid);if(!callC||dndStop(callC))return;if(PH&&PH.ready){phCall(callC);return}clearInterval(callT);const t0=Date.now();$('k-state').textContent='Calling…';$('k-timer').textContent='0:00';setTimeout(()=>{if($('d-call').open)$('k-state').textContent='Connected'},2500);callT=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000);$('k-timer').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')},1000);$('k-to').textContent=callC.name;$('k-phone').textContent=callC.phone;$('k-dial').href='tel:'+telN(callC.phone);$('k-notes').value='';$('k-out').selectedIndex=0;open('d-call')}
$('d-call').addEventListener('close',()=>clearInterval(callT));
$('f-call').addEventListener('submit',async e=>{e.preventDefault();const dur=$('k-timer').textContent;$('d-call').close();const out=$('k-out').value,n=$('k-notes').value.trim();await log('call',callC.id,out+' ('+dur+')'+(n?' – '+n:''));put('contacts',{...callC,lastTouch:Date.now()});if(out==='Booked a job')jobForm(null,{contactId:callC.id})});

/* readable lettering on any team colour: dark on light or mid colours, white only on dark ones */
function inkOn(hex){const n=parseInt(String(hex).slice(1),16),f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)},L=.2126*f(n>>16&255)+.7152*f(n>>8&255)+.0722*f(n&255);return (L+.05)/.05>=1.05/(L+.05)?'#17241a':'#ffffff'}
/* ---------- business phone: softphone in the CRM, unknown numbers, voicemail ---------- */
var PH={ready:false,takes:false,cfg:null,dev:null,call:null,t0:0,timer:null,who:null,dir:'',answered:false};
const PH_GREET='You have reached All Aspects Landscapes. We can not take your call right now. Please leave your name, your address and a short message after the tone, and we will call you back.';
const phKey9=n=>String(n||'').replace(/\D/g,'').slice(-9);
const phByNum=n=>{const k=phKey9(n);return k.length<8?null:S.contacts.filter(c=>phKey9(c.phone)===k).sort((a,b)=>(b.stageAt||b.created||0)-(a.stageAt||a.created||0))[0]||null};
const phNice=n=>{const d=String(n||'').replace(/\D/g,'');const l=d.startsWith('61')&&d.length===11?'0'+d.slice(2):d;return /^04\d{8}$/.test(l)?l.slice(0,4)+' '+l.slice(4,7)+' '+l.slice(7):/^0\d{9}$/.test(l)?'('+l.slice(0,2)+') '+l.slice(2,6)+' '+l.slice(6):(n||'Hidden number')};
function phBar(){const b=$('ph-bar'),c=PH.call;if(!c){b.hidden=true;b.classList.remove('ring');clearInterval(PH.timer);return}b.hidden=false;const ring=PH.dir==='in'&&!PH.answered;b.classList.toggle('ring',ring);
  $('ph-who').textContent=(PH.who?PH.who.name:'')||phNice(PH.num);$('ph-ans').hidden=!ring;$('ph-mute').hidden=!PH.answered;$('ph-end').textContent=ring?'Decline':'Hang up';$('ph-save').hidden=true;
  const tick=()=>{const s=PH.answered?Math.floor((Date.now()-PH.t0)/1000):0;$('ph-sub').textContent=ring?'Incoming call'+(PH.who?' · '+phNice(PH.num):' · not in the CRM'):PH.answered?(PH.dir==='in'?'On a call':'Connected')+' · '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0'):'Calling '+phNice(PH.num)+' from the business number…'};tick();clearInterval(PH.timer);PH.timer=setInterval(tick,1000)}
function phEnded(){const c=PH.who,was=PH.answered,dir=PH.dir,num=PH.num,secs=was?Math.floor((Date.now()-PH.t0)/1000):0;PH.call=null;PH.answered=false;clearInterval(PH.timer);const b=$('ph-bar');b.classList.remove('ring');
  if(dir==='out'&&c){log('call',c.id,(was?'Spoke with them':'No answer')+' ('+Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0')+')');put('contacts',{...cById(c.id),lastTouch:Date.now()})}
  if(dir==='in'&&was&&!c&&phKey9(num).length>=8){b.hidden=false;$('ph-who').textContent=phNice(num);$('ph-sub').textContent='Call ended. This number isn’t in the CRM.';$('ph-ans').hidden=true;$('ph-mute').hidden=true;$('ph-save').hidden=false;$('ph-end').textContent='Close';PH.last=num;return}
  b.hidden=true}
function phWire(call){PH.call=call;call.on('accept',()=>{PH.answered=true;PH.t0=Date.now();phBar()});for(const ev of ['disconnect','cancel','reject'])call.on(ev,()=>{if(PH.call===call)phEnded()});call.on('error',e=>{alertBar('Call problem: '+((e&&e.message)||'the call dropped'));if(PH.call===call)phEnded()})}
async function phCall(c){if(PH.call){alertBar('Finish the current call first');return}try{PH.dir='out';PH.who=c;PH.num=c.phone;PH.answered=false;const call=await PH.dev.connect({params:{To:c.phone,staff:(meT()?.name||'')}});phWire(call);phBar()}catch(e){PH.call=null;alertBar('Couldn’t start the call: '+((e&&e.message)||'check the microphone is allowed'))}}
async function phStart(){const H=window.aalHost;if(PH.dev||!H||!H.phone||!db)return;let t;try{t=await H.phone('token')}catch(e){return}if(!t||!t.ok||!t.token)return;
  try{if(!window.Twilio||!window.Twilio.Device)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='/twilio.min.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)});
    const dev=new window.Twilio.Device(t.token,{closeProtection:true});PH.dev=dev;PH.takes=!!t.takesCalls;
    dev.on('tokenWillExpire',async()=>{try{const n=await H.phone('token');if(n&&n.token)dev.updateToken(n.token)}catch(e){}});
    dev.on('incoming',call=>{if(PH.call){call.reject();return}const p=call.parameters||{},cp=call.customParameters;PH.dir='in';PH.num=p.From||'';PH.who=(cp&&cp.get&&cp.get('contact')&&cById(cp.get('contact')))||phByNum(PH.num);PH.answered=false;phWire(call);phBar()});
    dev.on('error',e=>console.warn('phone',e&&e.message));
    if(PH.takes)await dev.register();PH.ready=true}catch(e){PH.dev=null;PH.ready=false;console.warn('phone not started',e&&e.message)}}
$('ph-ans').addEventListener('click',()=>{try{PH.call&&PH.call.accept()}catch(e){alertBar('Couldn’t answer: allow the microphone for this site')}});
$('ph-end').addEventListener('click',()=>{const c=PH.call;if(!c){$('ph-bar').hidden=true;return}try{if(PH.dir==='in'&&!PH.answered)c.reject();else c.disconnect()}catch(e){}});
$('ph-mute').addEventListener('click',()=>{const c=PH.call;if(!c)return;const m=!c.isMuted();c.mute(m);$('ph-mute').textContent=m?'Unmute':'Mute'});
$('ph-save').addEventListener('click',()=>{$('ph-bar').hidden=true;contactForm(null,{lead:true});$('c-phone').value=phNice(PH.last);$('c-source').value='phone'});
document.addEventListener('click',async e=>{const u=e.target.closest('[data-unk]');if(u){const c=cById(openC);if(!c)return;const k=u.dataset.unk;
    if(k==='keep'){const n={...c};delete n.unknownCaller;await put('contacts',n);alertBar('Kept as a lead. Add their name when you know it.');fillView(c.id)}
    else if(k==='dnd'){const n={...c,dnd:true};delete n.unknownCaller;await put('contacts',n);await log('note',c.id,'Do not disturb switched on');alertBar('Do not disturb is on for this number');fillView(c.id)}
    else armDel(u,async()=>{try{const H=window.aalHost;if(H&&H.phone){const r=await H.phone('spam',{contactId:c.id});if(!r.ok){alertBar(r.error||'Couldn’t block that number');return}}else await del('contacts',c.id);$('d-view').close();alertBar('Blocked and deleted. That number can’t call or text the business number now.')}catch(x){alertBar(x.message||'Couldn’t block that number')}});return}
  const v=e.target.closest('[data-vm]');if(v){if(!window.aalHost||!window.aalHost.phone){alertBar('Voicemail plays on the live CRM');return}v.disabled=true;v.textContent='Loading…';try{const url=await window.aalHost.phone('recording',{rec:v.dataset.vm});const a=document.createElement('audio');a.controls=true;a.autoplay=true;a.src=url;a.style.cssText='display:block;margin:6px auto 0;max-width:100%';v.replaceWith(a)}catch(x){v.disabled=false;v.textContent='Play voicemail';alertBar(x.message||'Couldn’t play that voicemail')}}});
async function phoneBox(){const box=$('phone-box');if(!box)return;const H=window.aalHost;if(TECH||!H||H.role!=='owner'||!H.phone||!db){box.hidden=true;return}box.hidden=false;
  let cfg=null,st=null;try{const a=await db.doc('settings/phone').get();cfg=a?.exists?a.data():null}catch(e){}try{st=await H.phone('status')}catch(e){}PH.cfg=cfg||{};
  if(document.activeElement!==$('pb-num'))$('pb-num').value=cfg?.number||'';if(document.activeElement!==$('pb-greet'))$('pb-greet').value=cfg?.greeting||PH_GREET;$('pb-on').checked=!!cfg?.on;$('pb-on').disabled=!(st&&st.ready);
  setHTML($('pb-st'),!st?'<b>Couldn’t reach the phone service.</b>':!st.ready?'<b>Not connected yet.</b> The CRM is ready for your business number. It switches on once the number is in your own phone account and its five keys are saved on the server.':cfg?.on?'<b>Connected.</b> Calls to '+esc(phNice(cfg.number))+' ring in the CRM (the VA Monday to Friday 1pm to 5pm, you the rest of the time). Unanswered calls go to voicemail. Texts come into the Inbox.':'<b>Ready to switch on.</b> Enter the business number, tick the box and save.');
  const hk=$('pb-hooks');hk.hidden=!(st&&st.hooks);if(st&&st.hooks)setHTML(hk,'<b>Addresses for the phone account</b> (set once on the number):<br>A call comes in: <code style="word-break:break-all;color:#17241a">'+esc(st.hooks.voice)+'</code><br>A message comes in: <code style="word-break:break-all;color:#17241a">'+esc(st.hooks.sms)+'</code><br>Calls made from the CRM: <code style="word-break:break-all;color:#17241a">'+esc(st.hooks.app)+'</code>');
  const bl=(cfg?.blocked)||[];setHTML($('pb-blocked'),bl.length?'<b>Blocked numbers</b>'+bl.slice().reverse().map(b=>`<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;padding:6px 0;border-top:1px solid #d5dccf"><span style="color:#17241a">${esc(phNice(b.num||b))}${b.name?' · '+esc(b.name):''}</span><button type="button" class="btn g s" data-unblock="${esc(b.num||b)}" style="color:#17241a;background:#eef3ea;border:1px solid #b9c6b3">Unblock</button></div>`).join(''):'<span style="color:#3a463d">No blocked numbers.</span>')}
$('pb-save').addEventListener('click',async()=>{if(locked('pbs',1500))return;const m=$('pb-msg'),say=(t,bad)=>{m.hidden=false;m.textContent=t;m.style.color=bad?'#8a1c13':'#12411c'};const num=$('pb-num').value.trim(),on=$('pb-on').checked,d=num.replace(/\D/g,'');
  if(on&&(d.length<9||d.length>12)){say('Enter the business number first, e.g. 0483 963 448.',true);return}
  try{const cur=PH.cfg||{};await db.doc('settings/phone').set({...cur,number:num,greeting:$('pb-greet').value.trim().slice(0,600)||PH_GREET,on,since:on?(cur.on&&cur.since?cur.since:Date.now()):cur.since||0});say(on?'Saved. The business number is on. Reload the CRM on each device to start taking calls.':'Saved. The business number is off in the CRM.');phoneBox();if(on)phStart()}catch(e){say('Couldn’t save the phone settings.',true)}});
$('pb-blocked').addEventListener('click',async e=>{const b=e.target.closest('[data-unblock]');if(!b)return;try{await window.aalHost.phone('unblock',{num:b.dataset.unblock});phoneBox()}catch(x){alertBar(x.message||'Couldn’t unblock that number')}});
setTimeout(async()=>{try{if(window.aalHost&&db){const a=await db.doc('settings/phone').get();PH.cfg=a?.exists?a.data():{};if(PH.cfg.on)phStart()}}catch(e){}},4000);

/* ---------- settings: business, team, services, templates ---------- */
$('f-set').addEventListener('submit',async e=>{e.preventDefault();
  Object.assign(S.settings,{biz:$('s-biz').value.trim()||'All Aspects Landscapes',abn:$('s-abn').value.trim(),phone:$('s-bphone').value.trim(),email:$('s-bemail').value.trim(),address:$('s-baddr').value.trim(),gst:$('s-gst').checked,terms:Math.max(0,+$('s-terms').value||0),invStart:Math.max(1,Math.floor(+$('s-invstart').value||562)),payinfo:$('s-pay').value.trim(),website:$('s-web').value.trim(),reviewUrl:$('s-review').value.trim(),area:$('s-area').value.trim(),color:$('s-color').value});
  await saveSettings();setFilled=false;$('s-saved').textContent='Saved';setTimeout(()=>$('s-saved').textContent='',2000)});
$('qdocs').addEventListener('click',async e=>{const b=e.target.closest('[data-qdoc-rm]');if(!b)return;const l=[...(S.settings.quoteDocs||[])];l.splice(+b.dataset.qdocRm,1);S.settings.quoteDocs=l;await saveSettings()});
$('qdoc-add').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const a=await claude.use('assets');const up=await a.upload(new Blob([await f.arrayBuffer()],{type:'application/pdf'}));S.settings.quoteDocs=[...(S.settings.quoteDocs||[]),{id:up.id,name:f.name}];await saveSettings()}catch(x){alertBar('Couldn’t upload that PDF')}});
let editM=null;
function teamForm(t,role){editM=t||null;{const iw=$('m-invw'),can=!t&&!!(window.aalHost&&window.aalHost.role==='owner'&&window.aalHost.invite);iw.hidden=!can;iw.style.display=can?'flex':'none';$('m-inv').checked=can}$('m-name').value=t?.name||'';{const ex=teamNames(),nx=nextTeam();$('m-crew').innerHTML='<option value="">No team</option>'+ex.map(c=>`<option value="${esc(c)}">${esc(c)} – ${esc(LT().filter(x=>x.crew===c&&x.id!==t?.id).map(x=>x.name).join(', ')||'empty')}</option>`).join('')+`<option value="${esc(nx)}">+ New team (${esc(nx)})</option>`;$('m-crew').value=t?.crew||''}$('m-role').value=t?.role||role||'tech';$('m-phone').value=t?.phone||'';$('m-email').value=t?.email||'';
  const used=LT().map(x=>x.color);const def=t?.color||(COLORS.find(c=>!used.includes(c[0]))||COLORS[0])[0];
  $('m-color').innerHTML=COLORS.map(([v,l])=>`<option value="${v}"${v===def?' selected':''}>${l}</option>`).join('');$('m-del').hidden=!t;$('m-del').textContent=t?.archived?'Restore':'Archive';delete $('m-del').dataset.lbl;drawAv(t?.avail);$('m-availw').hidden=$('m-role').value!=='sales';open('d-team')}
const teamNames=()=>[...new Set(LT().map(x=>(x.crew||'').trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
const nextTeam=()=>{let n=1;const ex=teamNames();while(ex.includes('Team '+n))n++;return 'Team '+n};
const teamMembers=n=>LT().filter(x=>(x.crew||'').trim()===n);
const AVD=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
function drawAv(a){$('m-avail').innerHTML=AVD.map((d,i)=>{const x=a?.[i]||{on:true,from:'07:00',to:'17:30'};return `<div class="mrow"><label class="chk"><input type="checkbox" data-avon${x.on?' checked':''}> ${d}</label><input type="time" data-avf value="${esc(x.from)}" aria-label="${d} start"><input type="time" data-avt value="${esc(x.to)}" aria-label="${d} finish"></div>`}).join('')}
const readAv=()=>[...$('m-avail').querySelectorAll('.mrow')].map(r=>({on:r.querySelector('[data-avon]').checked,from:r.querySelector('[data-avf]').value||'07:00',to:r.querySelector('[data-avt]').value||'17:30'}));
$('m-role').addEventListener('change',()=>{$('m-availw').hidden=$('m-role').value!=='sales'});
$('team-add').addEventListener('click',()=>teamForm());
$('team-add-rep').addEventListener('click',()=>teamForm(null,'sales'));
$('f-team').addEventListener('submit',async e=>{e.preventDefault();$('d-team').close();const crew=$('m-crew').value.trim();let color=$('m-color').value;
  const others=crew?teamMembers(crew).filter(x=>x.id!==editM?.id):[];if(others.length&&editM?.crew!==crew)color=others[0].color;
  const m0=editM,nm=$('m-name').value.trim();
  const invEm=$('m-email').value.trim(),wantInv=!editM&&!$('m-invw').hidden&&$('m-inv').checked;
  const newId=await put('team',{...(editM||{}),name:nm,role:$('m-role').value,crew,phone:$('m-phone').value.trim(),email:invEm,color,avail:readAv()});
  if(wantInv){if(!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(invEm))alertBar(nm+' was added, but no invite was sent because there is no email address. Open their record to send one.');
    else if(!newId)alertBar(nm+' was added. Open their record to send the login invite.');
    else{alertBar('Sending '+nm+' their login invite…');window.aalHost.invite(newId,invEm).then(r=>alertBar('Login invite emailed to '+((r&&r.email)||invEm)+'.')).catch(e=>alertBar(nm+' was added, but the invite didn’t send: '+((e&&e.message)||'try again from their record')))}}
  for(const o of others)if(o.color!==color)await put('team',{...o,color});
  if(m0&&(m0.crew||'').trim()!==crew){const id=m0.id,up=upJobs(id).filter(b=>!b.visit),oi=others.map(x=>x.id);
    const join=oi.length?S.bookings.filter(b=>!b.visit&&b.date&&b.date>=today()&&activeJ(b)&&b.status!=='done'&&!(b.techs||[]).includes(id)&&oi.some(i=>(b.techs||[]).includes(i))):[];
    if(up.length||join.length)askBar(`${nm} changed team. Take them off ${up.length} upcoming job${up.length===1?'':'s'} with the old team${crew?` and add them to ${join.length} upcoming ${crew} job${join.length===1?'':'s'}`:''}?`,'Move jobs',async()=>{
      for(const b of up){const c=S.bookings.find(x=>x.id===b.id);if(c)await put('bookings',{...c,techs:(c.techs||[]).filter(i=>i!==id)})}
      for(const b of join){const c=S.bookings.find(x=>x.id===b.id);if(c)await put('bookings',{...c,techs:[...(c.techs||[]),id]})}
      alertBar('Upcoming jobs updated for '+nm)})}});
$('m-crew').addEventListener('change',()=>{const ms=teamMembers($('m-crew').value).filter(x=>x.id!==editM?.id);if(ms.length)$('m-color').value=ms[0].color});
$('m-del').addEventListener('click',e=>{const m=editM;if(!m)return;
  if(m.archived){$('d-team').close();const n={...m};delete n.archived;delete n.archivedAt;put('team',n);alertBar(m.name+' restored');return}
  armDel(e.currentTarget,async()=>{$('d-team').close();await put('team',{...m,archived:true,archivedAt:Date.now()});const up=upJobs(m.id);
    alertBar(`${m.name} archived. Their timesheets and history are kept.`+(up.length?` They are still on ${up.length} upcoming job${up.length===1?'':'s'} – see Needs attention on Home.`:''));
    if(up.length)await put('alerts',{ts:Date.now(),text:`${m.name} was archived but is still on ${up.length} upcoming job${up.length===1?'':'s'}. Assign someone else.`,read:false})})});
function askBar(m,lbl,fn){let b=$('askbar');if(!b){b=document.createElement('div');b.id='askbar';b.setAttribute('role','alertdialog');b.style.cssText='position:fixed;left:12px;right:12px;bottom:96px;z-index:51;background:#fff;color:#17241a;border:2px solid #1f3326;padding:12px 14px;border-radius:14px;font-size:14px;box-shadow:0 8px 24px #0004;gap:10px;align-items:center;flex-wrap:wrap';document.body.appendChild(b)}
  b.innerHTML=`<span style="flex:1;min-width:180px;color:#17241a">${esc(m)}</span><button type="button" class="btn p s" data-yes>${esc(lbl)}</button><button type="button" class="btn g s" data-no style="color:#17241a">Not now</button>`;b.style.display='flex';clearTimeout(b._t);b._t=setTimeout(()=>b.style.display='none',25000);
  b.onclick=e=>{if(e.target.closest('[data-yes]')){b.style.display='none';fn()}else if(e.target.closest('[data-no]'))b.style.display='none'}}
let editV=null;
function svcForm(v){editV=v||null;$('v-sname').value=v?.name||'';$('v-sprice').value=v?.price??'';$('v-sdel').hidden=!v;open('d-svc')}
$('svc-add').addEventListener('click',()=>svcForm());
$('f-svc').addEventListener('submit',async e=>{e.preventDefault();$('d-svc').close();await put('services',{...(editV||{}),name:$('v-sname').value.trim(),price:+$('v-sprice').value||0})});
$('v-sdel').addEventListener('click',e=>armDel(e.currentTarget,async()=>{$('d-svc').close();await del('services',editV.id)}));
let editT=null;
function tplForm(t){editT=t||null;$('t-name').value=t?.name||'';$('t-body').value=t?.body||'';$('t-del').hidden=!t;open('d-tpl')}
async function ensureTpls(){if(!S.templates.length)for(const t of DEF_TPL)await put('templates',{...t});else for(const t of DEF_TPL)if(!S.templates.some(x=>x.key===t.key||x.id===t.id))await put('templates',{...t})}
$('f-tpl').addEventListener('submit',async e=>{e.preventDefault();$('d-tpl').close();await ensureTpls();await put('templates',{...(editT||{}),name:$('t-name').value.trim(),body:$('t-body').value.trim()})});
$('t-del').addEventListener('click',e=>armDel(e.currentTarget,async()=>{$('d-tpl').close();await ensureTpls();await del('templates',editT.id)}));
$('tpl-add').addEventListener('click',()=>tplForm());


/* ---------- connections ---------- */
const CONNS=[['sms','Texting','Two-way texts from your business number (Twilio, or your company Android via TextLink)'],['email','Email','Send from your own domain, with replies coming back here'],['fb','Facebook Lead Ads','New ad leads appear in Leads and trigger your automations'],['call','Calling','Call clients from the CRM using the business number']];
const connected=k=>true;

/* ---------- inbox ---------- */
let inboxC=null,chan='sms',thN=10,thFor=null;
$('ib-thread').addEventListener('click',e=>{if(!e.target.closest('[data-thmore]'))return;const th=$('ib-thread'),h=th.scrollHeight,t=th.scrollTop;thN+=10;fillThread();th.scrollTop=t+(th.scrollHeight-h)});
function convs(){
  const last={};for(const a of S.acts)if((a.type==='sms'||a.type==='email'||a.type==='call')&&a.contactId&&(!last[a.contactId]||a.ts>last[a.contactId].ts))last[a.contactId]=a;
  return Object.values(last).sort((a,b)=>b.ts-a.ts).map(a=>({c:cById(a.contactId),a})).filter(x=>x.c);
}
function rInbox(){
  const q=$('ib-q').value.trim().toLowerCase();
  let l=convs();if(q)l=l.filter(x=>[x.c.name,x.c.phone,x.c.email,x.a.text].join(' ').toLowerCase().includes(q));
  if(inboxC&&!l.some(x=>x.c.id===inboxC)&&cById(inboxC)&&!q)l.unshift({c:cById(inboxC),a:{text:'New conversation',ts:Date.now()}});
  setHTML($('ib-convs'),l.length?paged('inbox',l,({c,a})=>`<li${c.id===inboxC?' aria-current="true"':''}><button class="rowbtn" data-conv="${esc(c.id)}"><div class="av">${esc(ini(c.name))}</div><div class="grow"><b>${esc(c.name)}</b><span>${esc((a.type==='call'?'Call: ':a.type==='email'?'Email: ':'')+String(a.text).slice(0,60))}</span></div><span class="note" style="margin:0">${esc(ago(a.ts))}</span></button></li>`):empty(q?'No matches':'No conversations yet','Texts, emails and calls with clients show up here. Start one from any client.'));
  fillThread();
}
function fillThread(){
  const c=cById(inboxC);$('ib-comp').hidden=!c;
  if(!c){setHTML($('ib-head'),'');setHTML($('ib-thread'),'<div class="empty" style="margin:auto"><b>Pick a conversation</b>Or open a client and tap Text or Email.</div>');return}
  setHTML($('ib-head'),`<button class="ic" id="ib-back" aria-label="Back to conversations">‹</button><button class="rowbtn" data-oc="${esc(c.id)}"><div class="av">${esc(ini(c.name))}</div><div class="grow"><b>${esc(c.name)}</b><span>${esc([c.phone,c.email].filter(Boolean).join(' · ')||'No contact details')}</span></div></button><span class="ib-book"><button type="button" class="btn g s" data-ibq="${esc(c.id)}">Book quote</button><button type="button" class="btn p s" data-ibj="${esc(c.id)}">Book job</button></span>${c.phone?`<button class="ic c" data-call="${esc(c.id)}" aria-label="Call ${esc(c.name)}">${I.call}</button>`:''}`);
  const msgs=S.acts.filter(a=>a.contactId===c.id&&(a.type==='sms'||a.type==='email'||a.type==='call')).sort((a,b)=>a.ts-b.ts);
  const when=ts=>new Date(ts).toLocaleString('en-AU',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
  if(thFor!==c.id){thFor=c.id;thN=10}const shown=msgs.slice(-thN),older=msgs.length-shown.length;
  const th=$('ib-thread'),atEnd=th.scrollHeight-th.scrollTop-th.clientHeight<60,sameC=th.__c===c.id;
  const chg=setHTML(th,msgs.length?(older>0?`<button type="button" class="btn g s" data-thmore style="align-self:center;flex:none">Load more (${older} earlier)</button>`:'')+shown.map(a=>a.type==='call'?`<span class="sysline">Call · ${esc(a.text)} · ${esc(when(a.ts))}${a.vm&&a.vm.rec?`<button type="button" class="vmb" data-vm="${esc(a.vm.rec)}">Play voicemail</button>`:''}</span>`:`<div class="bub ${a.dir==='in'?'in':'out'}">${a.type==='email'?`<b>${esc(a.subject||'Email')}</b>`:''}${esc(a.text)}${a.attachment?(a.attachments||[a.attachment]).map((x=>x.id?`<a class="att" href="/_blob/${esc(encodeURIComponent(x.id))}" target="_blank" rel="noopener">📎 ${esc(x.name||'Attachment')}</a>`:`<span class="att">📎 ${esc(x.name||'Attachment')}</span>`)).join(''):''}<small>${a.type==='email'?'Email':'Text'} · ${esc(when(a.ts))}</small>${mailTag(a)}${smsTag(a)}</div>`).join(''):'<div class="empty" style="margin:auto"><b>No messages yet</b>Write the first one below.</div>');
  if(!sameC||(chg&&atEnd)||th.__n===undefined||(chg&&msgs.length>th.__n&&msgs[msgs.length-1].dir!=='in'))th.scrollTop=th.scrollHeight;th.__c=c.id;th.__n=msgs.length;
  if(!$('ib-tpl').options.length)setChan(chan);
  $('ib-back').onclick=()=>{$('inbox').classList.remove('open')};
  compUpdate();
}
function openConv(id,ch){
  inboxC=id;if(ch)chan=ch;const c=cById(id);
  if(chan==='sms'&&!c?.phone&&c?.email)chan='email';if(chan==='email'&&!c?.email&&c?.phone)chan='sms';
  $('ib-body').value='';$('ib-subj').value='';
  if(view!=='inbox')location.hash='inbox';else rInbox();
  $('inbox').classList.add('open');setChan(chan);
}
/* blank subject on a reply: carry on the last email subject in this conversation (theirs or ours) */
function lastSubj(cid){let b=null;for(const a of S.acts)if(a.contactId===cid&&a.type==='email'&&(a.subject||'').trim()&&(!b||(a.ts||0)>(b.ts||0)))b=a;if(!b)return '';const t=b.subject.trim().replace(/^\[TEST\]\s*/i,'');return (/^re:/i.test(t)?t:'Re: '+t).slice(0,240)}
function subjHint(){const el=$('ib-subj');if(!el)return;const l=inboxC?lastSubj(inboxC):'';el.placeholder=l?'Subject (blank = '+l+')':'Subject'}
function setChan(c){chan=c;subjHint();document.querySelectorAll('[data-chan]').forEach(b=>{if(b.closest('.seg'))b.setAttribute('aria-pressed',b.dataset.chan===c)});$('ib-subj').hidden=c!=='email';
  $('ib-tpl').innerHTML='<option value="">Use a template…</option>'+tpls().map(t=>`<option value="${esc(t.id)}">${esc(t.name)}</option>`).join('');compUpdate()}
function compUpdate(){
  const c=cById(inboxC);if(!c)return;const b=$('ib-body').value;
  const to=chan==='sms'?c.phone:c.email;
  $('ib-banner').textContent=to?'':(false?`${chan==='sms'?'Texting':'Email'} isn’t connected yet, so “Send from this phone” opens your ${chan==='sms'?'messages':'email'} app. Once your server’s set up, this sends from your business ${chan==='sms'?'number':'address'} automatically.`:`${c.name} has no ${chan==='sms'?'mobile number':'email address'} saved.`);
  $('ib-banner').hidden=!!to;$('ib-log').disabled=!to;
  $('ib-count').textContent=chan==='sms'?b.length+' chars · '+(b.length<=160?1:Math.ceil(b.length/153))+' SMS':'';
}
$('ib-q').addEventListener('input',later(()=>{delete PG.inbox;rInbox()}));
$('ib-head').addEventListener('click',e=>{
  const q=e.target.closest('[data-ibq]');if(q){const cid=q.dataset.ibq;visitForm(cid);return}
  const j=e.target.closest('[data-ibj]');if(j){const cid=j.dataset.ibj,qt=latest('quotes',cid,x=>x.status==='sent'||x.status==='approved');jobForm(null,qt?{contactId:cid,service:qt.title,items:qt.items,quoteId:qt.id,requestId:qt.requestId,notes:qt.notes,date:''}:{contactId:cid})}
});
$('ib-body').addEventListener('input',compUpdate);$('ib-subj').addEventListener('input',compUpdate);
document.querySelector('#ib-comp .seg').addEventListener('click',e=>{const b=e.target.closest('[data-chan]');if(b){e.stopPropagation();setChan(b.dataset.chan)}});
$('ib-tpl').addEventListener('change',()=>{const t=tpls().find(x=>x.id===$('ib-tpl').value);if(!t)return;smsC=cById(inboxC);smsCtx=null;$('ib-body').value=fillTpl(t.body);if(chan==='email'&&!$('ib-subj').value)$('ib-subj').value=t.name+' – '+(S.settings.biz||'');$('ib-tpl').value='';compUpdate()});
$('ib-in').addEventListener('click',async()=>{const c=cById(inboxC);const body=$('ib-body').value.trim();if(!c||!body)return;
  $('ib-body').value='';$('ib-subj').value='';compUpdate();await put('acts',{type:chan,contactId:c.id,text:body,ts:Date.now(),dir:'in'})});
$('ib-log').addEventListener('click',async()=>{const c=cById(inboxC);const body=$('ib-body').value.trim();if(!c||!body||dndStop(c))return;
  const o={type:chan,contactId:c.id,text:body,ts:Date.now(),dir:'out'};if(chan==='email')o.subject=$('ib-subj').value.trim()||lastSubj(c.id);
  $('ib-body').value='';$('ib-subj').value='';compUpdate();await put('acts',o);subjHint();put('contacts',{...c,lastTouch:Date.now()});alertBar((chan==='sms'?'Text':'Email')+' sent to '+c.name)});

/* ---------- marketing: automations ---------- */
const hrTxt=h=>(h%12||12)+(h<12?'am':'pm');
const SYDF=new Intl.DateTimeFormat('en-CA',{timeZone:'Australia/Sydney'});const sydDate=t=>SYDF.format(new Date(t));
const addDays=(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
function sydTs(d,tm){const [y,m,dd]=d.split('-').map(Number),[h,mi]=(tm||'08:00').split(':').map(Number);let t=Date.UTC(y,m-1,dd,h,mi);
  for(let k=0;k<2;k++){const off=new Intl.DateTimeFormat('en-US',{timeZone:'Australia/Sydney',timeZoneName:'shortOffset'}).formatToParts(t).find(p=>p.type==='timeZoneName').value.match(/GMT([+-]\d+)(?::(\d+))?/);t=Date.UTC(y,m-1,dd,h,mi)-((+off[1])*60+(off[2]?Math.sign(+off[1])*+off[2]:0))*60000}return t}
const apptTs=b=>b?.date?sydTs(b.date,b.time||'08:00'):0;
const tm12=tm=>{if(!tm)return '';const [h,m]=tm.split(':').map(Number);return (h%12||12)+(m?':'+String(m).padStart(2,'0'):'')+(h<12?'am':'pm')};
const SYPF=new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Sydney',hour12:false,hour:'2-digit',minute:'2-digit',second:'2-digit'});const sydParts=t=>{const o={};SYPF.formatToParts(new Date(t)).forEach(p=>o[p.type]=+p.value);return {h:o.hour%24,m:o.minute,s:o.second}};
function nextOpen(t,from,to){const {h,m,s}=sydParts(t);const into=(h*60+m)*60000+s*1000;if(h>=from&&h<to)return t;
  let at=t-into+from*3600000;if(h>=to)at+=86400000;return at}
function autoFill(body,inv,c,col='invoices'){let tot='';try{tot=money(totalOf(inv))+(S.settings.gst!==false?' inc GST':'')}catch(e){}
  return String(body||'').replace(/\{\{\s*appointment\.start_?time\s*\}\}/gi,tm12(inv.time)).replace(/\{\{\s*appointment\.start_?time_?plus_?(\d+)h?\s*\}\}/gi,(_,h)=>{if(!inv.time)return '';const [hh,mm]=inv.time.split(':').map(Number);const t=(hh+ +h)%24;return tm12(String(t).padStart(2,'0')+':'+String(mm).padStart(2,'0'))}).replace(/\{\{\s*appointment\.date\s*\}\}/gi,inv.date?fdate(inv.date):'').replace(/\(contact first name\)/gi,first(c)).replace(/\{\{\s*contact\.(first_?name|name)\s*\}\}/gi,first(c)).replace(/\{\{\s*contact\.full_?name\s*\}\}/gi,c.name||'').replace(/\{name\}/g,first(c))
   .replace(/\{number\}/g,ref(col,inv)).replace(/\{total\}/g,tot).replace(/\{due\}/g,inv.due?fdate(inv.due):'').replace(/\{link\}/g,inv.link||'').replace(/\{review_?link\}/gi,rvUrl()).replace(/\{booking_?link\}/gi,bookLink(c&&c.id?c:null)).replace(/\{business\}/g,S.settings.biz||'All Aspects Landscapes')}
/* ---------- seasonal messages: next date, daily limit, opt-out, and the one-time start for people moved in with them held off ---------- */
const SEASON_DAY=80,SEASON_RUN=8; /* a big group goes out over several days: at most 80 people a day, 8 a minute, so the text and email services keep up */
const SEASON_FLOOR=Date.UTC(2026,11,1); /* people moved in with this stage date entered the stage before it */
const STOPRE=/^\s*(stop|stop all|stopall|unsubscribe|opt ?out|end|quit)\s*[.!]*\s*$/i;
const saidStop=c=>!!c&&S.acts.some(a=>a.contactId===c.id&&a.dir==='in'&&(a.ts||0)>(c.dndOffAt||0)&&STOPRE.test(String(a.text||'').trim().split('\n')[0]));
function seasonNext(ss,base,from){let best=null;const y0=+sydDate(base).slice(0,4);
  for(const x of ss)for(const y of [y0,y0+1]){const t=sydTs(`${y}-${String(x.month).padStart(2,'0')}-${String(x.day).padStart(2,'0')}`,String(from).padStart(2,'0')+':00');if(t>=base-60000&&(!best||t<best.t))best={t,k:ss.indexOf(x)}}return best}
const seasonText=b=>/\bstop\b|unsubscribe/i.test(b)?b:b.replace(/\s+$/,'')+'\nReply STOP to opt out';
function seasonMail(b){if(/\bstop\b|unsubscribe/i.test(b))return b;b=b.replace(/\s+$/,'');const l='If you’d rather not get these emails, reply STOP.',m=b.match(/(?:^|[\s.!?])((Cheers|Thanks|Thank you|Kind regards|Regards|Warm regards),?)[ \t]*\n?[ \t]*([A-Z][a-z]+)\.?$/);
  if(!m)return b+'\n\n'+l;const i=m.index+m[0].indexOf(m[1]);return b.slice(0,i).replace(/\s+$/,'')+'\n\n'+l+'\n\n'+b.slice(i)}
function seasonHeld(){const a=S.automations.find(x=>x.on&&x.trigger==='nurture'&&(x.steps||[]).some(s=>s.type==='season'&&(s.seasons||[]).some(y=>y.month&&y.day)));
  if(!a||TECH||S.settings.seasonGo||(window.aalHost&&window.aalHost.role!=='owner'))return null;
  const steps=a.steps,si=steps.findIndex(s=>s.type==='season'),ss=steps[si].seasons.filter(y=>y.month&&y.day),from=a.from??9;
  const wait=steps.slice(0,si).reduce((n,s)=>n+(s.type==='wait'?(s.amount||1)*({minutes:6e4,hours:36e5,days:864e5}[s.unit||'days']):0),0),tomorrow=sydTs(addDays(sydDate(Date.now()),1),'00:00');
  const L=S.contacts.filter(c=>c.stage==='nurture'&&c.imported&&c.auto?.[a.id]?.i>=steps.length);if(!L.length)return null;
  const go=[];let dnd=0,none=0;for(const c of L){if(c.dnd||saidStop(c)){dnd++;continue}if(!c.phone&&!c.email){none++;continue}
    const since=c.nurtureAt||((c.stageAt||0)<=SEASON_FLOOR?0:c.stageAt),at=Math.max(since+wait,tomorrow),n=seasonNext(ss,at,from);go.push({c,at,t:n.t,k:n.k})}
  const G=new Map();for(const g of go){const x=G.get(g.t)||{t:g.t,s:ss[g.k],n:0,sms:0,mail:0};x.n++;if(g.c.phone&&x.s.sms)x.sms++;if(g.c.email&&x.s.email)x.mail++;G.set(g.t,x)}
  return {a,si,go,dnd,none,groups:[...G.values()].sort((x,y)=>x.t-y.t)}}
function seasonCard(){const el=$('mk-season');if(!el)return;const h=seasonHeld();el.hidden=!h;if(!h){setHTML(el,'');return}
  const d=t=>new Date(t).toLocaleDateString('en-AU',{day:'numeric',month:'long',year:'numeric',timeZone:'Australia/Sydney'}),f=n=>n.toLocaleString('en-AU'),ppl=n=>f(n)+(n===1?' person':' people');
  const seen=new Map();for(const g of h.groups)if(!seen.has(g.s))seen.set(g.s,g);const fill=b=>autoFill(b||'',{}, {name:'Sam'},'contacts');
  setHTML(el,`<h3>Start seasonal messages for the people you moved in</h3>
   <p>${ppl(h.go.length)} in Seasonal nurture ${h.go.length===1?'isn’t':'aren’t'} getting them yet. Press once to start them. Nothing goes out today.</p>
   <ul>${h.groups.map(g=>{const days=Math.ceil(g.n/SEASON_DAY);return `<li><b>${esc(d(g.t))}${days>1?' to '+esc(d(sydTs(addDays(sydDate(g.t),days-1),'12:00'))):''}</b><span>${esc(g.s.name||'Seasonal message')}: ${ppl(g.n)}, ${f(g.sms)} ${g.sms===1?'text':'texts'} and ${f(g.mail)} ${g.mail===1?'email':'emails'}</span></li>`}).join('')}</ul>
   <p>At most ${SEASON_DAY} people a day get one, from ${esc(hrTxt(h.a.from??9))}. After that they carry on every year, like everyone else in Seasonal nurture.</p>
   ${h.dnd||h.none?`<p>Left out: ${[h.dnd?f(h.dnd)+' on Do not disturb':'',h.none?f(h.none)+' with no phone or email':''].filter(Boolean).join(' and ')}.</p>`:''}
   ${[...seen.values()].map(g=>`<details><summary>Read the ${esc(g.s.name||'seasonal')} messages</summary>${g.s.sms?`<b>Text</b><div class="sgmsg">${esc(seasonText(fill(g.s.sms)))}</div>`:''}${g.s.email?`<b>Email: ${esc(fill(g.s.subject))}</b><div class="sgmsg">${esc(seasonMail(fill(g.s.email)))}</div>`:''}</details>`).join('')}
   <button type="button" class="btn p" id="season-go">Start for ${ppl(h.go.length)}</button>`)}
let seasonBusy=false;
async function seasonStart(){if(seasonBusy)return;const h=seasonHeld();if(!h)return;seasonBusy=true;const b=$('season-go');if(b){b.disabled=true;b.textContent='Starting…'}
  try{const rows=h.go.map(({c,at})=>{const x={...c,auto:{...(c.auto||{}),[h.a.id]:{i:h.si,at,src:c.stageAt||1}}};delete x.id;return {col:'contacts',id:c.id,data:x}});
    if(window.aalHost?.bulk)await window.aalHost.bulk(rows);else for(const r of rows)await put('contacts',{...r.data,id:r.id});
    S.settings={...S.settings,seasonGo:Date.now()};await saveSettings();alertBar('Seasonal messages are on for '+h.go.length.toLocaleString('en-AU')+' people. The first go out on '+new Date(h.groups[0].t).toLocaleDateString('en-AU',{day:'numeric',month:'long',timeZone:'Australia/Sydney'})+'.')}
  catch(e){alertBar('That didn’t finish: '+(e.message||e)+'. Press it again to carry on.')}finally{seasonBusy=false;seasonCard()}}
document.addEventListener('click',e=>{const b=e.target.closest('#season-go');if(b&&!TECH)armDel(b,seasonStart)});
let autoBusy=false;
const DEV=(()=>{try{let d=localStorage.getItem('aal_dev');if(!d){d=Math.random().toString(36).slice(2,10);localStorage.setItem('aal_dev',d)}return d}catch(e){return 'dev'}})();
async function autoLease(){if(!db)return true;if(window.__SERVER){try{await db.doc('settings/autolock').set({dev:'server',at:Date.now()})}catch(e){}return true}try{const r=await db.doc('settings/autolock').get();const l=r?.exists?r.data():null;const now=Date.now();
  if(l&&l.dev!==DEV&&now-(l.at||0)<180000)return false;if(!l||l.dev!==DEV||now-(l.at||0)>60000)await db.doc('settings/autolock').set({dev:DEV,at:now});return true}catch(e){return true}}
async function runAutos(){if(autoBusy||!loaded&&db||TECH)return;autoBusy=true;try{
  if(!(await autoLease()))return;
  try{await attnAlerts()}catch(e){console.warn('attention',e)}
  const now=Date.now();
  for(const a of S.automations.filter(a=>a.on&&AUTO_T[a.trigger])){
    const T=AUTO_T[a.trigger],col=T.col,L=()=>S[col];
    const from=a.from??9,to=a.to??19,steps=a.steps||[];let sRun=0,sToday=-1;
    for(const i0 of [...L()]){let inv=L().find(x=>x.id===i0.id);
      const t0=inv&&(T.start?T.start(inv):inv.sentAt);if(!inv||!t0||t0<(a.onAt||0)||!T.live(inv))continue;
      const old=inv.auto?.[a.id];let st={...(old&&(old.src===undefined||old.src===t0)?old:{i:(col==='bookings'&&inv.part>1?(bi=>bi<0?steps.length:bi)(steps.findIndex(x=>x.type==='before')):0),at:t0+(TRIG[a.trigger]?.[1]?(a.n||2)*86400000:0)}),src:t0};
      if(col==='bookings'&&st.ap&&st.ap!==inv.date&&apptTs(inv)>now){const bi=steps.findIndex(x=>x.type==='before');if(bi>=0&&st.i>bi){st.i=bi;st.at=now}}
      if(st.i>=steps.length)continue;
      const c=(col==='contacts'?inv:cById(inv.contactId))||{};let guard=0;
      while(st.i<steps.length&&(now>=st.at||steps[st.i].type==='before')&&guard++<50){const step=steps[st.i];
        if(step.type==='season'){const ss=(step.seasons||[]).filter(x=>x.month&&x.day);if(!ss.length){st.i++;continue}
          if(!st.due){const best=seasonNext(ss,Math.max(st.at,now-3600000),from);st.due=best.t;st.k=best.k}
          if(now<st.due){st.at=st.due;break}
          if(!c.dnd&&saidStop(c)){await patch('contacts',c.id,{dnd:true,dndAt:now,dndWhy:'Replied STOP'});await put('acts',{type:'note',contactId:c.id,text:'Replied STOP: do not disturb switched on',ts:now});break}
          if(sToday<0){const td=sydDate(now),L2=S.contacts.map(r=>r.auto?.[a.id]?.last).filter(Boolean);sToday=L2.filter(t=>sydDate(t)===td).length;sRun=L2.filter(t=>now-t<55000).length}
          if(nextOpen(now,from,to)>now||sRun>=SEASON_RUN||sToday>=SEASON_DAY)break;sRun++;sToday++;
          const x=ss[st.k]||ss[0];const ran={...st,due:null,k:null,at:now+86400000,last:now};
          inv=L().find(r=>r.id===inv.id)||inv;await patch(col,inv.id,{auto:{...(inv.auto||{}),[a.id]:ran}});
          const cc=col==='contacts'?inv:c;if(x.sms)await sendSms(cc.id,seasonText(autoFill(x.sms,inv,cc,col)));if(x.email)await sendEmail(cc.id,autoFill(x.subject||'',inv,cc,col),seasonMail(autoFill(x.email,inv,cc,col)));
          st=ran;break}
        if(step.type==='before'){st.ap=inv.date;const ap=apptTs(inv);if(!ap||now>=ap){st.i=steps.length;break}
          const amt=step.amount||1,tg=(step.unit||'days')==='days'?sydTs(addDays(inv.date,-amt),String(Math.min(Math.max(+(inv.time||'08:00').slice(0,2),from),to-1)).padStart(2,'0')+':'+(+(inv.time||'08:00').slice(0,2)>=from&&+(inv.time||'08:00').slice(0,2)<to?(inv.time||'08:00').slice(3,5):'00')):ap-amt*3600000;
          if(now<tg){st.at=tg;break}
          if((step.unit||'days')==='days'&&sydDate(now)!==addDays(inv.date,-amt)){st.i=steps.length;break}
          st.i++;st.at=now;continue}
        if(step.type==='wait'){st.at+=(step.amount||1)*({minutes:60000,hours:3600000,days:86400000}[step.unit||'days']);st.i++;continue}
        if(step.type!=='notify'&&!step.any){const op=nextOpen(now,from,to);if(op>now){st.at=op;break}}
        st.i++;const ran={...st,at:now};
        inv=L().find(x=>x.id===inv.id)||inv;await patch(col,inv.id,{auto:{...(inv.auto||{}),[a.id]:ran}});
        const txt=autoFill(step.body,inv,c,col);
        if(step.type==='sms')await sendSms(c.id,txt);
        else if(step.type==='email')await sendEmail(c.id,autoFill(step.subject||'{number}',inv,c,col),txt+(a.trigger==='visit_booked'&&inv.selfBooked&&!c.photos?.length&&!steps.slice(0,st.i-1).some(x=>x.type==='before')?'\n\nIf you can, reply to this email with a photo of the hedge so Harry comes prepared.':''));
        else if(step.type==='notify')await put('alerts',{ts:now,text:txt,contactId:inv.contactId,read:false});
        else if(step.type==='stage'&&step.stage){setStage(inv.contactId,step.stage);await put('acts',{type:'note',contactId:inv.contactId,text:`${a.name}: moved to ${STAGES.find(x=>x[0]===step.stage)?.[1]||step.stage}`,ts:now})}
        if(!T.live(L().find(x=>x.id===inv.id)||inv)&&st.i<steps.length)break;
        st=ran}
      inv=L().find(x=>x.id===inv.id)||inv;const prev=inv.auto?.[a.id];
      if(!prev||prev.i!==st.i||prev.at!==st.at||prev.due!==st.due)await patch(col,inv.id,{auto:{...(inv.auto||{}),[a.id]:st}});
    }}
 }catch(e){console.warn('automations',e)}finally{autoBusy=false}}
setInterval(runAutos,60000);
const TRIG={inv_unpaid:['Invoice sent and still not paid after','days'],quote_nr:['Estimate sent and no reply after','days'],visit_booked:['Quote visit booked'],job_booked:['Job booked (not maintenance plan visits)'],nurture:['Client moved to Seasonal nurture'],visit_noshow:['Quote visit marked No-show'],plan_visit:['Maintenance plan visit booked'],inv_paid:['Invoice marked paid'],lead_new:['New lead comes in']};
const replied=(cid,since)=>S.acts.some(x=>x.contactId===cid&&x.dir==='in'&&(x.ts||0)>since);
const AUTO_T={lead_new:{col:'contacts',start:r=>r.stage==='new'?(r.created||r.stageAt||0):0,live:r=>r.stage==='new'&&!r.dnd&&r.score!=='red'&&!r.hd&&!S.bookings.some(b=>b.contactId===r.id)&&!S.acts.some(a=>a.contactId===r.id&&(a.dir==='in'||(a.type==='call'&&REACHED.includes(a.res))))},
 visit_noshow:{col:'bookings',start:r=>r.visit&&r.status==='noshow'?(r.noshowAt||0):0,live:r=>r.status==='noshow'&&stageOf(cById(r.contactId)||{})==='qbooked'&&!S.bookings.some(b=>b.contactId===r.contactId&&b.visit&&b.id!==r.id&&activeJ(b)&&b.status!=='done')},
 plan_visit:{col:'bookings',start:r=>!r.visit&&r.planId?r.created:0,live:r=>!r.visit&&activeJ(r)&&r.status!=='done'&&r.status!=='inprogress'},
 inv_paid:{col:'invoices',start:r=>r.status==='paid'?(r.paidAt||0):0,live:r=>r.status==='paid'&&S.bookings.find(b=>b.id===r.jobId)?.completion?.approved!=='no'},
 nurture:{col:'contacts',start:r=>r.stage==='nurture'?(r.stageAt||1):0,live:r=>r.stage==='nurture'&&!r.dnd},
 job_booked:{col:'bookings',start:r=>!r.visit&&!r.planId?r.created:0,live:r=>!r.visit&&activeJ(r)&&r.status!=='done'&&r.status!=='inprogress'},
 visit_booked:{col:'bookings',start:r=>r.visit?r.created:0,live:r=>r.visit&&activeJ(r)&&r.status!=='done'&&r.status!=='inprogress'},
 inv_unpaid:{col:'invoices',live:r=>!['draft','paid','void'].includes(r.status||'draft')},
 quote_nr:{col:'quotes',live:r=>(r.status||'draft')==='sent'&&['quoted','qbooked','new'].includes(cById(r.contactId)?.stage||'quoted')&&!S.quotes.some(q=>q.contactId===r.contactId&&q.id!==r.id&&(q.status||'draft')==='sent'&&(q.sentAt||0)>(r.sentAt||0))}};
const trigText=a=>{const t=TRIG[a.trigger]||['?'];return t[0]+(t[1]?' '+(a.n||1)+' '+t[1]:'')};
const unitTxt=(n,u)=>n+' '+(n==1?u.replace(/s$/,''):u);
const stepChip=s=>s.type==='season'?(s.seasons||[]).map(x=>`<i>${esc(x.name||'Season')} ${x.day} ${['','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][x.month]||''}: Text + Email</i>`).join('<em>·</em>')+'<em>↻ every year</em>':s.type==='before'?`<em>wait until ${esc(unitTxt(s.amount||1,s.unit||'days'))} before</em>`:s.type==='stage'?`<i>Move to ${esc(STAGES.find(x=>x[0]===s.stage)?.[1]||'?')}</i>`:s.type==='wait'?`<em>wait ${esc(unitTxt(s.amount||1,s.unit||'days'))}</em>`:`<i>${{sms:'Text',email:'Email',notify:'Notify team'}[s.type]}</i>`;
function rMarketing(){
  chips('marketing');const isA=F.marketing==='auto';$('mk-auto').hidden=!isA;$('mk-camp').hidden=isA;
  const need=!connected('sms')||!connected('email');seasonCard();
  $('mk-banner').hidden=true;$('mk-banner').textContent='Set these up now. They start running once texting and email are connected to your server, and nothing sends until then.';
  $('auto-list').innerHTML=S.automations.length?[...S.automations].sort((a,b)=>(a.created||0)-(b.created||0)).map(a=>`<li><div class="grow"><b>${esc(a.name)}</b><span class="note" style="margin:2px 0 0">${esc(trigText(a))} · sends ${esc(hrTxt(a.from??9))}–${esc(hrTxt(a.to??19))}</span><div class="flow">${(a.steps||[]).map(stepChip).join('<em>→</em>')}</div></div><button class="btn g s" data-auto="${esc(a.id)}">Edit</button><button class="sw" data-swauto="${esc(a.id)}" aria-pressed="${!!a.on}" aria-label="Turn ${esc(a.name)} ${a.on?'off':'on'}"></button></li>`).join(''):`<li><div class="grow"><b>No automations yet</b><span class="note" style="margin:2px 0 0">Tap New automation to build one.</span></div></li>`;
  $('camp-list').innerHTML=S.campaigns.length?[...S.campaigns].sort((a,b)=>(b.created||0)-(a.created||0)).map(c=>`<li><button class="rowbtn" data-camp="${esc(c.id)}"><div class="grow"><b>${esc(c.name)}${tag('campaign',c.status||'draft')}</b><span>${c.chan==='email'?'Email':'Text'} · ${esc(audText(c))} · ${(n=>n+' recipient'+(n===1?'':'s'))(recips(c).length)}${c.sendAt?' · '+esc(fdate(c.sendAt.slice(0,10))):''}</span></div></button></li>`).join(''):empty('No campaigns yet','Send a special offer or seasonal reminder to a group of clients.',['campaign','New campaign']);
}
let editA=null,aSteps=[];
function autoForm(a){
  editA=a||null;$('fa-title').textContent=a?'Edit automation':'New automation';
  $('a-trigger').innerHTML=Object.entries(TRIG).map(([k,v])=>`<option value="${k}">${esc(v[0])}${v[1]?' …':''}</option>`).join('');
  const hrs=[...Array(24)].map((_,h)=>`<option value="${h}">${h%12||12}${h<12?'am':'pm'}</option>`).join('');$('a-from').innerHTML=hrs;$('a-to').innerHTML=hrs;$('a-from').value=a?.from??9;$('a-to').value=a?.to??19;
  $('a-name').value=a?.name||'';$('a-trigger').value=a?.trigger||'inv_unpaid';$('a-n').value=a?.n||'';$('a-on').checked=!!a?.on;
  aSteps=JSON.parse(JSON.stringify(a?.steps||[{type:'sms',body:''}]));trigUpd();drawSteps();$('a-del').hidden=!a;open('d-auto');
}
function trigUpd(){const t=TRIG[$('a-trigger').value];$('a-nwrap').hidden=!t[1];if(t[1]){$('a-nlbl').textContent=t[1][0].toUpperCase()+t[1].slice(1);if(!$('a-n').value)$('a-n').value=t[1]==='months'?12:3}}
$('a-trigger').addEventListener('change',()=>{$('a-n').value='';trigUpd()});
function drawSteps(){
  $('a-steps').innerHTML=aSteps.map((s,i)=>`<div class="step" data-i="${i}"><header><span>${i+1}. ${{sms:'Send a text',email:'Send an email',wait:'Wait',notify:'Notify your team',stage:'Move client to stage',before:'Wait until before the appointment',season:'Seasonal messages (repeat every year)'}[s.type]}</span><button type="button" data-rm="${i}" aria-label="Remove step">×</button></header>${
    s.type==='season'?(s.seasons||[]).map((x,j)=>`<div style="border:1px solid #d5dccf;border-radius:10px;padding:10px;margin:8px 0;color:#111"><input data-k="seasons.${j}.name" value="${esc(x.name||'')}" placeholder="Season name" aria-label="Season name" style="font-weight:700;margin-bottom:6px"><div class="row"><select data-k="seasons.${j}.month" aria-label="Month">${['January','February','March','April','May','June','July','August','September','October','November','December'].map((m,mi)=>`<option value="${mi+1}"${+x.month===mi+1?' selected':''}>${m}</option>`).join('')}</select><input data-k="seasons.${j}.day" type="number" min="1" max="31" value="${esc(x.day||15)}" aria-label="Day"></div><label style="color:#111">Text</label><textarea data-k="seasons.${j}.sms" aria-label="Text">${esc(x.sms||'')}</textarea><label style="color:#111">Email subject</label><input data-k="seasons.${j}.subject" value="${esc(x.subject||'')}" aria-label="Email subject"><label style="color:#111">Email</label><textarea data-k="seasons.${j}.email" aria-label="Email">${esc(x.email||'')}</textarea></div>`).join('')+`<p class="note" style="color:#333">Sent at the start of your sending hours on each date, every year, while the client stays in Seasonal nurture.</p>`
    :s.type==='before'?`<div class="row"><input data-k="amount" type="number" min="1" value="${esc(s.amount||1)}" aria-label="How long before"><select data-k="unit" aria-label="Unit">${['hours','days'].map(u=>`<option${(s.unit||'days')===u?' selected':''}>${u}</option>`).join('')}</select></div><p class="note" style="color:#333">before the appointment. Skipped if the appointment is sooner.</p>`
    :s.type==='stage'?`<select data-k="stage" aria-label="Stage">${STAGES.map(x=>`<option value="${x[0]}"${s.stage===x[0]?' selected':''}>${esc(x[1])}</option>`).join('')}</select>`
    :s.type==='wait'?`<div class="row"><input data-k="amount" type="number" min="1" value="${esc(s.amount||1)}" aria-label="How long"><select data-k="unit" aria-label="Unit">${['minutes','hours','days'].map(u=>`<option${(s.unit||'days')===u?' selected':''}>${u}</option>`).join('')}</select></div>`
    :s.type==='email'?`<input data-k="subject" placeholder="Subject" value="${esc(s.subject||'')}" aria-label="Subject" style="margin:6px 0"><textarea data-k="body" aria-label="Email text">${esc(s.body||'')}</textarea><label style="display:flex;align-items:center;gap:8px;margin-top:8px;color:#17241a;font-weight:600"><input type="checkbox" data-k="any" style="width:20px;height:20px;flex:none"${s.any?' checked':''}>Send straight away, even outside sending hours</label>`
    :`<textarea data-k="body" aria-label="Message" placeholder="${s.type==='notify'?'e.g. New lead: {name}':'Hi {name}, …'}">${esc(s.body||'')}</textarea>${s.type==='sms'?`<label style="display:flex;align-items:center;gap:8px;margin-top:8px;color:#17241a;font-weight:600"><input type="checkbox" data-k="any" style="width:20px;height:20px;flex:none"${s.any?' checked':''}>Send straight away, even outside sending hours</label>`:''}`}</div>`).join('')||'<p class="note">Add at least one step.</p>';
}
$('a-steps').addEventListener('input',e=>{const st=e.target.closest('.step');if(!st||!e.target.dataset.k)return;const k=e.target.dataset.k,o=aSteps[+st.dataset.i];if(k.startsWith('seasons.')){const [,j,f]=k.split('.');o.seasons[+j][f]=f==='month'||f==='day'?+e.target.value:e.target.value;return}o[k]=e.target.type==='checkbox'?e.target.checked:k==='amount'?+e.target.value:e.target.value});
$('a-steps').addEventListener('click',e=>{const b=e.target.closest('[data-rm]');if(b){aSteps.splice(+b.dataset.rm,1);drawSteps()}});
document.querySelector('#d-auto .addsteps').addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(!b)return;const t=b.dataset.add;aSteps.push(t==='wait'?{type:'wait',amount:1,unit:'days'}:t==='stage'?{type:'stage',stage:'nurture'}:t==='before'?{type:'before',amount:1,unit:'days'}:{type:t,body:''});drawSteps();$('a-steps').lastElementChild?.querySelector('textarea,input')?.focus()});
$('f-auto').addEventListener('submit',async e=>{e.preventDefault();if(!aSteps.length)return;const t=TRIG[$('a-trigger').value];
  const o={...(editA||{created:Date.now()}),name:$('a-name').value.trim(),trigger:$('a-trigger').value,n:t[1]?Math.max(1,+$('a-n').value||1):null,steps:aSteps,on:$('a-on').checked,from:+$('a-from').value,to:+$('a-to').value};if(o.on&&!editA?.on)o.onAt=Date.now();delete o.desc;if(o.n===null)delete o.n;
  $('d-auto').close();await put('automations',o)});
$('a-del').addEventListener('click',e=>armDel(e.currentTarget,async()=>{$('d-auto').close();await del('automations',editA.id)}));

/* ---------- marketing: campaigns ---------- */
const AUD={all:'All clients',leads:'Leads',customers:'Customers',inactive:'Not booked in'};
const audText=c=>c.aud==='inactive'?'Not booked in '+(c.months||6)+' months':AUD[c.aud||'all'];
function lastJob(id){return S.bookings.filter(b=>b.contactId===id&&b.date).reduce((m,b)=>b.date>m?b.date:m,'')}
function recips(c){
  const cut=ymd(addD(new Date(),-30*(+c.months||6)));
  return S.contacts.filter(x=>x.marketing&&!x.unsub&&!x.dnd&&(c.chan==='email'?x.email:x.phone)&&(c.aud==='leads'?x.status==='lead':c.aud==='customers'?x.status==='customer':c.aud==='inactive'?(lastJob(x.id)||ymd(new Date(x.created||0)))<cut:true));
}
let editP=null;
const campVals=()=>({chan:$('cp-chan').value,aud:$('cp-aud').value,months:+$('cp-months').value||6});
function campUpd(){
  const v=campVals();$('cp-mwrap').hidden=v.aud!=='inactive';$('cp-swrap').hidden=v.chan!=='email';
  const r=recips(v);const noConsent=S.contacts.filter(x=>!x.marketing||x.unsub||x.dnd).length;
  $('cp-count').textContent=`${r.length} client${r.length===1?'':'s'} will get this`+(noConsent?` (${noConsent} left out – no marketing consent, unsubscribed or Do not disturb)`:'');
  const first=r[0]||{name:'Sam Example'};
  const body=$('cp-body').value.replace(/\{name\}/g,(first.name||'').split(' ')[0]).replace(/\{business\}/g,S.settings.biz||'');
  $('cp-prev').textContent=(v.chan==='email'?'Subject: '+$('cp-subj').value.replace(/\{business\}/g,S.settings.biz||'')+'\n\n':'')+(body||'Your message will appear here.')+(v.chan==='sms'?'\nReply STOP to opt out':'\n\n—\nUnsubscribe: you can stop these emails any time.');
  const ok=connected(v.chan);$('cp-sched').disabled=!ok;$('cp-sched').style.opacity=ok?'':'.5';
  $('cp-banner').textContent=ok?'':`${v.chan==='sms'?'Texting':'Email'} isn’t connected yet, so you can save this as a draft and schedule it once your server is set up.`;$('cp-banner').hidden=ok;
}
function campForm(c){
  editP=c||null;$('fp-title').textContent=c?'Edit campaign':'New campaign';
  $('cp-name').value=c?.name||'';$('cp-chan').value=c?.chan||'sms';$('cp-aud').value=c?.aud||'all';$('cp-months').value=c?.months||6;
  $('cp-subj').value=c?.subject||'';$('cp-body').value=c?.body||'';$('cp-date').value=c?.sendAt?.slice(0,10)||'';$('cp-time').value=c?.sendAt?.slice(11,16)||'10:00';
  $('cp-del').hidden=!c;campUpd();open('d-camp');
}
['cp-chan','cp-aud','cp-months','cp-subj','cp-body'].forEach(i=>$(i).addEventListener('input',campUpd));
async function saveCamp(status){const v=campVals();const d=$('cp-date').value;
  const o={...(editP||{created:Date.now()}),name:$('cp-name').value.trim()||'Untitled campaign',...v,subject:$('cp-subj').value.trim(),body:$('cp-body').value.trim(),sendAt:d?d+'T'+($('cp-time').value||'10:00'):'',status};
  $('d-camp').close();await put('campaigns',o)}
$('f-camp').addEventListener('submit',e=>{e.preventDefault();saveCamp(editP?.status==='scheduled'?'scheduled':'draft')});
$('cp-sched').addEventListener('click',()=>{if(!$('cp-date').value){$('cp-date').focus();return}saveCamp('scheduled')});
$('cp-del').addEventListener('click',e=>armDel(e.currentTarget,async()=>{$('d-camp').close();await del('campaigns',editP.id)}));



/* ---------- maintenance plans ---------- */
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const NTH=['','1st','2nd','3rd','4th','last'];const WD=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
function nthWeekday(y,m,nth,wd){
  if(nth===5){const last=new Date(y,m+1,0);const back=(((last.getDay()+6)%7)-wd+7)%7;return new Date(y,m,last.getDate()-back)}
  const first=new Date(y,m,1);const off=(wd-((first.getDay()+6)%7)+7)%7;return new Date(y,m,1+off+(nth-1)*7);
}
/* visits timed just before Easter and Christmas (plus early spring on 3 a year); never in winter, never too soon after the last cut */
function easterSun(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1;return new Date(y,mo-1,da)}
const HOLD={easter:y=>addD(easterSun(y),-2),xmas:y=>new Date(y,11,25)};const HOLN={easter:'Easter',xmas:'Christmas',spring:'the end of the spring window',autumn:'winter'};const HGAP={1:180,2:120,3:60};const MING=70;const gapBad=(k,own)=>(own||[]).some(d=>d&&Math.abs(parse(d)-parse(k))<MING*864e5-36e5);
const HLEAD=14,HLO=35,HHI=4;
function holSlots(pl,y){const n=Math.min(3,Math.max(1,+pl.visits||2)),out=[];
  const hol=name=>{const h=HOLD[name](y);out.push({k:ymd(addD(h,-HLEAD)),lo:ymd(addD(h,-HLO)),hi:ymd(addD(h,-HHI)),hol:name,day:ymd(h)})};
  if(n===1){const h=holPick(pl);if(h!=='xmas')hol('easter');if(h!=='easter')hol('xmas')}
  else{hol('easter');if(n===3)out.push({k:y+'-09-20',lo:y+'-09-08',hi:y+'-10-10',hol:'spring',day:y+'-10-10'});hol('xmas');
    /* first job too close to Easter: swap that Easter visit for an autumn one (20 Apr to 31 May) so the growing season is not missed */
    if(pl.lastCut){const minK=ymd(addD(parse(pl.lastCut),HGAP[n])),e=out[0];if(e.hi<minK&&e.day>pl.lastCut&&minK<=y+'-05-31')out[0]={k:y+'-05-05',lo:y+'-04-20',hi:y+'-05-31',hol:'autumn',day:y+'-05-31'}}}
  return out}
/* 1 visit a year: the holiday closest to 12 months after the last cut, unless the rep picked one */
function holPick(pl){if(pl.h1==='easter'||pl.h1==='xmas')return pl.h1;const lc=pl.lastCut||pl.start||today(),t=addD(parse(lc),365).getTime(),lo=ymd(addD(parse(lc),HGAP[1]));let best='xmas',bd=Infinity;
  for(let y=parse(lc).getFullYear();y<=parse(lc).getFullYear()+2;y++)for(const n of ['easter','xmas']){const k=addD(HOLD[n](y),-HLEAD);if(ymd(k)<lo)continue;const d=Math.abs(k.getTime()-t);if(d<bd){bd=d;best=n}}return best}
function holWin(pl,k){const y=parse(k).getFullYear();for(const yy of [y,y+1])for(const w of holSlots(pl,yy))if(k>=w.lo&&k<=w.hi)return w;return null}
const holDesc=pl=>{const n=Math.min(3,Math.max(1,+pl.visits||2));return n===1?(holPick(pl)==='easter'?'Before Easter':'Before Christmas'):n===2?'Before Easter and before Christmas':'Before Easter, in spring and before Christmas'};
function planDates(pl,from,until){
  const out=[];if(!from||from>until)return out;
  if(pl.mode==='holiday'){const y0=parse(from).getFullYear(),yrs=Math.max(1,Math.round((parse(until)-parse(from))/864e5/365)),need=perYear(pl)*yrs,minK=pl.lastCut?ymd(addD(parse(pl.lastCut),HGAP[perYear(pl)])):'';for(let y=y0;y<=y0+yrs+2&&out.length<need;y++)for(const w of holSlots(pl,y)){if(w.hi<from||w.hi<minK||out.length>=need)continue;out.push([w.k,from,minK].sort().pop())}return out}
  if(pl.mode==='weeks'){let d=parse(pl.start);const step=7*(+pl.every||2);while(ymd(d)<from)d=addD(d,step);while(ymd(d)<=until&&out.length<80){out.push(ymd(d));d=addD(d,step)}return out}
  const f=parse(from);for(let i=0;i<=13;i++){const y=f.getFullYear()+Math.floor((f.getMonth()+i)/12),m=(f.getMonth()+i)%12;if(!(pl.months||[]).includes(m))continue;const k=ymd(nthWeekday(y,m,+pl.nth||1,+pl.wd||0));if(k>=from&&k<=until)out.push(k)}
  return out;
}
const dupV=(pl,k,have)=>pl.mode==='holiday'?(w=>!!w&&[...have].some(d=>d>=w.lo&&d<=w.hi))(holWin(pl,k)):have.has(k);
const holUntil=(pl,dates,until)=>pl.mode==='holiday'&&dates.length?dates.map(d=>holWin(pl,d)?.hi||d).sort().pop():until;
const yearOn=k=>ymd(addD(parse(k),365));
const fdY=k=>k?parse(k).toLocaleDateString('en-AU',{day:'numeric',month:'short',year:'numeric'}):'–';
function planDesc(pl){return pl.mode==='holiday'?holDesc(pl):pl.mode==='weeks'?(+pl.every===1?'Every week':'Every '+pl.every+' weeks'):((pl.months||[]).length?(pl.months||[]).map(m=>MON[m]).join(', ')+' · '+NTH[+pl.nth||1]+' '+WD[+pl.wd||0]:'No months picked')}
const perYear=pl=>pl.mode==='holiday'?Math.min(3,Math.max(1,+pl.visits||2)):pl.mode==='weeks'?Math.floor(52/(+pl.every||2)):(pl.months||[]).length;
const planVisits=id=>S.bookings.filter(b=>b.planId===id);
async function planInvoice(jid){if(TECH&&window.aalHost)return;const j=S.bookings.find(x=>x.id===jid);if(!j||!j.planId||j.invoiceId||j.visit||!(totalOf(j)>0))return;
  const id=await put('invoices',{created:Date.now(),num:nextNum('invoices'),contactId:j.contactId,jobId:j.id,items:j.items,status:'draft',issued:today(),due:ymd(addD(new Date(),+S.settings.terms||14)),planAuto:true});
  const cur=S.bookings.find(x=>x.id===jid);if(cur)await put('bookings',{...cur,invoiceId:id});
  const inv=S.invoices.find(x=>x.id===id);await put('alerts',{ts:Date.now(),text:`Draft invoice ${ref('invoices',inv)} (${money(totalOf(inv))}) is ready to send for ${cName(j.contactId)}’s maintenance visit`,contactId:j.contactId,read:false})}
async function bookVisits(pl,from,until,removed){
  const dates=planDates(pl,from,until);const have=new Set(planVisits(pl.id).filter(b=>!removed||!removed.has(b.id)).map(b=>b.date));let n=0;const c=cById(pl.contactId);const base=nextNum('bookings');
  for(const date of dates){if(dupV(pl,date,have))continue;n++;
    await put('bookings',{created:Date.now(),num:base+n-1,contactId:pl.contactId,service:pl.name,address:c?.address||'',date,time:pl.time||'08:00',dur:+pl.dur||180,status:'booked',techs:pl.techs||[],notes:pl.notes||'',items:+pl.price?[{desc:pl.name,qty:1,price:+pl.price}]:[],planId:pl.id})}
  return {n,until};
}
async function extendPlan(pl,btn){
  const from0=ymd(addD(parse(pl.bookedUntil||today()),1));const from=from0<today()?today():from0;const until=yearOn(pl.bookedUntil||today());
  reviewVisits({...pl,bookedUntil:until},from,until,new Set(),`${pl.name}: next 12 months`);
}
function offerRow(pl){const ag=pl.agree||{},signed=ag.status==='signed',c=cById(pl.contactId)||{};
  const st=signed?'<span class="tag t-green">Signed · booking visits</span>':ag.status==='sent'?'<span class="tag t-amber">Link sent · waiting for signature</span>':'<span class="tag t-amber">Waiting for signature</span>';
  return `<li><div class="grow"><b style="font-size:16px">${esc(cName(pl.contactId))}${st}</b><span>${esc(pl.name)}</span><div class="pmeta">${(pl.options||[]).map(x=>`<i>${x.visits} visit${x.visits===1?'':'s'} a year · ${money(x.price)} a visit</i>`).join('')}${ag.sentAt?`<i>Link sent ${esc(fdate(ymd(new Date(ag.sentAt))))}</i>`:''}</div></div>
  <div class="pnext"><span>${signed?'Signed by '+esc(ag.signedBy||''):'Nothing booked until the client signs'}</span>
  <div class="acts" style="margin-top:8px">${signed?'':`<button class="btn p s" data-psign="${esc(pl.id)}">Sign on this phone</button><button class="btn g s" data-psend="${esc(pl.id)}"${c.phone||c.email?'':' disabled'}>${ag.status==='sent'?'Send link again':'Send link'}</button>`}<button class="btn g s" data-plan="${esc(pl.id)}">Edit</button></div></div></li>`}
function planRow(pl){
  if(pl.offer)return offerRow(pl);
  const v=planVisits(pl.id).filter(activeJ);const next=sortJ(v.filter(b=>b.date>=today()&&b.status!=='done'))[0];
  const yr=new Date().getFullYear()+'';const doneYr=v.filter(b=>b.status==='done'&&(b.date||'').startsWith(yr)).length;
  const techs=(pl.techs||[]).map(id=>tById(id)?.name).filter(Boolean).join(' & ')||(pl.flex==='free'?'Any free tech':'Unassigned');
  const soon=pl.active!==false&&pl.bookedUntil&&pl.bookedUntil<=ymd(addD(new Date(),45));
  return `<li><div class="grow"><b style="font-size:16px">${esc(cName(pl.contactId))}${pl.active===false?'<span class="tag t-grey">Paused</span>':''}</b><span>${esc(pl.name)}</span><div class="pmeta">${pl.agree?.status==='signed'?`<i>Agreement signed ${esc(fdate(ymd(new Date(pl.agree.signedAt))))}</i><i>Card: not added yet</i>`:''}<i>${esc(planDesc(pl))}</i>${pl.flex==='free'?'<i>Fits around the schedule</i>':''}<i>${esc(((+pl.dur||180)/60)+' h · '+t12(pl.time||'08:00'))}</i><i>${esc(techs)}</i>${+pl.price?`<i>${money(+pl.price)} a visit · ${money(+pl.price*perYear(pl))} a year</i>`:''}</div></div>
  <div class="pnext">${next?`<span>Next visit</span><b>${esc(fdate(next.date))}</b>`:'<span>No upcoming visits</span>'}<span>${doneYr} done this year · booked to ${esc(fdY(pl.bookedUntil))}</span>
  <div class="acts" style="margin-top:8px">${soon?`<button class="btn p s" data-extend="${esc(pl.id)}">Book next 12 months</button>`:''}${pl.agree?.status==='signed'?`<button class="btn g s" data-pview="${esc(pl.id)}">Signed agreement</button>`:''}<button class="btn g s" data-plan="${esc(pl.id)}">Edit</button></div></div></li>`;
}
function rPlans(){
  const l=[...S.plans].sort((a,b)=>cName(a.contactId).localeCompare(cName(b.contactId)));
  const due=l.filter(pl=>pl.active!==false&&pl.bookedUntil&&pl.bookedUntil<=ymd(addD(new Date(),45))).length;
  $('plan-banner').hidden=!due;$('plan-banner').textContent=due?`${due} plan${due===1?' is':'s are'} close to the end of the booked visits. Tap “Book next 12 months” to keep them going.`:'';
  $('plan-list').innerHTML=l.length?l.map(planRow).join(''):`<li><div class="grow"><b>No maintenance plans yet</b><span class="note" style="margin:4px 0 0">Set up repeat services, like a hedge trim 3 times a year or a fortnightly mow, and every visit gets booked for the year.</span><div style="margin-top:12px"><button class="btn p" data-new="plan">New plan</button></div></div></li>`;
}
const planOffer=cid=>S.plans.find(x=>x.contactId===cid&&x.offer)||null;
const planLink=pl=>SHORT()?location.origin+'/p?'+encodeURIComponent(pl.id):new URL('plan.html?p='+encodeURIComponent(pl.id),location.href).href;
/* the three plan prices from the client's latest estimate made in the calculator */
function estPlans(cid){const q=S.quotes.filter(x=>x.contactId===cid&&x.estimate?.result?.plans).sort((a,b)=>(b.created||0)-(a.created||0))[0];if(!q)return null;const p=q.estimate.result.plans,o={};
  if(p.plan1?.price)o[1]=+p.plan1.price;if(p.plan2?.price)o[2]=+p.plan2.price;if(p.plan3?.price&&!p.plan3.hidden)o[3]=+p.plan3.price;return Object.keys(o).length?{o,dense:!!p.plan3?.hidden,ref:ref('quotes',q)}:null}
function plOptFill(cid,pl){const e=pl?.options?null:estPlans(cid);for(const n of [1,2,3]){const v=pl?.options?(pl.options.find(x=>+x.visits===n)?.price??''):(e?.o[n]??'');$('pl-o'+n).value=v}
  $('pl-onote').textContent=pl?.options?'':e?`Filled in from estimate ${e.ref}.${e.dense?' Leighton Green or bamboo: only 1 and 2 visits a year are offered.':''} Leave a box empty to not offer that plan.`:'Fill in a price for each plan you want to offer, then the client picks one and signs. Leave all three empty to book visits straight away without a signature.'}
const plOpts=()=>[1,2,3].map(n=>({visits:n,price:+$('pl-o'+n).value||0})).filter(x=>x.price>0);
const lastCutOf=cid=>cid?S.bookings.filter(b=>b.contactId===cid&&!b.visit&&b.status==='done'&&b.date).map(b=>b.date).sort().pop()||'':'';
let editPl=null,plMode='months';
function plVals(){return{flex:$('pl-flex').value,days:[...$('pl-days').querySelectorAll('input:checked')].map(i=>+i.value),winFrom:$('pl-wfrom').value||'07:00',winTo:$('pl-wto').value||'16:00',mode:plMode,visits:+$('pl-visits').value,h1:$('pl-h1').value,lastCut:$('pl-last').value||'',months:[...$('pl-months').querySelectorAll('input:checked')].map(i=>+i.value),nth:+$('pl-nth').value,wd:+$('pl-wd').value,every:+$('pl-every').value,start:$('pl-start').value}}
function plPrev(){
  const v=plVals();const ds=planDates(v,v.start&&v.start>today()?v.start:today(),yearOn(v.start&&v.start>today()?v.start:today()));
  $('pl-prev').textContent=ds.length?`Books ${ds.length} visit${ds.length===1?'':'s'} over the next 12 months: ${ds.slice(0,6).map(fdate).join(', ')}${ds.length>6?' …':''}`:'Pick when the visits happen to see the dates.';
  $('pl-hwrap').hidden=plMode!=='holiday';$('pl-h1w').hidden=+$('pl-visits').value!==1;if(plMode==='holiday')$('pl-flex').value='free';$('pl-flex').disabled=plMode==='holiday';$('pl-mwrap').hidden=plMode!=='months';$('pl-wwrap').hidden=plMode!=='weeks';$('pl-fwrap').hidden=$('pl-flex').value!=='free';
  document.querySelectorAll('#pl-mode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pm===plMode));
  {const off=plMode==='holiday'&&plOpts().length>0&&(!editPl||editPl.offer);$('pl-save').textContent=off?'Save and get it signed':editPl?'Save plan':'Next: check visits';if(off)$('pl-prev').textContent='Nothing is booked yet. Once the client picks a plan and signs, all their visits for the year are booked in one go.'}
}
function planForm(pl,pre){
  editPl=pl||null;$('fpl-title').textContent=pl?'Edit maintenance plan':'New maintenance plan';
  clientSelect($('pl-contact'),pl?.contactId||pre?.contactId||'');
  $('pl-name').value=pl?.name||'';$('pl-price').value=pl?.price??'';$('pl-dur').value=String(pl?.dur||180);$('pl-time').value=pl?.time||'08:00';
  plMode=pl?.mode||'holiday';$('pl-visits').value=String(pl?.visits||2);$('pl-h1').value=pl?.h1||'auto';$('pl-last').value=pl?.lastCut||lastCutOf(pl?.contactId||pre?.contactId)||'';plOptFill(pl?.contactId||pre?.contactId||'',pl);$('pl-months').innerHTML=MON.map((m,i)=>`<label><input type="checkbox" value="${i}"${(pl?.months||[]).includes(i)?' checked':''}>${m}</label>`).join('');
  $('pl-nth').value=String(pl?.nth||1);$('pl-wd').value=String(pl?.wd??0);$('pl-every').value=String(pl?.every||2);
  $('pl-start').value=pl?.start||today();$('pl-flex').value=pl?.flex||'free';$('pl-wfrom').value=pl?.winFrom||'07:00';$('pl-wto').value=pl?.winTo||'16:00';
  {const dd=pl?.days||[0,1,2,3,4];$('pl-days').innerHTML=WD.map((d,i)=>`<label><input type="checkbox" value="${i}"${dd.includes(i)?' checked':''}>${d}</label>`).join('')}$('pl-notes').value=pl?.notes||'';$('pl-active').checked=pl?.active!==false;
  const sel=pl?.techs||[];$('pl-techs').innerHTML=LT().length?LT().map(t=>`<label><input type="checkbox" value="${esc(t.id)}"${sel.includes(t.id)?' checked':''}><span class="dot" style="background:${esc(t.color)}"></span>${esc(t.name)}</label>`).join(''):'<span class="note">Add technicians in Settings to assign plans.</span>';
  $('pl-del').hidden=!pl;plPrev();open('d-plan');
}
$('pl-mode').addEventListener('click',e=>{const b=e.target.closest('[data-pm]');if(b){plMode=b.dataset.pm;plPrev()}});
['pl-months','pl-nth','pl-wd','pl-every','pl-start','pl-flex','pl-visits','pl-h1','pl-last','pl-o1','pl-o2','pl-o3'].forEach(i=>$(i).addEventListener('change',plPrev));
$('pl-contact').addEventListener('change',e=>{needClient(e.target,'plan',{});if(!editPl){$('pl-last').value=lastCutOf(e.target.value);plOptFill(e.target.value,null);plPrev()}});
$('f-plan').addEventListener('submit',async e=>{
  e.preventDefault();const cid=$('pl-contact').value;if(!cid||cid==='__new'){$('pl-contact').focus();return}
  const v=plVals();if(v.mode==='holiday')v.flex='free';if(v.mode==='months'&&!v.months.length){$('pl-prev').textContent='Pick at least one month.';return}
  if(v.flex==='free'&&!v.days.length){$('pl-prev').textContent='Pick at least one day that works.';return}
  const o={...(editPl||{created:Date.now(),id:uid()}),contactId:cid,name:$('pl-name').value.trim()||'Maintenance',price:+$('pl-price').value||0,dur:+$('pl-dur').value,time:$('pl-time').value||'08:00',...v,techs:[...$('pl-techs').querySelectorAll('input:checked')].map(i=>i.value),notes:$('pl-notes').value.trim(),active:$('pl-active').checked};
  if(v.mode==='holiday'&&plOpts().length&&(!editPl||editPl.offer)){const ops=plOpts(),from=today();
    o.options=ops.map((x,i)=>{const t={...o,visits:x.visits,mode:'holiday'};return {visits:x.visits,price:x.price,months:holDesc(t),first:o.lastCut?planDates(t,from,yearOn(from))[0]||'':'',rec:i===ops.length-1}});
    const top=ops[ops.length-1];Object.assign(o,{offer:true,active:false,visits:top.visits,price:top.price,flex:'free',agree:editPl?.agree||{status:'ready'}});delete o.cancelledAt;
    $('d-plan').close();await put('plans',o);if(!editPl)log('job',cid,`${o.name}: plan offer made (${ops.map(x=>x.visits+'×/yr '+money(x.price).replace(/\.00$/,'')).join(', ')}), waiting for signature`);if(!editPl){try{$('d-view').close()}catch(e){}location.hash='#plans'}return}
  if(o.active===false&&!o.offer)o.cancelledAt=editPl?.cancelledAt||Date.now();else delete o.cancelledAt;
  const keys=['flex','winFrom','winTo','mode','nth','wd','every','start','time','dur','visits','h1','lastCut'];
  const sched=!editPl||keys.some(k=>String(editPl[k])!==String(o[k]))||String(editPl.months)!==String(o.months)||String(editPl.days)!==String(o.days)||String(editPl.techs)!==String(o.techs);
  $('d-plan').close();
  const from=o.start>today()?o.start:today();
  const removed=new Set();if(editPl&&(sched||o.active===false))for(const b of planVisits(o.id))if(b.date>today()&&b.status==='booked')removed.add(b.id);
  if(!sched||o.active===false){for(const id of removed)await del('bookings',id);await put('plans',o);return}
  const until=o.bookedUntil&&o.bookedUntil>from?o.bookedUntil:yearOn(from);o.bookedUntil=until;
  reviewVisits(o,from,until,removed,editPl?`${o.name}: updated visits`:`${o.name}: new plan`);
});
/* ---------- slot finding ---------- */
function dayLoad(tid,date,skip,extra){
  const js=S.bookings.filter(b=>b.date===date&&activeJ(b)&&b.time&&!(skip&&skip.has(b.id))&&(b.techs||[]).includes(tid)).map(b=>({s:mins(b.time),e:mins(b.time)+(b.dur||60),who:cName(b.contactId)}));
  for(const x of extra||[])if(x.date===date&&x.time&&(x.techs||[]).includes(tid))js.push({s:mins(x.time),e:mins(x.time)+x.dur,who:'another visit in this plan'});
  return js;
}
function slotCheck(techs,date,time,dur,skip,extra){
  if(!date||!time)return{ok:false,why:'Pick a date and time'};
  if(!techs.length)return{ok:true,why:'Fits · no tech assigned yet'};
  const s0=mins(time),e0=s0+dur;
  for(const t of techs){const js=dayLoad(t,date,skip,extra);const c=js.find(j=>j.s<e0&&s0<j.e);const nm=tById(t)?.name||'Tech';
    if(c)return{ok:false,why:`${nm} is already booked then (${c.who})`};
    const load=js.reduce((m,j)=>m+(j.e-j.s),0);if(load+dur>DAYCAP)return{ok:false,why:`${nm} would have ${((load+dur)/60).toFixed(1).replace(/\.0$/,'')} h that day`}}
  const load=techs.map(t=>dayLoad(t,date,skip,extra).reduce((m,j)=>m+(j.e-j.s),0));
  return{ok:true,why:`Fits · ${techs.map((t,i)=>(tById(t)?.name||'Tech')+' has '+(load[i]?(load[i]/60).toFixed(1).replace(/\.0$/,'')+' h':'nothing')+' else booked').join(', ')}`};
}
function findSlot(pl,anchor,skip,extra,own){
  const dur=+pl.dur||180;
  if(pl.flex!=='free'){const techs=pl.techs||[];return{date:anchor,time:pl.time||'08:00',techs,...slotCheck(techs,anchor,pl.time||'08:00',dur,skip,extra)}}
  const a=parse(anchor),m=a.getMonth();const range=pl.mode==='weeks'?3:20;let cands=[anchor];const hw=pl.mode==='holiday'?holWin(pl,anchor):null;
  if(hw){cands=[];for(let d=parse(hw.lo);ymd(d)<=hw.hi;d=addD(d,1))cands.push(ymd(d));const A=a.getTime();cands.sort((x,y)=>Math.abs(parse(x)-A)-Math.abs(parse(y)-A)||(x<y?-1:1))}
  else for(let i=1;i<=range;i++){for(const k of [ymd(addD(a,i)),ymd(addD(a,-i))])cands.push(k)}
  const days=pl.days?.length?pl.days:[0,1,2,3,4];const w0=mins(pl.winFrom||'07:00'),w1=mins(pl.winTo||'16:00');
  const times=[];const pref=mins(pl.time||'08:00');if(pref>=w0&&pref+dur<=w1)times.push(pref);for(let t=w0;t+dur<=w1;t+=30)if(t!==pref)times.push(t);
  const crews=pl.techs?.length?[pl.techs]:(u=>u.length?u:[[]])(schedUnits().filter(u=>u.sub!=='Sales rep').map(u=>u.ids));
  for(const date of cands){
    if(date<(hw?ymd(addD(new Date(),2)):today()))continue;if(hw&&(gapBad(date,own)||pl.lastCut&&date<ymd(addD(parse(pl.lastCut),HGAP[perYear(pl)]))))continue;const d=parse(date);if(!hw&&pl.mode!=='weeks'&&d.getMonth()!==m)continue;if(!days.includes((d.getDay()+6)%7))continue;
    const order=[...crews].sort((x,y)=>x.reduce((s,t)=>s+dayLoad(t,date,skip,extra).length,0)-y.reduce((s,t)=>s+dayLoad(t,date,skip,extra).length,0));
    for(const techs of order)for(const t of times){const time=pad(Math.floor(t/60))+':'+pad(t%60);const r=slotCheck(techs,date,time,dur,skip,extra);if(r.ok)return{date,time,techs,...r}}
  }
  const techs=pl.techs||[];return{date:anchor,time:pl.time||'08:00',techs,ok:false,why:hw?`No free slot left before ${HOLN[hw.hol]} that is at least ${MING/7} weeks from the other visits. Pick a day and time yourself.`:'No free slot found nearby. Pick a day and time yourself.'};
}
async function sendPlanLink(pl,btn){const c=cById(pl.contactId)||{};if(dndStop(c)||sending.has('pl'+pl.id))return;sending.add('pl'+pl.id);setTimeout(()=>sending.delete('pl'+pl.id),8000);if(btn){btn.disabled=true;btn.textContent='Sending…'}
  const biz=S.settings.biz||'All Aspects Landscapes',link=planLink(pl),to=[];
  if(c.email&&await sendEmail(pl.contactId,`Your hedge maintenance plan from ${biz}`,`Hi ${first(c)},\n\nHere is your hedge maintenance plan. You can see what each plan includes, pick the one that suits you, and sign online. It takes about two minutes:\n\n${link}\n\nNothing is charged today. You only pay after each visit, and you can cancel any time.\n\nJust reply to this email if you have any questions.`))to.push(c.email);
  if(c.phone&&await sendSms(pl.contactId,`Hi ${first(c)}, here's your hedge maintenance plan from ${biz}. Pick your plan and sign here: ${link}`))to.push(c.phone);
  if(to.length){const cur=S.plans.find(x=>x.id===pl.id)||pl;if(cur.agree?.status!=='signed')await put('plans',{...cur,agree:{...(cur.agree||{}),status:'sent',sentAt:Date.now()}});flash('Plan link sent to '+to.join(' and '))}else{flash('Could not send: no phone or email, or Do not disturb is on');if(btn){btn.disabled=false;btn.textContent='Send link'}}}
/* a signed plan offer: book every visit for the year in one go, then tell the client their dates */
let finBusy=false;
async function finalizePlans(){if(finBusy||!loaded&&db||TECH)return;finBusy=true;try{
  for(const pl0 of [...S.plans]){const ag=pl0.agree||{};if(!pl0.offer||ag.status!=='signed'||ag.bookedAt||(ag.lockAt||0)>Date.now()-9e4)continue;
    /* visits count from the first job: its finished date, or the date it is booked for. No job yet = wait. */
    const cid0=pl0.contactId,lc=pl0.lastCut||lastCutOf(cid0)||S.bookings.filter(b=>b.contactId===cid0&&!b.visit&&!b.planId&&activeJ(b)&&b.date&&b.status!=='done').map(b=>b.date).sort()[0]||'';
    if(!lc){if(!ag.waitAt){await put('plans',{...pl0,agree:{...ag,waitAt:Date.now()}});await put('alerts',{ts:Date.now(),text:`${cName(cid0)} signed the maintenance plan before their first job is booked. Their plan visits will be booked automatically as soon as the first job has a date.`,contactId:cid0,read:false})}continue}
    await put('plans',{...pl0,agree:{...ag,lockAt:Date.now()}});
    const pl={...pl0,lastCut:lc,offer:false,active:true,mode:'holiday',flex:'free',visits:+ag.visits||pl0.visits,price:+ag.price||pl0.price,start:today()};delete pl.cancelledAt;
    const from=lc>today()?lc:today(),until=yearOn(from),have=new Set(planVisits(pl.id).filter(activeJ).map(b=>b.date)),props=[];
    for(const k of planDates(pl,from,until)){if(dupV(pl,k,have))continue;props.push({...findSlot(pl,k,new Set(),props,[...have,...props.filter(x=>x.ok).map(x=>x.date)]),dur:+pl.dur||180,k})}
    const c=cById(pl.contactId)||{},good=props.filter(x=>x.ok),bad=props.filter(x=>!x.ok),base=nextNum('bookings');let n=0;
    for(const x of good){n++;await put('bookings',{created:Date.now(),num:base+n-1,contactId:pl.contactId,service:pl.name,address:c.address||'',date:x.date,time:x.time,dur:x.dur,status:'booked',techs:x.techs||[],notes:pl.notes||'',items:[{desc:pl.name,qty:1,price:+pl.price}],planId:pl.id})}
    await put('plans',{...pl,bookedUntil:holUntil(pl,props.map(x=>x.ok?x.date:x.k),until),agree:{...ag,bookedAt:Date.now(),lockAt:0}});
    const ds=good.map(x=>fdate(x.date)).join(', ');log('job',pl.contactId,`${pl.name}: agreement signed, ${n} visit${n===1?'':'s'} booked (${ds})`);
    await put('alerts',{ts:Date.now(),text:`${cName(pl.contactId)}’s plan is signed and booked: ${n} visit${n===1?'':'s'} a year (${ds})`,contactId:pl.contactId,read:false});
    for(const x of bad){const w=holWin(pl,x.k);await put('alerts',{ts:Date.now(),text:`${cName(pl.contactId)}’s plan visit ${w?'before '+HOLN[w.hol]:'near '+fdate(x.k)} could not be booked: no free slot. Pick a day for it.`,contactId:pl.contactId,read:false})}
    if(n&&!c.dnd){const biz=S.settings.biz||'All Aspects Landscapes',link=planLink(pl),list=good.map(x=>'• '+parse(x.date).toLocaleDateString('en-AU',{weekday:'long',day:'numeric',month:'long',year:'numeric'})).join('\n');
      if(c.email)await sendEmail(pl.contactId,`You're on the plan: your hedge visits are booked`,`Hi ${first(c)},\n\nThanks for joining our hedge maintenance plan. Your visits for the next 12 months are booked:\n\n${list}\n\nWe'll remind you the day before each one. You pay after each visit, and you can cancel any time by phone, text or email.\n\nYour signed agreement is here any time you need it: ${link}`);
      if(c.phone)await sendSms(pl.contactId,`Hi ${first(c)}, thanks for joining the ${biz} maintenance plan. Your visits are booked: ${good.map(x=>fdate(x.date)).join('; ')}. Your signed agreement: ${link}`)}
  }}catch(e){console.error(e)}finally{finBusy=false}}
setInterval(finalizePlans,30000);setTimeout(finalizePlans,8000);
/* holiday plans renew themselves: 60 days before the booked visits run out, the whole next year is booked in one go */
let renewBusy=false;
async function renewPlans(){if(renewBusy||!loaded&&db||TECH)return;renewBusy=true;try{
  const lim=ymd(addD(new Date(),60));
  for(const pl0 of [...S.plans]){if(pl0.active===false||pl0.mode!=='holiday'||!pl0.bookedUntil||pl0.bookedUntil>lim||(pl0.renewAt||0)>Date.now()-6e5)continue;
    const pl={...pl0,renewAt:Date.now()};await put('plans',pl);
    const f0=ymd(addD(parse(pl.bookedUntil),1)),from=f0<today()?today():f0,until=yearOn(from);
    const have=new Set(planVisits(pl.id).filter(activeJ).map(b=>b.date)),props=[];
    for(const k of planDates(pl,from,until)){if(dupV(pl,k,have))continue;props.push({...findSlot(pl,k,new Set(),props,[...have,...props.filter(x=>x.ok).map(x=>x.date)]),dur:+pl.dur||180,k})}
    const c=cById(pl.contactId),good=props.filter(x=>x.ok),bad=props.filter(x=>!x.ok),base=nextNum('bookings');let n=0;
    for(const x of good){n++;await put('bookings',{created:Date.now(),num:base+n-1,contactId:pl.contactId,service:pl.name,address:c?.address||'',date:x.date,time:x.time,dur:x.dur,status:'booked',techs:x.techs||[],notes:pl.notes||'',items:+pl.price?[{desc:pl.name,qty:1,price:+pl.price}]:[],planId:pl.id})}
    await put('plans',{...pl,bookedUntil:holUntil(pl,props.map(x=>x.ok?x.date:x.k),until)});
    if(n){log('job',pl.contactId,`${pl.name}: next ${n} visit${n===1?'':'s'} booked automatically (${good.map(x=>fdate(x.date)).join(', ')})`);
      await put('alerts',{ts:Date.now(),text:`${cName(pl.contactId)}’s plan renewed: ${n} visit${n===1?'':'s'} booked for the next 12 months (${good.map(x=>fdate(x.date)).join(', ')})`,contactId:pl.contactId,read:false})}
    for(const x of bad){const w=holWin(pl,x.k);await put('alerts',{ts:Date.now(),text:`${cName(pl.contactId)}’s plan visit ${w?'before '+HOLN[w.hol]:'near '+fdate(x.k)} could not be booked: no free slot. Pick a day for it.`,contactId:pl.contactId,read:false})}
  }}catch(e){console.error(e)}finally{renewBusy=false}}
setInterval(renewPlans,300000);setTimeout(renewPlans,20000);
let rv=null;
function reviewVisits(pl,from,until,removed,title){
  const anchors=planDates(pl,from,until);const have=new Set(planVisits(pl.id).filter(b=>!removed.has(b.id)).map(b=>b.date));
  const props=[];for(const k of anchors){if(dupV(pl,k,have))continue;const r=findSlot(pl,k,removed,props,[...have,...props.map(x=>x.date)]);props.push({...r,dur:+pl.dur||180})}
  rv={pl,removed,props,until};$('rv-title').textContent=title;drawRev();open('d-rev');
}
function techOpts(sel){const groups=[];if(rv.pl.techs?.length>1)groups.push([rv.pl.techs.join(','),rv.pl.techs.map(t=>tById(t)?.name).filter(Boolean).join(' & ')]);
  return [...groups,...LT().map(t=>[t.id,t.name]),['','Unassigned']].map(([v,l])=>`<option value="${esc(v)}"${v===sel?' selected':''}>${esc(l)}</option>`).join('')}
function drawRev(){
  const n=rv.props.length,bad=rv.props.filter(p=>!p.ok).length;
  $('rv-sum').textContent=n?`${n} visit${n===1?'':'s'} to book${bad?`, ${bad} need${bad===1?'s':''} a look`:', all fit around the current schedule'}. Change any date, time or tech before booking.`:'No new visits to book in this period.';
  $('rv-list').innerHTML=rv.props.map((p,i)=>`<div class="rvr" data-i="${i}"><input type="date" data-k="date" value="${esc(p.date)}" aria-label="Visit ${i+1} date"><input type="time" step="900" data-k="time" value="${esc(p.time)}" aria-label="Visit ${i+1} time"><select data-k="techs" aria-label="Visit ${i+1} tech">${techOpts((p.techs||[]).join(','))}</select><button type="button" class="x" data-rm="${i}" aria-label="Skip this visit">×</button><span class="rvs ${p.ok?'ok':'bad'}">${esc(fdate(p.date))} · ${esc(p.why)}</span></div>`).join('');
  $('rv-book').textContent=n?`Book ${n} visit${n===1?'':'s'}`:'Save plan';
}
function recheck(){const kept=planVisits(rv.pl.id).filter(b=>!rv.removed.has(b.id)&&activeJ(b)).map(b=>b.date);rv.props.forEach((p,i)=>{const others=rv.props.filter((_,j)=>j!==i);Object.assign(p,slotCheck(p.techs||[],p.date,p.time,p.dur,rv.removed,others));if(p.ok&&rv.pl.mode==='holiday'&&gapBad(p.date,[...kept,...others.map(o=>o.date)]))Object.assign(p,{ok:false,why:`Less than ${MING/7} weeks from another visit in this plan. Leave more time for growth.`})});drawRev()}
$('rv-list').addEventListener('change',e=>{const r=e.target.closest('.rvr');if(!r)return;const p=rv.props[+r.dataset.i];const k=e.target.dataset.k;p[k]=k==='techs'?(e.target.value?e.target.value.split(','):[]):e.target.value;recheck()});
$('rv-list').addEventListener('click',e=>{const b=e.target.closest('[data-rm]');if(b){rv.props.splice(+b.dataset.rm,1);recheck()}});
$('rv-book').addEventListener('click',async()=>{
  const{pl,removed,props,until}=rv;$('d-rev').close();
  for(const id of removed)await del('bookings',id);
  await put('plans',{...pl,bookedUntil:holUntil(pl,[...planVisits(pl.id).filter(b=>!removed.has(b.id)).map(b=>b.date),...props.map(x=>x.date)].filter(d=>holWin(pl,d)),until)});
  const c=cById(pl.contactId);const base=nextNum('bookings');let n=0;
  for(const p of props){n++;await put('bookings',{created:Date.now(),num:base+n-1,contactId:pl.contactId,service:pl.name,address:c?.address||'',date:p.date,time:p.time,dur:p.dur,status:'booked',techs:p.techs||[],notes:pl.notes||'',items:+pl.price?[{desc:pl.name,qty:1,price:+pl.price}]:[],planId:pl.id})}
  if(n)log('job',pl.contactId,`${pl.name}: ${n} visit${n===1?'':'s'} booked to ${fdY(until)}`);
});
$('pl-del').addEventListener('click',e=>armDel(e.currentTarget,async()=>{const pl=editPl;$('d-plan').close();for(const b of planVisits(pl.id))if(b.date>today()&&b.status!=='done')await del('bookings',b.id);await del('plans',pl.id)}));

/* ---------- crew view ---------- */
const DAYCAP=8*60;
const hexOk=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'#5a6788';
function schedUnits(){return [...teamNames().map(n=>{const ms=teamMembers(n);return {id:'team:'+n,name:n,sub:ms.map(m=>m.name).join(' + '),color:hexOk(ms[0]?.color),ids:ms.map(m=>m.id)}}).filter(u=>u.ids.length),
  ...LT().filter(t=>!isRep(t)&&t.role!=='va'&&!(t.crew||'').trim()).map(t=>({id:t.id,name:t.name,sub:'',color:hexOk(t.color),ids:[t.id]})),
  ...LT().filter(isRep).map(t=>({id:t.id,name:t.name,sub:'Sales rep',color:hexOk(t.color),ids:[t.id]}))]}
const unitIds=id=>!id||id==='none'?[]:id.startsWith('team:')?teamMembers(id.slice(5)).map(m=>m.id):[id];
function techRows(jobs){
  const rows=schedUnits(),all=new Set(rows.flatMap(r=>r.ids));
  if(jobs.some(j=>!(j.techs||[]).some(id=>all.has(id)))||!rows.length)rows.push({id:'none',name:'Unassigned',color:'#8a94a6',ids:[],all});
  return rows.filter(r=>F.tech==='all'||F.tech===r.id||r.ids.includes(F.tech));
}
const inRowJ=(j,r)=>r.id==='none'?!(j.techs||[]).some(id=>r.all.has(id)):r.ids.some(id=>(j.techs||[]).includes(id));
function rWeek(days){
  const keys=days.map(ymd),t=today();
  const jobs=S.bookings.filter(b=>keys.includes(b.date)&&activeJ(b));
  const rows=techRows(jobs);
  const ov=(a,b)=>a.time&&b.time&&mins(a.time)<mins(b.time)+(b.dur||60)&&mins(b.time)<mins(a.time)+(a.dur||60);
  const fh=m=>(m/60).toFixed(m%60?1:0)+' h';
  let html='<div class="cname wh"></div>'+days.map((d,i)=>{const k=keys[i];const n=jobs.filter(j=>j.date===k).length;
    return `<div class="wh${k===t?' today':''}"><button type="button" data-dayview="${k}" aria-label="Open ${esc(d.toLocaleDateString('en-AU',{weekday:'long',day:'numeric',month:'long'}))}">${esc(d.toLocaleDateString('en-AU',{weekday:'short'}))}<b>${d.getDate()}</b>${n} job${n===1?'':'s'}</button></div>`}).join('');
  for(const r of rows){
    const mine=jobs.filter(j=>inRowJ(j,r));const wkMin=mine.reduce((m,j)=>m+(j.dur||60),0);
    html+=`<div class="cname"><b><span class="dot" style="background:${r.color}"></span>${esc(r.name)}</b><small>${r.sub?esc(r.sub)+' · ':''}${mine.length?mine.length+' job'+(mine.length>1?'s':'')+' · '+fh(wkMin):'Nothing booked'}</small></div>`;
    for(const k of keys){
      const dj=sortJ(mine.filter(j=>j.date===k));const m=dj.reduce((a,j)=>a+(j.dur||60),0);
      const over=r.id!=='none'&&(m>DAYCAP||dj.some(a=>dj.some(b=>a!==b&&ov(a,b))));
      html+=`<div class="wc${k===t?' today':''}${over?' over':''}" data-cell="${esc(r.id)}|${k}" style="--tc:${r.color}" title="Tap empty space to book ${esc(r.name)}">${dj.map(j=>`<button type="button" class="wj${j.status==='done'?' done':''}${diffOf(j)?' df-'+diffOf(j):''}" style="--tc:${r.color};padding-bottom:${Math.max(4,Math.round(Math.min(j.dur||60,DAYCAP)/60*26)-36)}px" data-rec="job:${esc(j.id)}"><b>${esc(cName(j.contactId))}</b>${diffTag(j)}<span>${esc(j.time?t12(j.time):'Any time')} · ${j.planId?'Plan · ':''}${esc(j.service||'Job')}</span></button>`).join('')}${r.id==='none'?'':`<div class="cap"><i><u style="width:${Math.min(100,Math.round(m/DAYCAP*100))}%"></u></i>${m?fh(m):'Free'}</div>`}</div>`;
    }
  }
  $('crew').innerHTML=`<div class="wk">${html}</div>`;
}
function nextFree(id,date){
  const dj=S.bookings.filter(b=>b.date===date&&activeJ(b)&&b.time&&(id==='none'?!(b.techs||[]).length:(b.techs||[]).includes(id)));
  if(!dj.length)return '08:00';let end=Math.max(...dj.map(j=>mins(j.time)+(j.dur||60)));end+=dj.filter(j=>!j.visit).length===1?GAP1:GAPN;end=Math.ceil(end/30)*30;if(end>17*60)return '08:00';
  return pad(Math.floor(end/60))+':'+pad(end%60);
}

let schMode='week';try{schMode=localStorage.getItem('crm-schmode2')||'week'}catch{}
function rCrew(){
  const jobs=S.bookings.filter(b=>b.date===selDay&&activeJ(b));
  const timed=jobs.filter(j=>j.time),anyt=jobs.filter(j=>!j.time);
  let H0=6,H1=19;for(const j of timed){const s=mins(j.time)/60,e=s+(j.dur||60)/60;H0=Math.min(H0,Math.floor(s));H1=Math.max(H1,Math.ceil(e))}
  const span=(H1-H0)*60,hrs=H1-H0;
  const shown=techRows(jobs),inRow=inRowJ;
  const hLbl=h=>{const x=h%12||12;return x+(h<12?'am':'pm')};
  const nowM=selDay===today()?(new Date().getHours()*60+new Date().getMinutes())-H0*60:-1;
  const ov=(a,b)=>mins(a.time)<mins(b.time)+(b.dur||60)&&mins(b.time)<mins(a.time)+(a.dur||60);
  const body=shown.map(r=>{
    const mine=timed.filter(j=>inRow(j,r)).sort((a,b)=>mins(a.time)-mins(b.time));
    const booked=mine.reduce((m,j)=>m+(j.dur||60),0);
    const lanes=[],lane=new Map();for(const j of mine){let k=lanes.findIndex(end=>end<=mins(j.time));if(k<0){k=lanes.length;lanes.push(0)}lanes[k]=mins(j.time)+(j.dur||60);lane.set(j,k)}
    const nL=Math.max(1,lanes.length);
    const blocks=mine.map(j=>{const l=(mins(j.time)-H0*60)/span*100,w=(j.dur||60)/span*100;const clash=r.id!=='none'&&mine.some(o=>o!==j&&ov(o,j));const k=lane.get(j);
      return `<button class="blk${j.status==='done'?' done':''}${clash?' clash':''}${diffOf(j)?' df-'+diffOf(j):''}" style="--tc:${r.color};left:${l}%;width:calc(${w}% - 3px);top:${6+k*62}px;bottom:auto;height:56px" data-rec="job:${esc(j.id)}" title="${esc(cName(j.contactId)+' · '+(j.service||'Job')+(diffOf(j)?' · '+DIFF[diffOf(j)]+' job':''))}"><b>${esc(cName(j.contactId))}</b><span>${esc(t12(j.time))} · ${esc(j.service||'Job')}</span><span>${esc(j.address||'')}</span></button>`}).join('');
    return `<div class="crw"><div class="cname"><b><span class="dot" style="background:${r.color}"></span>${esc(r.name)}</b><small>${r.sub?esc(r.sub)+' · ':''}${mine.length?mine.length+' job'+(mine.length>1?'s':'')+' · '+(booked/60).toFixed(booked%60?1:0)+' h':'Free all day'}</small></div><div class="track" data-track="${esc(r.id)}" data-h0="${H0}" data-span="${span}" style="--hrs:${hrs};height:${nL*62+10}px" title="Tap a gap to book ${esc(r.name)}">${nowM>=0&&nowM<=span?`<span class="nowline" style="left:${nowM/span*100}%"></span>`:''}${blocks}</div></div>`}).join('');
  $('crew').innerHTML=`<div class="crew-in"><div class="hours"><div class="cname"></div><div class="hh" style="--hrs:${hrs}">${[...Array(hrs)].map((_,i)=>`<span>${hLbl(H0+i)}</span>`).join('')}</div></div>${body||'<p class="note" style="padding:0 12px">No technicians match this filter.</p>'}${anyt.length?`<div class="anytime">No set time:${anyt.map(j=>`<button data-rec="job:${esc(j.id)}">${esc(cName(j.contactId))} · ${esc(j.service||'Job')}</button>`).join('')}</div>`:''}<p class="note" style="padding:0 12px">Tap an empty spot on a tech’s row to book them at that time. An orange outline means that tech is double-booked.</p></div>`;
}
$('crew').addEventListener('click',e=>{
  if(e.target.closest('.blk,[data-rec]'))return;
  const dv=e.target.closest('[data-dayview]');if(dv){selDay=dv.dataset.dayview;schMode='crew';try{localStorage.setItem('crm-schmode2','crew')}catch{}rSchedule();return}
  const cell=e.target.closest('[data-cell]');if(cell){const[id,date]=cell.dataset.cell.split('|');jobForm(null,{date,time:nextFree(unitIds(id)[0]||id,date),techs:unitIds(id)});return}const tr=e.target.closest('[data-track]');if(!tr)return;
  const r=tr.getBoundingClientRect();const frac=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width));
  let m=+tr.dataset.h0*60+Math.floor(frac*+tr.dataset.span/30)*30;const time=pad(Math.floor(m/60))+':'+pad(m%60);
  const id=tr.dataset.track;jobForm(null,{date:selDay,time,techs:unitIds(id)});
});
$('sch-mode').addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(!b)return;schMode=b.dataset.mode;try{localStorage.setItem('crm-schmode2',schMode)}catch{}rSchedule()});

/* ---------- create & more menus ---------- */
$('create-btn').addEventListener('click',()=>open('d-create'));
function fillNewMsg(){const q=($('nm-q').value||'').trim().toLowerCase(),qd=q.replace(/\D/g,'');
  const last={};for(const a of S.acts){if(a.contactId&&(a.ts||0)>(last[a.contactId]||0))last[a.contactId]=a.ts}
  let l=S.contacts.filter(c=>c&&!c.archived&&(c.phone||c.email)&&(!q||(c.name||'').toLowerCase().includes(q)||(c.email||'').toLowerCase().includes(q)||(qd.length>=3&&String(c.phone||'').replace(/\D/g,'').includes(qd))));
  l.sort((a,b)=>(last[b.id]||b.created||0)-(last[a.id]||a.created||0)||(a.name||'').localeCompare(b.name||''));const more=l.length-40;l=l.slice(0,40);
  setHTML($('nm-list'),l.length?l.map(c=>`<li><button type="button" class="rowbtn" data-nm="${esc(c.id)}"><div class="av">${esc(ini(c.name))}</div><div class="grow" style="text-align:left"><b style="color:#17241a">${esc(c.name||'No name')}</b><small style="display:block;color:#3a463d">${esc([c.phone,c.email].filter(Boolean).join(' · '))}${c.dnd?' · <span style="color:#8a1c13;font-weight:700">Do not disturb</span>':''}</small></div></button></li>`).join('')+(more>0?`<li style="padding:10px 14px;color:#3a463d;font-size:14px">${more} more. Type to narrow it down.</li>`:''):`<li class="empty" style="color:#3a463d">${q?'No contact matches that.':'No contacts with a phone or email yet.'}</li>`)}
const newMsg=()=>{$('nm-q').value='';fillNewMsg();open('d-newmsg');setTimeout(()=>{try{$('nm-q').focus()}catch(e){}},50)};
$('ib-new').addEventListener('click',newMsg);
$('nm-q').addEventListener('input',fillNewMsg);
$('nm-list').addEventListener('click',e=>{const b=e.target.closest('[data-nm]');if(!b)return;const c=cById(b.dataset.nm);$('d-newmsg').close();if(!c)return;openConv(c.id,c.phone?'sms':'email')});
$('fab').addEventListener('click',()=>{if(view==='inbox')newMsg();else open('d-create')});
$('more-btn').addEventListener('click',()=>open('d-more'));

/* ---------- global clicks ---------- */
document.addEventListener('click',e=>{
  const g=e.target.closest('[data-gof]');if(g){const scope=g.getAttribute('href').slice(1);if(F[scope]!==undefined)F[scope]=g.dataset.gof}
  const t=e.target.closest('[data-plan],[data-extend],[data-psign],[data-psend],[data-pview],[data-conv],[data-auto],[data-recipe],[data-swauto],[data-camp],[data-new],[data-call],[data-sms],[data-oc],[data-rec],[data-day],[data-tpl],[data-f],[data-tech],[data-team],[data-svc],[data-go]');if(!t)return;
  const d=t.dataset;
  if(d.plan){$('d-view').close();planForm(S.plans.find(x=>x.id===d.plan));return}
  if(d.extend){const pl=S.plans.find(x=>x.id===d.extend);if(pl)extendPlan(pl,t);return}
  if(d.psign||d.pview){const pl=S.plans.find(x=>x.id===(d.psign||d.pview));if(pl)window.open(planLink(pl),'_blank','noopener');return}
  if(d.psend){const pl=S.plans.find(x=>x.id===d.psend);if(pl)sendPlanLink(pl,t);return}
  if(d.conv){$('d-view').close();openConv(d.conv,d.chan);return}
  if(d.auto){autoForm(S.automations.find(x=>x.id===d.auto));return}

  if(d.swauto){const a=S.automations.find(x=>x.id===d.swauto);if(a)put('automations',{...a,on:!a.on,onAt:!a.on?Date.now():a.onAt});return}
  if(d.camp){campForm(S.campaigns.find(x=>x.id===d.camp));return}
  if(d.new){$('d-create').close();if(d.new==='contact')afterContact=null;const pre=d.for?{contactId:d.for}:null;if(d.for)$('d-view').close();FORMS[d.new](null,pre)}
  else if(d.call)callForm(d.call);
  else if(d.sms)smsForm(d.sms,d.ctx);
  else if(d.oc){$('d-rec').close();viewContact(d.oc)}
  else if(d.rec){const[k,id]=d.rec.split(':');$('d-view').close();showRec(k,id)}
  else if(d.day){selDay=d.day;rSchedule()}
  else if(d.tpl)tplForm(tpls().find(x=>x.id===d.tpl));
  else if(d.f){F[d.scope]=d.f;delete PG[d.scope];VIEWS[view]()}
  else if(d.tech){F.tech=d.tech;rSchedule()}
  else if(d.team)teamForm(tById(d.team));
  else if(d.svc)svcForm(S.services.find(x=>x.id===d.svc));
  else if(d.go){$('d-more').close();location.hash=d.go}
});
$('q').addEventListener('input',later(()=>{delete PG.clients;rClients()}));
$('wk-prev').addEventListener('click',()=>{wkStart=addD(wkStart,-7);selDay=ymd(wkStart);rSchedule()});
$('wk-next').addEventListener('click',()=>{wkStart=addD(wkStart,7);selDay=ymd(wkStart);rSchedule()});
$('wk-now').addEventListener('click',()=>{wkStart=null;selDay=today();rSchedule()});

addEventListener('claude:export',e=>e.detail.setRows('#contact-list',S.contacts.map(c=>({Name:c.name,Status:c.status,Mobile:c.phone||'',Email:c.email||'',Address:c.address||'',Notes:c.notes||''}))));

/* ---------- backup and import ---------- */
const BK_COLS=['contacts','bookings','acts','templates','requests','quotes','invoices','team','services','automations','campaigns','plans','timesheets','alerts','tssubs','staffmsgs','reviews'];
$('ml-save').addEventListener('click',mailSave);$('ml-try').addEventListener('click',mailTest);$('bk-save').addEventListener('click',async()=>{const cols={};let n=0;for(const k of BK_COLS){cols[k]=S[k]||[];n+=cols[k].length}const blob=new Blob([JSON.stringify({app:'All Aspects CRM',v:1,at:new Date().toISOString(),settings:S.settings,priv:TECH?undefined:PRIV(),cols})],{type:'application/json'});await savePdf(blob,'All Aspects CRM backup '+today()+'.json');$('bk-msg').textContent='Backup downloaded: '+n+' records.'});
$('bk-file').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const msg=t=>{$('bk-msg').textContent=t};let d;try{d=JSON.parse(await f.text())}catch(x){msg('That file isn’t a CRM backup.');return}if(!d||d.app!=='All Aspects CRM'||!d.cols){msg('That file isn’t a CRM backup.');return}
  const rows=[];for(const k of BK_COLS)for(const r of (d.cols[k]||[]))if(r&&r.id)rows.push([k,r]);const have=BK_COLS.reduce((a,k)=>a+S[k].length,0);
  if(!confirm(`Import ${rows.length} records from the backup made ${new Date(d.at).toLocaleString('en-AU')}?`+(have?`\n\nThis CRM already has ${have} records. Records with the same ID will be replaced; nothing else is deleted.`:'')))return;
  try{if(window.aalHost?.bulk){msg('Importing…');await window.aalHost.bulk(rows.map(([k,r])=>{const x={...r};delete x.id;return {col:k,id:r.id,data:x}}),(a,b)=>msg(`Importing… ${a} of ${b}`))}else{let i=0;for(const [k,r] of rows){await put(k,r);if(++i%50===0)msg(`Importing… ${i} of ${rows.length}`)}}
    if(d.settings){S.settings={...S.settings,...d.settings};setFilled=false;await saveSettings()}if(d.priv&&!TECH&&Object.keys(d.priv).length)await savePriv(d.priv);msg('Imported '+rows.length+' records. Uploaded files (videos, photos, PDFs) are not in a backup and need adding again.')}catch(x){msg('Import stopped: '+(x.message||x))}});

/* ---------- boot ---------- */
window.__crm={runAutos:()=>runAutos(),sweep:()=>sweep(),tsRemind:()=>tsRemind(),state:()=>S,ready:()=>loaded};
route();
(async()=>{
  const timer=setTimeout(()=>{if(!loaded)flash('Still connecting… your data will appear shortly')},10000);
  try{db=window.claude?.use?await window.claude.use('db'):null}catch{db=null}
  if(!db){clearTimeout(timer);flash('Not saving: open this page signed in to keep your data');return}
  const cols=['contacts','bookings','acts','templates','requests','quotes','invoices','team','services','automations','campaigns','plans','timesheets','alerts','tssubs','staffmsgs','reviews'];
  let got=0;const need=cols.length+1,ready=()=>{if(++got===need){loaded=true;clearTimeout(timer);flash('Saved to your account')}};
  for(const col of cols){
    let first=true;
    db.collection(col).onSnapshot(s=>{S[col]=s.docs.map(d=>({id:d.id,...d.data()}));if(col==='invoices'){S.priv=S.invoices.find(x=>x.id==='_costs')||{};S.invoices=S.invoices.filter(x=>x.id[0]!=='_')}if(first){first=false;ready()}renderSoon()},err=>{clearTimeout(timer);flash('Couldn’t load '+col+': '+(err?.message||err))});
  }
  let f2=true;
  try{db.collection('metalog').onSnapshot(s=>{METAL=s.docs.map(d=>({id:d.id,...d.data()}));renderSoon()})}catch(e){}
  try{db.doc('settings/mail').onSnapshot(s=>{MAIL=s.exists?(s.data()||{}):{};renderSoon()})}catch(e){}
  db.doc('settings/main').onSnapshot(s=>{if(s.exists)S.settings={gst:true,terms:14,...s.data()};if(f2){f2=false;ready()}if(!document.activeElement?.closest('#f-set'))setFilled=false;renderSoon()},()=>{});
})();
}
