/* All Aspects CRM: sign-in and Supabase connection for the hosted version */
(function(){
'use strict';
const CFG=window.AAL_CONFIG||{};const BUCKET='crm-files';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function cfg(){let url=CFG.url||'',key=CFG.key||'';if(!key||/PASTE/i.test(key)){try{key=localStorage.getItem('aal_supa_key')||''}catch(e){key=''}}return {url:url.replace(/\/+$/,''),key}}

/* ---------- sign-in screen ---------- */
const css=document.createElement('style');css.textContent=`
#aal-gate{position:fixed;inset:0;z-index:99999;background:#eef3ea;display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto;font:16px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;color:#17241a}
#aal-gate .box{width:100%;max-width:400px;background:#fff;border:1px solid #d6ddd1;border-radius:18px;padding:22px 20px;box-shadow:0 4px 20px #17382014}
#aal-gate .top{background:#1f3326;border-radius:12px;padding:14px;display:flex;align-items:center;gap:10px;margin-bottom:16px}#aal-gate .top img{height:38px}#aal-gate .top b{color:#fff;font-size:16px}
#aal-gate h1{font-size:21px;margin:0 0 4px;color:#17241a}#aal-gate p{margin:0 0 10px;color:#3a463d}
#aal-gate label{display:block;font-weight:700;font-size:14px;margin:12px 0 5px;color:#17241a}
#aal-gate input{width:100%;box-sizing:border-box;font:inherit;color:#17241a;background:#fff;border:1.5px solid #b9c6b3;border-radius:12px;padding:12px;min-height:48px}
#aal-gate button{font:inherit;font-weight:800;border-radius:999px;min-height:50px;padding:12px 18px;cursor:pointer;border:0}
#aal-gate .go{display:block;width:100%;margin-top:16px;background:#4FB849;color:#0f2414;font-size:17px}#aal-gate .go:disabled{opacity:.6}
#aal-gate .alt{background:#fff;color:#17241a;border:1.5px solid #b9c6b3;margin-top:10px;width:100%}
#aal-gate .err{color:#b42318;font-weight:700;margin-top:10px}
body.aal-staff #tech-exit{display:inline-flex!important}`;document.head.appendChild(css);
function gate(html){let g=$('aal-gate');if(!g){g=document.createElement('div');g.id='aal-gate';document.body.appendChild(g)}g.innerHTML=`<div class="box"><div class="top"><img src="logo-white.png" alt="" onerror="this.remove()"><b>All Aspects Landscapes</b></div>${html}</div>`;return g}
function ungate(){const g=$('aal-gate');if(g)g.remove()}

let sb=null,me=null;
function fatal(t){gate(`<h1>Can’t start the CRM</h1><p>${esc(t)}</p>`)}

function askKey(){return new Promise(res=>{const g=gate(`<h1>One-time setup</h1><p>Paste the <b>Publishable key</b> from your Supabase project (Project home → Copy → Publishable key). It is saved on this device only.</p><label for="ag-key">Publishable key</label><input id="ag-key" autocomplete="off" spellcheck="false"><p class="err" id="ag-err" hidden></p><button class="go" id="ag-go" type="button">Save and continue</button>`);
  $('ag-go').onclick=()=>{const k=$('ag-key').value.trim();if(k.length<20){$('ag-err').hidden=false;$('ag-err').textContent='That doesn’t look like the publishable key.';return}try{localStorage.setItem('aal_supa_key',k)}catch(e){}res(k)}})}

function signInForm(note){return new Promise(res=>{const g=gate(`<h1>Sign in</h1><p>Use the email and password you were given for the CRM.</p>${note?`<p class="err">${esc(note)}</p>`:''}
  <form id="ag-form"><label for="ag-email">Email</label><input id="ag-email" type="email" autocomplete="username" inputmode="email" required>
  <label for="ag-pass">Password</label><input id="ag-pass" type="password" autocomplete="current-password" required>
  <p class="err" id="ag-err" hidden></p><button class="go" id="ag-go">Sign in</button></form><button class="alt" id="ag-forgot" type="button">Forgot your password?</button>`);
  $('ag-forgot').onclick=()=>forgotForm($('ag-email').value.trim()).then(()=>signInForm().then(res));
  $('ag-form').onsubmit=async e=>{e.preventDefault();const b=$('ag-go'),er=$('ag-err');b.disabled=true;b.textContent='Signing in…';er.hidden=true;
    try{const {data,error}=await sb.auth.signInWithPassword({email:$('ag-email').value.trim(),password:$('ag-pass').value});
      if(error||!data?.session){er.hidden=false;er.textContent=/invalid/i.test(error?.message||'')?'Wrong email or password.':(error?.message||'Couldn’t sign in. Try again.');b.disabled=false;b.textContent='Sign in';return}
      res(data.session)}catch(x){er.hidden=false;er.textContent='Couldn’t reach the server. Check your connection and try again.';b.disabled=false;b.textContent='Sign in'}}})}

const fnUrl=()=>cfg().url+'/functions/v1/crm-login';
async function fnCall(body,token){const h={'Content-Type':'application/json'};if(token)h.Authorization='Bearer '+token;const r=await fetch(fnUrl(),{method:'POST',headers:h,body:JSON.stringify(body)});let j=null;try{j=await r.json()}catch(e){}if(!j)throw new Error('The login service replied '+r.status+'.');return j}
function forgotForm(email){return new Promise(res=>{gate(`<h1>Reset your password</h1><p>Enter the email address you sign in with. If it has a CRM login, we’ll email you a link to choose a new password.</p>
  <form id="ag-form"><label for="ag-email">Email</label><input id="ag-email" type="email" autocomplete="username" inputmode="email" required>
  <p class="err" id="ag-err" hidden></p><button class="go" id="ag-go">Email me a reset link</button></form><button class="alt" id="ag-back" type="button">Back to sign in</button>`);
  $('ag-email').value=email||'';$('ag-back').onclick=()=>res();
  $('ag-form').onsubmit=async e=>{e.preventDefault();const b=$('ag-go'),er=$('ag-err');b.disabled=true;b.textContent='Sending…';er.hidden=true;
    try{await fnCall({action:'forgot',email:$('ag-email').value.trim()});gate(`<h1>Check your email</h1><p>If <b>${esc($('ag-email').value.trim())}</b> has a CRM login, a reset link is on its way. It can take a minute, and it may land in spam.</p><button class="alt" id="ag-back" type="button">Back to sign in</button>`);$('ag-back').onclick=()=>res()}
    catch(x){er.hidden=false;er.textContent='Couldn’t send that just now. Check your connection and try again.';b.disabled=false;b.textContent='Email me a reset link'}}})}
function linkParams(){try{const q=new URLSearchParams(location.search),k=q.get('k'),t=q.get('t');return (k==='invite'||k==='recovery')&&t&&/^[A-Za-z0-9_-]{16,200}$/.test(t)?{k,t}:null}catch(e){return null}}
function clearLink(){try{history.replaceState(null,'',location.pathname+location.hash)}catch(e){}}
function newPassForm(lp){return new Promise(res=>{const inv=lp.k==='invite';gate(`<h1>${inv?'Welcome. Choose your password':'Choose a new password'}</h1><p>${inv?'This sets up your login for the CRM. ':''}Use at least 8 characters. You’ll sign in with your email address and this password.</p>
  <form id="ag-form"><label for="ag-p1">New password</label><input id="ag-p1" type="password" autocomplete="new-password" minlength="8" required>
  <label for="ag-p2">Type it again</label><input id="ag-p2" type="password" autocomplete="new-password" minlength="8" required>
  <p class="err" id="ag-err" hidden></p><button class="go" id="ag-go">Save password and open the CRM</button></form>`);
  let verified=null;
  $('ag-form').onsubmit=async e=>{e.preventDefault();const b=$('ag-go'),er=$('ag-err'),a=$('ag-p1').value,c=$('ag-p2').value;er.hidden=true;
    if(a.length<8){er.hidden=false;er.textContent='Use at least 8 characters.';return}if(a!==c){er.hidden=false;er.textContent='The two passwords don’t match.';return}
    b.disabled=true;b.textContent='Saving…';
    try{if(!verified){const {data,error}=await sb.auth.verifyOtp({token_hash:lp.t,type:lp.k});
        if(error||!data?.session){clearLink();gate(`<h1>This link can’t be used</h1><p>It has expired or was already used. ${inv?'Ask Harry to send you a new invite, or if you already chose a password, sign in.':'Ask for a new reset link.'}</p><button class="go" id="ag-new" type="button">${inv?'Go to sign in':'Send me a new link'}</button>`);
          $('ag-new').onclick=()=>inv?res(null):forgotForm('').then(()=>res(null));return}
        verified=data.session}
      const u=await sb.auth.updateUser({password:a});
      if(u.error){er.hidden=false;er.textContent=/weak|short|characters/i.test(u.error.message||'')?'That password is too weak. Try a longer one.':(u.error.message||'Couldn’t save that password. Try again.');b.disabled=false;b.textContent='Save password and open the CRM';return}
      clearLink();res(verified)}
    catch(x){er.hidden=false;er.textContent='Couldn’t reach the server. Check your connection and try again.';b.disabled=false;b.textContent='Save password and open the CRM'}}})}

async function signOut(){try{await sb.auth.signOut()}catch(e){}try{localStorage.removeItem('aal_mode');localStorage.removeItem('aal_me')}catch(e){}location.reload()}

/* ---------- record store (mirrors the CRM's storage calls) ---------- */
const store={cols:new Map(),ready:false,subs:new Map(),docSubs:new Map(),timers:new Map(),wait:[]};
const colMap=c=>{let m=store.cols.get(c);if(!m){m=new Map();store.cols.set(c,m)}return m};
const snapCol=c=>({docs:[...colMap(c)].map(([id,data])=>({id,data:()=>data}))});
const snapDoc=(c,id)=>{const d=colMap(c).get(id);return {exists:d!==undefined,id,data:()=>d}};
const sig=v=>v===null||typeof v!=='object'?JSON.stringify(v):Array.isArray(v)?'['+v.map(sig).join(',')+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+sig(v[k])).join(',')+'}';
const same=(a,b)=>a===b||(a!==undefined&&b!==undefined&&sig(a)===sig(b));
const dirty=new Map();
// tell the CRM about a change: the collection, and only the single records that actually changed
function emit(c,id){if(!store.ready)return;let d=dirty.get(c);if(!d){d=new Set();dirty.set(c,d)}d.add(id===undefined?'*':id);if(store.timers.has(c))return;store.timers.set(c,setTimeout(()=>{store.timers.delete(c);const ids=dirty.get(c)||new Set();dirty.delete(c);
  if(!(c==='settings'&&!ids.has('*')&&!ids.has('main')))for(const f of store.subs.get(c)||[]){try{f(snapCol(c))}catch(e){console.error(e)}}
  for(const [k,fs] of store.docSubs){if(!k.startsWith(c+'/'))continue;const did=k.slice(c.length+1);if(!ids.has('*')&&!ids.has(did))continue;for(const f of fs){try{f(snapDoc(c,did))}catch(e){console.error(e)}}}},15))}
async function loadAll(){const fresh=new Map();let from=0;const PAGE=1000;
  for(;;){const {data,error}=await sb.from('docs').select('col,id,data').order('col').order('id').range(from,from+PAGE-1);if(error)throw error;
    for(const r of data){let m=fresh.get(r.col);if(!m){m=new Map();fresh.set(r.col,m)}m.set(r.id,r.data||{})}if(data.length<PAGE)break;from+=PAGE}
  const first=!store.ready,old=store.cols;store.cols=fresh;store.ready=true;
  if(first){for(const c of new Set([...fresh.keys(),...store.subs.keys()]))emit(c);for(const k of store.docSubs.keys())emit(k.split('/')[0])}
  else for(const c of new Set([...old.keys(),...fresh.keys()])){const a=old.get(c)||new Map(),b=fresh.get(c)||new Map();for(const id of new Set([...a.keys(),...b.keys()]))if(!same(a.get(id),b.get(id)))emit(c,id)}
  store.wait.splice(0).forEach(f=>f())}
let chan=null,dropped=false;
function listen(){chan=sb.channel('crm-docs').on('postgres_changes',{event:'*',schema:'public',table:'docs'},p=>{const n=p.new&&p.new.col?p.new:null,o=p.old&&p.old.col?p.old:null;
    if(p.eventType==='DELETE'){if(o&&colMap(o.col).has(o.id)){colMap(o.col).delete(o.id);emit(o.col,o.id)}}else if(n){const d=n.data||{};if(!same(colMap(n.col).get(n.id),d)){colMap(n.col).set(n.id,d);emit(n.col,n.id)}}})
  .subscribe(st=>{if(st==='SUBSCRIBED'){if(dropped){dropped=false;loadAll().catch(()=>{})}}else if(st==='CHANNEL_ERROR'||st==='TIMED_OUT'||st==='CLOSED'){dropped=true}})}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&store.ready&&sb)loadAll().catch(()=>{})});
