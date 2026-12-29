window.PAINT=()=>{ if(!window.KEEP) camCut=1; camera(.001); PT.step(.001); drawAll(.001); markers(); bubble(.001); const dbg=$('#fps'); if(dbg) dbg.hidden=true; return (E.cntT/1000|0)+'k '+E.cntD; };
window.HUSH=()=>{ $('#banner').hidden=true; $('#melding').hidden=true; hintT=0; sayT=0; praat.hidden=true; $('#feit').hidden=true; };
window.NOHUD=(v=true)=>{ let e=document.getElementById('nohud'); if(!e){ e=document.createElement('style'); e.id='nohud'; document.head.append(e); } e.textContent=v?'body>*:not(canvas):not(script){visibility:hidden!important}':''; };
// look at place x, z from distance d, height h and direction a (degrees; 0 = from the south)
window.AT=(x,z,d=12,h=6,a=0,up=1.5,fov=.8)=>{ a*=Math.PI/180; const y=gh(x,z); window.CAMF=()=>[[x+Math.sin(a)*d,y+h,z+Math.cos(a)*d],[x,y+up,z],fov]; };
window.ROAM=(x,z,yaw)=>{ window.CAMF=null; CK.tp(x,z,yaw); };
const _st=window.__st||(window.__st=window.setTimeout.bind(window)); window.setTimeout=(f,t,...a)=>_st(f,(t||0)/10,...a);
window.zzz=ms=>new Promise(r=>_st(r,ms));
window.SIM=(sec,f,fps=30)=>{ const od=E.draw, orr=E.render, ob=E.bake; E.draw=()=>{}; E.render=function(v){ v.forEach(q=>this.prep(q)); this.list&&(this.list.length=0); this.lights&&(this.lights.length=0); }; E.bake=()=>{}; const dt=1/fps, n=Math.round(sec*fps); let err=null; try{ for(let i=0;i<n;i++){ if(f&&f(i*dt,i)===false) break; gameTick(dt); camera(dt); drawAll(dt); markers(); if(hintT>0) hintT-=dt; bubble(dt); } }catch(e){ err=e; } finally{ E.draw=od; E.render=orr; E.bake=ob; } if(err) throw err; return [PL.x,PL.y,PL.z].map(v=>+v.toFixed(2)).join(',')+' '+PL.anim+' '+MODE; };
return 1;
