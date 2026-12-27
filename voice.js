// Speaks with the voices of the device. Lines are {t: text, l: 'fr' or 'en'}.
const S=window.speechSynthesis;let run=0;const ODD=/eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley|jacques|bad news|bahh|bells|boing|bubbles|cellos|wobble|jester|organ|superstar|trinoids|whisper|zarvox|albert|fred|junior|kathy|ralph/i;
export const canSpeak=!!S;
function pick(l){const v=(S?.getVoices()||[]).filter(x=>x.lang.toLowerCase().startsWith(l));const sc=x=>(/ca$/i.test(x.lang)?4:0)+(/premium|enhanced|natural|siri/i.test(x.name)?5:0)+(/google|am[ée]lie|chantal|thomas|audrey|samantha|ava|nathan/i.test(x.name)?2:0)-(ODD.test(x.name)?9:0);return v.sort((a,b)=>sc(b)-sc(a))[0]}
export const hasFrench=()=>!S?false:!S.getVoices().length||!!pick('fr');
S?.addEventListener?.('voiceschanged',()=>{});S?.getVoices();
export function hush(){run++;S?.cancel();document.querySelector('.talk')?.classList.remove('talk')}
// step(i) runs when line i starts. Resolves true when all lines were spoken.
export async function say(lines,{slow,btn,step}={}){
  if(!S)return false;hush();const me=run;btn?.classList.add('talk');
  for(let i=0;i<lines.length;i++){if(me!=run)return false;step?.(i);
    await new Promise(done=>{const u=new SpeechSynthesisUtterance(lines[i].t.replace(/\(e\)/g,'').replace(/[“”]/g,''));const v=pick(lines[i].l);
      u.lang=v?v.lang:lines[i].l=='fr'?'fr-CA':'en-CA';if(v)u.voice=v;u.rate=lines[i].l=='fr'?(slow?.55:.85):.95;
      let t=setTimeout(done,3000+lines[i].t.length*(slow?260:160));u.onend=u.onerror=()=>{clearTimeout(t);done()};window.__u=u;S.speak(u)});
    if(me==run&&i<lines.length-1)await new Promise(r=>setTimeout(r,160))}
  if(me==run)btn?.classList.remove('talk');return me==run}