const errMsg=e=>/row-level security|permission denied/i.test(e?.message||'')?'your login isn’t allowed to change that':(e?.message||String(e));
const split=p=>{const i=p.indexOf('/');return [p.slice(0,i),p.slice(i+1)]};
const clone=v=>JSON.parse(JSON.stringify(v));
const db={
  doc(path){const [c,id]=split(path);return {
    async get(){if(store.ready)return snapDoc(c,id);const {data,error}=await sb.from('docs').select('data').eq('col',c).eq('id',id).maybeSingle();if(error)throw new Error(errMsg(error));return {exists:!!data,id,data:()=>data?.data}},
    async set(v){const d=clone(v),old=colMap(c).get(id);colMap(c).set(id,d);if(!same(old,d))emit(c,id);const {error}=await sb.from('docs').upsert({col:c,id,data:d},{onConflict:'col,id'});if(error){if(old===undefined)colMap(c).delete(id);else colMap(c).set(id,old);emit(c,id);throw new Error(errMsg(error))}},
    async update(v){const patch=clone(v),old=colMap(c).get(id);if(store.ready&&old===undefined)throw new Error('That record no longer exists');if(old!==undefined){const nx={...old,...patch};colMap(c).set(id,nx);if(!same(old,nx))emit(c,id)}
      const {error}=await sb.rpc('doc_merge',{p_col:c,p_id:id,p_patch:patch});if(error){if(old!==undefined){colMap(c).set(id,old);emit(c,id)}throw new Error(errMsg(error))}},
    async delete(){const old=colMap(c).get(id);colMap(c).delete(id);if(old!==undefined)emit(c,id);const {error}=await sb.from('docs').delete().eq('col',c).eq('id',id);if(error){if(old!==undefined){colMap(c).set(id,old);emit(c,id)}throw new Error(errMsg(error))}},
    onSnapshot(ok){const k=c+'/'+id;if(!store.docSubs.has(k))store.docSubs.set(k,new Set());store.docSubs.get(k).add(ok);const fire=()=>{try{ok(snapDoc(c,id))}catch(e){console.error(e)}};if(store.ready)setTimeout(fire,0);else store.wait.push(fire);return()=>store.docSubs.get(k)?.delete(ok)}}},
  collection(c){return {onSnapshot(ok,bad){if(!store.subs.has(c))store.subs.set(c,new Set());store.subs.get(c).add(ok);const fire=()=>{try{ok(snapCol(c))}catch(e){console.error(e);bad&&bad(e)}};if(store.ready)setTimeout(fire,0);else store.wait.push(fire);return()=>store.subs.get(c)?.delete(ok)}}}};
