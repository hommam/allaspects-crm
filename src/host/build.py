import re,shutil,os,sys
SRC='/home/claude/crm';OUT='/home/claude/host/dist';URL='https://orlrhlsvsnstbabqwsmg.supabase.co'
shutil.rmtree(OUT,ignore_errors=True);os.makedirs(OUT)
s=open(SRC+'/index.html').read()
a=s.index('<script>\n{');b=s.index('</script>',a);app=s[a+len('<script>'):b]
m=s.index('<script type="module">',b);me=s.index('</script>',m)+len('</script>')
shell=s[:a]+'<script src="config.js"></script>\n<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>\n<script src="host.js"></script>'+s[b+len('</script>'):m]+s[me:]
assert 'self.claude?.hot' not in shell and 'const $=id=>document.getElementById(id);' not in shell
shell=shell.replace('<head>','<head>\n<meta name="robots" content="noindex,nofollow">',1)
open(OUT+'/index.html','w').write(shell);open(OUT+'/app.js','w').write(app)
shutil.copy('/home/claude/host/host.js',OUT+'/host.js')
open(OUT+'/config.js','w').write("// All Aspects CRM connection settings.\n// Paste your Supabase Publishable key between the quotes on the 'key' line, then save.\n// (Supabase > Project home > Copy > Publishable key. It starts with sb_publishable_)\nwindow.AAL_CONFIG = {\n  url: '"+URL+"',\n  key: 'PASTE_PUBLISHABLE_KEY_HERE'\n};\n")
open(OUT+'/_redirects','w').write('/_blob/*  '+URL+'/storage/v1/object/public/crm-files/:splat  302\n/f/*  '+URL+'/storage/v1/object/public/crm-files/:splat  302\n/b/:id  /book.html?c=:id  302\n/q/:id  /approve.html?q=:id  302\n/book  /book.html  302\n')
open(OUT+'/_headers','w').write('/*\n  X-Robots-Tag: noindex\n  X-Frame-Options: SAMEORIGIN\n  Referrer-Policy: same-origin\n')
for f in os.listdir(SRC):
    if f.endswith('.png') or f=='calc.html':shutil.copy(SRC+'/'+f,OUT+'/'+f)
soon='<!doctype html><html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>All Aspects Landscapes</title></head><body style="margin:0;background:#eef3ea;color:#17241a;font:17px/1.5 -apple-system,Segoe UI,Roboto,Arial,sans-serif"><div style="max-width:520px;margin:12vh auto;padding:24px;background:#fff;border:1px solid #d6ddd1;border-radius:18px"><h1 style="font-size:22px;margin:0 0 8px">%s</h1><p style="margin:0">Please call or text All Aspects Landscapes on <b>+61 483 963 448</b> and we’ll sort it out for you.</p></div></body></html>'
open(OUT+'/book.html','w').write(soon%'Online booking is being set up')
open(OUT+'/b.html','w').write(soon%'Online booking is being set up')
ap=open(SRC+'/approve.html').read();k=ap.index('<script>');assert ap.count('<script>')==1
ap=ap[:k]+'<script src="config.js"></script>\n<script src="pub.js"></script>\n'+ap[k:]
ap=ap.replace('<head>','<head>\n<meta name="robots" content="noindex,nofollow">',1)
open(OUT+'/approve.html','w').write(ap);open(OUT+'/q.html','w').write(ap);shutil.copy('/home/claude/host/pub.js',OUT+'/pub.js')
print(sorted((f,os.path.getsize(OUT+'/'+f)) for f in os.listdir(OUT)))
