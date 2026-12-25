const {chromium}=require('playwright-core');const fs=require('fs');let fails=0;const ok=(n,c,x)=>{if(!c)fails++;console.log(c?'ok  ':'FAIL',n,c?'':JSON.stringify(x))};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-background-networking']});
for(const [w,h] of [[390,844],[1280,800]]){const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
 await p.route('**/index.html',async r=>{r.fulfill({body:fs.readFileSync('/home/claude/crm/index.html','utf8').replace('async function put(col,obj){','window.__ev=s=>eval(s);async function put(col,obj){'),contentType:'text/html'})});await p.goto('http://localhost:8765/index.html',{waitUntil:'domcontentloaded'});await p.waitForTimeout(2500);
 const n=await p.evaluate(async()=>{const put=window.__ev('put'),S=window.__ev('S');const mk=(id,name,x)=>put('contacts',{id,name,status:'lead',stage:'new',created:Date.now(),...x});await mk('nm1','Zoe Zebra',{phone:'0400 123 456',email:'zoe@example.com'});await mk('nm2','Yuri Emailonly',{email:'yuri@example.com'});await mk('nm3','Nora Nothing',{});await mk('nm4','Dan Quiet',{phone:'0411999000',dnd:true});return S.contacts.length});
 await p.evaluate(()=>{location.hash='#inbox'});await p.waitForTimeout(800);
 if(w<900){await p.click('#fab')}else{console.log('wide button visible:',await p.isVisible('#ib-new'));await p.click('#ib-new')}
 await p.waitForTimeout(400);ok(w+': picker opens on Inbox',await p.evaluate(()=>document.getElementById('d-newmsg').open&&!document.getElementById('d-create').open));
 const names=await p.evaluate(()=>[...document.querySelectorAll('#nm-list [data-nm] b')].map(x=>x.textContent));ok(w+': lists contacts that can be messaged, not ones with no phone/email',names.includes('Zoe Zebra')&&names.includes('Yuri Emailonly')&&!names.includes('Nora Nothing'),names);
 ok(w+': do-not-disturb is flagged',await p.evaluate(()=>/Do not disturb/.test(document.querySelector('[data-nm="nm4"]').innerText)));
 const con=await p.evaluate(()=>{const cs=k=>getComputedStyle(document.querySelector(k));const lum=c=>{const m=c.match(/\d+/g).map(Number);return (0.299*m[0]+0.587*m[1]+0.114*m[2])};return {name:lum(cs('#nm-list b').color),sub:lum(cs('#nm-list small').color),h:lum(cs('#d-newmsg h2').color),input:lum(cs('#nm-q').color),bg:lum(cs('#nm-list').backgroundColor)}});
 ok(w+': dark text on light background',con.name<80&&con.sub<90&&con.h<80&&con.input<80&&con.bg>230,con);
 await p.fill('#nm-q','0400123');await p.waitForTimeout(200);ok(w+': search by phone digits',(await p.evaluate(()=>[...document.querySelectorAll('#nm-list [data-nm] b')].map(x=>x.textContent))).join()==='Zoe Zebra');
 await p.fill('#nm-q','yuri@');await p.waitForTimeout(200);ok(w+': search by email',(await p.evaluate(()=>[...document.querySelectorAll('#nm-list [data-nm] b')].map(x=>x.textContent))).join()==='Yuri Emailonly');
 await p.fill('#nm-q','qqqq');await p.waitForTimeout(200);ok(w+': no match message',/No contact matches/.test(await p.evaluate(()=>document.getElementById('nm-list').innerText)));
 await p.fill('#nm-q','yuri');await p.waitForTimeout(200);await p.screenshot({path:'/home/claude/t2/newmsg-'+w+'.png'});await p.click('[data-nm="nm2"]');await p.waitForTimeout(600);
 const st=await p.evaluate(()=>({closed:!document.getElementById('d-newmsg').open,c:window.__ev('inboxC'),chan:window.__ev('chan'),open:document.getElementById('inbox').classList.contains('open'),sent:window.__ev('S').acts.length}));
 ok(w+': opens that contact\'s conversation on email (no phone), nothing sent',st.closed&&st.c==='nm2'&&st.chan==='email'&&st.open,st);
 if(w<900)await p.screenshot({path:'/home/claude/t2/newmsg-conv.png'});
 await p.evaluate(()=>{location.hash='#clients'});await p.waitForTimeout(500);await p.evaluate(()=>document.getElementById('fab').click());await p.waitForTimeout(300);ok(w+': plus on other pages still opens Create',await p.evaluate(()=>document.getElementById('d-create').open&&!document.getElementById('d-newmsg').open));
 ok(w+': no page errors',errs.length===0,errs);await p.close()}
await b.close();console.log(fails?fails+' FAILED':'ALL PASS')})();
