// Runs the free Firefox translator (Bergamot, Mozilla, MPL-2.0) inside this device. Nothing is sent anywhere.
import create from './translator/bergamot.js';
const CFG='beam-size: 1\nnormalize: 1.0\nword-penalty: 0\ncpu-threads: 0\ngemm-precision: int8shiftAlphaAll\nskip-cost: true\nalignment: soft\nquiet: true\nquiet-translation: true\nmax-length-break: 128\nmini-batch-words: 1024\nworkspace: 128\nmax-length-factor: 2.0\n';
const PAIR={en:'enfr',fr:'fren'},SIZE={model:23.1e6,lex:2.5e6,vocab:.41e6,wasm:5.2e6};
let bg,svc;const M={};
const idb=()=>new Promise((r,x)=>{const q=indexedDB.open('dico',1);q.onupgradeneeded=()=>q.result.createObjectStore('f');q.onsuccess=()=>r(q.result);q.onerror=()=>x(q.error)});
async function kept(name){try{const d=await idb();return await new Promise(r=>{const q=d.transaction('f').objectStore('f').get(name);q.onsuccess=()=>r(q.result);q.onerror=()=>r()})}catch{}}
async function keep(name,b){try{const d=await idb();d.transaction('f','readwrite').objectStore('f').put(b,name)}catch{}}
async function file(name,got){
  let b=await kept(name);
  if(!b){const r=await fetch(new URL('./translator/'+name,import.meta.url));if(!r.ok)throw Error('file '+name+' '+r.status);
    const rd=r.body.getReader(),ps=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;ps.push(value);n+=value.length;got(value.length)}
    b=new Uint8Array(n);let o=0;for(const p of ps){b.set(p,o);o+=p.length}keep(name,b)}
  if(b[0]==0x1f&&b[1]==0x8b)b=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  return b}
const mem=(b,a)=>{const m=new bg.AlignedMemory(b.length,a);m.getByteArrayView().set(b);return m};
let boot;
export async function load(d,tell=()=>{}){
  if(M[d])return M[d];
  return M[d]=(async()=>{const p=PAIR[d];const total=SIZE.model+SIZE.lex+SIZE.vocab+(bg?0:SIZE.wasm);let n=0;const got=k=>{n+=k;tell(Math.min(.99,n/total),total)};
    boot=boot||(async()=>{bg=await create({wasmBinary:await file('bergamot.wasm',got)});svc=new bg.BlockingService({cacheSize:0})})();
    const[,m,l,v]=await Promise.all([boot,file('model.'+p+'.bin',got),file('lex.'+p+'.bin',got),file('vocab.'+p+'.bin',got)]);
    const vs=new bg.AlignedMemoryList();vs.push_back(mem(v,64));tell(1,total);
    return new bg.TranslationModel(CFG,mem(m,256),mem(l,64),vs,null)})().catch(e=>{delete M[d];boot=bg?boot:null;throw e})}
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'),un=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&amp;/g,'&');
function run(m,t,html){const i=new bg.VectorString();i.push_back(t);const o=new bg.VectorResponseOptions();o.push_back({alignment:html,html,qualityScores:false});const r=svc.translate(m,i,o);const s=r.get(0).getTranslatedText();i.delete();o.delete();r.delete();return s}
export async function mt(d,text,want,tell){const m=await load(d,tell);const plain=run(m,text,false);if(!want)return{text:plain};
  // tag each word, so the translator shows which word became which
  const h=run(m,text.split(' ').map((w,i)=>`<b id="${i}">${esc(w)}</b>`).join(' '),true);const toks=[];const re=/<b id="(\d+)">|<\/b>|([^<]+)/g;let c=-1,x;
  while((x=re.exec(h))){if(x[1]!=null)c=+x[1];else if(x[2]!=null)toks.push({t:un(x[2]),s:c});else c=-1}
  return{text:un(toks.map(t=>t.t).join('')).trim()||plain,toks,plain}}
