const st=(n,d,z,k,a,up)=>({s:1,d,z,go:async()=>{ const r=await SCN[n](); DOLLY(k,a,DUUR,up||0); return r; }});
const bot=(id,m,w,d,z)=>({d,z,go:async()=>{ await goP(id); const r=PLAYBOT(m); RUNB(w); return r+' '+(MINI?MINI.id:'over'); }});
window.SHOTS={ raket:st(1,2.6,1.05,.15,.15), team:st(2,2.2,1.15,.18,.16), draak:bot('volcano','fly',6,2.6), buggy:{...bot('cheese','rally',6,3),dom:1}, regenboog:bot('rainbow','slide',3,2.6), piraat:bot('pirate','sail',6,2.6), slee:bot('icecream','sled',4,3), komeet:bot('space','comet',5,2.6), disco:st(8,2.4,1.05,.15,.3), dino:st(5,2.4,1.05,.15,.25), muizen:st(4,2.4,1.05,.15,.2) };

window.ORDE='raket team draak piraat dino regenboog disco komeet';
