/* All Aspects CRM: lets a client's estimate page talk to the CRM without a login.
   It can only fetch one estimate by its private link and record accept / decline. */
(function(){
'use strict';
const CFG=window.AAL_CONFIG||{};const url=String(CFG.url||'').replace(/\/+$/,'');const key=/PASTE/i.test(CFG.key||'')?'':String(CFG.key||'');
async function rpc(fn,args){const r=await fetch(url+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify(args)});if(!r.ok)throw new Error('The estimate service replied '+r.status);return r.json()}
const cache=new Map();
const load=id=>{if(!cache.has(id))cache.set(id,rpc('pub_quote',{p_id:id}).catch(e=>{cache.delete(id);throw e}));return cache.get(id)};
let last='';
const snap=d=>({exists:d!==null&&d!==undefined,data:()=>d});
const db={doc(path){const i=path.indexOf('/'),col=path.slice(0,i),id=path.slice(i+1);return {
  async get(){if(col==='quotes'){last=id;const r=await load(id);return snap(r&&r.quote)}
    if(!last)return snap(null);const r=await load(last);if(col==='settings'&&id==='main')return snap(r&&r.settings);if(col==='contacts'&&r&&r.quote&&r.quote.contactId===id)return snap(r.contact);return snap(null)},
  async update(v){if(col==='quotes'&&v&&(v.status==='approved'||v.status==='declined')){const r=await rpc('pub_quote_answer',{p_id:id,p_accept:v.status==='approved'});if(!r||!r.ok)throw new Error('That did not go through');cache.delete(id)}},
  async set(){}}}};
if(url&&key)window.claude={use:async n=>{if(n==='db')return db;throw new Error('Not available')}};
})();
