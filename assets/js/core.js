/* Shared code: progress, LMS link, quizzes, video captions, search. Works from a folder, a web server or an LMS. */
(function(){
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='csdf.v1';
function load(){try{return Object.assign({r:{},q:{},l:{},v:{},p:{}},JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){return{r:{},q:{},l:{},v:{},p:{}}}}
let mem=null;
const get=()=>mem||(mem=load());
function lms(){let w=window;for(let i=0;i<8;i++){try{if(w.COURSE_LMS)return w.COURSE_LMS}catch(e){return null}if(w===w.parent)break;w=w.parent}return null}
function save(){const s=get();try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}
 const l=lms();if(l)l.save(s,courseScore(),Object.keys(MODS).every(moduleDone));document.dispatchEvent(new CustomEvent('progress'))}
/* the ready modules are listed in config.js */
const MODS=window.COURSE_MODS;const courseScore=()=>{const k=Object.keys(MODS);return Math.round(k.reduce((a,m)=>a+moduleScore(m),0)/k.length)};
function moduleScore(m){const s=get(),M=MODS[m],q=s.q['m'+m]||0,l=M.labs.reduce((a,k)=>a+((s.l[k]||{}).s||0),0)/M.labs.length;return Math.round((25*q+45*l)/70)}
function moduleDone(m){const s=get(),M=MODS[m];return M.ch.every(c=>s.r[c])&&M.labs.every(k=>s.l[k]&&s.l[k].d)&&(s.q['m'+m]||0)>=70&&!!s.p['m'+m]}
function level(m){const s=get(),M=MODS[m],L=M.labs.map(k=>s.l[k]||{}),q=(s.q['m'+m]||0)>=70;
 const any=Object.keys(s.r).some(c=>M.ch.includes(c))||L.some(x=>x.d)||s.q['m'+m];
 if(q&&L.every(x=>x.d&&x.s>=50)){if(L.reduce((a,x)=>a+x.s,0)/L.length>=70&&s.p['m'+m])return[3,'Competent'];return[2,'Practised']}
 if(q)return[1,'Aware'];return any?[0,'In progress']:[0,'Not started']}
window.addEventListener('storage',e=>{if(e.key===KEY){mem=null;document.dispatchEvent(new CustomEvent('progress'))}});
/* drafts are kept on this device only */
const dkey=k=>'csdf.d.'+((lms()||{}).user||'')+'.'+k;
const draft={get(k){try{return localStorage.getItem(dkey(k))||''}catch(e){return''}},set(k,v){try{localStorage.setItem(dkey(k),v)}catch(e){}}};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

function quiz(el,items,opt){opt=opt||{};const n=opt.n||items.length;let set,ans,done;
 function start(){set=shuffle(items).slice(0,n).map(x=>({x,o:shuffle([x.a,...x.w])}));if(opt.pick)set=opt.pick().map(x=>({x,o:shuffle([x.a,...x.w])}));ans={};done=false;draw()}
 function draw(res){el.innerHTML=set.map((s,i)=>`<div class="q" role="group" aria-label="Question ${i+1}"><p>${i+1}. ${esc(s.x.q)}</p>${s.o.map((o,j)=>{let c='';if(res){if(o===s.x.a)c='ok';else if(ans[i]===o)c='no'}else if(ans[i]===o)c='pick';return`<button class="opt ${c}" data-i="${i}" data-j="${j}" aria-pressed="${ans[i]===o}" ${res?'disabled':''}>${esc(o)}</button>`}).join('')}${res?`<div class="why"><span class="${ans[i]===s.x.a?'ok-t':'no-t'}">${ans[i]===s.x.a?'Correct.':'Not correct.'}</span> ${esc(s.x.e)}</div>`:''}</div>`).join('')
  +(res?`<div class="row" role="status"><strong>Score: ${res.g} of ${set.length} (${res.p}%).</strong> ${opt.pass?(res.p>=opt.pass?'<span class="ok-t">Passed.</span>':`<span class="no-t">You need ${opt.pass}%.</span> Read the explanations and try again.`):''}<button data-again>Try again with changed questions</button></div>`:`<div class="row"><button class="main" data-check>Check my answers</button><span class="small" data-msg role="status"></span></div>`)}
 el.onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.i!==undefined&&!done){ans[b.dataset.i]=set[b.dataset.i].o[b.dataset.j];$$(`[data-i="${b.dataset.i}"]`,el).forEach(x=>{x.classList.toggle('pick',x===b);x.setAttribute('aria-pressed',x===b)})}
  else if('check'in b.dataset){const miss=set.length-Object.keys(ans).length;if(miss){$('[data-msg]',el).textContent=miss+(miss>1?' questions':' question')+' not answered yet.';return}
   const g=set.filter((s,i)=>ans[i]===s.x.a).length,p=Math.round(g/set.length*100);done=true;draw({g,p});opt.done&&opt.done(p,g)}
  else if('again'in b.dataset){start();el.scrollIntoView({block:'start'})}};start()}

