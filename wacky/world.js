'use strict';
/* Wacky Isle: de eilanden (zand, gras, water, bomen) en de gebouwen waar je iets leert. */

const ROND = 17.5; // tot hier kan je wandelen
const EILAND = [
  {id:'sunny',  nl:'Sunny Isle',  en:'Sunny Isle',  zand:'#f3dc9a', gras:'#79c04a', gras2:'#5ea83a', water:'#2fb5d9', diep:'#1a7fb8', boom:'palm', lucht:{sun:[-.5,.85,.6], sunC:[2.1,1.85,1.45], sky:[.62,.78,1], gnd:[.4,.33,.22], top:lin('#2f9be8'), fog:lin('#bfe9f7'), fogD:.011}},
  {id:'jungle', nl:'Jungle Isle', en:'Jungle Isle', zand:'#e7cf8a', gras:'#3f9a3a', gras2:'#2f7d2c', water:'#27a3a8', diep:'#167676', boom:'jungle', lucht:{sun:[.4,.85,.5], sunC:[1.9,1.8,1.35], sky:[.6,.78,.8], gnd:[.3,.32,.2], top:lin('#4cae9a'), fog:lin('#cfe9d8'), fogD:.013}},
  {id:'frosty', nl:'Frosty Isle', en:'Frosty Isle', zand:'#dfe9f2', gras:'#f4f8fb', gras2:'#dce8f2', water:'#4f8fd0', diep:'#2d5f9e', boom:'den', lucht:{sun:[-.4,.7,.7], sunC:[1.9,1.9,2.05], sky:[.75,.82,.98], gnd:[.5,.55,.62], top:lin('#6aa8e6'), fog:lin('#e6f0fa'), fogD:.012}}
];
// gebouwen: plek, straal (botsen), plek van de deurmat
const PLEK = {
  ei:     {x:-7.5, z:-5.5, r:2.2, mat:[-6.2,-3.4]},
  fusie:  {x: 7.5, z:-5.5, r:2.2, mat:[ 6.2,-3.4]},
  boom:   {x:-9.5, z: 4.5, r:1.6, mat:[-7.4, 4.6]},
  weeg:   {x: 9.5, z: 4.5, r:1.4, mat:[ 7.3, 4.6]},
  klok:   {x: 0,   z:-11,  r:1.7, mat:[ 0,  -8.6]},
  boot:   {x: 0,   z: 17.2,r:.1,  mat:[ 0,  15.6]},
  boek:   {x:-3.6, z:-9.2, r:.9,  mat:[-3.6,-7.8]}
};
const BOT = []; // [x,z,r] waar je niet door kan
const vlak = (b,w,d,x,y,z,c,aux) => b.add({p:[-w/2,0,-d/2,w/2,0,-d/2,w/2,0,d/2,-w/2,0,d/2],n:[0,1,0,0,1,0,0,1,0,0,1,0],i:[0,1,2,0,2,3]},T(x,y,z),c,aux);
const wSPH = G.sphere(18,11), wSPHs = G.sphere(10,6);
function blob(seed, amp=.14) { const g=G.sphere(16,10); for(let i=0;i<g.p.length;i+=3){const k=1+amp*(Math.sin(g.p[i]*4+seed)*Math.cos(g.p[i+1]*3.3+seed*2)+Math.sin(g.p[i+2]*5+seed*3)*.7);g.p[i]*=k;g.p[i+1]*=k;g.p[i+2]*=k;} return g; }
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

