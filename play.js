// What a sticker does when a child taps it: a move that fits the thing, another face, and a few small drawn marks.
import {faceOf} from './toys.js';
const still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const T=(x=0,y=0,r=0,a=1,b=a)=>`translate(${x}%,${y}%) rotate(${r}deg) scale(${a},${b})`;
const O=T();
// each move: key frames and time. The feet stay on the ground: the origin is low.
const MOVES={
  hop:[[O,T(0,6,0,1.12,.84),T(0,-26,-4,.94,1.08),T(0,5,0,1.1,.88),T(0,-9,3,.98,1.03),O],760],
  jelly:[[O,T(0,4,0,1.16,.82),T(0,-3,0,.88,1.14),T(0,2,0,1.08,.93),T(0,-1,0,.97,1.03),O],700],
  sway:[[O,T(0,0,-11),T(0,0,9),T(0,0,-6),T(0,0,3),O],760],
  nod:[[O,T(0,3,7,1.03,.95),T(0,-2,-2),T(0,3,7,1.03,.95),O],640],
  drive:[[O,T(-7,0,-2,1.03,.97),T(150,0,2),{t:T(-150,0,2),at:.501},T(8,0,-2),O],1050],
  fly:[[O,T(-6,5,8),T(20,-30,-14),T(-10,-38,6),T(6,-10,-4),O],1150],
  float:[[O,T(-5,-14,-6),T(6,-30,6),T(-3,-14,-3),O],1300],
  swim:[[O,T(-16,-7,7),T(-26,3,-7),T(-8,8,-4),T(8,2,5),O],1150],
  roll:[[O,T(-14,-3,-90),T(-26,0,-180),T(-10,-10,-300),T(0,0,-360)],1000],
  spin:[[O,T(0,-10,120,1.06),T(0,-12,250,1.06),T(0,0,360)],800],
  beat:[[O,T(0,0,0,1.18),T(0,0,0,.96),T(0,0,0,1.22),O],760],
  ring:[[O,...[1,2,3,4,5,6].map(i=>T(i%2?3:-3,-4,i%2?9:-9)),O],620],
  snip:[[O,T(0,0,-16,.9,1),T(0,-6,8,1.08,1),T(0,0,-10,.9,1),O],560],
  open:[[O,T(-4,0,0,.62,1),T(0,0,0,1.06,1),O],620],
  slow:[[O,T(-8,0,0,1.14,.92),T(-14,0,0,.92,1.05),T(-22,0,0,1.14,.92),T(-10,0,0,1),O],1500]};
const FIT={hop:'bunny plush frog chick duck mouse dog fox sheep cat tiger panda monkey sock shoe boot egg',drive:'bus car truck train bike',fly:'plane bee butterfly ladybug bird owl',float:'balloon kite cloud moon bubble',swim:'fish whale boat turtle',roll:'ball soccer orange cookie',spin:'star sun flower umbrella pizza',beat:'heart',ring:'clock key',snip:'scissors',open:'door book gift backpack',slow:'snail'};
const fit=n=>Object.keys(FIT).find(k=>FIT[k].split(' ').includes(n));
const LOOKS=['joy','squee','wow','love','wink','shine','cool'];
const FIRST={rain:'puff',moon:'sleep',egg:'wow',chair:'cool',banana:'wink',heart:'love',star:'shine',fox:'cool',bed:'sleep'};
const MARK={joy:['note','spark'],squee:['line','line'],wow:['bang','line'],love:['heart','heart'],wink:['spark','spark'],shine:['spark','note'],cool:['spark','line'],sleep:['zed','zed'],puff:['line','sweat']};
const INK='#5a4742',M={
  heart:'<path d="M0 9C-15-2-8-12 0-5C8-12 15-2 0 9Z" fill="#ff8fa8"/>',spark:'<path d="M0-12Q2-2 12 0Q2 2 0 12Q-2 2-12 0Q-2-2 0-12Z" fill="#ffd97a"/>',
  note:'<path d="M-6 9V-9L8-12V6M-6 9a4.5 3.6 0 1 1-.1-.1M8 6a4.5 3.6 0 1 1-.1-.1" fill="#a9d8f6"/>',line:'<path d="M-9 8L-3-2M2 9L4-5M11 10L17 1" fill="none"/>',
  bang:'<path d="M0-12V3M0 10v.1" fill="none" stroke-width="6"/>',sweat:'<path d="M0-10Q9 2 0 8Q-9 2 0-10Z" fill="#a9d8f6"/>',zed:'<path d="M-7-7H7L-7 7H7" fill="none"/>'};
