// lists visible text whose colour is too close to its background
module.exports=()=>{const lum=c=>{const a=c.map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*a[0]+.7152*a[1]+.0722*a[2]};
 const parse=s=>{s=s||'';const m=s.match(/-?[\d.]+(e-?\d+)?/g);if(!m)return null;if(/^color\(srgb/.test(s))return {rgb:[+m[0]*255,+m[1]*255,+m[2]*255],a:m.length>3?+m[3]:1};if(!/^rgb/.test(s))return null;return {rgb:[+m[0],+m[1],+m[2]],a:m.length>3?+m[3]:1}};
 const bgOf=el=>{let e=el,stack=[];while(e&&e.nodeType===1){const cs=getComputedStyle(e);const b=parse(cs.backgroundColor);if(b&&b.a>0){stack.push(b);if(b.a>=.99)break}if(cs.backgroundImage&&cs.backgroundImage!=='none')return null;e=e.parentElement}
  let base=[255,255,255];for(let i=stack.length-1;i>=0;i--){const b=stack[i];base=base.map((v,k)=>b.rgb[k]*b.a+v*(1-b.a))}return base};
 const out=[],seen=new Set();const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 while((n=w.nextNode())){const t=n.nodeValue.trim();if(t.length<2)continue;const el=n.parentElement;if(!el||el.closest('script,style,option,[hidden]'))continue;const r=el.getBoundingClientRect();if(r.width<2||r.height<2)continue;const cs=getComputedStyle(el);if(cs.visibility==='hidden'||cs.display==='none'||+cs.opacity<.05)continue;
  let vis=true,e=el;while(e&&e.nodeType===1){const c=getComputedStyle(e);if(c.display==='none'||c.visibility==='hidden'||+c.opacity<.05){vis=false;break}if(e.tagName==='DIALOG'&&!e.open){vis=false;break}e=e.parentElement}if(!vis)continue;
  const fg=parse(cs.color),bg=bgOf(el);if(!fg||!bg)continue;const f=fg.rgb.map((v,k)=>v*fg.a+bg[k]*(1-fg.a));const L1=lum(f),L2=lum(bg),ratio=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);
  const dis=el.closest('[disabled],.dis,[aria-disabled="true"]');if(ratio<3&&!dis){const k=t.slice(0,30)+'|'+cs.color+'|'+bg.map(Math.round);if(seen.has(k))continue;seen.add(k);out.push({text:t.slice(0,40),ratio:+ratio.toFixed(2),color:cs.color,bg:'rgb('+bg.map(Math.round)+')',where:(el.closest('[id]')||{}).id||'',tag:el.tagName+(el.className&&typeof el.className==='string'?'.'+el.className.split(' ')[0]:'')})}}
 return out};
