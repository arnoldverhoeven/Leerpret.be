window.PAINT=()=>{ if(!window.KEEP) camCut=1; camera(.001); if(HP&&E.q) carpetTick(window.CAMF?camA:MODE==='title'?camA:mePos(),99); if(bakeNow){ bakeNow=0; bakePlace(); } PT.step(.001); drawAll(.001); markers(); bubble(.001); const dbg=$('#fps'); if(dbg) dbg.hidden=true; return (E.cntT/1000|0)+'k '+E.cntD; };
// straight to walking around, without waiting for the rocket to land
window.DONELAND=()=>{ if(MODE==='land'&&LND&&!LND.up){ SHIP.p=[W.pad.x,W.pad.y+STAND,W.pad.z]; LND=null; SND.rocket(0); hopOff(); PL.air=false; PL.vy=0; PL.vel=[0,0]; PL.y=floorAt(PL.x,PL.z,PL.y+1); } };
window.HUSH=()=>{ $('#banner').hidden=true; $('#melding').hidden=true; hintT=0; sayT=0; praat.hidden=true; $('#feit').hidden=true; };
window.NOHUD=(v=true)=>{ let e=document.getElementById('nohud'); if(!e){ e=document.createElement('style'); e.id='nohud'; document.head.append(e); } e.textContent=v?'body>*:not(canvas):not(script){visibility:hidden!important}':''; };
// look at place x, z (from the middle of the planet) from distance d, height h and direction a (degrees; 0 = from the south). The ball is on top under that place
window.AT=(x,z,d=12,h=6,a=0,up=1.5,fov=.8,y)=>{ a*=Math.PI/180; x+=W.c[0]; z+=W.c[1]; const g=y??gh(x,z); if(HP){ PL.x=x; PL.z=z; PL.y=floorAt(x,z); } window.CAMF=()=>[[x+Math.sin(a)*d,g+h,z+Math.cos(a)*d],[x,g+up,z],fov]; };
// use the thing with this in its label (goes and stands there first)
window.USE=(re,stay)=>{ const u=W.use.find(u=>re.test(typeof u.label==='function'?u.label():u.label)); if(!u) return 'no such thing'; if(!stay){ PH.tp(u.x,(u.y??gh(u.x,u.z))+.3,u.z,0); SIM(.4); } setO(W); u.go(); setO(null); return 'used '+(typeof u.label==='function'?u.label():u.label); };
window.LOC=()=>[PL.x-W.c[0],PL.y,PL.z-W.c[1]].map(v=>v.toFixed(1)).join(',');
// up into space for real; gives the seconds it took
window.SPACE_=async()=>{ const t0=performance.now(); PH.takeOff(); for(let k=0;k<4000&&(MODE!=='ship'||BUSY);k++){ if(!BUSY) SIM(.1); await zzz(15); } SIM(.3); return MODE+' '+W.id+' '+((performance.now()-t0)/1000).toFixed(1)+'s'; };
// and down to a planet, until you walk around
window.LAND_=async id=>{ const t0=performance.now(); PH.landOn(id); for(let k=0;k<4000&&(MODE!=='roam'||BUSY);k++){ if(!BUSY) SIM(.1); await zzz(15); } SIM(.3); return MODE+' '+W.id+' '+((performance.now()-t0)/1000).toFixed(1)+'s'; };
window.ROAM=(x,y,z,yaw=0)=>{ window.CAMF=null; PH.tp(x+W.c[0],y,z+W.c[1],yaw); PL.vy=0; };
const _st=window.__st||(window.__st=window.setTimeout.bind(window)); window.setTimeout=(f,t,...a)=>_st(f,(t||0)/(window.TS_||10),...a);
window.zzz=ms=>new Promise(r=>_st(r,ms));
window.SIM=(sec,f,fps=30)=>{ const od=E.draw, orr=E.render, ob=E.bake; E.draw=()=>{}; E.render=function(v){ v.forEach(q=>this.prep(q)); this.list&&(this.list.length=0); this.lights&&(this.lights.length=0); }; E.bake=()=>{}; const dt=1/fps, n=Math.round(sec*fps); let err=null; try{ for(let i=0;i<n;i++){ if(f&&f(i*dt,i)===false) break; gameTick(dt); camera(dt); drawAll(dt); markers(); if(hintT>0) hintT-=dt; bubble(dt); } }catch(e){ err=e; } finally{ E.draw=od; E.render=orr; E.bake=ob; } if(err) throw err; return [PL.x,PL.y,PL.z].map(v=>+v.toFixed(2)).join(',')+' '+PL.anim+' '+MODE; };
// a robot that rides a DRIVE game: steers to the next thing. gives what happened
window.BOT=(max=120)=>{ const m=MINI, Q=m&&m.Q; if(!Q) return 'no ride'; const t0=time, id=m.id; let n=0; SIM(max,()=>{ if(MINI!==m) return false; const q=m.next(m); if(Q.dn||!q){ input.x=input.y=0; input.hold=input.down=false; return; } const d=angDiff(Math.atan2(wx(q.x-Q.x),wx(q.z-Q.z)),camYaw); input.x=-Math.sin(d); input.y=-Math.cos(d); if(m.o.swim){ const s=(m.o.seat||[0,1,0])[1]-.4, y=(q.y??Q.y+s)-s; input.hold=y>Q.y+.35; input.down=y<Q.y-.35; } else if(m.o.fly){ input.hold=(q.y??Q.y)>Q.y+.4; } n++; }); input.x=input.y=0; input.hold=input.down=false; return id+' '+(MINI===m?'NOT finished ':'finished ')+(time-t0).toFixed(1)+'s '+m.score+'/'+m.L.length; };
return 1;