const uuid=()=>crypto.randomUUID?crypto.randomUUID():'f'+Date.now().toString(36)+Math.random().toString(36).slice(2,12);
const assets={async upload(blob){const id=[...crypto.getRandomValues(new Uint8Array(10))].map(b=>'abcdefghijkmnpqrstuvwxyz23456789'[b%32]).join('');const {error}=await sb.storage.from(BUCKET).upload(id,blob,{contentType:blob.type||'application/octet-stream',upsert:false});if(error)throw new Error(errMsg(error));return {id}}};

/* ---------- start ---------- */
function loadScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error('Couldn’t load '+src));document.body.appendChild(s)})}
async function staffRow(uid){const {data,error}=await sb.from('staff').select('role,member_id,active,email').eq('user_id',uid).maybeSingle();if(error)throw error;return data}
async function start(){
  if(!window.supabase||!window.supabase.createClient)return fatal('The connection library didn’t load. Check your internet and reload.');
  let {url,key}=cfg();if(!url)return fatal('The project address is missing from config.js.');if(!key)key=await askKey();
  sb=window.supabase.createClient(url,key,{auth:{persistSession:true,autoRefreshToken:true}});
  let session=null;const lp=linkParams();
  if(lp){try{await sb.auth.signOut({scope:'local'})}catch(e){}try{localStorage.removeItem('aal_mode');localStorage.removeItem('aal_me')}catch(e){}session=await newPassForm(lp)}
  else{try{session=(await sb.auth.getSession()).data.session}catch(e){}}
  if(!session)session=await signInForm();
  gate('<h1>Loading your CRM…</h1><p>One moment.</p>');
  let row=null;try{row=await staffRow(session.user.id)}catch(e){return gate(`<h1>Couldn’t check your access</h1><p>${esc(e.message||e)}</p><button class="alt" id="ag-out" type="button">Sign out</button>`),void($('ag-out').onclick=signOut)}
  if(!row||!row.active||row.role==='pending'){gate(`<h1>No access yet</h1><p>You’re signed in as <b>${esc(session.user.email||'')}</b>, but this login hasn’t been given a role. Ask Harry to link it to your employee record.</p><button class="alt" id="ag-out" type="button">Sign out</button>`);$('ag-out').onclick=signOut;return}
  if(row.role!=='owner'&&!row.member_id){gate(`<h1>Almost there</h1><p>Your login (<b>${esc(session.user.email||'')}</b>) isn’t linked to an employee record yet. Ask Harry to link it under Employees.</p><button class="alt" id="ag-out" type="button">Sign out</button>`);$('ag-out').onclick=signOut;return}
  me={id:session.user.id,email:session.user.email,role:row.role,member:row.member_id||''};
  try{if(me.role==='owner'){/* the owner keeps whichever view they last chose */}else{localStorage.setItem('aal_mode','tech');localStorage.setItem('aal_me',me.member)}}catch(e){}
  if(me.role!=='owner')document.body.classList.add('aal-staff');
  window.aalHost={role:me.role,email:me.email,member:me.member,signOut,
    async logins(){const {data,error}=await sb.from('staff').select('user_id,email,role,member_id,active').order('email');if(error)throw new Error(errMsg(error));return data||[]},
    async link(userId,memberId,role){let r=await sb.from('staff').update({member_id:null,role:'pending'}).eq('member_id',memberId).neq('user_id',userId).neq('role','owner');if(r.error)throw new Error(errMsg(r.error));r=await sb.from('staff').update({member_id:memberId,role,active:true}).eq('user_id',userId).neq('role','owner');if(r.error)throw new Error(errMsg(r.error))},
    /* business phone: token for calling, block a spam number, play a voicemail */
    async phone(action,extra){const s=(await sb.auth.getSession()).data.session;const h={'Content-Type':'application/json'};if(s&&s.access_token)h.Authorization='Bearer '+s.access_token;const r=await fetch(fnUrl().replace(/crm-login$/,'crm-phone'),{method:'POST',headers:h,body:JSON.stringify({action,...(extra||{})})});if(action==='recording'){if(!r.ok)throw new Error('That voicemail could not be played.');return URL.createObjectURL(await r.blob())}let j=null;try{j=await r.json()}catch(e){}if(!j)throw new Error('The phone service replied '+r.status+'.');if(!j.ok&&j.error&&!j.off)throw new Error(j.error);return j},
    async xero(action,extra){const s=(await sb.auth.getSession()).data.session;const h={'Content-Type':'application/json'};if(s&&s.access_token)h.Authorization='Bearer '+s.access_token;const r=await fetch(fnUrl().replace(/crm-login$/,'crm-xero'),{method:'POST',headers:h,body:JSON.stringify({action,...(extra||{})})});let j=null;try{j=await r.json()}catch(e){}if(!j)throw new Error('The Xero service replied '+r.status+'.');if(!j.ok&&j.error)throw new Error(j.error);return j},
    async invite(memberId,email){const s=(await sb.auth.getSession()).data.session;const j=await fnCall({action:'invite',memberId,email},s&&s.access_token);if(!j.ok)throw new Error(j.error||'Couldn’t send the invite.');return j},
    async unlink(memberId){const {error}=await sb.from('staff').update({member_id:null,role:'pending'}).eq('member_id',memberId).neq('role','owner');if(error)throw new Error(errMsg(error))},
    async bulk(rows,progress){const N=200;for(let i=0;i<rows.length;i+=N){const part=rows.slice(i,i+N);const {error}=await sb.from('docs').upsert(part,{onConflict:'col,id'});if(error)throw new Error(errMsg(error));progress&&progress(Math.min(rows.length,i+N),rows.length)}await loadAll()}};
  window.claude={use:async name=>{if(name==='db')return db;if(name==='assets')return assets;throw new Error('Not available')}};
  try{await loadAll()}catch(e){return gate(`<h1>Couldn’t load your data</h1><p>${esc(e.message||e)}</p><button class="alt" id="ag-out" type="button">Sign out</button>`),void($('ag-out').onclick=signOut)}
  listen();
  sb.auth.onAuthStateChange(ev=>{if(ev==='SIGNED_OUT')location.reload()});
  try{await loadScript('app.js')}catch(e){return fatal(e.message)}
  ungate();afterLoad()}
