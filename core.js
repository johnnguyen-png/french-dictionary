// The dictionary's brain: search, word facts, sentence lessons and "Check my work".
// No page code here, so it can be tested on its own. The translator is passed in as mt(dir, text, withLinks).
export const strip=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/Œ/g,'Oe').replace(/æ/g,'ae');
export const tidy=s=>s.replace(/[’`´]/g,"'").replace(/\s+/g,' ').trim();
export const norm=s=>strip(tidy(s).toLowerCase()).replace(/[.!?,;:"«»()…]/g,' ').replace(/\s+/g,' ').trim();
const low=s=>tidy(s).toLowerCase().replace(/[.!?,;:"«»()…]/g,'').trim();
const IRR={went:'go',gone:'go',goes:'go',am:'be',is:'be',are:'be',was:'be',were:'be',been:'be',"i'm":'be',has:'have',had:'have',did:'do',done:'do',does:'do',made:'make',ate:'eat',eaten:'eat',drank:'drink',drunk:'drink',saw:'see',seen:'see',said:'say',told:'tell',took:'take',taken:'take',gave:'give',given:'give',came:'come',ran:'run',swam:'swim',sang:'sing',sung:'sing',wrote:'write',written:'write',spoke:'speak',spoken:'speak',bought:'buy',brought:'bring',caught:'catch',taught:'teach',thought:'think',found:'find',lost:'lose',won:'win',slept:'sleep',felt:'feel',left:'leave',kept:'keep',met:'meet',paid:'pay',sold:'sell',sent:'send',built:'build',broke:'break',broken:'break',chose:'choose',chosen:'choose',drew:'draw',drawn:'draw',drove:'drive',driven:'drive',fell:'fall',fallen:'fall',flew:'fly',flown:'fly',forgot:'forget',forgotten:'forget',grew:'grow',grown:'grow',knew:'know',known:'know',heard:'hear',held:'hold',hid:'hide',hidden:'hide',wore:'wear',worn:'wear',woke:'wake',threw:'throw',thrown:'throw',understood:'understand',became:'become',began:'begin',begun:'begin',got:'get',stood:'stand',sat:'sit',led:'lead',lent:'lend',died:'die',children:'child',men:'man',women:'woman',feet:'foot',teeth:'tooth',mice:'mouse',geese:'goose',people:'people',wolves:'wolf',leaves:'leaf',knives:'knife',shelves:'shelf',could:'can',bigger:'big',biggest:'big',better:'better',happier:'happy',happiest:'happy',wanna:'want',hers:'her',mine:'my',an:'a',taller:'tall',tallest:'tall'};
export function lemmas(w){
  w=w.replace(/'s$/,'').replace(/'(m|re|ve|ll|d)$/,'');const o=[w];const p=x=>{if(x&&x.length>1&&!o.includes(x))o.push(x)};
  if(IRR[w])p(IRR[w]);
  if(w.length>3){
    if(w.endsWith('ies'))p(w.slice(0,-3)+'y');
    if(/(s|x|z|ch|sh|o)es$/.test(w))p(w.slice(0,-2));
    if(w.endsWith('s')&&!w.endsWith('ss'))p(w.slice(0,-1));
    if(w.endsWith('ing')){const b=w.slice(0,-3);p(b);p(b+'e');if(/(.)\1$/.test(b))p(b.slice(0,-1));if(b.endsWith('y'))p(b.slice(0,-1)+'ie')}
    if(w.endsWith('ed')){const b=w.slice(0,-2);p(b);p(b+'e');if(/(.)\1$/.test(b))p(b.slice(0,-1));if(b.endsWith('i'))p(b.slice(0,-1)+'y')}
  }
  return o}
const NUM=['zéro','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize','dix-sept','dix-huit','dix-neuf'];
const TENS=['','','vingt','trente','quarante','cinquante','soixante','soixante','quatre-vingt','quatre-vingt'];
export function numFr(n){
  if(n<20)return NUM[n];
  if(n<100){const t=n/10|0,u=n%10,x=(t==7||t==9)?u+10:u;
    if(n==80)return'quatre-vingts';if(!x)return TENS[t];
    if(x==1&&t<8)return TENS[t]+' et un';if(n==71)return'soixante et onze';return TENS[t]+'-'+NUM[x]}
  if(n<1000){const h=n/100|0,r=n%100;return(h>1?NUM[h]+' ':'')+'cent'+(r?' '+numFr(r):h>1?'s':'')}
  if(n<1e6){const k=n/1000|0,r=n%1000;const a=k>1?numFr(k).replace(/(cent|vingt)s$/,'$1')+' ':'';return a+'mille'+(r?' '+numFr(r):'')}
  return''}
const EN1=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'],EN10=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
export const numEn=n=>n<20?EN1[n]:n<100?EN10[n/10|0]+(n%10?'-'+EN1[n%10]:''):n<1000?EN1[n/100|0]+' hundred'+(n%100?' '+numEn(n%100):''):numEn(n/1000|0)+' thousand'+(n%1000?' '+numEn(n%1000):'');
function dist(a,b,max){ // edit distance, two swapped letters count once
  if(Math.abs(a.length-b.length)>max)return 9;let pp=[],p=[...Array(b.length+1).keys()];
  for(let i=1;i<=a.length;i++){const c=[i];let m=i;for(let j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!=b[j-1]));if(i>1&&j>1&&a[i-1]==b[j-2]&&a[i-2]==b[j-1])c[j]=Math.min(c[j],pp[j-2]+1);m=Math.min(m,c[j])}if(m>max)return 9;pp=p;p=c}
  return p[b.length]}
const VOW=/^[aeiouyhàâäéèêëîïôöùûüœæ]/i,ASP=new Set(['haie','haies','hanche','hanches','hauteur','hauteurs','hoquet','hot-dog','hot-dogs','houmous','huard','huards','hamster','hérisson','hibou','homard','hamburger','haricot','hockey','héros','haut','haute','huit','hiboux','haricots','hamsters','onze','oui','yogourt','yaourt','yeux']);
const vowel=w=>VOW.test(w)&&!ASP.has(w);
// little words: gender and number they go with
const DET={le:'ms',la:'fs',un:'ms',une:'fs',mon:'ms',ma:'fs',ton:'ms',ta:'fs',son:'ms',sa:'fs',ce:'ms',cet:'ms',cette:'fs',du:'ms',au:'ms',"l'":'?s',les:'?p',des:'?p',mes:'?p',tes:'?p',ses:'?p',ces:'?p',nos:'?p',vos:'?p',leurs:'?p',aux:'?p',notre:'?s',votre:'?s',leur:'?s',chaque:'?s',quel:'ms',quelle:'fs',quels:'mp',quelles:'fp',deux:'?p',trois:'?p',quatre:'?p',plusieurs:'?p',quelques:'?p'};
const EN4={le:'the',la:'the',un:'a',une:'a',mon:'my',ma:'my',ton:'your',ta:'your',son:'his or her',sa:'his or her',ce:'this',cet:'this',cette:'this',du:'of the',au:'to the',quel:'which',quelle:'which'};
const SUBJ={je:0,"j'":0,tu:1,il:2,elle:2,on:2,nous:3,vous:4,ils:5,elles:5};
const BAGS=new Set('beau joli nouveau vieux jeune bon mauvais meilleur gentil grand gros petit long premier deuxième troisième dernier autre même prochain'.split(' '));
const BAD=/\b(sexy|baiser|bander|salope|putes?|putain|cul|merde|foutre|chattes?|bites?|nichons?)\b/i;
const BADEN=/\b(jerk(ing|s|ed)? off|fuck\w*|shit\w*|bitch\w*|piss\w*|porn\w*|whore\w*|blow ?jobs?|cocks?|dicks?|cunts?|horny)\b/i;
const g1={m:'masculine',f:'feminine'};
const q=s=>'“'+s+'”';

export function make({words,verbs,lexicon,lessons}){
  const W=words,byId=new Map(W.map(w=>[w.i,w])),V=new Map(verbs.map(v=>[v.f,v]));
  const push=(m,k,x)=>{if(!k)return;const a=m.get(k);if(!a)m.set(k,[x]);else if(!a.some(y=>y.w===x.w&&y.l===x.l))a.push(x)};
  // ---- indexes
  const EN=new Map(),FR=new Map(),NOUN=new Map(),ADJ=new Map(),VERB=new Map(),LEX=new Map(),FOLD=new Map();
  for(const s of lexicon){const[a,g]=s.split(' ');LEX.set(a,g||'');const f=strip(a);if(f!=a)push(FOLD,f,{w:a})}
  const PRN=['the “I” form','the “tu” form','the “he, she” form','the “we” form','the “vous” form','the “they” form'];
  for(const w of W){
    for(const e of w.e)push(EN,norm(e),{w});
    const fs=w.f.includes(', ')?[...w.f.split(', '),w.f]:[w.f];
    for(const f of fs)push(FR,norm(f),{w});
    if(w.a)push(FR,norm(w.a),{w,l:'the word used in France'});
    if('mf'.includes(w.c[0])&&/^(m|f|mf|mp|fp)$/.test(w.c)){
      const g=w.c=='mf'?'m':w.c[0];push(NOUN,w.f.toLowerCase(),{w,g:w.c=='mf'&&w.g==w.f?'?':g,n:w.c[1]=='p'?'p':'s'});
      if(w.p){push(FR,norm(w.p),{w,l:'more than one'});push(NOUN,w.p.toLowerCase(),{w,g:w.c=='mf'&&w.g==w.f?'?':g,n:w.p==w.f?'?':'p'})}
      if(w.g){push(FR,norm(w.g),{w,l:'for a girl or woman'});push(NOUN,w.g.toLowerCase(),{w,g:w.g==w.f?'?':'f',n:'s'});push(FR,norm(w.q),{w,l:'girls or women'});push(NOUN,w.q.toLowerCase(),{w,g:w.g==w.f?'?':'f',n:'p'})}}
    if(w.c=='a')for(const[k,g,n,l]of[['f','m','s'],['g','f','s','feminine'],['p','m','p','masculine, more than one'],['q','f','p','feminine, more than one'],['b','m','s','before a vowel']])if(w[k]){
      if(k!='f')push(FR,norm(w[k]),{w,l});
      const a=ADJ.get(w[k]);if(a){a.g+=g;a.n+=n;if(!a.ws.includes(w))a.ws.push(w)}else ADJ.set(w[k],{g,n,w,ws:[w]})}
    if(w.c=='v'){const v=V.get(w.f);if(!v)continue;
      const add=(f,l,p,t)=>{const bare=f.replace(/^(je|tu|il|nous|vous|ils) /,'').replace(/^j'/,'');push(FR,norm(f.replace('(e)','')),{w,l});if(t!='did'){push(FR,norm(bare),{w,l});
        const one=bare.replace(/^(me|te|se|nous|vous) |^(m|t|s)'/,'').replace(/-(toi|nous|vous)$/,'').toLowerCase();push(VERB,one,{w,p,t,l:t+p})}};
      for(const[t,T]of[['now','now'],['was','in the past, “was doing”'],['will','in the future']])v[t].forEach((f,i)=>add(f,PRN[i]+', '+T,i,t));
      v.ord.forEach((f,i)=>add(f,'to tell someone what to do',[1,3,4][i],'ord'));
      v.pp.forEach(f=>{push(FR,norm(f),{w,l:'the past form'});push(VERB,f,{w,p:-1,t:'pp',l:'pp'})});
      push(VERB,w.f.replace(/^(se |s')/,''),{w,p:-1,t:'inf',l:'inf'})}}
  const heads=[];
  for(const w of W){for(const e of w.e)heads.push({k:norm(e),w,d:'en',s:e});heads.push({k:norm(w.f),w,d:'fr',s:w.f})}
  // ---- search
  const ART={en:/^(the|a|an|to|some|my) (?=.)/,fr:/^(le |la |les |l'|un |une |des |du |mon |ma |mes )(?=.)/};
  function numWord(k,d){
    if(/^\d{1,6}$/.test(k))return+k;
    for(let n=0;n<=100;n++)if(d=='en'?norm(numEn(n))==k||norm(numEn(n)).replace('-',' ')==k||(n==100&&k=='hundred'):norm(numFr(n))==k)return n;
    return k=='thousand'||k=='mille'?1000:-1}
  function lookup(text,d){ // -> [{w,l}]
    let k=norm(text);if(!k)return[];
    const n=numWord(k,d);if(n>=0&&!(d=='fr'&&k=='un'))return[{w:numEntry(n)}];
    const I=d=='en'?EN:FR;let r=I.get(k)||[];
    const k2=k.replace(ART[d],'');if(k2!=k)r=r.length?r:I.get(k2)||[];
    if(d=='en'&&!r.length&&!k2.includes(' '))for(const l of lemmas(k2)){const x=EN.get(l);if(x){r=x;break}}
    // faster, happier, biggest: the describing word
    if(d=='en'&&!r.length&&/^[a-z]{3,}(er|est)$/.test(k2)){const b=k2.replace(/(er|est)$/,'');for(const l of[b,b+'e',b.replace(/(.)\1$/,'$1'),b.replace(/i$/,'y')]){const x=(EN.get(l)||[]).filter(y=>y.w.c=='a');if(x.length){r=x;break}}}
    if(d=='en'&&!r.length&&k2.includes(' '))for(const l of lemmas(k2.split(' ').pop())){const x=EN.get(k2.replace(/[^ ]+$/,l));if(x){r=x;break}}
    if(d=='fr'&&r.length>1){const t=low(text).replace(ART.fr,'');const ex=r.filter(x=>[x.w.f,x.w.p,x.w.g,x.w.q].some(f=>f&&f.toLowerCase()==t));r=[...ex,...r.filter(x=>!ex.includes(x))]}
    const seen=new Set();return r.filter(x=>!seen.has(x.w.i)&&seen.add(x.w.i))}
  function numEntry(n){return{i:'num-'+n,e:[n>999?n.toLocaleString('en-CA'):numEn(n)],h:String(n),f:numFr(n),c:'n',t:'time'}}
  const get=id=>id.startsWith('num-')?numEntry(+id.slice(4)):byId.get(id);
  function suggest(text,d,max=6){
    const k=norm(text).replace(ART[d],'');if(!k)return[];const out=[],seen=new Set();
    const add=(w,s,l)=>{if(!seen.has(w.i)&&out.length<max){seen.add(w.i);out.push({w,s,l})}};
    for(const x of lookup(text,d))add(x.w,'',x.l);
    if(d=='en'&&out.length&&/(er|est)$/.test(k)&&out.every(x=>x.w.c=='a'&&!x.w.e.some(e=>norm(e)==k)))return out;
    const hs=heads.filter(h=>h.d==d);
    for(const h of hs.filter(h=>h.k.startsWith(k)).sort((a,b)=>a.k.length-b.k.length))add(h.w,h.s);
    if(k.length>2)for(const h of hs)if(h.k.includes(' '+k))add(h.w,h.s);
    if(out.length<3&&k.length>3&&!k.includes(' '))for(const h of hs)if(snd(h.k,d)==snd(k,d)&&dist(k,h.k,2)<3)add(h.w,h.s,'close to what you typed');
    if(out.length<3&&k.length>3&&!k.includes(' ')){const m=k.length>6?2:1;
      for(const h of hs.map(h=>[dist(k,h.k,m),h]).filter(x=>x[0]<=m).sort((a,b)=>a[0]-b[0]))add(h[1].w,h[1].s,'close to what you typed')}
    if(out.length<3&&k.length>3&&!k.includes(' ')){const p=snd(k,d);for(const h of hs)if(snd(h.k,d)==p||(p.length>5&&dist(p,snd(h.k,d),1)<2))add(h.w,h.s,'sounds like what you typed')}
    return out}
  // rough sound of a spelling, so "bibliotek" still finds the library
  const snd=(k,d)=>k.replace(/ph/g,'f').replace(/qu?/g,'k').replace(/c(?=[eiy])/g,'s').replace(/c(?!h)/g,'k').replace(/eau|au/g,'o').replace(/ai|ei/g,'e').replace(/ie/g,'i').replace(/y/g,'i').replace(/([^c])h/g,'$1').replace(/^h/,'').replace(/(.)\1/g,'$1').replace(d=='fr'?/(e?s|e|t|x)$/:/e$/,'');
  const same=(w,d)=>d=='fr'?W.filter(x=>x!==w&&x.f==w.f):W.filter(x=>x!==w&&x.e.some(e=>w.e.includes(e)));
  // which language is this?
  const EFW=new Set("the a an i i'm it's is are am was were my your his her our their to of and in on at for with this that he she we they you it do does did don't can can't will want have has like what where when why how who not no yes please there some".split(' '));
  const FFW=new Set("le la les un une des je j' tu il elle on nous vous ils elles est suis es sont sommes et dans sur pour avec mon ma mes ton ta tes son sa ses ce cette ces c'est de du au aux ne pas que qui où quand pourquoi comment ai as avons avez ont très mais à y en".split(' '));
  function guess(text){let e=0,f=0;for(const w of low(text).split(' ')){if(EFW.has(w))e+=2;else if(EN.has(w)||lemmas(w).some(l=>EN.has(l)))e+=1;
      const t=/^([jldnmtsc]|qu)'/.exec(w)?2:0;f+=t;const b=w.replace(/^([jldnmtsc]|qu)'/,'');if(FFW.has(w))f+=2;else if(LEX.has(b)&&b.length>1)f+=1;if(/[àâçéèêëîïôùûœ]/.test(w))f+=2}
    return e==f?'':e>f?'en':'fr'}
  // ---- tokens
  const KEEP=/^(aujourd'hui|quelqu'un|d'accord|d'abord|d'habitude)$/i;
  function frToks(t){const o=[];
    for(let p of tidy(t).replace(/ ([?!;:»])/g,'$1').split(' ')){
      const core=p.replace(/[.!?,;:"«»()…]/g,'');
      if(!KEEP.test(core)){const m=/^([«"(]?(?:[cdjlmnst]|qu|jusqu|lorsqu|puisqu)')(.+)$/i.exec(p);if(m){o.push({w:m[1],j:1});p=m[2]}
        const c=p.replace(/[.!?,;:"«»()…]/g,'').toLowerCase(),h=/^(.+?)-(je|tu|il|elle|on|nous|vous|ils|elles|ce|toi|moi|le|la|les|t-il|t-elle|t-on)([.!?,]*)$/i.exec(p);
        if(h&&!LEX.has(c)&&!FR.has(norm(c))){o.push({w:h[1]+'-',j:1});p=h[2]+h[3]}}
      o.push({w:p})}
    for(const x of o){x.k=x.w.toLowerCase().replace(/[.!?,;:"«»()…]/g,'').replace(/-$/,'');if(x.k.includes('oe')&&LEX.has(x.k.replace('oe','œ')))x.k=x.k.replace('oe','œ')}
    return o.filter(x=>x.k)}
  const enToks=t=>tidy(t).split(' ').filter(Boolean).map(w=>({w,k:w.toLowerCase().replace(/[.!?,;:"()…]/g,'')}));
  const text=ts=>ts.map(t=>t.w+(t.j?'':' ')).join('').trim();
  const isVerb=k=>VERB.get(k)||[];
  function nounOf(k){const a=NOUN.get(k);if(a)return a[0].g=='?'?{g:'?',n:a[0].n,w:a[0].w}:a.length>1&&new Set(a.map(x=>x.g)).size>1?{g:'?',n:'?',w:a[0].w}:a[0];
    const s=k.replace(/s$/,'');const g=LEX.get(k);if(g)return{g,n:/[sxz]$/.test(k)?'?':'s'};
    if(s!=k&&LEX.get(s))return{g:LEX.get(s),n:'p'};if(/aux$/.test(k)&&LEX.get(k.replace(/aux$/,'al')))return{g:LEX.get(k.replace(/aux$/,'al')),n:'p'};return null}
  // groups: little word + describing words + noun
  function groups(ts){const o=[];
    for(let i=0;i<ts.length;i++){const d=DET[ts[i].k];if(!d||ts[i].k=='un'&&ts[i+1]?.k=='peu')continue;
      if(['le','la','les',"l'"].includes(ts[i].k)&&i&&(ts[i-1].k in SUBJ||ts[i-1].k=='ne'||ts[i-1].k=="n'")&&isVerb(ts[i+1]?.k||'').length)continue;
      const pre=[];let j=i+1,n=null;
      for(;j<ts.length&&j<i+4;j++){const k=ts[j].k;if(k in DET&&!/^(deux|trois|quatre)$/.test(k)||k in SUBJ)break;
        if(k=='est'&&ts[i].k!="l'")break;
        if(/^(deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|vingt|\d+)$/.test(k)&&ts[i].k in DET&&DET[ts[i].k][1]=='p'&&ts[j+1])continue;
        const N=nounOf(k),A=ADJ.get(k);
        if(A&&!(NOUN.has(k)&&!(ts[j+1]&&nounOf(ts[j+1].k)))){pre.push(j);continue}
        if(N){ // a second noun right after an unknown describing word?
          n=N;break}
        if(LEX.has(k)&&ts[j+1]&&NOUN.has(ts[j+1].k)&&!isVerb(k).some(v=>v.p>=0)){pre.push(j);continue}
        break}
      if(!n){if(pre.length&&nounOf(ts[pre[pre.length-1]].k)){j=pre.pop();n=nounOf(ts[j].k)}else continue}
      // a word such as "étouffant" can be listed as a noun; prefer the dictionary noun next to it
      if(!NOUN.has(ts[j].k)&&ts[j+1]&&NOUN.has(ts[j+1].k)&&!(ts[j+1].k in DET)&&!isVerb(ts[j+1].k).some(v=>v.p>=0)){pre.push(j);j++;n=nounOf(ts[j].k)}
      if(ts[j+1]?.k=='en'&&ts[j+2]?.k=='peluche'){}
      const post=[];let m=j+1;while(ts[m]&&(ADJ.has(ts[m].k)||(['et','très','trop','bien'].includes(ts[m].k)&&ADJ.has(ts[m+1]?.k)))){if(ADJ.has(ts[m].k))post.push(m);m++}
      const far=[];if(['est','sont','était','étaient','sera'].includes(ts[m]?.k)&&!post.length||['est','sont','était','étaient'].includes(ts[m]?.k)){let z=m+1;while(['très','trop','bien','un','peu','aussi','toujours'].includes(ts[z]?.k))z++;
        if(ADJ.has(ts[z]?.k)&&!(ts[z-1].k=='un')){far.push(z);if(ts[z+1]?.k=='et'){let y=z+2;while(['très','trop'].includes(ts[y]?.k))y++;if(ADJ.has(ts[y]?.k))far.push(y)}}}
      const H=o[o.length-1];if(far.length&&H&&(/^(de|d')$/.test(ts[i-1]?.k)&&H.noun==i-2||/^(du|des)$/.test(ts[i].k)&&H.noun==i-1)&&!H.far.length)H.far.push(...far.splice(0));if(far.length&&H&&/^(et|ou)$/.test(ts[i-1]?.k)&&H.noun==i-2&&/^(sont|étaient)$/.test(ts[m]?.k))far.length=0; // “la mère de mon ami est ...”: the mother decides
      let g=n.g=='?'?(d[0]=='?'?'?':d[0]):n.g,num=d[1]=='p'?'p':n.n=='p'?'p':'s';
      if(n.g=='?'&&/^(mon|ton|son)$/.test(ts[i].k)&&vowel(ts[i+1].k))g='?';
      o.push({det:i,noun:j,pre,post,far,g,ng:n.g,n:num,nn:n.n,w:n.w})}
    return o}
  // kind of each French word, for the coloured boxes
  function kinds(ts){const K=ts.map(()=>'');const P=ts.map(()=>0);
    for(const G of groups(ts))for(const i of[G.det,...G.pre,G.noun,...G.post,...G.far]){if(ts[i].k=='les'||ts[i].k=="l'"||DET[ts[i].k]||i==G.noun||1)K[i]=G.g=='?'?'o':G.g;P[i]=G.n=='p'?1:0}
    ts.forEach((t,i)=>{if(K[i])return;
      const v=isVerb(t.k),prev=ts[i-1]?.k,pp=ts[i-2]?.k;
      if(['en'].includes(t.k)&&ts[i+1]?.k=='peluche'){K[i]=K[i+1]='x';return}
      if(v.length&&!(t.k in SUBJ)&&t.k!='en'){if(v.some(x=>x.p>=0)||prev in SUBJ||/^(ai|as|a|avons|avez|ont|suis|es|est|sommes|êtes|sont|veux|peux|dois|aime|vais|va|allons|pas|à|de|d'|pour)$/.test(prev||'')||pp in SUBJ){if(!(ADJ.has(t.k)&&/^(est|suis|es|sont|sommes|très)$/.test(prev||'')&&!['allé','venu','parti'].includes(t.k))){K[i]='v';return}}}
      if(v.length&&/-$/.test(t.w)&&ts[i+1]?.k in SUBJ){K[i]='v';return}
      const N=nounOf(t.k);if(N&&'mf'.includes(N.g)&&!ADJ.has(t.k)&&t.k.length>2&&!FFW.has(t.k)&&(NOUN.has(t.k))){K[i]=N.g;P[i]=N.n=='p'?1:0}});
    return ts.map((t,i)=>({c:K[i]||'x',p:P[i]}))}
  // ---- which English word goes with which French word
  const headsOf=k=>{const s=new Set();for(const x of FR.get(norm(k))||[])for(const e of x.w.e)for(const p of e.toLowerCase().split(' '))s.add(p);return s};
  const SMALL={je:['i',"i'm","i've"],"j'":['i',"i'm","i've"],me:['me','my'],"m'":['me'],"t'":['you'],te:['you'],tu:['you',"you're"],il:['he','it',"it's","he's"],elle:['she','it',"she's"],on:['we'],nous:['we','us'],vous:['you'],ils:['they'],elles:['they'],"l'":['the','it'],le:['the'],la:['the'],les:['the'],un:['a','an','one'],une:['a','an','one'],des:['some'],lui:['him','her','to'],ne:['not',"don't","doesn't","isn't","can't"],"n'":['not',"don't","doesn't","isn't","can't"],pas:['not',"don't","doesn't","isn't","can't"],mon:['my'],ma:['my'],mes:['my'],ton:['your'],ta:['your'],tes:['your'],son:['his','her','its'],sa:['his','her','its'],ses:['his','her','its'],est:['is',"it's","he's","she's"],suis:['am',"i'm"],ai:['have','am',"i'm"],a:['has','is'],"c'":['it','this','that',"it's","that's"],et:['and'],à:['to','at','in'],au:['to','the','at','in'],aux:['to','the'],du:['of','the','some'],de:['of','from',"'s"],"d'":['of','from'],dans:['in','into'],en:['in'],y:['there'],ce:['this','that'],cette:['this','that'],ces:['these','those'],que:['that','than'],"qu'":['that','than'],qui:['who','that']};
  function links(E,F,mtl){const L=[];const used=new Set();
    F.forEach((f,j)=>{const S=new Set(SMALL[f.k]||[]);const H=f.k.length>2||!SMALL[f.k]?headsOf(f.k):new Set();
      let best=-1,bs=9;E.forEach((e,i)=>{const ls=lemmas(e.k);if(!(S.has(e.k)||ls.some(l=>H.has(l)&&!(EFW.has(l)&&!S.has(l)))))return;
        const s=Math.abs(i/E.length-j/F.length)+(used.has(i)&&!SMALL[f.k]?.4:0)+(mtl&&mtl.some(([a,b])=>a==i&&b==j)?-.6:0);if(s<bs){bs=s;best=i}});
      if(best>=0&&bs<.75){L.push([best,j]);used.add(best)}});
    if(mtl)for(const[a,b]of mtl)if(!L.some(x=>x[1]==b)&&a<E.length&&b<F.length)L.push([a,b]);
    E.forEach((e,i)=>{if(!L.some(x=>x[0]==i)&&mtl){const m=mtl.find(x=>x[0]==i);if(m)L.push(m)}});
    return L}
  // ---- the translator, with school fixes around it
  const BOOK={en:new Map(),fr:new Map()};
  const book=(e,f,lesson)=>{e=e.replace(/ \(said by .*\)$/,'');for(const[d,a,b]of[['en',e,f],['fr',f,e]]){const k=norm(a);if(!BOOK[d].has(k)||lesson)BOOK[d].set(k,{t:b,lesson})}};
  for(const w of W){if(w.x)book(w.x[1],w.x[0]);if(w.c=='p'&&!/\.\.\./.test(w.f)&&/ /.test(w.f))for(const e of w.e)if(/ /.test(e))book(e[0].toUpperCase()+e.slice(1),w.f[0].toUpperCase()+w.f.slice(1))}
  for(const l of lessons)book(text(l.E.map(w=>({w}))),l.F.reduce((s,w)=>s+w+(w.endsWith("'")?'':' '),'').trim(),l);
  const TOY='(bunny|rabbit|bear|dog|puppy|cat|kitten|animal|animals|toy|toys|elephant|lion|tiger|monkey|unicorn|dinosaur|penguin|fox|horse|dragon|bunnies|bears|dogs|cats|turtle|owl|pig|duck|frog|whale|shark)';
  // the words kids really say, put in words the translator knows. What it gives back is tidied in KIDF.
  const KID=[[/\bgonna\b/gi,'going to'],[/\bwanna\b/gi,'want to'],[/\bgotta\b/gi,'have to'],[/\b(?:have|'ve) have to\b/gi,'have to'],[/\bgimme\b/gi,'give me'],[/\blemme\b/gi,'let me'],[/\bI dunno\b/gi,"I don't know"],[/\bdunno\b/gi,"don't know"],[/\b(?:kinda|sorta)\b/gi,'a bit'],[/\bcuz\b/gi,'because'],[/\bya\b/gi,'you'],[/\blotsa\b/gi,'lots of'],[/\bain't\b/gi,'is not'],
    [/\b(?:grampa|gramps|granddad|grandad)\b/gi,'grandpa'],[/\b(?:gramma|granny|nana|nan|gran)\b/gi,'grandma'],[/\b(?:mommy|mummy|momma|mama)\b/gi,'mom'],[/\bdada\b/gi,'dad'],[/\b(?:auntie|aunty)\b/gi,'aunt'],[/\bmy bro\b/gi,'my brother'],[/\bmy sis\b/gi,'my sister'],[/\b(?:bestie|bff)\b/gi,'best friend'],[/\b(?:besties|bffs)\b/gi,'best friends'],[/\b(?:buddy|pal)\b/gi,'friend'],[/\b(?:buddies|pals)\b/gi,'friends'],[/\bsibling\b/gi,'brother or sister'],[/\bcop\b/gi,'police officer'],[/\bcops\b/gi,'police officers'],
    [/\b(?:doggy|doggie)\b/gi,'dog'],[/\bdoggies\b/gi,'dogs'],[/\bkitty\b/gi,'cat'],[/\bkitties\b/gi,'cats'],[/\bbirdie\b/gi,'little bird'],[/\bbirdies\b/gi,'little birds'],[/\bdino\b/gi,'dinosaur'],[/\bdinos\b/gi,'dinosaurs'],[/\bcritter\b/gi,'little animal'],[/\bpiggy\b(?! bank)/gi,'pig'],[/\bhorsey\b/gi,'horse'],[/\bfroggy\b/gi,'frog'],[/\bducky\b/gi,'duck'],
    [/\b(?:yucky|icky|gross)\b/gi,'disgusting'],[/\b(?:yummy|yum)\b/gi,'delicious'],[/\b(?:humongous|ginormous)\b/gi,'gigantic'],[/\b(?:teeny|teensy|itty-bitty|teeny-tiny)\b/gi,'tiny'],[/\b(?:silly|goofy)(?= \w)/gi,'funny'],[/\b(?:silly|goofy)\b/gi,'funny'],[/\bmad(?! scien| about| hatter)\b/gi,'angry'],[/\bcomfy\b/gi,'comfortable'],[/\bcranky\b/gi,'grumpy'],[/\bhangry\b/gi,'hungry and angry'],[/\bpooped(?= out| after| from)/gi,'tired'],[/\bfreezing\b(?= *[.!]|$)/gi,'very cold'],[/\bsuper-duper\b/gi,'super'],[/\bneato\b/gi,'great'],[/\bepic\b/gi,'awesome'],
    [/\b(?:pjs|pj's|jammies)\b/gi,'pyjamas'],[/\bmitts\b/gi,'mittens'],[/\b(my|your|his|her|our|their|new|red|blue|dirty|old) runners\b/gi,'$1 sneakers'],[/\bblankie\b/gi,'blanket'],[/\b(?:knapsack|bookbag)\b/gi,'backpack'],[/\bcubby\b/gi,'locker'],[/\bpencil crayon\b/gi,'coloured pencil'],[/\bpencil crayons\b/gi,'coloured pencils'],[/\bundies\b/gi,'underwear'],[/\bsweatshirt\b/gi,'hoodie'],
    [/\b(my|your|his|her|the|a|our|new) cell\b(?! phone| in)/gi,'$1 cell phone'],[/\b(?:mac and cheese|mac & cheese|macaroni and cheese|kraft dinner)\b/gi,'macaroni'],[/\b(want|drink|drank|like|love|some|have|had|of|my|the|buy|bought) pop(?= *[.,!?]|$| and| with| at| for)/gi,'$1 soft drink'],[/\b(?:popsicle|freezie|ice pop)\b/gi,'lollipop'],[/\b(?:popsicles|freezies|ice pops)\b/gi,'lollipops'],[/\bveggies\b/gi,'vegetables'],[/\bveggie\b/gi,'vegetable'],[/\bbrekkie\b/gi,'breakfast'],[/\b(had|got|ordered|get|order|want|ate|eat|have) take-?out\b/gi,'$1 takeaway food'],[/\bdonut holes?\b|\btimbits?\b/gi,'little donuts'],
    [/\b(?:slumber party|sleepover)\b/gi,'pyjama party'],[/\bjungle gym\b/gi,'monkey bars'],[/\btrick[- ]or[- ]treat(?:ing)?\b/gi,'to the Halloween party'],[/\bmy tummy hurts\b/gi,'I have a stomach ache'],[/\btummy\b/gi,'stomach'],[/\b(?:boo-boo|owie|ouchie|booboo)\b/gi,'little cut'],[/\b(?:boo-boos|owies|ouchies)\b/gi,'little cuts'],[/\bbugging\b/gi,'annoying'],[/\b(\w+'s|\w+s') plushie(s?)\b/gi,'$1 stuffed animal$2'],[/\bgummies\b/gi,'candies'],[/\bband-?aid(s?)\b/gi,'bandage$1'],[/\bknock it off\b/gi,'stop it'],[/\bthe loo\b/gi,'the bathroom'],[/\btoonies?\b/gi,'two-dollar coin'],[/\bloonies\b/gi,'one-dollar coins'],[/\bbucks\b/gi,'dollars'],[/\bquit it\b/gi,'stop it']];
  // the French kids really say -> school French, so the translator understands it
  const KIDFR=[[/\btoutou(s?)\b/gi,'peluche$1'],[/\bminou(s?)\b/gi,'chat$1'],[/\bpitou(s?)\b/gi,'chien$1'],[/\bchum(s?)\b/gi,'ami$1'],[/\bcopain(s?)\b/gi,'ami$1'],[/\bcopine(s?)\b/gi,'amie$1'],[/\bma ami(?=e)/gi,'mon ami'],[/\bà la tague\b/gi,'au tag'],[/\bla tague\b/gi,'le tag'],[/\bma blonde\b/gi,'ma petite amie'],[/\bbobo(s?)\b/gi,'petite coupure$1'],[/\bbibitte(s?)\b/gi,'insecte$1'],[/\b(?:ma )?matante\b/gi,'ma tante'],[/\b(?:mon )?mononcle\b/gi,'mon oncle'],[/\bbedon\b/gi,'ventre'],[/\bpiasse(s?)\b/gi,'dollar$1'],[/\bcenne(s?)\b/gi,'cent$1'],[/\b(est|sont|suis|es|était) (?:trop |bien |vraiment )?plate(s?)\b/gi,'$1 ennuyeux'],[/\btanné(?:e)?(s?)(?= de| d')/gi,'fatigué'],[/\btanné(?:e)?(s?)\b/gi,'fatigué de ça'],
    [/\b(mon|ton|son|le|un|du|notre|leur) char\b/gi,'$1 auto'],[/\bblé d'Inde\b/gi,'maïs'],[/\b(bois|boit|boire|bu|une|de la|veux) liqueur\b/gi,'$1 boisson gazeuse'],[/\bliqueurs?\b/gi,'boisson gazeuse'],[/\b(je|tu) fais dodo\b/gi,'$1 dors'],[/\b(il|elle|bébé|chat|chien|on) fait dodo\b/gi,'$1 dort'],[/\bfaire dodo\b/gi,'dormir'],[/\bfont dodo\b/gi,'dorment'],[/\bjoue(s?|r|nt|z)? à la récré\b/gi,'joue$1 dehors à la récréation'],[/\brécré\b/gi,'récréation'],[/\bniaiseu(?:x|se|ses)\b/gi,'idiot'],[/\bbranle\b/gi,'bouge'],[/\bfrette\b/gi,'froid'],[/\b(mon|ton|une|son|mes|l')( ?)efface(s?)\b/gi,'$1$2gomme à effacer'],[/\bma mémé\b/gi,'ma grand-mère'],[/\bmon pépé\b/gi,'mon grand-père'],[/\bgougounes\b/gi,'sandales'],[/\bsuçon(s?)\b/gi,'sucette$1'],[/\bgâterie(s?)\b/gi,'friandise$1'],[/\bchialer\b/gi,'se plaindre'],[/\bcoton ouaté\b/gi,'sweat à capuche'],[/\bépeurant(e?)(s?)\b/gi,'effrayant$1$2'],[/\bdégueu\b/gi,'dégoûtant'],[/\bbeigne(s?)\b/gi,'beignet$1']];
  for(const r of KIDFR){let q=r[0].source;if(q.startsWith('\\b'))q='(?<!\\p{L})'+q.slice(2);if(q.endsWith('\\b'))q=q.slice(0,-2)+'(?!\\p{L})';r[0]=new RegExp(q,'giu')} // a plain word edge does not know é
  const preFr=s=>{for(const[a,b]of KIDFR)s=s.replace(a,(m,...x)=>{const t=b.replace(/\$(\d)/g,(_,n)=>x[n-1]||'');return/^[A-ZÉ]/.test(m)?t[0].toUpperCase()+t.slice(1):t});return s};
  // where each word of the changed sentence was in the child's own sentence
  function align(a,b){const A=a.split(' ').map(norm),B=b.split(' ').map(norm),T=A.map(()=>B.map(()=>0)).concat([B.map(()=>0)]);T.forEach(r=>r.push(0));
    for(let i=A.length-1;i>=0;i--)for(let j=B.length-1;j>=0;j--)T[i][j]=A[i]==B[j]?T[i+1][j+1]+1:Math.max(T[i+1][j],T[i][j+1]);
    const M=[];let i=0,j=0;while(j<B.length){if(i<A.length&&A[i]==B[j]&&T[i][j]==T[i+1][j+1]+1){M[j++]=i++;continue}
      let i2=i,j2=j;while(i2<A.length&&j2<B.length&&!(A[i2]==B[j2]&&T[i2][j2]==T[i2+1][j2+1]+1)){if(T[i2+1][j2]>=T[i2][j2+1])i2++;else j2++}
      if(i2>=A.length||j2>=B.length){i2=A.length;j2=B.length}
      const n=i2-i,m=j2-j;for(let z=0;z<m;z++)M[j+z]=n?i+Math.min(n-1,Math.floor(z*n/m)):Math.max(0,i-1);if(!m){i=i2;continue}i=i2;j=j2}
    return M}
  // describing words and little words must go with their noun: "ma maman est gentil" -> "gentille"
  function agree(f){const ts=frToks(f);let hit=0;const put=(i,x)=>{const t=ts[i],c=/^[«"(]?/.exec(t.w)[0],m=t.w.slice(c.length);if(x.toLowerCase()==t.k)return;hit=1;t.w=c+(/^[A-ZÀÉ]/.test(m)?x[0].toUpperCase()+x.slice(1):x)+m.slice(t.k.length);t.k=x};
    const GS=groups(ts),sure=G=>{const N=NOUN.get(ts[G.noun].k);if(!N||!'mf'.includes(G.ng))return 0;const s=N[0].w.f.toLowerCase();return ts[G.noun].k==N[0].w.g?.toLowerCase()||ts[G.noun].k==N[0].w.q?.toLowerCase()||!LEX.has(s)||LEX.get(s)==G.ng};
    GS.forEach(G=>{if(!sure(G))return;const g=G.ng,prev=ts[G.det-1]?.k,verb=ts[G.far[0]-1]?.k;
      const far=!prev||/^(que|qu'|mais|car|quand|si)$/.test(prev)||prev=='et'&&!ts.slice(0,G.det).every(t=>!isVerb(t.k).some(v=>v.p>=0))?G.far:[];
      for(const i of[...G.pre,...G.post,...far]){const a=ADJ.get(ts[i].k);if(!a||a.ws.length>1||a.g.includes(g)||a.w.b==ts[i].k)continue;const x=a.w[g=='f'?(a.n.includes('p')&&!a.n.includes('s')?'q':'g'):(a.n.includes('p')&&!a.n.includes('s')?'p':'f')];if(x)put(i,x)}
      if(DET[ts[G.det].k][1]=='s'&&G.nn=='p'&&NOUN.get(ts[G.noun].k)[0].w.p==ts[G.noun].k&&!/[sxz]$/.test(NOUN.get(ts[G.noun].k)[0].w.f))put(G.noun,NOUN.get(ts[G.noun].k)[0].w.f);
      const d=ts[G.det].k,D={f:{le:'la',un:'une',mon:'ma',ton:'ta',son:'sa',ce:'cette',cet:'cette',quel:'quelle'},m:{la:'le',une:'un',ma:'mon',ta:'ton',sa:'son',cette:'ce',quelle:'quel'}}[g][d];
      if(D&&!(g=='f'&&/^[mts]on$/.test(d)&&vowel(ts[G.det+1].k))&&!(d=='ce'&&vowel(ts[G.det+1].k))&&LEX.get(NOUN.get(ts[G.noun].k)[0].w.f)==g&&G.nn!='?')put(G.det,D=='ce'&&vowel(ts[G.det+1].k)?'cet':D)});
    return hit?text(ts):f}
  function preEn(s){let hot=0;
    s=s.replace(/\bstuffy(?= nose\b)/gi,'blocked').replace(/\b(nose (?:is|was|feels)|noses are)((?: so| very| all| really)*) stuffy\b/gi,'$1$2 blocked').replace(/\b(is|was|it's|feels|gets|so|very|too|really) stuffy\b/gi,'$1 airless');
    s=s.replace(new RegExp('\\b(stuffed|stuffy|stuffie|plushie|plushy)(?= (?:\\w+ )?'+TOY+'\\b)','gi'),'plush').replace(/\bplush (animal|toy)(s?)\b/gi,'plushie$2').replace(/\b(stuffie|stuffy|plushy|stuffed toy|soft toy|cuddly toy)\b/gi,'plushie').replace(/\b(stuffies|plushys|stuffed toys|soft toys|cuddly toys)\b/gi,'plushies').replace(new RegExp('\\b'+TOY+' plush(?:ie|y)\\b','gi'),'plush $1').replace(/\bteddy(?! bear)\b/gi,'teddy bear').replace(/\bteddies\b/gi,'teddy bears');
    for(const[a,b]of KID)s=s.replace(a,(m,...x)=>{const t=b.replace(/\$(\d)/g,(_,n)=>x[n-1]||'');return/^[A-Z]/.test(m)?t[0].toUpperCase()+t.slice(1):t});
    s=s.replace(/\b((?:I am|I'm|you are|you're|he is|he's|she is|she's|we are|we're|they are|they're|I was|he was|she was|we were|they were|are you|is he|is she)(?: not| so| very| really| too)*) (hot|warm)\b(?! \w*(?:dog|choc|to the))/gi,(m,a)=>{hot=1;return a+' cold'});
    s=s.replace(/\b(I'm|I am) (?:so |very |really )?excited(?= [.!]?$|[.!]?$)/i,'$1 very happy').replace(/\bgrade (\d+)\b/gi,'grade $1');
    s=s.replace(/raining cats and dogs/i,'raining very hard').replace(/\bon the board\b/i,'on the blackboard');
    return[s,hot]}
  function postFr(f,src,hot){
    if(hot)f=f.replace(/\bfroid(e|s|es)?\b/g,'chaud');
    f=f.replace(/ ([?!;:])/g,'$1').replace(/[’]/g,"'").replace(/pet[iî]t[- ]déjeuner/gi,'déjeuner');
    if(/\blunch\b/i.test(src))f=f.replace(/\bdéjeun(er|es|ent|ons|ez|ait|ais|aient|é|e)(?![a-zé])/gi,(m,x)=>'dîn'+x);
    if(/\b(dinner|supper)\b/i.test(src))f=f.replace(/\bdîner\b/g,'souper').replace(/\bdîn(es|ent|ons|ez|é|e)(?![a-zé])/g,'soup$1');
    f=f.replace(/\b[Cc]e (week-end|weekend)\b/g,'cette fin de semaine').replace(/\ble (week-end|weekend)\b/g,'la fin de semaine').replace(/\bun (week-end|weekend)\b/g,'une fin de semaine').replace(/\b(week-end|weekend)\b/g,'fin de semaine');
    f=f.replace(/\bpingouin(s?)\b/g,'manchot$1').replace(/\bpull(s?)\b/g,'chandail$1').replace(/\be-mail(s?)\b/g,'courriel$1').replace(/\bparking\b/g,'stationnement');
    if(/\bsoccer\b/i.test(src))f=f.replace(/\bfoot(ball)?\b/g,'soccer');
    f=f.replace(/\b[Jj]e suis excitée? (?:pour|par|à|de)(?= )/g,"J'ai hâte à").replace(/hâte à le /,'hâte au ').replace(/hâte à les /,'hâte aux ').replace(/\b(suis|es|est) excitée?\b/g,'$1 très content');
    if(/ice cream/i.test(src))f=f.replace(/\bglaces\b/g,'crèmes glacées').replace(/\bglace\b/g,'crème glacée').replace(/crème crème/g,'crème');
    f=f.replace(/\bcookies\b/g,'biscuits').replace(/\bcookie\b/g,'biscuit').replace(/\bmoufle(s?)\b/g,'mitaine$1');
    f=f.replace(/\best (deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze) (cinq|dix|quinze|vingt|vingt-cinq|trente|quarante|quarante-cinq|cinquante)(?=[.!?]?$)/,'est $1 heures $2').replace(/\best une (cinq|dix|quinze|vingt|trente|quarante|cinquante)(?=[.!?]?$)/,'est une heure $1');
    if(/\bI like you\b/i.test(src))f=f.replace(/\bJe t'aime\b(?! bien| beaucoup)/,"Je t'aime bien");
    if(/^(what'?s|what is) the weather/i.test(src))f='Quel temps fait-il?';
    // the everyday words that went in under another name
    f=f.replace(/\b(couch)(e|es|ent|ons|ez|er|é|ais|ait)(?= avec\b)/gi,(m,a,b)=>({e:'dors',es:'dors',ent:'dorment',ons:'dormons',ez:'dormez',er:'dormir','é':'dormi',ais:'dormais',ait:'dormait'})[b.toLowerCase()]||m).replace(/\b([Ii]l|[Ee]lle|[Oo]n) dors(?= avec)/g,'$1 dort');
    if(/\bsuis blessée? à l'estomac/i.test(f)||/\b(I hurt my (tummy|belly|stomach)|I have a (stomach|tummy|belly) ?ache)\b/i.test(src))f=f.replace(/^.*(estomac|ventre)[^.!?]*/i,"J'ai mal au ventre");
    if(/\btummy|stomach\b/i.test(src))f=f.replace(/\bl'estomac\b/g,'le ventre').replace(/\bestomac\b/g,'ventre');
    if(/\bblankie\b/i.test(src))f=f.replace(/\bcouverture\b/g,'doudou');
    if(/\b(boo-?boo|owie|ouchie)/i.test(src))f=f.replace(/\b(une|la|ma|sa|ta) petite coupure\b/gi,(m,a)=>({une:'un',la:'le',ma:'mon',sa:'son',ta:'ton'})[a.toLowerCase()]+' bobo').replace(/\bpetites coupures\b/gi,'bobos');
    if(/\b(popsicle|freezie|ice pop)/i.test(src))f=f.replace(/\bsucette(s?)\b/g,'sucette$1 glacée$1');else f=f.replace(/\b(une|la|ma|ta|sa) sucette\b/gi,(m,a)=>({une:'un',la:'le',ma:'mon',ta:'ton',sa:'son'})[a.toLowerCase()]+' suçon').replace(/\bsucettes\b/g,'suçons');
    if(/\b(mac (and|&) cheese|macaroni and cheese|kraft dinner)\b/i.test(src))f=f.replace(/\b(les|des|mes) macaronis?\b/gi,(m,a)=>({les:'le',des:'du',mes:'mon'})[a.toLowerCase()]+' macaroni').replace(/\bmacaronis?\b/g,'macaroni au fromage');
    if(/\b(slumber party|sleepover)/i.test(src))f=f.replace(/\b(?:fête|soirée) (?:de |en )?pyjamas?\b/gi,'soirée pyjama').replace(/\bun soirée/g,'une soirée');
    if(/\b(monkey bars|jungle gym)\b/i.test(src))f=f.replace(/\bsur les barres (de|à) singes?\b/g,'dans la cage à grimper').replace(/\b[Ll]es barres (de|à) singes?\b/g,m=>m[0]=='L'?'La cage à grimper':'la cage à grimper');
    if(/\btrick[- ]or[- ]treat/i.test(src))f=f.replace(/\b(?:aller |va |vais |allons )?à la fête d'Halloween\b/gi,m=>/^à/.test(m)?"passer l'Halloween":m.split(' ')[0]+" passer l'Halloween");
    if(/\brunners\b|\bsneakers\b/i.test(src))f=f.replace(/\bbaskets\b/g,'espadrilles');
    if(/\bhoodie|sweatshirt\b/i.test(src))f=f.replace(/\bsweats? à capuche\b/g,'chandail à capuchon');
    if(/(?<!name |price )\btag\b/i.test(src))f=f.replace(/\b(jou\w*) (?:au|à|à la) tag\b/gi,'$1 à la tague').replace(/\ble tag\b/g,'la tague').replace(/\bau tag\b/g,'à la tague').replace(/\bdu tag\b/g,'de la tague');
    if(/\bshort\b/i.test(src))f=f.replace(/\b(père|mère|papa|maman|frère|sœur|amie?|cousine?|professeur|grand-père|grand-mère|oncle|tante|[Ii]l|[Ee]lle|[Jj]e|garçon|fille) (est|suis|était)( très| trop| plus)? courte?\b/g,(m,a,b,c)=>a+' '+b+(c||'')+(/^(mère|maman|sœur|amie|cousine|grand-mère|tante|elle|fille)$/i.test(a)?' petite':' petit'));
    if(/\bnuggets?\b/i.test(src))f=f.replace(/\bpépites?(?= de poulet)/g,m=>m.endsWith('s')?'croquettes':'croquette');
    if(/\bdonuts?|doughnuts?\b/i.test(src))f=f.replace(/\b(donut|beignet)(s?)\b/g,'beigne$2');
    if(/\bannoying\b/i.test(src))f=f.replace(/\bennuyeuse(s?)\b/g,'énervante$1').replace(/\bennuyeux\b/g,'énervant');
    if(/\brecess\b/i.test(src))f=f.replace(/\ble récré(?!a)/g,'la récré').replace(/\bau récré(?!a)/g,'à la récré');
    if(/\bpiss|bugg|bother/i.test(src))f=f.replace(/\bm'(embâter|emmerder|enrhumer|énerver)\b/g,"m'embêter");
    f=f.replace(/\bdégueulasse(s?)\b/g,'dégoûtant$1').replace(/\bflic(s?)\b/g,'policier$1').replace(/\btéléphone portable\b/g,'cellulaire').replace(/\bnez (est |a )?bloqué(?![a-zé])/g,'nez $1bouché').replace(/\bJ'ai un nez bouché/,"J'ai le nez bouché").replace(/\bsans air\b/g,'mal aérée').replace(/\bgratté mon genou\b/g,'écorché le genou').replace(/\bJ'ai écorché le genou/,'Je me suis écorché le genou');
    f=f.replace(/\b(fins? de semaine) (derni|premi)er(s?)(?![a-zè])/g,'$1 $2ère$3').replace(/\b(fins? de semaine) prochain(?!e)/g,'$1 prochaine');
    if(/\bcan(?:'|no)?t wait\b/i.test(src))f=f.replace(/\b(J|j)e ne peux pas attendre (?:de |d'|pour )?(?=\p{L}+(?:er|ir|re)\b)/u,"$1'ai hâte de ").replace(/\b(J|j)e ne peux pas attendre(?: pour)? ?/,"$1'ai hâte à ").replace(/hâte à le /,'hâte au ').replace(/hâte à les /,'hâte aux ').replace(/hâte à (?=[.!])/,'hâte').replace(/hâte de (?=[aeiouéêh])/,"hâte d'");
    if(/\b(mark|grade)s?\b/i.test(src))f=f.replace(/\bmarque(s?)\b/g,'note$1');
    if(/\b(tooth|teeth)\b/i.test(src))f=f.replace(/\bdent est (lâche|libre|desserrée|détachée)/g,'dent bouge').replace(/\bdents (lâches|libres|desserrées|détachées)/g,'dents qui bougent').replace(/\bdents sont (lâches|libres|desserrées|détachées)/g,'dents bougent').replace(/\bdent (lâche|libre|desserrée|détachée)/g,'dent qui bouge');
    if(/\bsubject\b/i.test(src))f=f.replace(/\b([Mm]on|[Tt]on|[Ss]on) sujet préféré\b/g,(m,a)=>a.slice(0,-2)+'a matière préférée').replace(/\b([Mm]on|[Tt]on|[Ss]on) sujet préféré(?!e)/g,(m,a)=>a.slice(0,-2)+'a matière préférée');
    if(/\b(test|exam|quiz)\b/i.test(src))f=f.replace(/écri(s|t|vons|vez|vent)(?= (?:un|le|notre|mon) (?:test|examen))/g,(m,a)=>({s:'fais',t:'fait',vons:'faisons',vez:'faites',vent:'font'})[a]);
    if(/\b(bandage|band-?aid)/i.test(src))f=f.replace(/\bbandage(s?)\b/g,'pansement$1');
    if(/\bscrap/i.test(src))f=f.replace(/gratté/g,'écorché');
    if(/\bfor (my|his|her|our) birthday\b|\bfor christmas\b/i.test(src)&&/\bgot\b/i.test(src))f=f.replace(/^(J'ai|Il a|Elle a|On a|Nous avons) (?=(?:des?|une?|deux|trois|mon|ma|mes) )/,'$1 reçu ');
    f=f.replace(/\bpeluchie(s?)\b/g,'peluche$1').replace(/\bcuisin(e|es) (?:du|le) souper\b/g,'prépar$1 le souper').replace(/\bappris sur les\b/g,'appris des choses sur les').replace(/\b([Ll])e bus\b/g,"$1'autobus").replace(/\b(un|mon|ton|son|en|notre|votre|des|les) bus\b/g,'$1 autobus').replace(/\bamener (?=(?:ma|mon|mes|ton|ta|tes|un|une|des) (?:peluche|jouet|livre|sac|ballon|dîner|collation))/g,'apporter ');
    f=f.replace(/\bun jour de neige\b/g,'une journée de neige').replace(/\baffûter (?=(?:mon|ton|son|le|un|mes|les) crayon)/g,'tailler ');
    return agree(f)}
  function postEn(e,src){const s=low(src);
    e=e.replace(/[’]/g,"'");
    if(/^c'est /.test(s))e=e.replace(/^(She|He)('s| is) /,"It$2 ");
    if(/quel temps (fait-il|il fait)/.test(s))e='What is the weather like?';
    if(/suçon/.test(s))e=e.replace(/pacifier/g,'lollipop');if(/bobo/.test(s))e=e.replace(/\b(?:little|small) cut(s?)\b/g,'boo-boo$1');if(/bibitte/.test(s))e=e.replace(/\b(an )?insect(s?)\b/g,(m,a,b)=>(a?'a ':'')+'bug'+b);if(/tague/.test(s))e=e.replace(/\bplay(ing|s|ed)? the tag\b/g,'play$1 tag');if(/dent/.test(s)&&/branle|bouge/.test(s))e=e.replace(/\bmoving (tooth|teeth)/g,'loose $1');if(/récré(?!a)/.test(s))e=e.replace(/recreation/g,'recess');if(/niaiseu/.test(s))e=e.replace(/\ba fool\b|\ban? idiot\b|\bstupid\b/g,'silly');
    if(/hâte (à|au|de)/.test(s)&&/\b(rush|hurry|haste)/.test(e))e=e.replace(/\b(I'm|I am) in a (rush|hurry)( to| for)?/,"I can't wait$3");
    return e}
  const sents=t=>tidy(t).split(/(?<=[.!?])(?<!\b(?:Dr|Mr|Mrs|Ms|St|M|Mme)\.)\s+/i).map(s=>s.trim()).filter(Boolean).slice(0,12);
  async function translate(d,s,mt){ // one sentence -> {E,F,L,from,lesson?}
    const b=BOOK[d].get(norm(s));
    if(b){const src=tidy(s);let t=b.t;const o=d=='en'?build(src,t,null):build(t,src,null);
      if(b.lesson){const l=b.lesson;o.E=l.E.map(w=>({w,k:w.toLowerCase().replace(/[.!?,]/g,'')}));o.F=l.F.map(w=>({w,j:w.endsWith("'")?1:0,k:low(w)}));o.L=l.L;o.K=l.K.map(c=>({c:c[0],p:c[1]=='p'?1:0}));o.S=l.S}
      o.sure=1;return o}
    if(!mt)return null;
    s=tidy(s);const[p,hot]=d=='en'?preEn(s):[preFr(s),0],back=align(s,p);const r=await mt(d,p,true);
    const out=d=='en'?postFr(r.text,s,hot):postEn(r.text,s);
    if(d=='en'?BAD.test(out)&&!BAD.test(s):BADEN.test(out))return{bad:1};
    let L=null;const src=p.split(' ');
    if(r.toks){const T=d=='en'?frToks(r.text):enToks(r.text),T2=d=='en'?frToks(out):enToks(out);
      // carry the translator's own links over to the tidied sentence
      const flat=[];for(const t of r.toks)for(const c of t.t)flat.push([c,t.s]);const own=T.map(()=>null);let z=0;
      T.forEach((t,j)=>{const cnt={};for(const ch of t.w){while(z<flat.length&&flat[z][0]!=ch)z++;if(z<flat.length){const s=flat[z][1];if(s>=0&&/[\p{L}\d]/u.test(ch))cnt[s]=(cnt[s]||0)+1;z++}}const b=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];own[j]=b?+b[0]:null});
      L=[];const off=T2.length-T.length;for(let j=0;j<own.length;j++)if(own[j]!=null)own[j]=back[own[j]]??own[j];T2.forEach((t,j)=>{let q=T.findIndex((x,h)=>x.k==t.k&&Math.abs(h-j)<=Math.abs(off)+1);if(q<0&&!off)q=j;if(q>=0&&own[q]!=null)L.push(d=='en'?[own[q],j]:[j,own[q]])});
      if(d=='fr'){ // source tokens there are split on spaces; ours split "j'ai"
        const map=[];let n=0;frToks(s).forEach((t,j)=>{(map[n]=map[n]||[]).push(j);if(!t.j)n++});L=L.flatMap(([e,f])=>{const m=map[f]||[];return m.length?[[e,m[m.length-1]]]:[]})}}
    const o=d=='en'?build(s,out,L):build(out,s,L);
    if(d=='en')o.odd=o.F.map((t,i)=>known(t.k)||/^[A-Z]/.test(t.w)&&i>0||s.toLowerCase().includes(t.k)?-1:i).filter(i=>i>=0);
    return o}
  function build(e,f,L){const E=enToks(e),F=frToks(f);const o={E,F,L:links(E,F,L),K:kinds(F)};o.S=lesson(o);return o}
  const known=k=>!k||/(é|ée|és|ées)$/.test(k)&&LEX.has(k.replace(/é(e?s?)$/,'er'))||/^\d+$/.test(k)||LEX.has(k)||FR.has(norm(k))&&(FR.get(norm(k)).some(x=>[x.w.f,x.w.p,x.w.g,x.w.q,x.w.a,x.w.b].some(z=>z&&z.toLowerCase()==k)))||VERB.has(k)||NOUN.has(k)||k in DET||k in SUBJ||/'$/.test(k)||(k.includes('-')&&k.split('-').every(p=>known(p)||p=='t'));
  // ---- the lesson: what changes between the two sentences
  function lesson({E,F,L}){const e=' '+E.map(x=>x.k).join(' ')+' ',f=' '+F.map(x=>x.k).join(' ')+' ';
    const S=[],add=(p,say,on)=>{on=[...new Set(on)].filter(i=>i>=0).sort((a,b)=>a-b);S.push({p,say,on,fr:text(F.filter((_,i)=>on.at(-1)-on[0]<=on.length+2?i>=on[0]&&i<=on.at(-1):on.includes(i))).replace(/[.!?,;:]+$/,'')})};
    const at=(...ks)=>F.map((t,i)=>ks.includes(t.k)?i:-1).filter(i=>i>=0);
    const enOf=j=>{const l=L.filter(x=>x[1]==j).map(x=>E[x[0]]?.k?.replace(/'s$/,''));return l.find(k=>k&&!EFW.has(k))||l[0]||''};
    const G=groups(F),sj=i=>F[i]?.k in SUBJ?i:-1;let m;
    if((m=/ (ai|as|a|avons|avez|ont|avais|avait|aurai) (?:très |trop |si |pas )?(faim|soif|froid|chaud|peur|sommeil|raison|hâte) /.exec(f))&&!/ have | has /.test(e)){const x={faim:['hungry','hunger'],soif:['thirsty','thirst'],froid:['cold','cold'],chaud:['hot','heat'],peur:['scared','fear'],sommeil:['sleepy','sleepiness'],raison:['right','reason'],hâte:['excited','a hurry']}[m[2]];
      const a=at(m[1])[0];add(1,`English says someone is ${x[0]}. French says someone has ${x[1]}. So the verb is “have”, and not “be”.`,[a-1,a,...at(m[2])])}
    if(/ ans? /.test(f)&&(/ years? old /.test(e)||/ (am|is|are|i'm|he's|she's) (\d+|\w+) $/.test(e))){const a=at('ans','an')[0];add(1,'English says you are an age. French says you have a number of years.',[a-3,a-2,a-1,a])}
    if(/ manqu/.test(f)&&/ miss/.test(e)&&/ (me|m'|te|t'|nous|vous|lui) manqu/.test(f)){add(1,'This sentence turns around. In French, the person you miss comes first, and you come second. It says: you are missing to me.',F.map((t,i)=>/^manqu/.test(t.k)?i:-1).flatMap(i=>i<0?[]:[i-2,i-1,i]))}
    if(/ fait (très |trop )?(beau|chaud|froid|mauvais|soleil|frais) /.test(f)&&!/ make/.test(e))add(1,'For the weather, English says “it is”. French uses the verb “make”.',at('il','fait','beau','chaud','froid','mauvais','soleil','frais'));
    if(/ mal (à|au|aux) /.test(f)){const a=at('mal')[0];add(1,'French says you have pain at a part of the body.',[a-1,a,a+1,a+2,a+3].filter(i=>F[i]))}
    if(/ en peluche /.test(f)){const a=at('peluche')[0];add(2,'English puts “stuffed” before the animal. French puts it after the animal.',[a-2,a-1,a])}
    for(const g of G){const N=F[g.noun].k,en=enOf(g.noun);
      const po=g.post.filter(i=>{const l=L.find(x=>x[1]==i),n=L.find(x=>x[1]==g.noun);return!l||!n||l[0]<n[0]});
      if(po.length)add(2,`English says the describing word first${enOf(po[0])&&en?`: “${enOf(po[0])} ${en}”`:''}. French says the thing first, then the describing word.`,[g.noun,...po]);
      if(g.pre.length&&BAGS.has(ADJ.get(F[g.pre[0]].k)?.w.f))add(6,'Most describing words come after the thing in French. This one is special. Short, common ones such as big, small, good and pretty stay in front.',[g.det,...g.pre,g.noun])}
    const g=G.find(g=>'mf'.includes(g.g)&&g.n=='s'&&DET[F[g.det].k][0]!='?')||null;
    if(g){const N=F[g.noun],en=enOf(g.noun),d=F[g.det].k,nx=F[g.det+1]?.k||'';
      if(g.g=='f'&&/^(mon|ton|son)$/.test(d)&&vowel(nx))add(3,`This word is feminine, but it starts with a vowel sound. So French borrows the masculine “${EN4[d]}”, because it is easier to say.`,[g.det,...g.pre,g.noun]);
      else if(g.w?.c=='mf'&&en)add(3,`French has to choose here. This time, “${en}” is ${g1[g.g]}, so the little word in front is ${g1[g.g]} too.`,[g.det,...g.pre,g.noun]);
      else add(3,`${en?`“${en[0].toUpperCase()+en.slice(1)}”`:'This word'} is a ${g1[g.g]} word in French. The little word in front has to match it.`,[g.det,...g.pre,g.noun])}
    for(const g of G){const all=[...g.pre,...g.post,...g.far];const ch=all.filter(i=>{const A=ADJ.get(F[i].k);return A&&A.w.f!=F[i].k});
      if(ch.length&&(g.g=='f'||g.n=='p')){const why=[g.g=='f'?'feminine':'',g.n=='p'?'more than one':''].filter(Boolean).join(' and ');add(3.5,`The describing word changes to match. Here it is ${why}.`,[g.det,...g.pre,g.noun,...g.post,...g.far]);break}
      if(all.length&&g.g=='m'&&g.n=='s'&&g.far.length){add(4.5,'The describing word matches too. Here it is masculine, so it keeps its short form.',[g.noun,...g.far]);break}}
    if((m=/ (ne|n') (\S+ ){1,3}?(pas|jamais|rien|plus) /.exec(f))){const a=at('ne',"n'")[0];const b=at('pas','jamais','rien','plus').find(i=>i>a);add(2,'To say “not”, French puts two little words around the verb, one before and one after.',Array.from({length:b-a+1},(_,i)=>a+i))}
    F.forEach((t,i)=>{if(i&&F[i-1].k in SUBJ&&['me',"m'",'te',"t'",'le','la',"l'",'les','lui','leur','nous','vous'].includes(t.k)&&isVerb(F[i+1]?.k||'').length){const sv=SUBJ[F[i-1].k],refl={me:0,"m'":0,te:1,"t'":1,nous:3,vous:4}[t.k]===sv;
      if(refl)add(2,'This verb goes back to the same person, as in “I wash myself”. French says both little words.',[i-1,i,i+1]);
      else if(!/ manqu/.test(f)&&/ (me|you|him|her|it|them|us) /.test(e))add(2,'English puts words such as “me” and “it” after the verb. French puts them before the verb.',[i-1,i,i+1])}
      if(i&&['se',"s'"].includes(t.k)&&isVerb(F[i+1]?.k||'').length)add(2.5,'The little word before the verb means the person does it to themselves.',[sj(i-1),i,i+1])});
    {const a=F.findIndex((t,i)=>/^(ai|as|a|avons|avez|ont|suis|es|est|sommes|êtes|sont)$/.test(t.k)&&F.slice(i+1,i+4).some((x,h)=>isVerb(x.k).some(v=>v.t=='pp')&&F.slice(i+1,i+1+h).every(y=>/^(pas|déjà|beaucoup|bien|tout|jamais|trop)$/.test(y.k))));
      if(a>=0){let b=a+1;while(!isVerb(F[b].k).some(v=>v.t=='pp'))b++;const isB=/^(suis|es|est|sommes|êtes|sont)$/.test(F[a].k);const adj=isB&&ADJ.has(F[b].k)&&!V.get(isVerb(F[b].k).find(v=>v.t=='pp').w.f)?.did[0].includes('suis');
        if(!adj)add(2.6,`This already happened. English often needs one word for that. French uses two: a helper, then the action.${isB?' With a few verbs of coming and going, the helper is “be”.':''}`,[sj(a-1),a,b])}}
    if(/ (am|is|are|i'm|he's|she's|it's|we're|they're|you're) (not )?\w+ing /.test(e)&&!/ en train /.test(f)&&!/ (going to) /.test(e)){const i=F.findIndex(t=>isVerb(t.k).some(v=>v.p>=0&&v.t=='now'));if(i>=0)add(3.2,'English uses two words, such as “am eating”. French needs only one word for that.',[sj(i-1),i])}
    if(/ going to \w+ /.test(e)&&/ (vais|vas|va|allons|allez|vont) \S+(er|ir|re) /.test(f)){const i=at('vais','vas','va','allons','allez','vont')[0];add(2.8,'This works the same way in both languages: “going to” and then the action word.',[sj(i-1),i,i+1])}
    if(/^ (do|does|did) /.test(e))add(2.4,'English starts the question with “do”. French has no word for that.',F.slice(0,3).map((_,i)=>i));
    else if(/ est-ce /.test(f))add(4,'These words turn a sentence into a question. You do not translate them.',at('est-ce','que',"qu'"));
    if(/ \w+'s (?!\w+ing|not|a |the |my )\w+ /.test(e)&&/ (de|d'|du|des) /.test(f)&&!/ (it's|he's|she's|that's|what's|let's|there's) /.test(e)){const i=at('de',"d'",'du','des')[0];add(1.5,'French has no apostrophe “s” for owning something. It turns the words around: the thing, then “of”, then the person.',[i-2,i-1,i,i+1,i+2].filter(x=>F[x]))}
    if(/ (aime|aimes|aimons|aimez|aiment|adore|adores|déteste|détestes|préfère) (pas )?(le|la|les|l') /.test(f)&&!/ the /.test(e)){const i=F.findIndex(t=>/^(aim|ador|détest|préfèr)/.test(t.k));add(3.1,'English can leave out “the” here. French cannot.',F[i+1].k=='pas'?[i+2,i+3]:[i,i+1,i+2])}
    if(/ (au|aux|du) /.test(f)&&!/ mal au/.test(f)){const i=at('au','aux','du')[0];if(!/soccer|hockey/.test(F[i+1]?.k||''))add(5,'Two little words joined into one here: “to” or “of”, plus “the”.',[i,i+1])}
    if(/ (monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|june|july|august|september|october|november|december|french|english) /.test(e)){const i=F.findIndex(t=>/^(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|janvier|février|mars|avril|juin|juillet|août|septembre|octobre|novembre|décembre|français|anglais)$/.test(t.k)&&!/^[A-Z]/.test(t.w));if(i>=0)add(4,'No capital letter here in French.',[i])}
    if(/ your? /.test(e)&&/ (vous|votre|vos) /.test(f))add(4.2,'French has two words for “you”. This is the polite one, for an adult or for many people. For one friend, use the other one: tu.',at('vous','votre','vos'));
    if(/ il y a /.test(f)){const i=at('y')[0];add(2.2,'For “there is” and “there are”, French always uses the same three little words.',[i-1,i,i+1])}
    if(F.some((t,i)=>t.k=="j'"||t.k=="l'"||t.k=="d'")){const i=F.findIndex(t=>["j'","l'","d'"].includes(t.k));add(6,'Two vowel sounds would bump here. So the little word drops its last letter and joins the next word.',[i,i+1])}
    {const g=G.find(g=>g.n=='p'&&!g.post.length&&!g.far.length);if(g)add(5.5,'This is more than one. You see the last letter, but you do not hear it. Listen to the little word in front.',[g.det,...g.pre,g.noun])}
    S.sort((a,b)=>a.p-b.p);const o=[],seen=new Set();for(const s of S){if(seen.has(s.say)||!s.on.length)continue;seen.add(s.say);o.push({say:s.say,on:s.on,fr:s.fr});if(o.length==4)break}
    if(!o.length)o.push({say:'This one is easy. The words come in the same order in both languages.',on:F.map((_,i)=>i),fr:text(F)});
    return o}
  // ---- Check my work: point and hint, never give the answer
  const meaning=k=>{const r=(FR.get(norm(k))||[])[0];return r?r.w.e[0]:''};
  const STOP=new Set("the a an i it is are am was were be do does did to of and in on at for with this that he she we they you my your his her our their its not no have has had will would can there some i'm it's he's she's we're they're that's me him them us so very as by from or if one's own at get got go".split(' '));
  const SYN=[['pop','soda','soft','drink'],['soft','sweet','gentle'],['recess','break','recreation'],['stuffed','plush','stuffed animal','teddy','plushie','stuffy','stuffie'],['buddy','friend','pal','bestie'],['sick','sick'],['yucky','gross','disgusting','icky'],['yummy','delicious','tasty','good'],['silly','funny','goofy','stupid','fool','idiot'],['kitty','cat'],['doggy','dog'],['bug','insect'],['blankie','blanket'],['huge','gigantic','giant','big'],['cop','police','officer'],['sneaker','runner','shoe'],['tummy','stomach','belly'],['tired','fed'],['cozy','comfortable','comfy'],['pyjama','pajama','sleepover'],['popsicle','lollipop','sucker'],['big','large','tall','great'],['happy','glad','content'],['kid','child'],['mom','mother','mum'],['dad','father'],['grandma','grandmother'],['grandpa','grandfather'],['like','love'],['begin','start'],['nice','kind'],['supper','dinner'],['movie','film'],['sick','ill'],['little','small'],['bunny','rabbit'],['want','would'],['speak','talk'],['funny','fun'],['favorite','favourite'],['color','colour'],['scared','afraid'],['bike','bicycle'],['washroom','bathroom','toilet'],['walk','foot'],['watch','look','see'],['pretty','beautiful'],['study','learn'],['class','classroom'],['also','too'],['home','house'],['finish','done','end'],['angry','mad'],['wear','put'],['hurt','ache','pain','headache'],['teacher','professor'],['say','tell'],['answer','reply'],['fall','autumn'],['store','shop'],['hello','hi'],['a lot','many','much','lots']];
  function concept(k){const s=new Set();for(const l of lemmas(k)){s.add(l);for(const g of SYN)if(g.includes(l))g.forEach(x=>s.add(x));for(const x of EN.get(l)||[])for(const e of x.w.e)s.add(norm(e))}return s}
  function missing(A,B){ // content words of A with no partner in B
    const b=B.filter(t=>!STOP.has(t.k)).map(t=>concept(t.k));
    return A.map((t,i)=>STOP.has(t.k)||!t.k||/^\d+$/.test(t.k)?-1:(c=>b.some(s=>[...c].some(x=>s.has(x)))?-1:i)(concept(t.k))).filter(i=>i>=0)}
  async function check(en,fr,mt){
    en=tidy(en);fr=tidy(fr);const F=frToks(fr),E=enToks(en),H=[],hit=new Set();
    const add=(i,say,find,d='en',type='')=>{const is=[].concat(i);if(is.some(x=>hit.has(x)))return;is.forEach(x=>hit.add(x));H.push({on:is,say,find,d,type})};
    const T=en?await translate('en',en,mt):null,R=await translate('fr',fr,mt);const really=R&&!R.bad?text(R.E):'';
    const want=T&&!T.bad?T.F.map(t=>t.k):[];
    if(norm(fr)==norm(T&&!T.bad?text(T.F):'')&&low(fr)==low(text(T.F)))return{H:[],F,K:kinds(F),really,ok:2,T};
    const enWords=E.map(t=>t.k);
    // 1 accents, spelling, English words left in
    F.forEach((t,i)=>{if(known(t.k))return;
      // a name: it is also in the English, or it has a capital letter inside the French sentence
      if(/^\p{Lu}/u.test(t.w)&&(E.some(e=>/^\p{Lu}/u.test(e.w)&&norm(e.k.replace(/'s$/,''))==norm(t.k))||!E.length&&(i||!FOLD.has(strip(t.k)))))return;
      const a=FOLD.get(strip(t.k));if(a&&a.length&&strip(t.k)==t.k)return add(i,`Look at the accents on “${t.k}”. One is missing.`,meaning(a[0].w)||t.k,meaning(a[0].w)?'en':'fr','accent');
      if(enWords.includes(t.k)||EN.has(t.k)||lemmas(t.k).some(l=>EN.has(l)))return add(i,`“${t.k}” is still an English word. Can you find the French one?`,lemmas(t.k).find(l=>EN.has(l))||t.k,'en','english');
      let b=null,bd=3;for(const k of new Set([...want,...heads.filter(h=>h.d=='fr'&&!h.k.includes(' ')).map(h=>h.s.toLowerCase())])){const n=dist(strip(t.k),strip(k),2)+(want.includes(k)?-.5:0);if(n<bd&&k.length>2){bd=n;b=k}}
      if(/^[A-ZÉ]/.test(t.w)&&(i>0)&&!b)return;
      const mean=b&&meaning(b);
      add(i,`I do not know the word “${t.k}”. ${b?'It is very close to a real French word. Check the spelling, letter by letter.':'Can you find it again?'}`,mean||'',mean?'en':'fr','spelling')});
    // 2 expressions that do not carry over
    const f=' '+F.map(x=>x.k).join(' ')+' ';const ix=k=>F.findIndex(t=>t.k==k);let m;
    if((m=/ (suis|es|est|sommes|êtes|sont|étais|était) (?:très |trop |si )?(faim|soif|peur|froid|chaud|sommeil) /.exec(f))&&(en?/ (he|she|i|we|you|i'm|he's|she's|we're|they|you're) /.test(" "+enWords.join(" ")+" ")&&/ (hungry|thirsty|scared|afraid|cold|hot|sleepy) /.test(" "+enWords.join(" ")+" "):!/froid|chaud/.test(m[2]))){
      const w={faim:'hungry',soif:'thirsty',peur:'afraid',froid:'be cold',chaud:'be hot',sommeil:'tired'}[m[2]];add([ix(m[1]),ix(m[2])],`In French, a person is not ${w.replace('be ','')}. A person has it. Which verb means “have”?`,'have','en','expression')}
    if(/ (suis|es|est|sommes|êtes|sont) (\d+|\S+) ans /.test(f)){const i=ix('ans');add([i-2],'In French, you do not say you are an age. You say you have that many years. Which verb means “have”?','have','en','expression')}
    else if(/ years? old /.test(' '+enWords.join(' ')+' ')&&/ (suis|es|est) (\d+|un|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|treize) /.test(f))add([F.findIndex(t=>/^(suis|es|est)$/.test(t.k))],'In French, you do not say you are an age. You have a number of years. Search “how old are you?” and listen to the answer.','have','en','expression');
    if((m=/ ans (vieux|vieille|vieil|âgé) /.exec(f)))add([ix(m[1])],'French stops at the word for years. You do not need the word for “old”.','year','en','extra');
    if(/ miss /.test(' '+enWords.join(' ')+' ')&&/ (je te|je vous|je t'|je) manque( toi)? /.test(f)&&!/ tu me /.test(f))add(F.map((t,i)=>i).slice(0,3),'“Miss” turns around in French. The person you miss comes first. As you wrote it, they miss you!','I miss you','en','expression');
    // 3 joining little words
    F.forEach((t,i)=>{const n=F[i+1]?.k;if(!n)return;
      if(['le','la','je','ne','me','te','se','de','que'].includes(t.k)&&!t.j&&vowel(n)&&n!='y'&&!/^(oui|huit|onze|haut|hockey)/.test(n)&&known(n)&&!(t.k=='la'&&i&&/-$/.test(F[i-1].w)))add([i],`“${t.k}” comes before a vowel sound here. The two vowels bump. What happens to the little word?`,n,'fr','join');
      if(t.k=='à'&&(n=='le'||n=='les'))add([i,i+1],'These two little words join and become one. Search “to, at” or look in your notes for the short form.','to','en','join');
      if(t.k=='de'&&(n=='le'||n=='les')&&!isVerb(F[i+2]?.k||'').some(v=>v.t=='inf'))add([i,i+1],'These two little words join and become one. Which short word means “of the”?','from','en','join')});
    // 4 masculine or feminine, one or many
    const swap={le:'la',la:'le',un:'une',une:'un'};
    for(const g of groups(F)){const D=F[g.det].k,d=DET[D],N=F[g.noun].k,mean=meaning(N),nx=F[g.det+1].k;
      const unsure=!g.w&&!mean;
      if(!unsure&&'mf'.includes(g.ng)&&'mf'.includes(d[0])&&d[1]=='s'){
        const need=g.ng;const okv=/^(mon|ton|son)$/.test(D)&&vowel(nx);
        if(/^(ma|ta|sa)$/.test(D)&&vowel(nx)&&need=='f')add(g.det,`“${N}” is feminine, but “${nx}” starts with a vowel sound. “${D}” is hard to say there. Which “${EN4[D]}” is easier?`,EN4[D].split(' ')[0],'en','gender');
        else if(d[0]!=need&&!(okv&&need=='f'))add(g.det,`“${N}” is a ${g1[need]} word. “${D}” goes with ${g1[d[0]]} words. Which “${EN4[D]||'little word'}” do you need?`,/^(le|la|un|une)$/.test(D)?N:(EN4[D]||'the').split(' ')[0],/^(le|la|un|une)$/.test(D)?'fr':'en','gender')}
      if(d[1]=='p'&&g.nn=='s'&&!/[sxz]$/.test(N)&&(g.w||LEX.get(N)))add(g.noun,`“${D}” means more than one. What does “${N}” need at the end?`,N,'fr','plural');
      if(d[1]=='s'&&g.nn=='p'&&g.w&&g.w.c[1]!='p')add(g.det,`“${N}” is more than one, but “${D}” is for only one.`,EN4[D]||'the','en','plural');
      // 5 order of describing words
      for(const i of g.pre){const A=ADJ.get(F[i].k);if(!A){if(!hit.has(i))g.loose=i;continue}if(!A.ws.some(w=>BAGS.has(w.f)||/quel|chaque/.test(w.f)))add(i,`“${F[i].k}” describes “${N}”. In French, where do most describing words go: before the thing, or after it?`,A.w.e[0],'en','order')}
      for(const i of g.post){const A=ADJ.get(F[i].k);if(A&&['petit','grand','gros','joli','beau','bon'].includes(A.w.f)&&i==g.noun+1)add(i,`“${F[i].k}” is one of the short, common describing words. Does it go before or after the thing?`,A.w.e[0],'en','order')}
      // 6 matching describing words
      if('mf'.includes(g.ng))for(const i of[...g.pre,...g.post,...g.far]){const A=ADJ.get(F[i].k);if(!A||hit.has(i))continue;const ok=[...A.g].some((x,z)=>x==g.ng&&(A.n[z]==g.n||A.w.p==A.w.f&&g.ng=='m'));
        if(!ok)add(i,`“${F[i].k}” has to match “${N}”. “${N}” is ${g1[g.ng]}${g.n=='p'?', and there is more than one':''}. Search the word and look at both boxes.`,A.w.f,'fr','match')}}
    // 7 the verb and its person
    F.forEach((t,i)=>{let p=SUBJ[t.k];if(p==null)return;if(i&&(t.k=='nous'||t.k=='vous'||t.k=='elle'||t.k=='on')&&(F[i-1].k in SUBJ||/-$/.test(F[i-1].w)||/^(avec|pour|de|à|chez)$/.test(F[i-1].k)))return;if(i&&/-$/.test(F[i-1].w))return;
      let j=i+1;while(F[j]&&['ne',"n'",'me',"m'",'te',"t'",'se',"s'",'nous','vous','y','en','le','la',"l'",'les','lui','leur'].includes(F[j].k)&&j<i+4)j++;
      const v=F[j]&&isVerb(F[j].k);if(!v||!v.length||hit.has(j))return;const good=v.some(x=>x.p==p&&x.t!='ord');if(good)return;
      const b=v[0].w.f,inf=v.every(x=>x.t=='inf'||x.p<0);
      add(j,inf&&v.some(x=>x.t=='inf')?`“${F[j].k}” is the name of the verb. It has to change after “${t.k.replace("'",'e')}”. Search it and look at the table.`:`“${F[j].k}” does not go with “${t.k.replace("'",'e')}”. Search the verb and look at the table.`,b,'fr','verb')});
    // 8 meaning: a word that says something else
    if(en&&really&&T&&!T.bad){const B=R.E;const lost=missing(E,B),extra=missing(B,E);
      for(const i of lost){const enw=E[i].k.replace(/'s$/,'');
        const cand=extra.map(b=>[b,R.L.filter(l=>l[0]==b).map(l=>l[1])]).find(([b,fs])=>fs.some(j=>!hit.has(j)&&!want.includes(F[j]?.k)&&F[j].k.length>2));
        if(cand){const j=cand[1].find(j=>!hit.has(j)&&!want.includes(F[j].k)&&F[j].k.length>2);const ln=/^(stuffed|plush)$/.test(enw);
          add(j,`“${F[j].k}” means “${B[cand[0]].k}”. That is not the “${enw}” you want${ln?', the one for a soft toy':''}. Can you find it?`,ln?'stuffed':lemmas(enw).find(l=>EN.has(l))||enw,'en','meaning');extra.splice(extra.indexOf(cand[0]),1)}
        else if(!H.some(h=>h.type=='english'||h.type=='spelling'||h.find==enw)&&!/^(year|years|old|like|really|just|when|about|up|out)$/.test(enw))add([],`I cannot find “${enw}” in your French. Is it missing?`,lemmas(enw).find(l=>EN.has(l))||enw,'en','missing')}}
    // a word that is not a describing word we know, sitting before the thing
    for(const g of groups(F))for(const i of g.pre)if(!ADJ.has(F[i].k)&&!hit.has(i)&&!FR.has(norm(F[i].k+' '+F[g.noun].k)))add(i,`“${F[i].k}” sits before “${F[g.noun].k}”. In French, where do most describing words go?`,'','en','order');
    H.sort((a,b)=>(a.on[0]??99)-(b.on[0]??99));
    const sameSense=en&&really&&T&&!missing(E,R.E).length;
    return{H,F,K:kinds(F),really,T,ok:H.length?0:sameSense||!en?1:-1}}
  return{W,get,lookup,suggest,same,guess,sents,translate,check,frToks,enToks,text,V,known,lesson,build,kinds,groups}}