/* SHA-256 written out so that it also works without https */
function sha256(str){const b=[...new TextEncoder().encode(str)],l=b.length*8,K=[],H=[];let p=2;const fr=x=>((x-Math.floor(x))*4294967296)|0;
 while(K.length<64){let ok=true;for(let i=2;i*i<=p;i++)if(p%i===0){ok=false;break}if(ok){if(H.length<8)H.push(fr(Math.sqrt(p)));K.push(fr(Math.cbrt(p)))}p++}
 b.push(128);while(b.length%64!==56)b.push(0);const hi=Math.floor(l/4294967296);for(const v of[hi,l>>>0])b.push(v>>>24&255,v>>>16&255,v>>>8&255,v&255);
 const r=(x,n)=>x>>>n|x<<32-n;for(let o=0;o<b.length;o+=64){const w=[];for(let i=0;i<16;i++)w[i]=b[o+i*4]<<24|b[o+i*4+1]<<16|b[o+i*4+2]<<8|b[o+i*4+3];
  for(let i=16;i<64;i++){const a=w[i-15],c=w[i-2];w[i]=w[i-16]+(r(a,7)^r(a,18)^a>>>3)+w[i-7]+(r(c,17)^r(c,19)^c>>>10)|0}
  let[a,B,c,d,e,f,g,h]=H;for(let i=0;i<64;i++){const t=h+(r(e,6)^r(e,11)^r(e,25))+(e&f^~e&g)+K[i]+w[i]|0,u=(r(a,2)^r(a,13)^r(a,22))+(a&B^a&c^B&c)|0;h=g;g=f;f=e;e=d+t|0;d=c;c=B;B=a;a=t+u|0}
  [a,B,c,d,e,f,g,h].forEach((v,i)=>H[i]=H[i]+v|0)}
 return H.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('')}

/* line chart: series [{name,color,pts:[[x,y]]}], one y axis, crosshair with values */
function lineChart(el,{series,xmax,ymax,xl,yl,mark,fmt,xmin}){fmt=fmt||(v=>Math.round(v));xmin=xmin||0;const W=Math.max(300,el.clientWidth||600),H=250,L=48,R=16,T=14,B=42,x=v=>L+(v-xmin)/(xmax-xmin||1)*(W-L-R),y=v=>H-B-v/(ymax||1)*(H-T-B);
 let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(yl)} against ${esc(xl)}">`;
 for(let i=0;i<=4;i++){const v=ymax*i/4;s+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--grid)"/><text x="${L-7}" y="${y(v)+4}" text-anchor="end">${fmt(v)}</text>`}
 for(let i=0;i<=4;i++){const v=xmin+(xmax-xmin)*i/4;s+=`<text x="${x(v)}" y="${H-B+18}" text-anchor="middle">${Math.round(v*10)/10}</text>`}
 s+=`<text x="${(L+W-R)/2}" y="${H-4}" text-anchor="middle">${esc(xl)}</text>`;
 if(mark!=null)s+=`<line x1="${x(mark)}" x2="${x(mark)}" y1="${T}" y2="${H-B}" stroke="var(--ink)" stroke-dasharray="4 4"/>`;
 series.forEach(k=>{if(k.pts.length)s+=`<polyline fill="none" stroke="${k.color}" stroke-width="2" stroke-linejoin="round" points="${k.pts.map(p=>x(p[0])+','+y(p[1])).join(' ')}"/>`});
 el.className='chart';el.innerHTML=(series.length>1?`<div class="leg">${series.map(k=>`<span><i style="background:${k.color}"></i>${esc(k.name)}</span>`).join('')}</div>`:'')+`<p class="small" style="margin:0">${esc(yl)}</p>`+s+`<line data-x y1="${T}" y2="${H-B}" stroke="var(--mute)" visibility="hidden"/></svg><div class="ctip" hidden></div>`;
 const svg=$('svg',el),tip=$('.ctip',el),cx=$('[data-x]',el);
 svg.onpointermove=e=>{const b=svg.getBoundingClientRect(),v=xmin+((e.clientX-b.left)/b.width*W-L)/(W-L-R)*(xmax-xmin);let near=null;const rows=series.map(k=>{let q=null;for(const p of k.pts)if(!q||Math.abs(p[0]-v)<Math.abs(q[0]-v))q=p;if(q)near=q[0];return q?esc(k.name)+': '+fmt(q[1]):''});if(near==null)return;
  cx.setAttribute('x1',x(near));cx.setAttribute('x2',x(near));cx.setAttribute('visibility','visible');tip.hidden=false;tip.innerHTML=esc(xl)+': '+Math.round(near*10)/10+'<br>'+rows.join('<br>');const px=x(near)/W*b.width;tip.style.left=(px>b.width*.6?px-tip.offsetWidth-10:px+10)+'px';tip.style.top=(svg.offsetTop+20)+'px'};
 svg.onpointerleave=()=>{tip.hidden=true;cx.setAttribute('visibility','hidden')}}