function palm(b,x,z,s,r){
  const h=3.4*s, kr=r()*6.28, lean=.25+r()*.2;
  for(let i=0;i<9;i++){ const t=i/8; b.add(G.cyl(.2*s*(1-t*.35),.18*s*(1-t*.35),.42*s,10),T(x+Math.sin(kr)*lean*t*t*h*.5,t*h,z+Math.cos(kr)*lean*t*t*h*.5),i%2?'#a77a4a':'#8d6239'); }
  const tx=x+Math.sin(kr)*lean*h*.5, tz=z+Math.cos(kr)*lean*h*.5;
  for(let i=0;i<7;i++){ const a=i/7*Math.PI*2+r(); b.add(G.sheet((u,v)=>{const L=1.9*s;return[ (v-.5)*.55*s*Math.sin(u*Math.PI), -u*u*.9*s+u*.25*s, u*L];},10,4,.02),T(tx,h,tz,0,a),i%2?'#3f9a3a':'#4fae43',3); }
  for(let i=0;i<3;i++) b.add(wSPHs,T(tx+Math.cos(i*2)*.2*s,h-.15*s,tz+Math.sin(i*2)*.2*s,0,0,0,.16*s),'#6b4a22');
  BOT.push([x,z,.45*s]);
}
function jungleBoom(b,x,z,s,r){
  b.add(G.lathe([[.45*s,0],[.28*s,.4*s],[.22*s,2.4*s],[.12*s,3.2*s]],12),T(x,0,z),'#6a4a2e');
  for(let i=0;i<6;i++){ const a=i*1.1+r()*2; b.add(blob(i+x,.12),T(x+Math.cos(a)*.7*s,(3+r()*.8)*s,z+Math.sin(a)*.7*s,0,a,0,(1.1+r()*.4)*s,(.75)*s,(1.1)*s),[`#2f8a35`,`#3f9a3a`,`#257a2c`][i%3],3); }
  for(let i=0;i<4;i++) b.add(G.capsule(.03,1.2*s,4),T(x+Math.cos(i*1.6)*.9*s,2.4*s,z+Math.sin(i*1.6)*.9*s),'#3a7a2a');
  BOT.push([x,z,.5*s]);
}
function den(b,x,z,s){
  b.add(G.cyl(.18*s,.14*s,1*s,8),T(x,.5*s,z),'#6b4a30');
  for(let i=0;i<4;i++){ const y=(1+i*.75)*s, r=(1.3-i*.28)*s; b.add(G.lathe([[r,0],[0,1.1*s]],14),T(x,y,z),i%2?'#2f6d4c':'#3b7d58'); b.add(G.lathe([[r*.9,0],[0,.45*s]],14),T(x,y+.62*s,z),'#ffffff'); }
  BOT.push([x,z,.6*s]);
}
const F='"Baloo 2",sans-serif';
function bord(tekst, kleur='#ff8a1f') { const c=document.createElement('canvas'); c.width=512; c.height=160; const x=c.getContext('2d'); x.fillStyle='#17264d'; x.beginPath(); x.roundRect(4,4,504,152,36); x.fill(); x.lineWidth=10; x.strokeStyle=kleur; x.stroke(); x.fillStyle='#fff3d0'; x.textAlign='center'; x.textBaseline='middle'; let f=92; do{ x.font=`800 ${f}px ${F}`; f-=4; }while(x.measureText(tekst).width>450&&f>30); x.fillText(tekst,256,86); return E.texture(c); }