const count=new Map(),busy=new WeakMap();
// returns true when it moves, so a list can wait a moment before it opens the page
export function react(box){const el=box.matches?.('svg.toy')?box:box.querySelector('svg.toy');if(!el)return false;const n=el.dataset.n,k=count.get(n)||0;count.set(n,k+1);
  const start=LOOKS.indexOf(FIRST[n]),h=[...n].reduce((a,c)=>a+c.charCodeAt(0),0);const look=k==0&&FIRST[n]?FIRST[n]:LOOKS[((start<0?h:start)+k)%LOOKS.length];
  clearTimeout(busy.get(el));el.classList.add('on');const faces=el.querySelectorAll('.fc');faces.forEach(f=>f.innerHTML=faceOf(f.dataset.f,look));
  busy.set(el,setTimeout(()=>{el.classList.remove('on');faces.forEach(f=>f.innerHTML=faceOf(f.dataset.f))},1700));
  if(still()||!el.animate)return false;
  const own=fit(n),rest=['jelly','sway','hop','nod'],m=own&&k%3!=2?own:rest[(h+k)%4],[fr,ms]=MOVES[m];
  el.getAnimations().forEach(a=>a.id=='play'&&a.cancel());
  const a=el.animate(fr.map(f=>typeof f=='string'?{transform:f,transformOrigin:/roll|spin/.test(m)?'50% 50%':'50% 88%'}:{transform:f.t,offset:f.at,transformOrigin:'50% 88%'}),{duration:ms,easing:'cubic-bezier(.35,.1,.35,1)'});a.id='play';
  marks(el,look);return true}
function marks(el,look){el.querySelector('.fx')?.remove();const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('class','fx');g.innerHTML=MARK[look].map((k,i)=>`<g transform="translate(${i?20:182} ${i?34:20}) scale(1.5)"><g fill="none" stroke="#fff" stroke-width="9" stroke-linejoin="round" stroke-linecap="round">${M[k].replace(/fill="#[^"]*"/,'fill="#fff"')}</g><g stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${M[k]}</g></g>`).join('');
  el.append(g);[...g.children].forEach((c,i)=>{const t=c.getAttribute('transform');c.firstChild.parentNode.style.transformBox='view-box';c.animate([{opacity:0,translate:'0 16px'},{opacity:1,translate:'0 -3px',offset:.3},{opacity:1,translate:'0 0',offset:.75},{opacity:0,translate:'0 -8px'}],{duration:1150,delay:90+i*130,fill:'both',easing:'ease-out'})});
  setTimeout(()=>g.remove(),1500)}
// pull a big sticker about: it leans after the finger and springs back
export function cuddle(b){let id=null,x,y,el,dx=0,dy=0;const set=()=>{el.style.transform=`translate(${dx}px,${dy}px) rotate(${dx*.12}deg) scale(${1+Math.abs(dx)*.0016},${1-Math.abs(dx)*.0016+dy*-.001})`};
  b.addEventListener('pointerdown',e=>{if(e.button||still())return;id=e.pointerId;x=e.clientX;y=e.clientY;el=b.querySelector('svg.toy');dx=dy=0});
  b.addEventListener('pointermove',e=>{if(e.pointerId!==id||!el)return;const a=e.clientX-x,c=e.clientY-y;if(Math.hypot(a,c)<5&&!dx)return;if(!b.hasPointerCapture(id))b.setPointerCapture(id);const s=v=>Math.sign(v)*46*(1-Math.exp(-Math.abs(v)/70));dx=s(a);dy=s(c);set()});
  const end=e=>{if(e.pointerId!==id)return;id=null;if(!dx&&!dy)return;const t=(k)=>`translate(${dx*k}px,${dy*k}px) rotate(${dx*k*.12}deg)`;el.style.transform='';el.animate([1,-.45,.2,-.08,0].map(k=>({transform:t(k)})),{duration:620,easing:'ease-out'});dx=dy=0};
  b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end)}
// now and then one sticker in a list blinks
export function blinkers(box){if(still())return;setInterval(()=>{if(box.hidden||document.hidden||!box.offsetParent)return;const E=box.querySelectorAll('.ey');E[Math.random()*E.length|0]?.animate([{transform:'none'},{transform:'scaleY(.1)'},{transform:'none'}],{duration:190})},1900)}
