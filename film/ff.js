const dol=(k,a)=>DOLLY(k,a,DUUR), clean=()=>{ MATCH=null; if(MG)exitMG(); scoreBoard(); };
window.SHOTS={
 team:{d:2.4,z:1.12,go:async()=>{ clean(); S.club=0; S.kit='hove'; S.hat=null; clubTex(); setWeather('day'); setScene(1); MODE='title'; time=Math.floor(time/13)*13+13+2.2; crowdJump=0; __run(.4); }},
 schot:{d:3.4,z:1.1,go:async()=>{ MODE='walk'; KICK(['att'],'day',OPP[0][1],0); await UNT(()=>MG&&MG.kind==='idle'); for(let k=0;k<200&&!(MG&&MG.kind==='shot');k++){ __run(.1); await new Promise(r=>setTimeout(r,20)); } MG=null; startShot({variant:'penalty',shots:1,ctx:'match',opp:MATCH.opp.kit,onDone(){}}); __run(1.6); let dn=0; window.PRE_=t=>{ if(!dn&&t>.5){ dn=1; ANS(true); } }; return MG.phase; }},
 redding:{d:2.8,z:1.1,go:async()=>{ KICK(['save'],'night',OPP[3][2],3); await UNT(()=>MG&&MG.kind==='save'); __run(.9); let dn=0; window.PRE_=t=>{ if(!dn&&t>.3){ dn=1; ANS(true); } }; return MG.phase; }},
 sneeuw:{d:2.4,z:1.1,go:async()=>{ KICK(['pass'],'snow',OPP[0][0],1); await UNT(()=>MG&&MG.kind==='pass'); __run(1.4); let dn=0; window.PRE_=t=>{ if(!dn&&t>.5){ dn=1; ANS(true); } }; return MG.phase; }},
 stad:{d:2.2,z:1.05,go:async()=>{ clean(); MODE='walk'; S.club=0; S.kit='hove'; S.hat=null; setWeather('day'); setScene(1); FF.tp(-15.5,57.5,-2.5); __run(1.5); window.CAMF=()=>[[-21.5,3.7,50.5],[-9.5,2.0,65],.8]; dol(.04,-.08); }},
 kasteel:{d:2.4,z:1.05,go:async()=>{ S.home='castle'; S.homes=['flat','house','villa','castle']; S.pet='dog'; setWeather('day'); setScene(1); FF.tp(46.9,15.6,2.6); PET.x=48.4; PET.z=15.9; PLY.dance=5; PLY.danceK=1; window.CAMF=()=>[[49.5,3.3,6.2],[43.9,3.6,24],.88]; dol(.2,.25); __run(.7); }},
 beker:{d:2.8,z:1.1,go:async()=>{ clean(); S.club=5; S.kit='stars'; S.hat=null; clubTex(); setWeather('night'); setScene(1); FF.tp(0,-24,0); PLY.yaw=0; fireworks=0; TOY.rain=9; crowdJump=9; PLY.cup=99; __run(1.2); let n=0; const P=[[-24,19],[9,26],[-13,25],[20,20],[-3,21],[29,24]]; window.PRE_=t=>{ if(t>n*.3){ const [x,h]=P[n++%6]; rocket(x,STAND_Z-14,h); } }; window.CAMF=()=>[[.5,1.35,-18.2],[.1,2.05,-26],.76]; dol(-.35,.2); __run(.6); }},
};

window.ORDE='team schot kasteel redding stad sneeuw beker';
