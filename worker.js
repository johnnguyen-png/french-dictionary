import {mt} from './engine.js';
let line=Promise.resolve();
onmessage=({data:{id,d,t,w}})=>{line=line.then(()=>mt(d,t,w,p=>postMessage({d,p})).then(r=>{postMessage({d,p:1});postMessage({id,r})},e=>postMessage({id,e:String(e.message||e)})))};