const WM = {}; // wereld-meshes
function bouwEiland(i){
  const I=EILAND[i], b=new Build(), r=rng(1000+i*77); BOT.length=0;
  b.add(G.disc(48),T(0,-.35,0,0,0,0,160),I.diep,5);
  b.add(G.lathe([[23,-.6],[22,-.1],[20.5,.05],[19.2,.12],[0,.12]],64),M4.id(),I.zand,1);
  b.add(G.lathe([[18.2,.1],[17.6,.2],[16,.24],[0,.24]],64),M4.id(),I.gras,2);
  for(let k=0;k<40;k++){ const a=r()*6.28, d=r()*15; b.add(G.disc(12),T(Math.cos(a)*d,.245,Math.sin(a)*d,0,0,0,.6+r()*1.4,1,.6+r()*1.4),I.gras2,2); }
  // pad van de steiger naar het midden en naar elk gebouw
  const pad=(x0,z0,x1,z1)=>{ const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/.85); for(let k=0;k<=n;k++){const t=k/n; b.add(G.cyl(.3,.32,.06,10),T(x0+(x1-x0)*t+(r()-.5)*.15,.26,z0+(z1-z0)*t+(r()-.5)*.15,0,r()*3),i===2?'#c8d6e3':'#e9d7a6',1);} };
  pad(0,15.2,0,2); for(const k of['ei','fusie','boom','weeg','klok']){ const p=PLEK[k]; pad(0,2,p.mat[0],p.mat[1]); }
  // bloemen of stenen
  for(let k=0;k<26;k++){ const a=r()*6.28, d=3+r()*13.5, x=Math.cos(a)*d, z=Math.sin(a)*d; if(Object.values(PLEK).some(p=>Math.hypot(p.x-x,p.z-z)<p.r+1.2))continue;
    if(i===2) b.add(blob(k,.2),T(x,.3,z,0,k,0,.3+r()*.3,.22,.3),'#c9d3dc');
    else{ b.add(G.capsule(.02,.25,4),T(x,.37,z),'#3a8a2a'); b.add(wSPHs,T(x,.52,z,0,0,0,.1,.06,.1),['#ff5a8a','#ffd21f','#ffffff','#b98cff','#ff8a1f'][k%5],5); } }
  // bomen langs de rand
  for(let k=0;k<22;k++){ const a=k/22*Math.PI*2+r()*.15, d=15.3+r()*1.6, x=Math.cos(a)*d, z=Math.sin(a)*d; if(Math.abs(x)<2.6&&z>10)continue; if(Object.values(PLEK).some(p=>Math.hypot(p.x-x,p.z-z)<p.r+1.3))continue;
    const s=.85+r()*.35; if(I.boom==='palm')palm(b,x,z,s,r); else if(I.boom==='jungle')jungleBoom(b,x,z,s,r); else den(b,x,z,s); }
  // steiger
  for(let k=0;k<9;k++){ b.add(G.rbox(2.2,.12,.46,.03,1),T(0,.32,13.8+k*.5,0,(r()-.5)*.03),k%2?'#b88350':'#a5733f'); }
  for(const sx of[-1,1])for(let k=0;k<3;k++) b.add(G.cyl(.09,.09,1.3,8),T(sx*1.05,-.2,14.2+k*1.8),'#7a5230');
  // ---- eierkraam ----
  const E_=PLEK.ei, Bx=(w,h,d,x,y,z,c,aux=0,rr=.05,ry=0)=>b.add(G.rbox(w,h,d,rr,2),T(x,y,z,0,ry),c,aux);
  { const x=E_.x,z=E_.z,ry=.75; const m=(dx,dz)=>[x+Math.cos(ry)*dx+Math.sin(ry)*dz, z-Math.sin(ry)*dx+Math.cos(ry)*dz];
    let [px,pz]=m(0,0); Bx(3.2,1.1,1.2,px,.8,pz,'#ffb84d',0,.08,ry); Bx(3.4,.14,1.4,px,1.42,pz,'#fff4dc',0,.05,ry);
    for(const sx of[-1.5,1.5]){ const [qx,qz]=m(sx,.4); b.add(G.cyl(.07,.07,2.6,10),T(qx,1.5,qz),'#fff4dc'); }
    for(let k=0;k<8;k++){ const [qx,qz]=m(-1.6+k*.46,.05); b.add(G.rbox(.47,.06,2,.02,1),T(qx,2.8,qz,.3,ry),k%2?'#fff4dc':'#ff5a8a'); }
    [px,pz]=m(0,-.9); b.add(G.lathe([[0,0],[.5,.05],[.62,.6],[.5,1.15],[0,1.45]],18),T(px,1.4,pz,0,0,0,1.15),'#fff6e9',5);
    for(let k=0;k<5;k++){ const a=k/5*6.28; b.add(wSPHs,T(px+Math.cos(a)*.55,2.2+Math.sin(k*3)*.2,pz+Math.sin(a)*.55,0,0,0,.14,.18,.14),['#ff5a8a','#59c8ff','#ffd23f','#5ee07a','#b98cff'][k],5); }
    BOT.push([x,z,1.9]); WM.eiPos={x,z,ry};
  }
  // ---- fusiemachine ----
  { const x=PLEK.fusie.x,z=PLEK.fusie.z;
    b.add(G.cyl(1.6,1.75,.4,24),T(x,.45,z),'#6a7ba8'); b.add(G.cyl(1.25,1.25,.08,24),T(x,.68,z),'#ffd21f',5);
    for(const s of[-1,1]){ b.add(G.cyl(.55,.6,.3,18),T(x+s*1.05,.85,z+.2),'#3b4a78'); b.add(G.capsule(.08,1.4,8),T(x+s*.55,1.6,z-.35,0,0,s*.7),'#ff5a8a',5); }
    b.add(G.lathe([[.5,0],[.62,.9],[.95,1.6],[.9,1.7],[.3,1.7],[0,1.72]],20),T(x,.6,z-.5),'#8fa1d6',5);
    b.add(G.cyl(.12,.12,.9,10),T(x,2.7,z-.5),'#3b4a78'); b.add(wSPH,T(x,3.25,z-.5,0,0,0,.28),'#ffd21f',5);
    BOT.push([x,z,1.8]);
  }
  // ---- weetjesboom ----
  { const x=PLEK.boom.x,z=PLEK.boom.z;
    b.add(G.lathe([[.9,0],[.55,.5],[.48,2.2],[.3,3.4]],14),T(x,0,z),'#7a5230');
    for(let k=0;k<7;k++){ const a=k/7*6.28; b.add(blob(k+30,.12),T(x+Math.cos(a)*1.2,3.6+Math.sin(k*2)*.4,z+Math.sin(a)*1.2,0,k,0,1.3,1,1.3),i===2?'#e8f0f6':['#3f9a3a','#4fae43','#2f8a35'][k%3],3); }
    b.add(blob(9,.1),T(x,4.6,z,0,0,0,1.6,1.1,1.6),i===2?'#ffffff':'#4fae43',3);
    for(let k=0;k<6;k++){ const a=k*1.05; b.add(wSPHs,T(x+Math.cos(a)*1.9,3.2+Math.sin(k)*.6,z+Math.sin(a)*1.9,0,0,0,.18),['#ff5a8a','#ffd21f','#ff8a1f'][k%3],5); }
    BOT.push([x,z,1.1]);
  }
  // ---- weegschaal (onderstel) ----
  { const x=PLEK.weeg.x,z=PLEK.weeg.z; b.add(G.lathe([[.7,0],[.5,.3],[.2,.4],[.15,1.6],[.25,1.7],[0,1.75]],16),T(x,.2,z),'#e5392f',5); BOT.push([x,z,1]); }
  // ---- klokkentoren ----
  { const x=PLEK.klok.x,z=PLEK.klok.z; b.add(G.rbox(2.4,4.4,2.4,.1,2),T(x,2.4,z),'#f4e3c4'); b.add(G.lathe([[1.75,0],[0,1.8]],4),T(x,4.6,z,0,Math.PI/4),'#e5392f'); b.add(G.cyl(1.05,1.05,.15,32),T(x,3.4,z+1.22,Math.PI/2),'#17264d'); b.add(G.cyl(.92,.92,.16,32),T(x,3.4,z+1.24,Math.PI/2),'#fffaf0'); for(let k=0;k<12;k++){const a=k/12*6.28; b.add(G.rbox(.06,k%3?.12:.22,.04,.01,1),T(x+Math.sin(a)*.78,3.4+Math.cos(a)*.78,z+1.33,0,0,-a),'#17264d');} b.add(G.rbox(1,1.6,.1,.08,2),T(x,.8,z+1.2),'#8a5a2c'); BOT.push([x,z,1.6]); }
  // ---- boek (verzamelboek) ----
  { const x=PLEK.boek.x,z=PLEK.boek.z; b.add(G.rbox(.9,.9,.6,.08,2),T(x,.45,z),'#b8793a'); b.add(G.rbox(1.2,.16,.9,.06,2),T(x,1.0,z,-.35),'#7a4fd0'); b.add(G.rbox(1.05,.1,.8,.04,2),T(x,1.08,z,-.35),'#fffaf0'); BOT.push([x,z,.7]); }
  WM.eiland?.free?.(); WM.eiland=b.mesh();
  const wit=new Build(); for(let k=0;k<70;k++){ const a=k/70*Math.PI*2; wit.add(blob(k,.2),T(Math.cos(a)*19.6,.08,Math.sin(a)*19.6,0,a,0,.9,.06,.4),'#ffffff',4); } WM.schuim=wit.mesh();
  if(!WM.wolk){ const w=new Build(); [[-24,15,-40,2.6],[4,18,-46,3.2],[26,14,-38,2.3],[-32,16,26,3],[10,17,44,3.2],[34,15,24,2.5]].forEach(([x,y,z,s],k)=>{for(let q=0;q<5;q++)w.add(blob(q+k,.06),T(x+(q-2)*1.15*s,y+Math.sin(q*2+k)*.3*s,z,0,q,0,s*(1-.16*Math.abs(q-2)),s*.62*(1-.12*Math.abs(q-2)),s*.7),'#ffffff',6);}); WM.wolk=w.mesh(); }
  if(!WM.boot){ const t=new Build(); t.add(G.lathe([[0,0],[.7,.05],[.95,.45],[1,.6]],16),T(0,0,0,0,0,0,1,1,1.9),'#e5392f'); t.add(G.rbox(1.5,.1,2.8,.05,1),T(0,.55,0),'#f4e3c4'); t.add(G.cyl(.06,.06,2.4,8),T(0,1.7,-.2),'#7a5230'); t.add(G.sheet((u,v)=>[0,u*1.9,-v*1.3+.05*Math.sin(u*3)],6,6,.02),T(0,.8,-.3),'#fffaf0'); WM.boot=t.mesh(); }
  if(!WM.wijzer){ WM.wijzer=new Build().add(G.rbox(.08,1,.04,.02,1),T(0,.5,0),'#17264d').mesh(); WM.balk=new Build().add(G.rbox(3.2,.14,.5,.06,2),M4.id(),'#ffd21f',5).add(G.cyl(.6,.65,.12,20),T(-1.4,.12,0),'#ffffff').add(G.cyl(.6,.65,.12,20),T(1.4,.12,0),'#ffffff').mesh(); WM.ei=new Build().add(G.lathe([[0,0],[.18,.03],[.22,.22],[.16,.4],[0,.48]],14),M4.id(),'#fff6e9',5).mesh(); WM.vlek=new Build().add(wSPHs,M4.id(),'#ffffff').mesh();
    const s=new Build(); s.add(G.cyl(.16,.16,.05,14),M4.id(),'#fff1d6',5); s.add(G.torus(.12,.03,0,Math.PI*2,14,6),T(0,.03,0,Math.PI/2),'#ff9ab8',5); WM.schelp=s.mesh();
    const c=['#e5392f','#f7c21b','#3fa34d','#2f6fe0','#e85a9b','#ff8a1f']; WM.conf=c.map(k=>new Build().add(G.rbox(.12,.015,.08,.005,1),M4.id(),k,4).mesh());
    WM.ring=new Build().add(G.ring(.5,.62,32),M4.id(),'#ffd21f',4).mesh();
    WM.hart=new Build().add(wSPHs,T(-.08,0,0,0,0,0,.12),'#ff4f7a',5).add(wSPHs,T(.08,0,0,0,0,0,.12),'#ff4f7a',5).add(G.lathe([[.19,0],[0,-.22]],12),T(0,-.02,0),'#ff4f7a',5).mesh();
    WM.quad=new Build().add(G.quad(),M4.id(),'#ffffff').mesh();
  }
}
function tekenEiland(t, opt){
  E.draw(WM.eiland,M4.id()); E.draw(WM.wolk,T(Math.sin(t*.02)*4,0,0),{noShadow:true});
  E.draw(WM.schuim,T(0,Math.sin(t*1.2)*.02,0,0,t*.01,0,1+Math.sin(t*.9)*.006),{noShadow:true,alpha:.75});
  E.draw(WM.boot,T(1.9,-.15+Math.sin(t*1.3)*.06,18.4,Math.sin(t*1.1)*.04,.1,Math.sin(t*.9)*.05,.9));
  // klok: echte (spel)tijd
  const k=PLEK.klok, u=opt.uur, mm=opt.min;
  E.draw(WM.wijzer,T(k.x,3.4,k.z+1.36,0,0,-(u%12+mm/60)/12*Math.PI*2,1.1,.5,1));
  E.draw(WM.wijzer,T(k.x,3.4,k.z+1.38,0,0,-mm/60*Math.PI*2,.8,.75,1));
  // weegschaal wiebelt
  const w=PLEK.weeg; E.draw(WM.balk,T(w.x,2.05,w.z,0,Math.PI/2,Math.sin(t*.9)*.12));
  // fusiemachine lampje
  const f=PLEK.fusie, pul=.9+Math.sin(t*5)*.1; E.draw(WM.vlek,T(f.x,3.25,f.z-.5,0,0,0,.32*pul),{alpha:.35,noShadow:true});
}
