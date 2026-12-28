import {make,tidy,norm} from './core.js';
import {say,hush,hasFrench,canSpeak} from './voice.js';
import {svg} from './toys.js';
import {react,cuddle,blinkers} from './play.js';
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const ic={say:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.7 5.8a9 9 0 0 1 0 12.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'};
const KEYS='é è ê ë à â ç î ï ô ù û œ'.split(' ');
const get=f=>fetch(new URL(f,import.meta.url)).then(r=>{if(!r.ok)throw Error(f);return r.json()});
let C,PIC={},dir='en',tab='check',seq=0;let mine=store.get('dico-words',[]);

// ---- the translator: a worker when the browser allows it, otherwise on this page
let wk,direct,mid=0;const asks=new Map(),prog={};
function engine(){if(wk||direct)return;
  try{wk=new Worker(new URL('./worker.js',import.meta.url),{type:'module'});
    wk.onmessage=({data:m})=>{watch();if(m.p!=null){prog[m.d]=m.p;paintWait();return}const a=asks.get(m.id);asks.delete(m.id);if(m.e)a?.no(Error(m.e));else a?.ok(m.r);watch()};
    wk.onerror=()=>{wk.terminate();wk=null;direct=import('./engine.js');for(const[id,a]of asks){asks.delete(id);ask(a.d,a.t,a.w).then(a.ok,a.no)}}}
  catch{direct=import('./engine.js')}}
// an iPad can stop the worker without a word. After a silence it starts again once, then the page says so
let dog,again=0;const SILENCE=25000;
function watch(){clearTimeout(dog);if(!asks.size){again=0;return}dog=setTimeout(()=>{if(!wk)return;wk.terminate();wk=null;
  if(again++){again=0;for(const[id,a]of asks){asks.delete(id);a.no(Error('silent'))}return}
  engine();if(wk){for(const[id,a]of asks)wk.postMessage({id,d:a.d,t:a.t,w:a.w});watch()}else for(const[id,a]of asks){asks.delete(id);ask(a.d,a.t,a.w).then(a.ok,a.no)}},SILENCE)}
function ask(d,t,w){engine();if(wk)return new Promise((ok,no)=>{const id=++mid;asks.set(id,{ok,no,d,t,w});wk.postMessage({id,d,t,w});watch()});
  return direct.then(E=>E.mt(d,t,w,p=>{prog[d]=p;paintWait()}))}
const mt=(d,t,w)=>ask(d,t,w);
function paintWait(){const b=$('.wait i');if(!b)return;const need=b.closest('.wait').dataset.need.split(' ');b.style.width=need.reduce((s,d)=>s+(prog[d]||0),0)/need.length*100+'%'}
const wait=need=>need.every(d=>prog[d]==1)?'<p class="said">Thinking…</p>':`<p class="said">Getting the translator. This happens once, about ${27*need.length} MB.</p><div class="wait" data-need="${need.join(' ')}"><i></i></div>`;

// ---- toys
const toy=(n,cls='')=>svg(n,cls);
// one row of thin ticks for a whole list: each tick is one word, and a colour picks out its rows
const KIND=[['m','masculine'],['f','feminine'],['v','verbs'],['x','other words']];
const bar=(ws,pick)=>{const n=KIND.map(([k,t])=>[k,t,ws.filter(w=>kc(w)==k).length]).filter(x=>x[2]);if(ws.length<4)return'';
  return`<div class="bar ${pick?'pick':''}" aria-hidden="true">${ws.map(w=>`<i class="${kc(w)} ${kc(w)==pick?'hit':''}"></i>`).join('')}</div><div class="row sift" role="group" aria-label="Show">${n.length>1?`<button data-k="" aria-pressed="${!pick}">All ${ws.length}</button>`+n.map(([k,t,c])=>`<button class="${k}" data-k="${k}" aria-pressed="${k==pick}">${c} ${t}</button>`).join(''):`<span style="padding-left:12px;color:var(--grey)">${ws.length} ${n[0][1]}</span>`}</div>`};
// ---- blocks
const NAME={m:'masculine',f:'feminine',v:'verb',x:'',o:''};
const tile=(w,k,i,o={})=>`<button class="t ${k.c} ${k.p?'p':''} ${o.join?'join':''} ${o.cls||''}" data-i="${i}" style="--n:${i}" ${o.lang===0?'':'lang="fr"'}><b>${esc(w)}</b><small lang="en">${o.label??[NAME[k.c],k.p?'more than one':''].filter(Boolean).join(', ')}</small></button>`;
// say each label once for a run of blocks with the same colour
function frTiles(F,K,cls=()=>''){return F.map((t,i)=>{const n=F[i+1],same=n&&K[i+1].c==K[i].c&&K[i+1].p==K[i].p;return tile(t.w.replace(/-$/,t.j?'-':''),K[i],i,{join:t.j,cls:cls(i),label:same?'':undefined})}).join('')}
const bare=s=>s.replace(/[.!?,;:]+$/,'').replace(/-$/,'');
const btnSay=(txt='Listen',cls='go')=>`<button class="btn ${cls} say">${ic.say}${txt}</button>`;
const noVoice=()=>canSpeak&&hasFrench()?'':'<p class="note">This device has no French voice yet. On an iPad, open Settings, then Accessibility, then the spoken content page, then Voices, and add French (Canada).</p>';

// the colour of a little word on its own
const FORM=f=>/^(le|un|mon|ton|son|ce|un autre)$/.test(f)?{c:'m'}:/^(la|une|ma|ta|sa|cette|une autre)$/.test(f)?{c:'f'}:/s$/.test(f)?{c:'x',p:1}:{c:'x'};
// ---- word view
const artOf=w=>w.l||'';
const oneOf=w=>{if(!/^(m|f|mf)$/.test(w.c)||!w.p)return'';return(w.c=='f'?'une ':'un ')+w.f};
const sayWord=w=>artOf(w)+w.f.replace(/ \.\.\. /g,' ');
function wordTiles(w){
  const a=artOf(w).trim(),j=/'$/.test(a);const g={m:'m',f:'f',mp:'m',fp:'f',mf:'m',a:'m',v:'v'}[w.c]||'x',p=w.c[1]=='p'?1:0;
  if(w.c=='x'&&/, /.test(w.f))return w.f.split(', ').map((f,i)=>tile(f,FORM(f),i)).join('');
  if(w.c=='mf'&&w.g!=w.f)return tile(sayWord(w),{c:'m'},0,{label:'for a boy or man, masculine'})+tile((w.v?"l'":'la ')+w.g,{c:'f'},1,{label:'for a girl or woman, feminine'});
  if(w.c=='mf')return w.v?tile(sayWord(w),{c:'x'},0,{label:'the same for everyone'}):tile('le '+w.f,{c:'m'},0,{label:'boy or man'})+tile('la '+w.f,{c:'f'},1,{label:'girl or woman'});
  if(w.c=='a')return w.g==w.f?tile(w.f,{c:'m'},0,{label:'masculine'})+tile(w.g,{c:'f'},1,{label:'feminine, the same word'}):tile(w.f,{c:'m'},0,{label:'with a masculine word'})+tile(w.g,{c:'f'},1,{label:'with a feminine word'});
  return(a?tile(a,{c:g,p},0,{join:j,label:''}):'')+tile(w.f,{c:g,p},1)}
const SAVED='<span>Saved<span class="where"> in Write and check</span></span>';
function wordView(w,form,d){
  const sib=C.same(w,d).slice(0,6),v=C.V.get(w.f),saved=mine.some(x=>x.id==w.i);
  const notes=[];
  if(form)notes.push(`You typed ${esc(form)}.`);
  if(w.v&&/^(m|f)$/.test(w.c)&&w.l)notes.push(`Before a vowel sound, the little word hides if it is masculine or feminine. So learn it as <b lang="fr">${esc(oneOf(w)||(w.c=='f'?'une ':'un ')+w.f)}</b>.`);
  if(w.b)notes.push(`Before a vowel sound, the masculine word becomes <b lang="fr">${esc(w.b)}</b>.`);
  if(w.a)notes.push(`In France, people say <b lang="fr">${esc(w.a)}</b>.`);
  if(w.c=='a'&&w.p&&w.g!=w.f)notes.push(`For more than one: <b lang="fr">${esc(w.p)}</b> and <b lang="fr">${esc(w.q)}</b>.`);
  $('#out').innerHTML=`<p class="said">${esc(w.e.slice(0,6).join(', '))}${w.h?` <span style="opacity:.75">(${esc(w.h)})</span>`:''}</p>
  <div class="sheet ${PIC[w.i]?'word':''}"><div><div class="tiles big">${wordTiles(w)}</div>
  ${w.s?`<p class="note" style="margin-top:14px">It sounds a bit like <b>${esc(w.s)}</b></p>`:''}
  ${notes.length?`<p class="note">${notes.join(' ')}</p>`:''}<div class="row put"><button class="btn" id="put"></button></div></div>
  ${PIC[w.i]?`<button class="pic" aria-label="Hear the word">${toy(PIC[w.i],'pop')}</button>`:''}</div>
  <div class="row act">${btnSay()}<button class="btn slow">Slowly</button><button class="btn keep" aria-pressed="${saved}">${saved?SAVED:'Save this word'}</button></div>${noVoice()}
  ${w.p&&/^(m|f)$/.test(w.c)?`<section><h2>More than one</h2><div class="tiles mini" id="pl">${tile('les '+w.p,{c:w.c,p:1},0,{label:''})}</div></section>`:''}
  ${sib.length?`<section><h2>${d=='en'?`Other French words for “${esc(w.e[0])}”`:'It can also mean'}</h2><ul class="more sheet list">${sib.map(x=>`<li><button data-id="${x.i}">${tag(x)}<span>${esc(x.e[0])}${x.h?', '+esc(x.h):''}</span></button></li>`).join('')}</ul></section>`:''}
  ${v?`<section><h2>Who does it, and when?</h2><div class="row" id="when">${[['now','Now'],['did','Already done'],['was','Was doing'],['will','Later']].map(([k,l],i)=>`<button class="btn" data-k="${k}" aria-pressed="${!i}">${l}</button>`).join('')}</div><div class="sheet verbs" id="vt"></div></section>`:''}
  ${w.x?`<section><h2>In a sentence</h2><ul class="more sheet list"><li><button data-s="${esc(w.x[0])}"><b lang="fr">${esc(w.x[0])}</b><span>${esc(w.x[1])}</span></button></li></ul></section>`:''}`;
  const o=$('#out');const full=[{t:sayWord(w),l:'fr'}];if((w.c=='a'||w.c=='mf')&&w.g&&w.g!=w.f)full.push({t:w.c=='mf'?(w.v?"l'":'la ')+w.g:w.g,l:'fr'});
  o.querySelector('.say').onclick=e=>say(full,{btn:e.currentTarget});o.querySelector('.slow').onclick=()=>say(full,{slow:1});const ty=o.querySelector('.pic');if(ty){cuddle(ty);ty.onclick=()=>{react(ty);say(full)}}
  const forms=w.c=='a'||w.c=='mf'||w.c=='x'&&/, /.test(w.f),pick0=forms?o.querySelector('.big .t b').textContent:sayWord(w);choose(pick0);$('#put').onclick=putIn;
  o.querySelectorAll('.big .t').forEach((t,i)=>t.onclick=()=>{const b=t.querySelector('b').textContent;choose(forms?b:sayWord(w));say([{t:i==0&&!forms&&w.l?sayWord(w):b,l:'fr'}])});
  const pl=$('#pl .t');if(pl)pl.onclick=()=>{choose('les '+w.p);say([{t:'les '+w.p,l:'fr'}])};
  o.querySelector('.keep').onclick=e=>{const has=mine.some(x=>x.id==w.i);mine=has?mine.filter(x=>x.id!=w.i):[{id:w.i},...mine];store.set('dico-words',mine);e.currentTarget.innerHTML=has?'Save this word':SAVED;saved_(has?'':w.i);e.currentTarget.setAttribute('aria-pressed',!has)};
  o.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>open(b.dataset.id));
  o.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{setDir('fr');setQ(b.dataset.s);go();up()});
  if(v){const show=k=>{$('#vt').innerHTML=v[k].map((f,i)=>{const x=i==2||i==5?f.replace(/^il(s?) /,(m,s)=>s?'ils, elles ':'il, elle, on '):f;const m=/^(j'|je |tu |il, elle, on |nous |vous |ils, elles )(.*)/.exec(x);return`<button lang="fr" data-f="${esc(f)}">${esc(m[1])}<b>${esc(m[2])}</b></button>`}).join('');
      document.querySelectorAll('#when button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==k));document.querySelectorAll('#vt button').forEach(b=>b.onclick=()=>{document.querySelectorAll('#vt button').forEach(x=>x.classList.toggle('picked',x==b));choose(b.dataset.f);say([{t:b.dataset.f,l:'fr'}])})};
    show('now');document.querySelectorAll('#when button').forEach(b=>b.onclick=()=>show(b.dataset.k))}}
const kc=w=>({m:'m',f:'f',mp:'m',fp:'f',mf:'x',v:'v'}[w.c]||'x');
const tag=w=>`<b class="tag ${kc(w)}" lang="fr">${esc(artOf(w)+w.f)}${w.v&&/^(m|f)$/.test(w.c)&&w.l?` (${w.c})`:''}</b>`;

// ---- sentence view
let cur=null;
async function sentence(q,n){
  const S=C.sents(q),o=$('#out');const quick=S.length==1&&await C.translate(dir,S[0],null);
  if(!quick){o.innerHTML=wait([dir]);paintWait()}
  try{const R=quick?[quick]:[];if(!quick)for(const s of S){R.push(await C.translate(dir,s,mt));if(n!=seq)return}
    if(n!=seq)return;sentView(R,0,S)}
  catch(e){if(n==seq)o.innerHTML='<p class="said">The translator did not load. Check the internet, then try again. Words still work.</p><button class="btn go" id="again">Try again</button>',$('#again').onclick=()=>go()}}
function sentView(R,at,S){
  const o=$('#out'),r=R[at];if(!r)return;cur=r;
  const nav=R.length>1?`<div class="row" style="margin-bottom:26px" id="ss">${R.map((x,i)=>`<button class="btn" aria-pressed="${i==at}">Sentence ${i+1}</button>`).join('')}</div>`:'';
  if(r.bad){o.innerHTML=nav+'<p class="said">The translator is not good at this one. Ask a grown-up, or say it in another way.</p>';bindS();return}
  const en=`<div class="tiles en" id="en">${r.E.map((t,i)=>tile(t.w,{c:'x'},i,{lang:0,label:''})).join('')}</div>`,fr=`<div class="tiles" id="fr">${frTiles(r.F,r.K,i=>r.odd?.includes(i)?'odd':'')}</div>`;
  const line=C.text(r.F),cast=castOf(r);
  o.innerHTML=nav+`${cast.length?`<div class="cast">${cast.map(([n,i])=>`<button data-at="${i}" aria-label="Hear ${esc(bare(r.F[i].w))}">${toy(n,'pop')}</button>`).join('')}</div>`:''}<div class="sheet">`+(dir=='en'?en+fr:`<div class="tiles big en" style="margin-bottom:28px" id="en">${r.E.map((t,i)=>tile(t.w,{c:'x'},i,{lang:0,label:''})).join('')}</div>`+fr)+
  `</div><div class="row act">${btnSay('Listen')}<button class="btn slow">Slowly</button>${dir=='en'?'<button class="btn mv">Watch the words move</button>':''}${r.F.length>2&&r.F.length<13?'<button class="btn mix">Mix it up</button>':''}${dir=='en'?'<button class="btn own">Write it myself</button>':''}</div>${noVoice()}
  ${r.odd?.length?'<p class="note">The block with a question mark is a word I am not sure about. Look it up.</p>':''}
  <div class="sheet lesson"><h2>What changes in French</h2><p id="ls"></p><div class="row">${btnSay('Play the lesson')}<div class="dots">${r.S.map((_,i)=>`<button aria-label="Step ${i+1}"></button>`).join('')}</div></div></div>`;
  const En=$('#en'),Fr=$('#fr');
  const lift=(es,fs)=>{En.querySelectorAll('.t').forEach((t,i)=>t.classList.toggle('up',es.includes(i)));Fr.querySelectorAll('.t').forEach((t,i)=>t.classList.toggle('up',fs.includes(i)));for(const x of[En,Fr])x.classList.toggle('dim',!!(es.length||fs.length))};
  const [b1,b2]=o.querySelectorAll('.say');b1.onclick=()=>{lift([],[]);say([{t:line,l:'fr'}],{btn:b1})};o.querySelector('.slow').onclick=()=>say([{t:line,l:'fr'}],{slow:1});
  let step=0;const show=(i,up=1)=>{step=i;const s=r.S[i];$('#ls').textContent=s.say;o.querySelectorAll('.dots button').forEach((d,j)=>j==i?d.setAttribute('aria-current','step'):d.removeAttribute('aria-current'));o.querySelectorAll('.dots button').forEach((d,j)=>d.classList.toggle('past',j<i));if(up)lift(r.L.filter(l=>s.on.includes(l[1])).map(l=>l[0]),s.on)};
  show(0,0);const one=i=>[{t:r.S[i].say,l:'en'},{t:r.S[i].fr,l:'fr'}];
  o.querySelectorAll('.dots button').forEach((d,i)=>d.onclick=()=>{show(i);say(one(i))});
  b2.onclick=async()=>{if(!canSpeak){show((step+1)%r.S.length);return}const L=r.S.flatMap((_,i)=>one(i));if(await say(L,{btn:b2,step:k=>k%2==0&&show(k/2)}))lift([],[])};
  Fr.querySelectorAll('.t').forEach((t,i)=>t.onclick=()=>{lift(r.L.filter(l=>l[1]==i).map(l=>l[0]),[i]);say([{t:bare(r.F[i].w).replace(/'$/,''),l:'fr'}]);peek(r.F[i].k)});
  En.querySelectorAll('.t').forEach((t,i)=>t.onclick=()=>{const f=r.L.filter(l=>l[0]==i).map(l=>l[1]).sort((a,b)=>a-b);lift([i],f);if(f.length)say([{t:f.map(j=>bare(r.F[j].w)).join(' ').replace(/' /g,"'"),l:'fr'}])});
  const mv=o.querySelector('.mv');if(mv){mv.onclick=()=>{lift([],[]);move(En,Fr,r,900)};move(En,Fr,r,520)}
  const ow=o.querySelector('.own');if(ow)ow.onclick=()=>{fresh(C.text(r.E),'');tabTo('check');toTopics();$('#cf').focus()};
  const mx=o.querySelector('.mix');if(mx)mx.onclick=()=>mix(r,R,at,S);
  o.querySelectorAll('.cast button').forEach(b=>{cuddle(b);b.onclick=()=>{react(b);Fr.querySelectorAll('.t')[b.dataset.at]?.click()}});
  bindS();
  function bindS(){document.querySelectorAll('#ss button').forEach((b,i)=>b.onclick=()=>{hush();sentView(R,i,S)})}}
// the toys that a sentence speaks of, at most three
function castOf(r){const s=' '+C.text(r.F).toLowerCase()+' ',L=[];const ip=r.F.findIndex(t=>/peluche/i.test(t.w));if(/en peluche/.test(s)&&ip>=0)L.push(['plush',ip]);const has=n=>L.some(x=>x[0]==n);
  r.F.forEach((t,i)=>{if(r.K[i].c=='v')return;const w=C.lookup(t.k,'fr')[0]?.w,n=w&&PIC[w.i];if(n&&!/^(x|v)$/.test(w.c)&&!has(n)&&!(has('plush')&&/^(plush|bunny|bear)$/.test(n)))L.push([n,i])});return L.slice(0,3)}
function peek(k){const x=C.lookup(k,'fr')[0];let p=$('#peek');if(!p){p=document.createElement('p');p.id='peek';p.className='note';$('#out .act').after(p)}
  p.innerHTML=x?`<button class="pill">${tag(x.w)} ${esc(x.w.e[0])}${x.l?`<i>, ${esc(x.l)}</i>`:''}. See the word</button>`:'';const b=p.querySelector('button');if(b)b.onclick=()=>open(x.w.i)}
// the French blocks start above their English partner, then hop to their own place
function move(En,Fr,r,ms){if(calm||!Fr.animate)return;const e=[...En.children].map(x=>x.getBoundingClientRect());
  [...Fr.children].forEach((t,i)=>{const l=r.L.find(l=>l[1]==i),b=t.getBoundingClientRect();const from=l&&e[l[0]];const x=from?from.left+from.width/2-b.left-b.width/2:0,y=from?from.top-b.top+8:-60;
    t.animate([{transform:`translate(${x}px,${y}px) scale(.6)`,opacity:0},{transform:`translate(${x}px,${y+14}px) scale(.8)`,opacity:1,offset:.25},{transform:`translate(${x*.35}px,-16px) scale(1.03)`,offset:.75},{transform:'none'}],{duration:ms*1.5,delay:i*ms*.16,easing:'cubic-bezier(.3,.7,.3,1)',fill:'backwards'})})}
// put the blocks back in order
function mix(r,R,at,S){hush();const o=$('#out'),n=r.F.length;let bag=r.F.map((_,i)=>i),put=[];do bag.sort(()=>Math.random()-.5);while(n>1&&bag.every((x,i)=>x==i));
  const T=(i,c='')=>tile(r.F[i].w.replace(/[.!?,]+$/,''),r.K[i],i,{label:'',cls:c});
  const draw=msg=>{const done=put.length==n;o.innerHTML=`<p class="said">${esc(C.text(r.E))}</p><div class="sheet"><div class="tiles slots ${done&&msg?'hop':''}">${put.map(i=>T(i)).join('')}</div><div class="tiles" id="bag">${bag.filter(i=>!put.includes(i)).map(i=>T(i)).join('')}</div></div><p class="said" style="margin-top:22px">${msg||'Tap the blocks in the French order.'}</p><div class="row"><button class="btn ${done?'go':''}" id="bk">${done?'See the lesson':'Stop'}</button></div>`;
    $('#bk').onclick=()=>sentView(R,at,S);
    o.querySelectorAll('#bag .t').forEach(t=>t.onclick=()=>{const i=+t.dataset.i,w=x=>bare(r.F[x].w).toLowerCase();if(w(i)==w(put.length)){const real=put.length;if(i!=real){const z=bag.indexOf(real),y=bag.indexOf(i);bag[z]=i;bag[y]=real}put.push(real);const end=put.length==n;draw(end?'Yes! That is the French order.':'');say([{t:end?C.text(r.F):bare(r.F[real].w).replace(/'$/,''),l:'fr'}])}
      else t.animate?.([{transform:'none'},{transform:'translateX(-8px)'},{transform:'translateX(8px)'},{transform:'none'}],{duration:260})});
    o.querySelectorAll('.slots .t').forEach(t=>t.onclick=()=>{if(put.length<n){put=put.slice(0,[...t.parentNode.children].indexOf(t));draw()}})};draw()}

// ---- look up
const mark=h=>history.replaceState(null,'',tab=='check'?'#check':h);
const narrow=()=>innerWidth<700;
function up(y=0,soft){if(tab=='check'&&narrow()){const e=$('#look .stage');y=y||e.getBoundingClientRect().top+scrollY-$('#fr-box').offsetHeight-14}scrollTo({top:y,behavior:soft&&!calm?'smooth':'auto'})}
// a sentence in the search box is kept when the child goes to a topic or a word
let held=null,from=null,spot={};
function hold(){const v=tidy($('#q').value);if(/\s/.test(v)&&!C.lookup(v,dir).length)held={q:v,d:dir}}
function trail(at){const b=$('#back'),t=at=='word'&&from&&(from=='mine'?['mine','','My words']:TOP.find(x=>x[0]==from));b.querySelector('span').textContent=t?'Back to '+t[2]:'All topics';b.onclick=()=>t?(from=='mine'?mineAll(spot.mine):topic(from,'',spot[from])):toTopics();
  const h=$('#held'),v=tidy($('#q').value);h.hidden=!held||held.q==v;if(held)h.querySelector('span').textContent='Back to “'+(held.q.length>44?held.q.slice(0,42).trim()+'…':held.q)+'”';
  const s=$('#strip');s.hidden=!(at=='topic'||t);if(!s.hidden){if(!s.innerHTML){s.innerHTML=TOP.map(([k,,n,p])=>`<button data-s="${k}">${toy(p)}<span>${n}</span></button>`).join('');s.onclick=e=>{const x=e.target.closest('button');if(!x)return;if(x.dataset.s==from&&at=='topic')return react(x);topic(x.dataset.s,'',x.dataset.s==from?spot[from]:0);react(x)}}
    s.querySelectorAll('button').forEach(x=>{const on=x.dataset.s==from;on?x.setAttribute('aria-current','true'):x.removeAttribute('aria-current');if(on)s.scrollTo({left:x.offsetLeft-s.clientWidth/2+x.offsetWidth/2,behavior:'auto'})})}}
function setDir(d){dir=d;document.querySelectorAll('.dir button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.d==d));$('.keys[data-for=q]').hidden=d!='fr';$('#q').lang=d}
function grow(t){t.style.height='auto';t.style.height=t.scrollHeight+'px'}
function setQ(v){const q=$('#q');q.value=v;grow(q);$('#qx').hidden=!v}
function open(id,t=null){hush();const w=C.get(id);if(!w)return;hold();if(t)spot[t]=scrollY;from=t;seq++;setQ(dir=='en'?w.e[0]:w.f);$('#sug').innerHTML='';wordView(w,'',dir);home(0);trail('word');mark('#w-'+id);up(0,!t)}
let timer;
function go(typing){const v=tidy($('#q').value),n=++seq;$('#qx').hidden=!$('#q').value;clearTimeout(timer);
  from=null;if(!v){$('#sug').innerHTML='';$('#out').innerHTML='';home(1);trail();return}
  home(0);trail();const many=/\s/.test(v);let hit=C.lookup(v,dir);
  if(!hit.length){const o=dir=='en'?'fr':'en',h2=many?[]:C.lookup(v,o);const g=C.guess(v);if(h2.length&&!C.suggest(v,dir,1).length||many&&g==o){setDir(o);hit=C.lookup(v,dir)}}
  const sg=C.suggest(v,dir).filter(s=>!hit.length||s.w!==hit[0].w);
  $('#sug').innerHTML=many&&!sg.length?'':sg.map(s=>`<button data-id="${s.w.i}">${PIC[s.w.i]?toy(PIC[s.w.i],'sm'):''}${esc(dir=='en'?(s.s||s.w.e[0]):s.w.f)} <i>${esc(dir=='en'?artOf(s.w)+s.w.f:s.w.e[0])}</i></button>`).join('');
  document.querySelectorAll('#sug button').forEach(b=>b.onclick=()=>open(b.dataset.id));
  if(hit.length){hush();const w=hit[0].w;wordView(w,hit[0].l&&dir=='fr'?`“${v}”, ${hit[0].l}`:'',dir);if(dir=='en')formOf(w,norm(v));return}
  if(many){timer=setTimeout(()=>sentence(v,n),typing?600:0);return}
  if(!typing||sg.every(s=>/^(close|sounds)/.test(s.l||''))){timer=setTimeout(()=>{if(n!=seq)return;$('#out').innerHTML=`<div class="pal" style="margin-bottom:22px">${pal('chick')}<p class="said">${sg.length?'Did you mean one of these words?':'I do not have this word in my list.'}</p></div><div id="far"></div>`;farWord(v,n)},typing?1000:0)}else{$('#out').innerHTML='';home(1)}}
// "went" opens the past, and "faster" shows plus rapide
function formOf(w,v){if(w.e.some(e=>norm(e)==v||norm(e)==v.replace(/^(the|a|an|to) /,'')))return;
  if(w.c=='v'&&!/(ing|s)$/.test(v))$('#when [data-k=did]')?.click();
  const m=w.c=='a'&&/(er|est)$/.exec(v);if(m){const how=m[1]=='er'?'plus '+w.f:'le plus '+w.f,b=/^(good|better|best)$/.test(v);if(b)return;const p=document.createElement('p');p.className='note';p.innerHTML=`For “${esc(v)}”, say <b lang="fr">${esc(how)}</b>.`;$('#out .put').before(p);choose(how)}}
// a word outside the list: the free translator on this device tries, and the page says so
async function farWord(v,n){const o=$('#far'),d=dir;if(!o)return;o.innerHTML=wait([d]);paintWait();
  try{const r=await C.translate(d,v,mt);if(n!=seq||!o.isConnected)return;const w=r.bad?'':C.text(d=='en'?r.F:r.E).replace(/[.!?]+\s*$/,'').trim();
    if(!w){o.innerHTML='<p>The translator does not know it either. Check the spelling, or try another word.</p>';return}
    if(norm(w)==norm(v)){o.innerHTML='<p>The translator gives the same word back. Some words are the same in both languages, but check the spelling and ask your teacher.</p>';return}
    let s=w.replace(/^./,c=>v[0]==v[0].toLowerCase()&&!/^(I|I'.*)$/.test(w.split(' ')[0])?c.toLowerCase():c),b=null;
    if(d=='en'){b=C.build(v,s);const k=b.K[0];if(/^[mf]$/.test(k?.c)&&!k.p&&!/^[hy]/i.test(s)){s=(/^[aeiouàâéèêëîïôûœ]/i.test(s)?"l'":k.c=='m'?'le ':'la ')+s;b=C.build(v,s)}}
    o.innerHTML=`<div class="sheet"><div class="tiles big">${b?frTiles(b.F,b.F.length>1?b.K.map(k=>k.c=='v'?{c:'x'}:k):b.K):tile(s,{c:'x'},0,{lang:0,label:''})}</div><p class="note" id="sure">The translator says this. It can be wrong, so ask your teacher.</p>${d=='en'?'<div class="row put"><button class="btn" id="put"></button></div>':''}</div>${d=='en'?`<div class="row act">${btnSay()}<button class="btn slow">Slowly</button></div>${noVoice()}`:''}`;
    if(d=='en'){choose(s);$('#put').onclick=putIn;const L=[{t:s,l:'fr'}];o.querySelectorAll('.t').forEach(x=>x.onclick=()=>say(L));o.querySelector('.say').onclick=e=>say(L,{btn:e.currentTarget});o.querySelector('.slow').onclick=()=>say(L,{slow:1})}
    // turn the answer back: another meaning is a warning
    try{const z=await C.translate(d=='en'?'fr':'en',s,mt);if(n!=seq||!o.isConnected||z.bad)return;const y=C.text(d=='en'?z.E:z.F).replace(/[.!?]+\s*$/,'').trim(),plain=x=>norm(x).replace(/^(the|a|an|to|le|la|les|l'|un|une) ?/,'').replace(/e?s$/,'');
      if(y)$('#sure').textContent=plain(y)==plain(v)?`The translator says this, and it turns back into “${v}”. It can still be wrong, so ask your teacher.`:`Be careful. This turns back into “${y.toLowerCase()}”, not “${v}”. Try another word, or ask your teacher.`}catch{}}
  catch{if(n==seq&&o.isConnected)o.innerHTML='<p class="said">The translator did not load. Check the internet, then try again.</p><button class="btn go">Try again</button>',o.querySelector('button').onclick=()=>farWord(v,n)}}
function home(on){const h=$('#home');h.hidden=!on;$('#back').hidden=!!on;if(!on||h.innerHTML)return;
  h.innerHTML=`<div class="tops" id="tops">${TOP.map(([k,,n,p])=>`<button data-t="${k}">${toy(p)}<span>${n}</span></button>`).join('')}</div>`;
  h.querySelectorAll('[data-t]').forEach(b=>first(b,()=>topic(b.dataset.t)));blinkers(h)}
const toTopics=()=>{hush();hold();setQ('');go();mark('#look');up()};
// a picture in a list plays its little move first, then the page opens
function first(b,then){let t;b.onclick=()=>{if(t)return;const n=seq,wait=react(b);t=setTimeout(()=>{t=0;if(n==seq&&b.isConnected)then()},wait?380:0)}}
function topic(t,pick='',y=0){hush();seq++;if(!pick){hold();setQ('');$('#sug').innerHTML=''}from=t;home(0);const all=C.W.filter(w=>w.t==t),ws=all.filter(w=>!pick||kc(w)==pick),A=ws.filter(w=>PIC[w.i]),B=ws.filter(w=>!PIC[w.i]);
  $('#out').innerHTML=`<h2>${TOP.find(x=>x[0]==t)[1]}</h2>${bar(all,pick)}${A.length?`<ul class="shelf">${A.map(w=>`<li><button data-id="${w.i}">${toy(PIC[w.i])}${tag(w)}<span>${esc(w.e[0])}</span></button></li>`).join('')}</ul>`:''}
  ${B.length?`<ul class="more sheet list cols">${B.map(w=>`<li><button data-id="${w.i}">${tag(w)}<span>${esc(w.e[0])}</span></button></li>`).join('')}</ul>`:''}`;
  document.querySelectorAll('#out [data-id]').forEach(b=>b.closest('.shelf')?first(b,()=>open(b.dataset.id,t)):b.onclick=()=>open(b.dataset.id,t));document.querySelectorAll('#out .sift button').forEach(b=>b.onclick=()=>{const y=scrollY;topic(t,b.dataset.k);scrollTo(0,y);$(`#out .sift [data-k="${b.dataset.k}"]`)?.focus({preventScroll:true})});
  trail('topic');mark('#t-'+t);if(!pick)up(y)}
const TOP=[['school','At school','School','pencil'],['people','Family and people','Family','family'],['animals','Animals','Animals','bunny'],['food','Food and drink','Food','apple'],['home','At home','Home','house'],['clothes','Clothes','Clothes','hat'],['colours','Colours and shapes','Colours','paint'],['time','Time and dates','Time','clock'],['nature','Weather and nature','Nature','sun'],['places','Places and travel','Places','bus'],['play','Sports and games','Games','soccer'],['body','The body','Body','smile'],['jobs','Jobs','Jobs','firefighter'],['ideas','Feelings and ideas','Feelings','heart'],['describe','Describing words','Describing','star'],['verbs','Action words','Actions','frog'],['small','Little words','Little words','blocks'],['phrases','Useful phrases','Phrases','bubble']];

// ---- check my work
let cseq=0,ctimer,tries=0,last='';
// asked: the child pressed the button. Then the keyboard goes away and the result comes into view, also when it is the same
const busy=on=>{$('#cout').classList.toggle('busy',on);const b=$('#chk');b.textContent=on?'Checking…':'Check my work'};
function showCheck(){const o=$('#cout'),how=calm?'auto':'smooth';if(narrow())return o.scrollIntoView({block:'start',behavior:how});
  const a=o.getBoundingClientRect(),room=Math.min(innerHeight,visualViewport?.height||innerHeight);o.scrollIntoView({block:a.height<room-150?'nearest':'start',behavior:how})}
async function runCheck(asked){asked=asked===true;clearTimeout(ctimer);if(asked)document.activeElement?.blur();const t0=Date.now(),en=tidy($('#ce').value),fr=tidy($('#cf').value),n=++cseq,o=$('#cout');keep();
  if(!fr){o.innerHTML='';busy(false);return}
  busy(true);
  if(!o.innerHTML||!(prog.en==1&&prog.fr==1)){o.innerHTML=wait(['en','fr']);paintWait()}
  try{const r=await C.check(en,fr,mt);if(asked)await new Promise(f=>setTimeout(f,Math.max(0,450-(Date.now()-t0))));if(n==cseq){busy(false);if(en!=last){tries=0;last=en}else if(r.H.length)tries++;checkView(r,en);o.classList.remove('fresh');void o.offsetWidth;o.classList.add('fresh');if(asked)showCheck()}}
  catch(e){if(n==cseq){busy(false);o.innerHTML='<p class="said">The checker did not load. Check the internet, then try again.</p><button class="btn go">Try again</button>';o.querySelector('button').onclick=()=>runCheck(true)}}}
function checkView(r,en){const o=$('#cout'),fixes=r.H.flatMap(h=>h.on),n=r.H.length;
  // a wrong little word keeps its own colour, so the clash can be seen
  r.H.forEach(h=>h.type=='gender'&&h.on.forEach(i=>r.K[i]=FORM(r.F[i].k)));
  const head=n?`${n} ${n==1?'thing':'things'} to look at. Tap a question mark.`:r.ok==2?'Yes! That is just how to say it.':r.ok==1?(en?'Your French says what you want to say.':'I see nothing to fix.'):'I am not sure about this one. Read what your French says. Is it what you want?';
  o.innerHTML=`<div class="pal" style="margin-bottom:22px">${pal(n?'owl':r.ok?'star':'chick')}<p class="said">${head}</p></div><div class="sheet"><div class="tiles ${n?'':'hop'}" id="mt">${frTiles(r.F,r.K,i=>fixes.includes(i)?'fix':'')}</div>
  ${r.really?`<p class="note" style="font-size:19px">Your French says: <b>${esc(r.really)}</b></p>`:''}</div>
  <div class="row act">${btnSay('Hear your French',n?'':'go')}${n&&tries>=3&&r.T&&!r.T.bad?'<button class="btn" id="ans">Show me one way to say it</button>':''}${!n&&en?'<button class="btn" id="les">See what changes in French</button>':''}</div><div id="hint"></div>`;
  o.querySelector('.say').onclick=e=>say([{t:C.text(r.F),l:'fr'}],{btn:e.currentTarget});
  const al=$('#ans'),le=$('#les');const toL=()=>{setDir('en');setQ(en);go();up()};if(al)al.onclick=toL;if(le)le.onclick=toL;
  const hint=k=>{const h=r.H[k];document.querySelectorAll('#mt .t').forEach((t,i)=>t.classList.toggle('up',h.on.includes(i)));
    $('#hint').innerHTML=`<div class="hint sheet"><p>${esc(h.say)}</p><div class="row">${h.find?`<button class="btn go" id="fd">Search “${esc(h.find)}”</button>`:''}${btnSay('Hear the hint','')}${n>1?`<button class="btn" id="nx">Next hint</button>`:''}</div><div class="found" id="fo"></div></div>`;
    $('#hint .say').onclick=e=>say([{t:h.say,l:'en'}],{btn:e.currentTarget});const nx=$('#nx');if(nx)nx.onclick=()=>hint((k+1)%n);
    const fd=$('#fd');if(fd)fd.onclick=()=>{const f=C.lookup(h.find,h.d).slice(0,5);$('#fo').innerHTML=f.map(x=>`<div class="row"><div class="tiles mini">${wordTiles(x.w)}</div><button class="pill" data-id="${x.w.i}">${esc(x.w.e[0])}${x.w.h?', '+esc(x.w.h):''}. See more</button></div>`).join('')||'<p>Not in my list. Ask your teacher for this one.</p>';
      $('#fo').querySelectorAll('.t').forEach(t=>t.onclick=()=>say([{t:t.querySelector('b').textContent,l:'fr'}]));$('#fo').querySelectorAll('.pill').forEach(b=>b.onclick=()=>open(b.dataset.id))}};
  document.querySelectorAll('#mt .t').forEach((t,i)=>t.onclick=()=>{const k=r.H.findIndex(h=>h.on.includes(i));if(k>=0)hint(k);else say([{t:bare(r.F[i].w).replace(/'$/,''),l:'fr'}])});
  if(n)hint(0)}

// ---- the child's sentence. It stays in place while the other side finds words.
const SAMPLE=["It's my stuffed bunny.","C'est ma étouffant lapin."];let stash=null,pick='';
const keep=()=>{store.set('dico-check',[$('#ce').value,$('#cf').value]);const e=$('#ce').value.trim(),f=$('#cf').value.trim();$('#eg').hidden=!!(e||f);$('#new').hidden=!(e||f);$('#chk').hidden=!f;$('#undo').hidden=!stash};
function fresh(e,f){const was=[$('#ce').value,$('#cf').value];if(was[1].trim()&&(was[0]!=e||was[1]!=f))stash=was;$('#ce').value=e;$('#cf').value=f;$('#cout').innerHTML='';cseq++;clearTimeout(ctimer);busy(false);caret=null;document.querySelectorAll('#check textarea').forEach(grow);keep()}
let caret=null;
function choose(t){pick=t.trim();const b=$('#put');if(b)b.innerHTML=`Put <b lang="fr">${esc(pick)}</b> in my sentence`}
// do not write a little word twice: after "mon", only "chien"; after "Mon chien", only "mange"
const LITTLE=/(^|[\s'])(le|la|les|un|une|des|du|au|aux|mon|ma|mes|ton|ta|tes|son|sa|ses|notre|nos|votre|vos|leur|leurs|ce|cet|cette|ces|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|quel|quelle|chaque|petit|petite|grand|grande|beau|belle|bon|bonne)\s*$|(^|\s)[ldLD]'$/i;
function fitIn(t,before){let m=/^(le |la |les |l'|un |une )(.+)/.exec(t);if(m)return LITTLE.test(before)?m[2]:t;
  m=/^(je |j'|tu |il |elle |on |nous |vous |ils |elles )(.+)/.exec(t);if(!m)return t;const p=m[1].trim(),b=before.trim();
  if(new RegExp(`(^|\\s)${p=="j'"?"j'|je":p}$`,'i').test(b))return m[2];return b&&/^(il|elle|on|ils|elles)$/.test(p)&&!/([.!?,;]|\s(et|mais|que|quand|si|car|ou))$/i.test(b)?m[2]:t}
function putIn(){if(!pick)return;if(tab!='check')tabTo('check');const t=$('#cf'),v=t.value,a=Math.min(caret?.[0]??v.length,v.length),z=Math.min(caret?.[1]??v.length,v.length);let b=v.slice(0,a),e=v.slice(z),w=fitIn(pick,b);
  if(/^[aeiouyhéèêàâîïôûœ]/i.test(w))b=b.replace(/(^|\s)(j)e\s*$/i,"$1$2'");if(!b.trim()||/[.!?]\s*$/.test(b))w=w[0].toUpperCase()+w.slice(1);if(b&&!/[\s'’]$/.test(b))b+=' ';if(e&&!/^[\s.,!?;:]/.test(e))e=' '+e;
  t.value=b+w+e;const c=(b+w).length;t.setSelectionRange(c,c);caret=[c,c];grow(t);t.dispatchEvent(new Event('input'));
  const x=$('#fr-box');x.classList.remove('got');void x.offsetWidth;x.classList.add('got');$('#told').textContent=`${w} is in your sentence.`;const y=$('#put');if(y){y.textContent='It is in your sentence';setTimeout(()=>y.isConnected&&choose(pick),1300)}}

// ---- my words
let cover=false;
const saved_=n=>{const ws=mine.map(x=>C.get(x.id)).filter(Boolean),o=$('#mw');
  o.innerHTML=`<h2>My words</h2>${ws.length?`<div class="row">${ws.slice(0,12).map(w=>`<button data-id="${w.i}" class="${w.i==n?'new':''}" aria-label="${esc(w.f)}, ${esc(w.e[0])}">${tag(w)}</button>`).join('')}</div><button class="btn" id="all">See all and practise</button>`:'<p>Press “Save this word” and the word waits here for your sentence.</p>'}`;
  o.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>open(b.dataset.id));const a=$('#all');if(a)a.onclick=()=>mineAll()};
// the whole list, where a child covers the French and tests themself
function mineAll(y=0){hush();seq++;hold();setQ('');$('#sug').innerHTML='';from='mine';home(0);$('#out').innerHTML='<h2>My words</h2><div id="mine"></div>';mineView();trail('topic');mark('#mine');up(y)}
function mineView(){const o=$('#mine'),ws=mine.map(x=>C.get(x.id)).filter(Boolean);
  o.innerHTML=ws.length?`<p class="said">${ws.length} ${ws.length==1?'word':'words'} saved on this device</p><button class="btn" id="cv" aria-pressed="${cover}">${cover?'Show the French':'Cover the French'}</button><div class="sheet words ${cover?'cover':''}">${ws.map(w=>`<div class="row">${PIC[w.i]?`<button class="hi" data-w="${w.i}" aria-label="Hear the word">${toy(PIC[w.i])}</button>`:''}<div class="tiles mini fr" data-w="${w.i}">${wordTiles(w)}</div><button class="pill" data-id="${w.i}">${esc(w.e[0])}</button><button class="btn" data-rm="${w.i}">Remove</button></div>`).join('')}</div>`
  :'<div class="pal" style="max-width:560px;margin-bottom:26px">'+pal('backpack')+'<div><p class="said" style="margin-bottom:6px">No words here yet.</p><p>Look up a word and press “Save this word”. Then cover the French and test yourself before a quiz.</p></div></div><button class="btn go" id="gl">Look up a word</button>';
  const g=$('#gl');if(g)g.onclick=toTopics;const c=$('#cv');if(c)c.onclick=()=>{cover=!cover;mineView()};
  o.querySelectorAll('.hi').forEach(b=>b.onclick=()=>{react(b);say([{t:sayWord(C.get(b.dataset.w)),l:'fr'}])});
  o.querySelectorAll('.fr').forEach(f=>f.onclick=()=>{f.style.filter='none';say([{t:sayWord(C.get(f.dataset.w)),l:'fr'}])});
  o.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>open(b.dataset.id,'mine'));
  o.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{mine=mine.filter(x=>x.id!=b.dataset.rm);store.set('dico-words',mine);mineView();saved_()})}

function tabTo(t){if(t!=tab)hush();tab=t;document.body.dataset.tab=t;$('#check').hidden=t!='check';document.querySelectorAll('nav button').forEach(b=>b.dataset.go==t?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  document.querySelectorAll('textarea').forEach(grow);if(C&&$('#q').value=='')home(1);if(t=='check'&&!$('#cout').innerHTML&&/[.!?]\s*$/.test($('#cf').value))runCheck()}
// ---- the helpers: owl, star, chick and backpack only play
const pal=n=>`<button class="hi pop" data-pal aria-label="Play with the ${n}">${toy(n)}</button>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-pal]');if(b)react(b)});
// ---- colour sets, kept on this device
const SETS=[['soft','Soft'],['bold','Bold'],['forest','Forest'],['sunset','Sunset'],['comic','Comic'],['night','Night']];
{const btn=$('#paint'),box=$('#sets'),root=document.documentElement,now=()=>root.dataset.set||'soft';
  box.innerHTML=SETS.map(([k,n])=>`<button data-k="${k}" aria-pressed="${k==now()}"><i data-set="${k}" aria-hidden="true"><b></b><b></b><b></b></i><span>${n}</span></button>`).join('');
  const shut=f=>{box.hidden=true;btn.setAttribute('aria-expanded','false');if(f)btn.focus()};
  btn.onclick=()=>{if(!box.hidden)return shut();box.hidden=false;btn.setAttribute('aria-expanded','true')};
  box.onclick=e=>{const b=e.target.closest('button');if(!b)return;root.dataset.set=b.dataset.k;store.set('dico-set',b.dataset.k);box.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x==b))};
  document.addEventListener('pointerdown',e=>{if(!box.hidden&&!e.target.closest('#sets,#paint'))shut()});
  document.addEventListener('keydown',e=>{if(e.key=='Escape'&&!box.hidden)shut(1)})}
// ---- start
document.querySelectorAll('.keys').forEach(k=>{k.innerHTML=KEYS.map(c=>`<button aria-label="Type ${c}">${c}</button>`).join('');k.onpointerdown=e=>e.preventDefault();k.onclick=e=>{const c=e.target.closest('button')?.textContent;if(!c)return;const t=$('#'+k.dataset.for);const a=t.selectionStart??t.value.length;t.setRangeText(c,a,t.selectionEnd??a,'end');t.dispatchEvent(new Event('input'))}});
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{if(b.dataset.go=='look'&&tab=='look')return toTopics();tabTo(b.dataset.go);history.replaceState(null,'','#'+b.dataset.go);scrollTo(0,0)});
document.querySelectorAll('.dir button').forEach(b=>b.onclick=()=>{const was=dir;setDir(b.dataset.d);if(was!=dir&&cur&&$('#fr')&&$('#q').value)setQ(C.text(dir=='fr'?cur.F:cur.E));go()});
$('#qx').onclick=()=>{hush();held=null;setQ('');go();$('#q').focus();mark('#look')};
$('#held').onclick=()=>{const h=held;setDir(h.d);setQ(h.q);go();up()};
let LES;
const start=async s=>{const[words,verbs,lexicon,lessons,pics]=await Promise.all(['words.json','verbs.json','lexicon.json','lessons.json','pics.json'].map(f=>get('./'+f)));LES=lessons;PIC=pics;
  $('#list').innerHTML=`<h2>Sentences that surprise people</h2><ul class="more">${LES.map(l=>`<li><button data-l="${l.id}">${esc(l.E.join(' '))}</button></li>`).join('')}</ul>`;
  document.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{setDir('en');setQ(LES.find(l=>l.id==b.dataset.l).E.join(' '));go();scrollTo(0,0)});C=make({words,verbs,lexicon,lessons});
  $('#q').oninput=()=>{grow($('#q'));mark('#look');go(1)};$('#q').onkeydown=e=>{if(e.key=='Enter'&&!e.shiftKey){e.preventDefault();go()}};
  for(const i of['#ce','#cf']){$(i).oninput=()=>{grow($(i));keep();clearTimeout(ctimer);const f=$('#cf').value.trim();if(!f){$('#cout').innerHTML='';cseq++;busy(false)}else if(/[.!?]$/.test(f)||$('#cout').innerHTML)ctimer=setTimeout(runCheck,/[.!?]$/.test(f)?900:1600)};$(i).onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();runCheck(true)}}}
  const c=s?.c||store.get('dico-check',['','']);if(c[0]!=SAMPLE[0]||c[1]!=SAMPLE[1]){$('#ce').value=c[0];$('#cf').value=c[1]}keep();
  $('#cf').onblur=()=>{caret=[$('#cf').selectionStart,$('#cf').selectionEnd]};$('#chk').onclick=()=>runCheck(true);$('#eg').onclick=()=>{fresh(...SAMPLE);runCheck(true)};$('#new').onclick=()=>{fresh('','');$('#ce').focus()};$('#undo').onclick=()=>{const u=stash;stash=null;fresh(...u);keep()};
  const h=decodeURIComponent(location.hash.slice(1));const typed=$('#q').value;
  if(typed){home(0);go()}else if(s?.q){setDir(s.d);setQ(s.q);go()}else if(h.startsWith('w-')&&C.get(h.slice(2)))open(h.slice(2));else if(h.startsWith('t-')&&TOP.some(t=>t[0]==h.slice(2)))topic(h.slice(2));
  else home(1)
  saved_();tabTo((s?.t||h)=='look'||!s?.t&&/^[wt]-/.test(h)?'look':'check');if(h=='mine'&&!s?.q&&!typed)mineAll();
  self.claude?.hot?.snapshot(()=>({q:$('#q').value,d:dir,t:tab,c:[$('#ce').value,$('#cf').value]}))};
// an iPad keeps the page open for days: when a child comes back to it, a newer version loads by itself. The sentence is kept
const V=new URL(import.meta.url).searchParams.get('v');let looked=0;
async function newer(){if(!V||document.hidden||Date.now()-looked<60000)return;looked=Date.now();try{const t=await(await fetch('./',{cache:'reload'})).text(),v=/app\.js\?v=(\d+)/.exec(t)?.[1];
  if(!v||+v<=+V||sessionStorage.getItem('dico-v')==v)return;sessionStorage.setItem('dico-v',v);await Promise.all(['core.js','voice.js','toys.js','play.js','engine.js','worker.js','words.json','verbs.json','lexicon.json','lessons.json','pics.json'].map(f=>fetch('./'+f,{cache:'reload'})));location.reload()}catch{}}
document.addEventListener('visibilitychange',newer);addEventListener('pageshow',newer);
const boot=s=>start(s).catch(()=>{$('#out').innerHTML='<p class="said">The dictionary did not load. Check the internet, then open the page again.</p>'});
const hot=self.claude?.hot;hot?.ready?hot.ready(boot):boot();
