const st=(n,d,z,k,a,up)=>({s:1,d,z,go:async()=>{ const r=await SCN[n](); DOLLY(k,a,DUUR,up||0); return r; }});
const bot=(id,m,w,d,z)=>({d,z,go:async()=>{ await goP(id); startMini(m); await zzz(150); const r=GETBOT(()=>SOLVE(999)); RUNB(w); return r+' '+(MINI?MINI.id:'over'); }});
window.SHOTS={ boot:st(2,2.6,1.05,.1,.2), team:st(3,2.2,1.1,.18,.16), kasteel:st(1,2.6,1.05,.15,.2), ijs:bot('icecream','iceslide',3,2.8), dolfijn:bot('cheese','dolphin',5,3), slalom:bot('jelly','slalom',6,3), walvis:bot('rainbow','belly',3.3,2.6), disco:bot('disco','party',4,2.4), lava:bot('volcano','lava',4,2.8), schip:st(7,2.2,1.05,.05,.2), derby:bot('toy','derby',5,2.6) };

window.ORDE='boot team ijs disco lava schip walvis derby';