function afterLoad(){
  const ex=$('tech-exit');
  if(me.role!=='owner'&&ex){const lbl=()=>{const nm=colMap('team').get(me.member)?.name||me.email||'Signed in',want=nm+' · Sign out';if(ex.textContent!==want)ex.textContent=want};lbl();setTimeout(lbl,1500);new MutationObserver(lbl).observe(ex,{childList:true,characterData:true,subtree:true});
    ex.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();if(confirm('Sign out of the CRM on this device?'))signOut()},true)}
  if(me.role==='owner'){const more=document.querySelector('#d-more ul.create');if(more){const li=document.createElement('li');li.innerHTML=`<button type="button" id="aal-out"><div><b>Sign out</b><span>${esc(me.email||'')}</span></div></button>`;more.appendChild(li);li.firstChild.addEventListener('click',()=>{if(confirm('Sign out of the CRM on this device?'))signOut()})}}
  const sync=$('sync');if(sync)sync.textContent='Signed in as '+(me.email||'');
  loadVersion();errFlush()}
/* ---------- the CRM reports its own errors to the owner's bell ---------- */
const ERR_SKIP=/ResizeObserver loop|^Script error\.?$|Failed to fetch|NetworkError|Load failed|network connection|The operation was aborted|AbortError|JWT expired|Extension context|chrome-extension:|moz-extension:/i;
const errQ=[];let errBusy=false;
function errDay(){try{const d=new Date().toISOString().slice(0,10),j=JSON.parse(localStorage.getItem('aal_err')||'{}');return j.d===d?j:{d,n:0,seen:[]}}catch(e){return {d:'',n:0,seen:[]}}}
async function errFlush(){if(errBusy||!sb||!me)return;errBusy=true;
  try{while(errQ.length){const x=errQ.shift(),day=errDay(),key=x.msg.slice(0,80);if(day.n>=3||day.seen.includes(key))continue;
      day.n++;day.seen.push(key);try{localStorage.setItem('aal_err',JSON.stringify(day))}catch(e){}
      const id='err'+[...crypto.getRandomValues(new Uint8Array(9))].map(b=>'abcdefghijkmnpqrstuvwxyz23456789'[b%32]).join('');
      const who=me.role==='owner'?'your':((me.email||'a staff member')+'’s');
      await sb.from('docs').insert({col:'alerts',id,data:{ts:Date.now(),read:false,kind:'error',text:'The CRM hit a problem on '+who+' screen ('+(x.view||'home')+'): '+x.msg.slice(0,160)+'. Tell Claude about this.',err:{...x,role:me.role,email:me.email||'',ver:(window.aalHost&&window.aalHost.version)||'',ua:navigator.userAgent.slice(0,160)}}})}}
  catch(e){}finally{errBusy=false}}
function errNote(msg,src,line){msg=String(msg||'').replace(/\s+/g,' ').replace(/^Uncaught (\(in promise\) )?(Error: )?/,'').trim();if(!msg||ERR_SKIP.test(msg))return;
  if(src&&!String(src).startsWith(location.origin))return;
  errQ.push({msg:msg.slice(0,300),src:String(src||'').replace(location.origin,'').slice(0,80),line:line||0,view:(location.hash||'#home').slice(1,30)});if(errQ.length>5)errQ.shift();setTimeout(errFlush,1500)}
window.addEventListener('error',e=>{if(e&&e.message)errNote(e.message,e.filename,e.lineno)});
window.addEventListener('unhandledrejection',e=>{const r=e&&e.reason;errNote(r&&(r.message||r),r&&r.stack&&(r.stack.match(/https?:\/\/[^\s)]+/)||[''])[0])});
async function loadVersion(){try{const r=await fetch('version.txt',{cache:'no-store'});if(!r.ok)return;const t=(await r.text()).split('\n')[0].trim().slice(0,120);if(t&&window.aalHost){window.aalHost.version=t;window.dispatchEvent(new Event('aal-version'))}}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