const hbars=(rows,max,fmt)=>rows.map(r=>`<div class="hb" title="${esc(r[0])}: ${esc((fmt||String)(r[1]))}"><span>${esc(r[0])}</span><i style="width:${Math.max(0,Math.min(100,r[1]/(max||1)*100))}%;background:${r[2]||'var(--s1)'}"></i><span>${esc((fmt||String)(r[1]))}</span></div>`).join('');

function captions(v){const c=(window.CAPTIONS||{})[v.dataset.cap];if(!c)return;let t=null,cues=null;v.addEventListener('loadedmetadata',()=>{if(t)return;t=v.addTextTrack('captions','English','en');c.forEach(q=>{const k=new VTTCue(q[0],q[1],q[2]);t.addCue(k)});t.mode='showing'});if(v.readyState>=1)v.dispatchEvent(new Event('loadedmetadata'));
 v.addEventListener('ended',()=>{get().v[v.dataset.cap]=1;save()});
 v.addEventListener('error',()=>{const p=v.parentNode.querySelector('.verr');if(p)p.hidden=false},true)}
function shell(){const root=document.body.dataset.root||'';
 const pr=$('#printb');if(pr){if(window.COURSE_PREVIEW)pr.hidden=true;else pr.onclick=()=>{$$('details').forEach(d=>{if(!d.querySelector('iframe')&&!d.classList.contains('ans'))d.open=true});window.print()}}
 const sb=$('#searchb'),dlg=$('#searchd');if(sb&&dlg){sb.onclick=()=>{dlg.showModal();$('#sq').focus()};const go=()=>{const w=$('#sq').value.toLowerCase().split(/\s+/).filter(Boolean),h=$('#hits');if(!w.length){h.innerHTML='';return}
   const r=(window.SEARCH||[]).map(i=>{const t=i.t.toLowerCase(),x=i.x.toLowerCase();if(!w.every(k=>t.includes(k)||x.includes(k)))return null;return{i,s:w.reduce((a,k)=>a+(t.includes(k)?5:0)+1,0)}}).filter(Boolean).sort((a,b)=>b.s-a.s).slice(0,12);
   h.innerHTML=r.length?r.map(({i})=>{const p=Math.max(0,i.x.toLowerCase().indexOf(w[0])-40);return`<a href="${root}${i.u}"><strong>${esc(i.t)}</strong><br><span class="small">${esc(i.x.slice(p,p+130))}</span></a>`}).join(''):'<p>Nothing found. Try one simple word, such as OTP or hash.</p>'};$('#sq').oninput=go;$('#hits').onclick=e=>{if(e.target.closest('a'))dlg.close()};$('#sx').onclick=()=>dlg.close()}
 const links=$$('.toc a[href^="#"]');if(links.length&&'IntersectionObserver'in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id))}),{rootMargin:'-20% 0px -70%'});$$('.sec').forEach(s=>io.observe(s))}
 $$('video[data-cap]').forEach(captions);
 $$('[data-openlab]').forEach(b=>b.onclick=()=>{const c=b.closest('.labcard'),f=$('iframe',c);if(f){f.remove();b.textContent='Open the lab on this page'}else{const i=document.createElement('iframe');i.src=b.dataset.openlab;i.title='Virtual lab';c.append(i);b.textContent='Close the lab'}});
 paint();document.addEventListener('progress',paint)}
function paint(){const s=get();$$('[data-done]').forEach(e=>{const k=e.dataset.done,ok=k.startsWith('test')?(s.q['m'+k.slice(4)]||0)>=70:/[A-Z]$/.test(k)?(s.l[k]||{}).d:s.r[k];e.textContent=ok?'Done':'Not done';e.className=ok?'ok-t':'small'});
 $$('[data-score]').forEach(e=>{const l=s.l[e.dataset.score];e.textContent=l&&l.d?l.s+' / 100':'Not done'});
 $$('[data-pct]').forEach(e=>{const M=MODS[e.dataset.pct],n=M.ch.filter(c=>s.r[c]).length+M.labs.filter(k=>(s.l[k]||{}).d).length+((s.q['m'+e.dataset.pct]||0)>=70?1:0)+(s.p['m'+e.dataset.pct]?1:0),p=Math.round(n/(M.ch.length+M.labs.length+2)*100);if(e.tagName==='I')e.style.width=p+'%';else e.textContent=p+'%'});
 $$('[data-level]').forEach(e=>{const l=level(+e.dataset.level);e.textContent=l[1]+' (level '+l[0]+')'});$$('[data-mscore]').forEach(e=>e.textContent=moduleScore(+e.dataset.mscore)+'%');$$('[data-quizbest]').forEach(e=>e.textContent=(s.q['m'+e.dataset.quizbest]||0)+'%')}
window.CORE={$,$$,esc,get,save,draft,shuffle,quiz,sha256,lineChart,hbars,moduleScore,moduleDone,level};
document.addEventListener('DOMContentLoaded',shell);
})();
