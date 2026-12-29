window.RIDE_=(q)=>{ const m=MINI; const a=(d,x,y)=>INW(()=>{ const M=m.MAT(m.Q.s+d,x,y); return [M[12],M[13],M[14]]; }); return a; };
window.SHOTS={
 team:{s:1,d:2.2,z:1.12,go:async()=>{ const r=await SCN[1](); DOLLY(.18,.16,DUUR); return r; }},
 weg:{s:1,d:2.6,z:1.05,go:async()=>{ const r=await SCN[3](); DOLLY(.12,.2,DUUR); return r; }},
 // front view of rides, moving along
 achtbaan:{d:3.2,go:async()=>{ await goP('fair'); PLAYBOT('coaster'); SIM(8.6,()=>BOTF()); PL.anim='hoog'; return MINI&&MINI.Q.s; }},
 surf:{d:3,go:async()=>{ await goP('beach'); PLAYBOT('surf'); SIM(9,()=>BOTF()); return MINI&&MINI.Q.s; }},
 race:{d:3,z:.85,go:async()=>{ await goP('road'); PLAYBOT('race'); SIM(9,()=>BOTF()); return MINI&&MINI.Q.s; }},
 heks:{s:1,d:2.4,z:1.05,go:async()=>{ const r=await SCN[7](); DOLLY(.15,-.2,DUUR); return r; }},
 kanon:{s:1,d:2.4,z:1.05,go:async()=>{ const r=await SCN[8](); DOLLY(.1,-.1,DUUR); return r; }},
 kraam:{d:2.4,go:async()=>{ await goP('farm'); PLAYBOT('stand'); SIM(3,()=>BOTF()); return MINI&&MINI.st; }},
};

window.ORDE='team weg achtbaan kraam surf heks race kanon';
