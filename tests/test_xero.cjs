const fs=require('fs'),crypto=require('crypto');const m={exports:{}};new Function('module','crypto',fs.readFileSync(__dirname+'/xero_core.js','utf8')+'\nmodule.exports={xToken,xStart,xCallback,xAccounts,xSaveMap,xDisconnect,xSync};')(m,crypto.webcrypto);
const X=m.exports;let fails=0;const ok=(n,c,x)=>{if(!c)fails++;console.log(c?'ok  ':'FAIL',n,c?'':JSON.stringify(x))};
function mk(){const S={};const col=c=>S[c]||(S[c]=new Map());let secret=null,state=null;
 const xero={contacts:[],invoices:[],payments:[],calls:[],refreshOk:true,rate:false,down:false,invErr:null,idem:new Map(),refresh:'r1',n:0};
 const http=async(method,url,o={})=>{xero.calls.push(method+' '+url.replace(/https:\/\/[^/]+/,'').slice(0,60));if(xero.down)return {status:503,json:{}};
  if(url.includes('/connect/token')){if(o.form.grant_type==='authorization_code')return o.form.code==='good'?{status:200,json:{access_token:'a'+(++xero.n),refresh_token:xero.refresh,expires_in:1800}}:{status:400,json:{error:'invalid_grant'}};
   if(!xero.refreshOk||o.form.refresh_token!==xero.refresh)return {status:400,json:{error:'invalid_grant'}};xero.refresh='r'+(++xero.n);return {status:200,json:{access_token:'a'+xero.n,refresh_token:xero.refresh,expires_in:1800}}}
  if(url.endsWith('/connections')&&method==='GET')return {status:200,json:[{id:'conn1',tenantId:'T1',tenantName:'Demo Company (AU)',tenantType:'ORGANISATION',updatedDateUtc:'2026-12-25'}]};
  if(url.includes('/connections/')&&method==='DELETE')return {status:204,json:null};
  if(!o.bearer||!/^a\d+$/.test(o.bearer)||o.tenant!=='T1')return {status:401,json:{Title:'Unauthorized'}};
  if(xero.rate)return {status:429,json:{}};
  if(o.idem&&xero.idem.has(o.idem))return xero.idem.get(o.idem);const rem=(r)=>{if(o.idem)xero.idem.set(o.idem,r);return r};
  if(url.includes('/Accounts'))return {status:200,json:{Accounts:[{AccountID:'acc-sales',Code:'200',Name:'Sales',Type:'REVENUE'},{AccountID:'acc-bank',Code:'090',Name:'Business Bank Account',Type:'BANK'},{AccountID:'acc-cash',Code:'610',Name:'Cash on hand',Type:'CURRENT',EnablePaymentsToAccount:true},{AccountID:'acc-rent',Code:'469',Name:'Rent',Type:'EXPENSE'}]}};
  if(url.includes('/Contacts')&&method==='GET'){const w=decodeURIComponent(url.split('where=')[1]||'');const mm=/(EmailAddress|Name)=="(.*)"$/.exec(w);const hit=xero.contacts.filter(c=>mm&&(mm[1]==='Name'?c.Name===mm[2].replace(/\\"/g,'"'):c.EmailAddress===mm[2]));return {status:200,json:{Contacts:hit}}}
  if(url.endsWith('/Contacts')&&method==='POST'){const c={...o.json.Contacts[0],ContactID:'xc'+(xero.contacts.length+1),ContactStatus:'ACTIVE'};xero.contacts.push(c);return rem({status:200,json:{Contacts:[c]}})}
  if(url.includes('/Invoices?InvoiceNumbers=')){const n=decodeURIComponent(url.split('InvoiceNumbers=')[1]);return {status:200,json:{Invoices:xero.invoices.filter(x=>x.InvoiceNumber===n)}}}
  if(url.endsWith('/Invoices')&&method==='PUT'){const i=o.json.Invoices[0];if(xero.invErr)return {status:400,json:{Elements:[{ValidationErrors:[{Message:xero.invErr}]}]}};if(xero.invoices.some(x=>x.InvoiceNumber===i.InvoiceNumber))return {status:400,json:{Elements:[{ValidationErrors:[{Message:'Invoice # must be unique.'}]}]}};const x={...i,InvoiceID:'xi'+(xero.invoices.length+1),Total:i.LineItems.reduce((s,l)=>s+l.Quantity*l.UnitAmount,0)};xero.invoices.push(x);return rem({status:200,json:{Invoices:[x]}})}
  if(url.endsWith('/Payments')&&method==='PUT'){const p={...o.json,PaymentID:'xp'+(xero.payments.length+1)};xero.payments.push(p);return rem({status:200,json:{Payments:[p]}})}
  return {status:404,json:{}}};
 const db={S,async all(c){return [...col(c)].map(([id,data])=>({id,data:JSON.parse(JSON.stringify(data))}))},async get(c,id){const d=col(c).get(id);return d?JSON.parse(JSON.stringify(d)):null},async put(c,id,d){col(c).set(id,JSON.parse(JSON.stringify(d)))}};
 const io={db,http,secret:{get:async()=>secret&&JSON.parse(JSON.stringify(secret)),put:async v=>{secret=v}},state:{get:async()=>state,put:async v=>{state=v}},env:{clientId:'CID',redirect:'https://x.supabase.co/functions/v1/crm-xero'}};
 col('settings').set('main',{biz:'All Aspects Landscapes',gst:true});
 return {io,db,xero,S,sec:()=>secret}}
const T0=Date.parse('2026-12-25T09:00:00Z');
(async()=>{let t=mk(),r;const {io,db,xero}=t;
 const url=X.xStart(io,'st1');ok('consent link asks only for invoices, payments, contacts, settings',/client_id=CID/.test(url)&&/state=st1/.test(url)&&decodeURIComponent(url).includes('accounting.invoices accounting.payments accounting.contacts accounting.settings.read')&&!/payroll|bank/.test(url));
 await io.state.put({state:'st1',at:T0});r=await X.xCallback(io,{state:'wrong',code:'good'},T0);ok('approval with the wrong state refused',!r.ok&&!t.sec());
 r=await X.xCallback(io,{state:'st1',code:'bad'},T0);ok('rejected code: not connected',!r.ok&&!t.sec());
 await io.state.put({state:'st2',at:T0});r=await X.xCallback(io,{state:'st2',code:'good'},T0);ok('approval connects and names the organisation',r.ok&&r.org==='Demo Company (AU)'&&(await db.get('settings','xero')).connected&&t.sec().tenantId==='T1');
 ok('tokens are not in any CRM record',!JSON.stringify([...Object.values(t.S)].map(mm=>[...mm])).includes(t.sec().refresh));
 r=await X.xAccounts(io,T0);ok('account lists: sales, and bank or payment-enabled only',r.ok&&r.sales.length===1&&r.sales[0].id==='200'&&r.money.map(a=>a.id).join()==='acc-bank,acc-cash',r);
 const put=(c,id,d)=>db.put(c,id,d);await put('contacts','c1',{name:'Jane "JJ" Citizen',email:'jane@example.com',phone:'0400111222',address:'1 Test St'});await put('contacts','c2',{name:'No Email'});
 await put('invoices','_costs',{rates:{}});await put('invoices','old',{num:1,contactId:'c1',status:'sent',sentAt:T0-86400000,items:[{desc:'Old job',qty:1,price:100}],issued:'2026-12-20',due:'2026-12-21'});
 await put('invoices','i1',{num:8,contactId:'c1',status:'sent',sentAt:T0+1000,items:[{desc:'Trimming Hedge 1',qty:1,price:700},{desc:'Green waste',qty:2,price:55}],issued:'2026-12-25',due:'2026-12-26'});
 await put('invoices','d1',{num:9,contactId:'c1',status:'draft',items:[{desc:'x',qty:1,price:10}]});
 r=await X.xSync(io,T0+2000);ok('nothing is copied until the three accounts are chosen',r.skipped==='accounts not chosen'&&xero.invoices.length===0);
 r=await X.xSaveMap(io,{map:{sales:'200',transfer:'acc-bank'},names:{}});ok('saving accounts needs all three',!r.ok);
 await X.xSaveMap(io,{map:{sales:'200',transfer:'acc-bank',cash:'acc-cash'},names:{sales:'200 · Sales',transfer:'Business Bank Account',cash:'Cash on hand'}});
 r=await X.xSync(io,T0+3000);const xi=xero.invoices[0];
 ok('sent invoice copied with the same number, dates and GST-inclusive lines',r.invoices===1&&xi.InvoiceNumber==='INV-000008'&&xi.Date==='2026-12-25'&&xi.DueDate==='2026-12-26'&&xi.LineAmountTypes==='Inclusive'&&xi.Status==='AUTHORISED'&&xi.LineItems.length===2&&xi.LineItems[1].Quantity===2&&xi.LineItems[0].AccountCode==='200'&&xi.Total===810,xi);
 ok('client copied once with email, phone and address',xero.contacts.length===1&&xero.contacts[0].Name==='Jane "JJ" Citizen'&&xero.contacts[0].EmailAddress==='jane@example.com'&&(await db.get('contacts','c1')).xeroId==='xc1');
 ok('invoice sent before connecting, and drafts, are left alone',xero.invoices.length===1&&!(await db.get('invoices','old')).xero&&!(await db.get('invoices','d1')).xero);
 ok('the CRM invoice remembers its Xero copy',(await db.get('invoices','i1')).xero.id==='xi1');
 r=await X.xSync(io,T0+4000);ok('running again copies nothing twice',r.invoices===0&&xero.invoices.length===1&&xero.contacts.length===1);
 await put('invoices','i1',{...(await db.get('invoices','i1')),status:'paid',paidAt:T0+5000,paidBy:'cash'});r=await X.xSync(io,T0+6000);const xp=xero.payments[0];
 ok('cash payment recorded against the cash account for the full amount',r.payments===1&&xp.Invoice.InvoiceID==='xi1'&&xp.Account.AccountID==='acc-cash'&&xp.Amount===810&&xp.Date==='2026-12-25'&&(await db.get('invoices','i1')).xero.payId==='xp1',xp);
 r=await X.xSync(io,T0+7000);ok('payment not recorded twice',xero.payments.length===1);
 await put('invoices','i2',{num:10,contactId:'c2',status:'paid',sentAt:T0+8000,paidAt:T0+9000,paidBy:'transfer',items:[{desc:'Job',qty:1,price:330}],issued:'2026-12-25',due:'2026-12-26'});r=await X.xSync(io,T0+10000);
 ok('paid-on-the-spot invoice: invoice and transfer payment both copied (bank account); client without email matched by name',xero.invoices.length===2&&xero.payments.length===1&&r.invoices===1);r=await X.xSync(io,T0+11000);ok('…payment follows on the next run',xero.payments.length===2&&xero.payments[1].Account.AccountID==='acc-bank'&&xero.contacts.length===2);
 const i1=await db.get('invoices','i1');delete i1.paidAt;delete i1.paidBy;await put('invoices','i1',{...i1,status:'sent'});r=await X.xSync(io,T0+12000);
 ok('marked unpaid in the CRM: Xero is not changed, you get an alert once',xero.payments.length===2&&[...t.S.alerts.values()].filter(a=>/INV-000008 was marked unpaid/.test(a.text)).length===1);await X.xSync(io,T0+13000);ok('…and only once',[...t.S.alerts.values()].length===1);
 xero.invoices.push({InvoiceNumber:'INV-000077',InvoiceID:'native1',Reference:'',Status:'AUTHORISED',LineItems:[]});await put('invoices','i3',{num:77,contactId:'c1',status:'sent',sentAt:T0+14000,items:[{desc:'Dup number',qty:1,price:50}],issued:'2026-12-25',due:'2026-12-26'});r=await X.xSync(io,T0+15000);
 ok('Xero refusing an invoice is recorded on it, not lost',r.problems===1&&/must be unique/.test((await db.get('invoices','i3')).xero.error)&&(await db.get('settings','xero')).problems===1);
 r=await X.xSync(io,T0+16000);ok('a refused invoice is not retried every minute',xero.calls.filter(c=>c.startsWith('PUT /api.xro/2.0/Invoices')).length===3,xero.calls.filter(c=>c.startsWith('PUT /api.xro/2.0/Invoices')).length);
 await put('invoices','i4',{num:11,contactId:'gone',status:'sent',sentAt:T0+17000,items:[{desc:'x',qty:1,price:50}]});await put('invoices','i5',{num:12,contactId:'c1',status:'sent',sentAt:T0+17000,items:[]});r=await X.xSync(io,T0+18000);
 ok('missing client or zero amount: flagged, nothing sent',/no longer exists/.test((await db.get('invoices','i4')).xero.error)&&/no amount/.test((await db.get('invoices','i5')).xero.error)&&xero.invoices.length===3);
 // token renewal
 const s0=t.sec();await io.secret.put({...s0,exp:T0});const before=xero.refresh;await put('invoices','i6',{num:13,contactId:'c1',status:'sent',sentAt:T0+19000,items:[{desc:'After refresh',qty:1,price:120}],issued:'2026-12-25',due:'2026-12-26'});r=await X.xSync(io,T0+3600000);
 ok('expired access is renewed and the new single-use token saved',r.invoices===1&&t.sec().refresh===xero.refresh&&xero.refresh!==before);
 xero.rate=true;await put('invoices','i7',{num:14,contactId:'c1',status:'sent',sentAt:T0+20000,items:[{desc:'Rate',qty:1,price:120}],issued:'2026-12-25',due:'2026-12-26'});r=await X.xSync(io,T0+3700000);
 ok('Xero says slow down: left waiting, no error on the invoice',r.waiting===1&&!(await db.get('invoices','i7')).xero&&/slow down/.test((await db.get('settings','xero')).lastError));xero.rate=false;r=await X.xSync(io,T0+3800000);ok('…copied on the next run',r.invoices===1);
 for(let i=0;i<12;i++)await put('invoices','b'+i,{num:100+i,contactId:'c1',status:'sent',sentAt:T0+30000+i,items:[{desc:'Bulk',qty:1,price:10}],issued:'2026-12-25',due:'2026-12-26'});r=await X.xSync(io,T0+3900000);ok('a burst is spread out: 8 this run, 4 waiting',r.invoices===8&&r.waiting===4,r);
 xero.refreshOk=false;await io.secret.put({...t.sec(),exp:T0});r=await X.xSync(io,T0+9000000);const st=await db.get('settings','xero');
 ok('approval expired or removed: clear reconnect status, nothing lost',!r.ok&&st.needsReconnect&&/connected again/.test(st.lastError));r=await X.xSync(io,T0+9100000);ok('…and it stops trying until reconnected',r.skipped==='not connected');
 xero.refreshOk=true;xero.refresh='r1';await io.state.put({state:'st9',at:T0+9200000});r=await X.xCallback(io,{state:'st9',code:'good'},T0+9200000);const s2=await db.get('settings','xero');
 ok('reconnecting the same organisation keeps the accounts and start date',r.ok&&!s2.needsReconnect&&s2.map.cash==='acc-cash'&&s2.since===T0);r=await X.xSync(io,T0+9300000);ok('…and the waiting invoices go across',r.invoices===4,r);
 const lost=await db.get('invoices','b0');const keep=lost.xero.id;delete lost.xero;await put('invoices','b0',lost);xero.idem.clear();r=await X.xSync(io,T0+9350000);
 ok('if the CRM loses its note of a copied invoice, it finds the Xero copy instead of making a duplicate',(await db.get('invoices','b0')).xero.id===keep&&xero.invoices.filter(x=>x.InvoiceNumber==='INV-000100').length===1,await db.get('invoices','b0'));
 r=await X.xDisconnect(io,T0+9400000);ok('disconnect removes the saved approval',!t.sec()&&!(await db.get('settings','xero')).connected);
 console.log(fails?fails+' FAILED':'ALL PASS')})().catch(e=>{console.log('CRASH',e.stack.slice(0,400))});
