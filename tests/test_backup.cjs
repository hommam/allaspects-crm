const fs=require('fs');const src=fs.readFileSync('handler.ts','utf8');
const g=src.match(/async function getDoc[^\n]*\n/)[0],pd=src.match(/async function putDoc[^\n]*\n/)[0];const a=src.indexOf('const BACKUP_BUCKET'),b=src.indexOf('Deno.serve');
const m={exports:{}};const sent=[];let mailOk=true;const cleanAddr=x=>String(x||'').trim();const resendPost=async(k,p,i)=>{sent.push({p,i});return mailOk?{ok:true}:{ok:false,error:'service down'}};new Function('module','Blob','Deno','cleanAddr','resendPost',g+pd+src.slice(a,b)+'\nmodule.exports={nightlyBackup};')(m,Blob,{env:{get:k=>k==='RESEND_API_KEY'?'k':''}},cleanAddr,resendPost);
let fails=0;const ok=(n,c,x)=>{if(!c)fails++;console.log(c?'ok  ':'FAIL',n,c?'':JSON.stringify(x))};
function mk(n,opt={}){const docs=[];for(let i=0;i<n;i++)docs.push({col:'contacts',id:'c'+String(i).padStart(5,'0'),data:{name:'N'+i},updated_at:'x'});const files=new Map(opt.files||[]);let bucket=!!opt.bucket;
 const sb={files,from(t){if(t==='staff')return {select(){return Promise.resolve({data:[{user_id:'u1',email:'o@x',role:'owner',member_id:null,active:true}],error:null})}};
   return {select(){const q={_f:[],order(){return q},eq(k,v){q._f.push([k,v]);return q},range(a,b){return Promise.resolve({data:docs.slice().sort((x,y)=>(x.col+x.id).localeCompare(y.col+y.id)).slice(a,b+1),error:null})},maybeSingle(){const r=docs.find(d=>q._f.every(([k,v])=>d[k]===v));return Promise.resolve({data:r||null})}};return q},
     upsert(r){const i=docs.findIndex(d=>d.col===r.col&&d.id===r.id);if(i>=0)docs[i]=r;else docs.push(r);return Promise.resolve({error:null})}}},
  storage:{createBucket(){if(opt.noBucket)return Promise.resolve({error:{message:'permission denied'}});if(bucket)return Promise.resolve({error:{message:'The resource already exists'}});bucket=true;return Promise.resolve({error:null})},
   from(){return {upload(name,blob){if(opt.failUp)return Promise.resolve({error:{message:'disk full'}});return blob.text().then(t=>{files.set(name,opt.corrupt?'{"docs":[]}':t);return {error:null}})},download(n){return Promise.resolve(files.has(n)?{data:new Blob([files.get(n)]),error:null}:{data:null,error:{message:'nf'}})},
     list(){return Promise.resolve({data:[...files.keys()].map(name=>({name}))})},remove(a){a.forEach(x=>files.delete(x));return Promise.resolve({})}}}}};return {sb,docs}}
const get=(d,id)=>d.find(x=>x.col==='settings'&&x.id===id)?.data;
(async()=>{const {nightlyBackup}=m.exports;
 let t=mk(2350);let r=await nightlyBackup(t.sb,true);const name=[...t.sb.files.keys()][0];const saved=JSON.parse(t.sb.files.get(name));
 ok('backup saved all records (2,350 + the status record) and staff',r.ok&&saved.docs.length===2351&&saved.staff.length===1&&/^\d{4}-\d{2}-\d{2}\.json$/.test(name),[r,saved.docs.length]);
 ok('status recorded for Settings',get(t.docs,'backup').ok&&get(t.docs,'backup').rows===2351&&get(t.docs,'backup').last===name.slice(0,10));
 r=await nightlyBackup(t.sb,false);ok('does not run twice the same day',r===null&&t.sb.files.size===1);
 const old=[];for(let i=1;i<=40;i++)old.push(['2026-0'+(1+Math.floor(i/28))+'-'+String(1+i%28).padStart(2,'0')+'.json','{}']);t=mk(5,{files:old,bucket:true});r=await nightlyBackup(t.sb,true);
 ok('keeps only the newest 30 nights',r.ok&&t.sb.files.size===30&&[...t.sb.files.keys()].includes(get(t.docs,'backup').last+'.json'),t.sb.files.size);
 t=mk(5,{failUp:true});r=await nightlyBackup(t.sb,true);ok('failed save is reported, not hidden',r.ok===false&&/disk full/.test(get(t.docs,'backup').error),r);
 t=mk(5,{corrupt:true});r=await nightlyBackup(t.sb,true);ok('a copy that does not read back correctly is reported',r.ok===false&&/does not match/.test(r.error),r);
 t=mk(5,{noBucket:true});r=await nightlyBackup(t.sb,true);ok('cannot make folder: reported',r.ok===false&&/backup folder/.test(r.error),r);
 r=await nightlyBackup(t.sb,false);ok('after a failure it waits 30 minutes before retrying',r===null);
 // weekly emailed copy
 const zlib=require('zlib');sent.length=0;t=mk(300);t.docs.push({col:'settings',id:'main',data:{biz:'All Aspects Landscapes',email:'harry@x.com.au'}});r=await nightlyBackup(t.sb,true);
 const at=sent[0]&&sent[0].p.attachments[0];const un=at?JSON.parse(zlib.gunzipSync(Buffer.from(at.content,'base64')).toString()):null;
 ok('first backup emails a copy to the business address',sent.length===1&&sent[0].p.to[0]==='harry@x.com.au'&&/crm-backup-\d{4}-\d{2}-\d{2}\.json\.gz/.test(at.filename)&&get(t.docs,'backup').mailedAt>0,sent[0]&&sent[0].p.subject);
 ok('the emailed file unzips to the full backup',un&&un.docs.length===r.rows&&un.staff.length===1);
 const bk=get(t.docs,'backup');bk.last='2000-01-01';r=await nightlyBackup(t.sb,true);ok('next night: saved again but not emailed again within the week',r.ok&&sent.length===1);
 const b2=get(t.docs,'backup');b2.mailedAt=Date.now()-7*86400000;r=await nightlyBackup(t.sb,true);ok('a week later it emails again',sent.length===2);
 mailOk=false;const b3=get(t.docs,'backup');b3.mailedAt=0;r=await nightlyBackup(t.sb,true);ok('email failure is shown, backup itself still counts as saved',r.ok&&/weekly email copy not sent: service down/.test(get(t.docs,'backup').mailNote),get(t.docs,'backup'));
 console.log(fails?fails+' FAILED':'ALL PASS')})();
