window.SCN=SC; const st=(n,d,z,k,a,up,s=1)=>({s,d,z,go:async()=>{ const r=await SC[n](); DOLLY(k,a,DUUR,up||0); return r; }});
const bot=(id,m,w,d,z,b)=>({d,z,go:async()=>{ await goW(id); startMini(m); await zzz(150); window.BOTF=b?b(MINI):null; RUNB(w); return MINI?MINI.id||m:'over'; }});
window.SHOTS={ team:st(5,2.4,1.12,.18,.16), race:bot('rally','race',9,3.2,1,M=>()=>{ const me=M.kt[3], a=trAt(me.s+6); input.x=clamp((clamp(a.cv*-30,-3,3)-me.x)*.8,-1,1); }), raket:st(3,1.7,1.05,.1,.1,0,0), surf:bot('lava','surf',6,3), flipper:bot('pinball','pinball',4,2.6), dans:bot('disco','dance',4,2.4), bowl:bot('fridge','bowl',2,3), kraan:bot('junk','crane',3,2.6), code:{d:3,z:1.15,go:async()=>{ window.RT=.4; const r=await SC[1](); return r; }} };

window.ORDE='team race code surf dans flipper raket';
