const st=(n,d,z,k,a,up)=>({s:1,d,z,go:async()=>{ const r=await SCN[n](); DOLLY(k,a,DUUR,up||0); return r; }});
const bot=(id,m,w,d,z)=>({d,z,go:async()=>{ await goP(id); const r=PLAYBOT(m); RUNB(w); return r+' '+(MINI?MINI.id:'over'); }});
window.SHOTS={ team:st(1,2.2,1.12,.18,.16), wolken:st(3,2.6,1.05,.2,.35), surf:bot('coconut','surf',7,3), slee:bot('frost','slide',7,2.8), glij:bot('rainbow','slide2',7,2.6), race:bot('safari','race',7.6,2.8), zweef:bot('jungle','glide',7,3), lava:bot('dino','lava',7,3), krok:st(4,2.2,1.05,.15,.2), walvis:st(6,2.4,1.05,.18,.3), dino:st(8,2.4,1.05,.18,-.3), vlieg:bot('dino','fly',5,3) };

window.ORDE='team slee walvis race wolken dino glij krok';
