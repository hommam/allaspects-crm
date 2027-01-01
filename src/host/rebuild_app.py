# Rebuilds site/app.js from src/app/index.html (the app's script, unchanged), and checks the page shell in site/index.html
# still matches the source. Run from the repo root: python3 src/host/rebuild_app.py
s=open('src/app/index.html').read()
a=s.index('<script>\n{');b=s.index('</script>',a);app=s[a+len('<script>'):b]
m=s.index('<script type="module">',b);me=s.index('</script>',m)+len('</script>')
open('site/app.js','w').write(app)
head=s[:a].replace('<head>','<head>\n<meta name="robots" content="noindex,nofollow">',1);tail=s[b+len('</script>'):m]+s[me:]
old=open('site/index.html').read();i=old.index('<script src="config.js');j=old.index('</script>',old.index('host.js',i))+len('</script>')
new=head+old[i:j]+tail
open('site/index.html','w').write(new)
print('app.js',len(app),'| index.html changed:',new!=old)
