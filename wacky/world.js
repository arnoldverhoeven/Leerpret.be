'use strict';
/* Wacky Isle: de eilanden (zand, gras, water, bomen) en de gebouwen waar je iets leert. */

let ROND = 17.5; // walkable radius (bigger on the paid worlds)
const L_=lin;
// k: size of the world (1 = normal, 1.25 = big). nodig: animals to discover before it opens. betaal: needs the full game
const EILAND = [
  {id:'coconut', emo:'🥥', en:'Coconut Cove',          nl:'Coconut Cove',          k:1,    nodig:0,  zand:'#f3dc9a', gras:'#79c04a', gras2:'#5ea83a', diep:'#1a9fd0', pad:'#e9d7a6', boom:'palm',  deco:'bloem', lucht:{sun:[-.5,.85,.6], sunC:[2.1,1.85,1.45], sky:[.62,.78,1], gnd:[.4,.33,.22], top:L_('#2f9be8'), fog:L_('#bfe9f7'), fogD:.011}},
  {id:'mushroom',emo:'🍄', en:'Mushroom Hollow',       nl:'Mushroom Hollow',       k:1,    nodig:3,  zand:'#c9a77a', gras:'#5fa64a', gras2:'#4c8f3c', diep:'#2a7f8a', pad:'#d9c3a0', boom:'paddo', deco:'paddo', lucht:{sun:[.3,.8,.6], sunC:[1.9,1.6,1.4], sky:[.66,.72,.95], gnd:[.35,.3,.25], top:L_('#7a8fe0'), fog:L_('#e6d8f2'), fogD:.013}},
  {id:'bubble',  emo:'🍬', en:'Bubblegum Bay',         nl:'Bubblegum Bay',         k:1,    nodig:7,  zand:'#ff9ccf', gras:'#5fd47a', gras2:['#ff5fa8','#ffb02e','#b46bff','#2ec4ff','#ff6b6b','#ffe14d'], diep:'#22b8e6', pad:['#ff4f9a','#ffd23f','#7d5cff','#2ec4ff','#ff8a1f'], boom:'snoep', deco:'snoep', lucht:{sun:[-.4,.85,.55], sunC:[1.85,1.7,1.7], sky:[.6,.62,1], gnd:[.45,.3,.4], top:L_('#4f8ff0'), fog:L_('#f2c6ff'), fogD:.008}},
  {id:'jungle',  emo:'🌴', en:'Jungle Jamboree',       nl:'Jungle Jamboree',       k:1.25, nodig:10, betaal:1, zand:'#e7cf8a', gras:'#3f9a3a', gras2:'#2f7d2c', diep:'#167676', pad:'#d8c08a', boom:'jungle', deco:'bloem', lucht:{sun:[.4,.85,.5], sunC:[1.9,1.8,1.35], sky:[.6,.78,.8], gnd:[.3,.32,.2], top:L_('#4cae9a'), fog:L_('#cfe9d8'), fogD:.011}},
  {id:'frost',   emo:'❄️', en:'Frostbite Fjord',       nl:'Frostbite Fjord',       k:1.25, nodig:14, betaal:1, zand:'#dfe9f2', gras:'#f4f8fb', gras2:'#dce8f2', diep:'#2d5f9e', pad:'#c8d6e3', boom:'den', deco:'steen', lucht:{sun:[-.4,.7,.7], sunC:[1.9,1.9,2.05], sky:[.75,.82,.98], gnd:[.5,.55,.62], top:L_('#6aa8e6'), fog:L_('#e6f0fa'), fogD:.010}},
  {id:'safari',  emo:'🦁', en:'Sizzle Safari',         nl:'Sizzle Safari',         k:1.3,  nodig:18, betaal:1, zand:'#e8c88a', gras:'#d8b45a', gras2:'#c9a24a', diep:'#2a8fb0', pad:'#f0dcaa', boom:'acacia', deco:'steen', lucht:{sun:[-.6,.6,.55], sunC:[2.4,1.8,1.2], sky:[.8,.72,.6], gnd:[.45,.35,.22], top:L_('#f0a050'), fog:L_('#ffe2b0'), fogD:.011}},
  {id:'dino',    emo:'🌋', en:'Dino Volcano',          nl:'Dino Volcano',          k:1.3,  nodig:22, betaal:1, zand:'#5a4a44', gras:'#4f7a3a', gras2:'#3a5f2c', diep:'#c2401a', pad:'#8a7a70', boom:'varen', deco:'rots', vulkaan:1, lucht:{sun:[.5,.6,.5], sunC:[2.2,1.4,1.0], sky:[.7,.5,.45], gnd:[.4,.2,.15], top:L_('#6a3a5a'), fog:L_('#e8a080'), fogD:.013}},
  {id:'rainbow', emo:'🌈', en:'Rainbow Cloud Kingdom', nl:'Rainbow Cloud Kingdom', k:1.35, nodig:26, betaal:1, zand:'#ffc4e6', gras:'#8fe08a', gras2:['#ff7a7a','#ffb35c','#ffe066','#6fe08a','#6cc8ff','#b98cff'], diep:'#d9c8ff', pad:['#ff5a5a','#ff9a3c','#ffd23f','#4fd36a','#3fb0ff','#9b6bff'], boom:'wolk', deco:'regenboog', regenboog:1, lucht:{sun:[-.3,.9,.5], sunC:[2,1.9,1.85], sky:[.58,.7,1], gnd:[.55,.6,.5], top:L_('#4f86ec'), fog:L_('#c9d8ff'), fogD:.007}}
];
// buildings: place, radius (collisions), door mat (base size; scaled per world)
const BASIS = {
  ei:     {x:-7.5, z:-5.5, r:2.2, mat:[-6.2,-3.4]},
  fusie:  {x: 7.5, z:-5.5, r:2.2, mat:[ 6.2,-3.4]},
  boom:   {x:-9.5, z: 4.5, r:1.6, mat:[-7.4, 4.6]},
  weeg:   {x: 9.5, z: 4.5, r:1.4, mat:[ 7.3, 4.6]},
  klok:   {x: 0,   z:-11,  r:1.7, mat:[ 0,  -8.6]},
  boot:   {x: 0,   z: 17.2,r:.1,  mat:[ 0,  15.6]},
  boek:   {x:-3.6, z:-9.2, r:.9,  mat:[-3.6,-7.8]},
  kast:   {x: 4.2, z:-9.0, r:1.2, mat:[ 3.9,-7.3]}
};
let PLEK = BASIS, SCH = 1;
// coastline per world: radius factor by angle (a = atan2(z,x)); the dock side (+z) stays 1
const VORM = {
  coconut: a=>1+.05*Math.sin(3*a+1)+.03*Math.sin(7*a),
  mushroom:a=>1+.26*Math.abs(Math.sin(2*a))**3+.03*Math.sin(9*a),                 // four-leaf clover
  bubble:  a=>1+.2*Math.max(0,Math.cos(5*a+Math.PI))**2+.02*Math.sin(11*a),         // flower with five petals
  jungle:  a=>1/Math.sqrt(Math.cos(a)**2/1.69+Math.sin(a)**2)+.05*Math.sin(9*a+2),  // long island east-west
  frost:   a=>1+.1*Math.sin(6*a)+.06*Math.sin(11*a+2)+.04*Math.sin(17*a),           // jagged fjords
  safari:  a=>(Math.abs(Math.cos(a))**4+Math.abs(Math.sin(a))**4)**-.25+.02*Math.sin(13*a), // square mesa
  dino:    a=>1+.22*Math.max(0,-Math.sin(a))**2+.07*Math.sin(5*a+1),                 // stretches toward the volcano
  rainbow: a=>1+.06*Math.sin(4*a)+.04*Math.sin(9*a+1)
};
let vormF = VORM.coconut;
const vorm = a => { const k=vormF(a), d=Math.abs(((a-Math.PI/2+Math.PI*3)%(Math.PI*2))-Math.PI), w=Math.min(1,Math.max(0,(d-.25)/.35)); return 1+(k-1)*w; };
const kust = g => { for(let j=0;j<g.p.length;j+=3){ const k=vorm(Math.atan2(g.p[j+2],g.p[j])); g.p[j]*=k; g.p[j+2]*=k; } return g; };
const BLAD = {frost:['#e8f0f6','#ffffff','#d8e6f0'], bubble:['#ffb3d9','#c9b3ff','#b3e5ff'], rainbow:['#ffb3d9','#fff2a8','#b3e5ff'], safari:['#8aa848','#9ab854','#7a9a3c'], mushroom:['#b98cff','#e5392f','#ff8a1f'], dino:['#3f7a3a','#4f8a43','#2f6a35']};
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
function paddo(b,x,z,s,r){ const h=(2+r()*1.5)*s, c=['#e5392f','#b98cff','#ff8a1f','#59c8ff'][Math.floor(r()*4)]; b.add(G.lathe([[.4*s,0],[.3*s,.3*s],[.28*s,h]],12),T(x,0,z),'#fff4e0'); b.add(G.lathe([[1.6*s,0],[1.5*s,.25*s],[1.1*s,.8*s],[.5*s,1.1*s],[0,1.2*s]],20),T(x,h-.2*s,z),c,5); for(let k=0;k<6;k++){const a=k*1.1+r(); b.add(wSPHs,T(x+Math.cos(a)*.9*s,h+.45*s,z+Math.sin(a)*.9*s,0,0,0,.18*s,.08*s,.18*s),'#ffffff');} BOT.push([x,z,.5*s]); }
function snoep(b,x,z,s,r){ if(r()<.5){ b.add(G.cyl(.08*s,.08*s,2.6*s,8),T(x,1.3*s,z),'#ffffff'); b.add(G.cyl(.9*s,.9*s,.25*s,24),T(x,2.9*s,z,Math.PI/2,r()*3),['#ff6fb5','#59c8ff','#ffd23f'][Math.floor(r()*3)],5); for(let k=0;k<3;k++) b.add(G.torus((.25+k*.22)*s,.06*s,0,Math.PI*2,20,6),T(x,2.9*s,z,Math.PI/2,r()*3),'#ffffff',5); }
  else { b.add(G.cyl(.12*s,.15*s,2*s,8),T(x,1*s,z),'#f4d0a0'); for(let k=0;k<5;k++) b.add(blob(k+x,.12),T(x+Math.cos(k*1.3)*.5*s,(2.4+r()*.6)*s,z+Math.sin(k*1.3)*.5*s,0,k,0,1*s),['#ff5fa8','#a46bff','#38c6ff','#ffb02e'][(k+Math.floor(x*7))&3],6); } BOT.push([x,z,.4*s]); }
function acacia(b,x,z,s,r){ b.add(G.lathe([[.3*s,0],[.2*s,.5*s],[.16*s,2.6*s]],10),T(x,0,z,0,0,.1),'#7a5230'); for(const k of[-1,1]) b.add(G.capsule(.1*s,1.2*s,6),T(x+k*.4*s,2.7*s,z,0,0,-k*.7),'#7a5230'); b.add(blob(x,.08),T(x,3.3*s,z,0,0,0,2.2*s,.45*s,1.8*s),'#6f9a3a',3); BOT.push([x,z,.4*s]); }
function varen(b,x,z,s,r){ for(let k=0;k<8;k++){ const a=k/8*Math.PI*2+r(); b.add(G.sheet((u,v)=>[(v-.5)*.5*s*Math.sin(u*Math.PI),u*1.6*s-u*u*1.1*s,u*1.8*s],8,3,.02),T(x,0,z,0,a),k%2?'#3f8a3a':'#4f9a43',3); } b.add(blob(x,.2),T(x+1.2*s,.4,z+.6,0,0,0,.6*s,.4*s,.6*s),'#4a3e3a'); BOT.push([x,z,.6*s]); }
const REGEN=['#ff9aa8','#ffc27a','#fff08a','#9df0a6','#9ed8ff','#c9a8ff']; let wolkN=0;
function wolkBoom(b,x,z,s,r){ const c=REGEN[wolkN++%6], c2=REGEN[(wolkN+1)%6]; for(let k=0;k<6;k++) b.add(blob(k+x,.08),T(x+Math.cos(k)*.9*s,(.8+r()*1.6)*s,z+Math.sin(k)*.9*s,0,k,0,(.9+r()*.5)*s),k%3===0?c2:c,6); b.add(G.cyl(.05*s,.05*s,1*s,6),T(x,.5*s,z),'#ffd23f'); BOT.push([x,z,.7*s]); }
const F='"Baloo 2",sans-serif';
function bord(tekst, kleur='#ff8a1f') { const c=document.createElement('canvas'); c.width=512; c.height=160; const x=c.getContext('2d'); x.fillStyle='#17264d'; x.beginPath(); x.roundRect(4,4,504,152,36); x.fill(); x.lineWidth=10; x.strokeStyle=kleur; x.stroke(); x.fillStyle='#fff3d0'; x.textAlign='center'; x.textBaseline='middle'; let f=92; do{ x.font=`800 ${f}px ${F}`; f-=4; }while(x.measureText(tekst).width>450&&f>30); x.fillText(tekst,256,86); return E.texture(c); }

const WM = {}; // wereld-meshes
// what makes every world different: props on the island and little islets around it
function eilandje(b,x,z,s,I,r){ if(I.regenboog){ b.add(G.lathe([[3*s,.3],[2.2*s,-1.5*s],[.6*s,-3.2*s],[0,-3.6*s]],14),T(x,0,z),'#b9a6e8',6); b.add(G.cyl(3*s,3.1*s,.35,18),T(x,.2,z),I.gras,2); }
  else{ b.add(G.lathe([[3.4*s,-.5],[2.9*s,.1],[0,.15]],20),T(x,0,z),I.zand,1); b.add(G.lathe([[2.2*s,.1],[0,.22]],18),T(x,0,z),I.gras,2); }
  const k=I.boom; ({palm:()=>palm(b,x,z,s,r),jungle:()=>jungleBoom(b,x,z,s,r),den:()=>den(b,x,z,s),paddo:()=>paddo(b,x,z,s*1.3,r),snoep:()=>snoep(b,x,z,s,r),acacia:()=>acacia(b,x,z,s,r),varen:()=>varen(b,x,z,s,r),wolk:()=>wolkBoom(b,x,z,s,r)})[k](); }
function extra(I,b,r,V){
  const rondom=(n,d0,d1,f)=>{ for(let k=0;k<n;k++){ const a=r()*6.28, d=(d0+r()*(d1-d0))*vorm(a); f(Math.cos(a)*d,Math.sin(a)*d,k,a); } };
  const vrij=(x,z,m=1.5)=>!Object.values(PLEK).some(p=>Math.hypot(p.x-x,p.z-z)<p.r+m)&&!(Math.abs(x)<2.6&&z>8);
  const isl=[[-31,8,1],[29,-12,.8],[-18,-30,.7],[33,16,.65],[-36,-14,.55]];
  const id=I.id;
  if(id==='coconut'){ isl.slice(0,3).forEach(([x,z,s])=>eilandje(b,x,z,s,I,r));
    for(const [x,z,c] of[[-12,9,'#ff5a8a'],[12.5,8,'#59c8ff'],[-4,13,'#ffd23f']]){ b.add(G.cyl(.05,.05,2.2,6),T(x,1.3,z),'#ffffff'); b.add(G.lathe([[1.3,0],[.9,.22],[0,.45]],12),T(x,2.3,z),c,5); b.add(G.rbox(1.4,.08,.6,.04,1),T(x+.9,.3,z+.4,0,.4),'#ffffff'); }
    b.add(G.lathe([[.9,0],[.8,.4],[.55,.5],[.5,.9],[.3,1],[0,1.05]],8),T(-13.5,0,-2),'#e8c98a',1); for(let k=0;k<4;k++){ const a=k*1.57; b.add(G.rbox(.3,.5,.3,.04,1),T(-13.5+Math.cos(a)*.8,.7,-2+Math.sin(a)*.8),'#e8c98a',1); } BOT.push([-13.5,-2,1]); }
  if(id==='mushroom'){ isl.slice(1,4).forEach(([x,z,s])=>eilandje(b,x,z,s,I,r));
    for(const a of[.79,2.36,3.93,5.5]){ const d=19*vorm(a), x=Math.cos(a)*d, z=Math.sin(a)*d; paddo(b,x,z,2.6,r); BOT.push([x,z,1.4]); }
    // fairy ring of glowing mushrooms + fireflies
    for(let k=0;k<14;k++){ const a=k/14*6.28, x=-12+Math.cos(a)*2.4, z=-1+Math.sin(a)*2.4; b.add(G.cyl(.05,.06,.25,6),T(x,.35,z),'#fff4e0'); b.add(G.lathe([[.18,0],[.1,.1],[0,.13]],10),T(x,.47,z),k%2?'#7fffd4':'#d4a5ff',4); }
    rondom(26,4,16,(x,z,k)=>{ if(vrij(x,z,.5)) b.add(wSPHs,T(x,1+(k%5)*.45,z,0,0,0,.06),'#fff7a8',4); }); }
  if(id==='bubble'){ isl.slice(0,4).forEach(([x,z,s],k)=>{ if(k%2) eilandje(b,x,z,s,I,r); else for(let q=0;q<4;q++) b.add(wSPH,T(x+q*1.4-2,-.2+q%2*.4,z+q%3,0,0,0,1.2-q*.15,.9,1.2),['#ff8ac2','#8ad8ff','#ffe17a','#c9a3ff'][q],5); });
    [.31,1.57+1.26,1.57+2.51,1.57-1.26,1.57-2.51].forEach((a,q)=>{ const d=19.5*vorm(a), x=Math.cos(a)*d, z=Math.sin(a)*d; b.add(G.cyl(.18,.18,5,8),T(x,2.5,z),'#ffffff'); b.add(G.cyl(1.8,1.8,.45,28),T(x,5.6,z,Math.PI/2,a),['#ff6fb5','#59c8ff','#ffd23f','#b98cff','#5ee07a'][q],5); b.add(G.torus(1.2,.12,0,6.28,24,6),T(x,5.6,z,Math.PI/2,a,0,1,1,1.6),'#ffffff',5); BOT.push([x,z,.6]); });
    rondom(12,5,15,(x,z,k)=>{ if(vrij(x,z)) { b.add(G.lathe([[.7,0],[.65,.4],[.4,.75],[0,.85]],14),T(x,.2,z),['#ff6fb5','#59c8ff','#ffd23f','#5ee07a'][k%4],5); b.add(wSPHs,T(x,.95,z,0,0,0,.12),'#ffffff',5); BOT.push([x,z,.7]); } }); }
  if(id==='jungle'){ isl.slice(2,5).forEach(([x,z,s])=>eilandje(b,x,z,s,I,r));
    // waterfall cliff in the east, temple ruin in the west
    const wx=25,wz=-2; b.add(blob(5,.18),T(wx,2.5,wz,0,0,0,3.6,4.2,4),'#7d7a6a'); b.add(G.rbox(.25,4.6,2.2,.1,2),T(wx-3.2,2.3,wz,0,0,.08),'#7fd8ff',4); b.add(G.lathe([[2.4,0],[1.8,.12],[0,.15]],20),T(wx-4.6,.18,wz),'#5fc8f0',5); BOT.push([wx,wz,3.8]);
    const tx=-24,tz=-1; for(let k=0;k<4;k++) b.add(G.rbox(5-k*1.1,.9,5-k*1.1,.06,1),T(tx,.45+k*.9,tz),k%2?'#9a9a7a':'#8a8a6a'); b.add(G.rbox(1,1.2,.2,.1,1),T(tx,4.2,tz+.2),'#5a5a44'); for(const s of[-1,1]) b.add(G.cyl(.35,.4,3,10),T(tx+s*3.2,1.5,tz+3),'#a0a080'); BOT.push([tx,tz,3.2]);
    rondom(18,4,15,(x,z,k)=>{ if(vrij(x,z)) varen(b,x,z,.45,r); }); }
  if(id==='frost'){ // icebergs, an igloo, a frozen pond
    for(let k=0;k<9;k++){ const a=k/9*6.28+.3, d=30+(k%3)*7; b.add(G.lathe([[2.2,0],[1.6,1.6+k%3],[.4,2.6+k%3],[0,2.8+k%3]],6),T(Math.cos(a)*d,-.5,Math.sin(a)*d,0,k),k%2?'#ffffff':'#d8ecff',5); }
    b.add(G.lathe([[2.2,0],[2.1,.8],[1.5,1.7],[0,2.1]],20),T(-13,0,-3),'#ffffff',5); b.add(G.rbox(1.1,1.1,1.6,.3,2),T(-13,.55,-1.2),'#f4f8fb',5); b.add(G.rbox(.7,.8,.2,.2,2),T(-13,.45,-.35),'#2a3d5e'); BOT.push([-13,-3,2.2]);
    b.add(G.disc(28),T(12.5,.26,-1,0,0,0,2.6,1,2.2),'#bfe4ff',5);
    rondom(16,4,16,(x,z,k)=>{ if(vrij(x,z)&&k%2) den(b,x,z,.45); }); }
  if(id==='safari'){ isl.slice(0,2).forEach(([x,z,s])=>eilandje(b,x,z,s,I,r));
    // pride rock, termite mounds, waterhole
    const px=-22,pz=-16; b.add(blob(2,.15),T(px,1.6,pz,0,.5,0,5,2.4,3.6),'#b0875a'); b.add(G.rbox(6,.8,2.2,.3,2),T(px+3,3.6,pz+1.5,0,.5,.12),'#c49a68'); BOT.push([px,pz,4.6]);
    for(const [x,z] of[[16,-14],[-17,10],[19,13]]){ b.add(G.lathe([[.9,0],[.6,1],[.35,2.2],[0,2.6]],9),T(x,0,z),'#b07a4a'); BOT.push([x,z,.9]); }
    b.add(G.disc(28),T(14,.27,-2,0,0,0,3,1,2.2),'#5fb8d8',5);
    rondom(20,4,17,(x,z,k)=>{ if(vrij(x,z,.8)) b.add(G.capsule(.04,.5,4),T(x,.45,z,0,0,(k%3-1)*.3),'#e8d27a'); }); }
  if(id==='dino'){ // rock spires, bones, a bubbling lava pool, steam
    for(let k=0;k<7;k++){ const a=k/7*6.28+.4, d=31+(k%3)*6; b.add(G.lathe([[2.4,0],[1.4,4+k%3*2],[.5,7+k%3*2],[0,7.5+k%3*2]],7),T(Math.cos(a)*d,-.5,Math.sin(a)*d,0,k),'#3e322e'); }
    const bx=13,bz=-9; for(let k=0;k<5;k++) b.add(G.torus(1.3-k*.12,.12,0,Math.PI,16,6),T(bx,0,bz-1.2+k*.6,0,0,0),'#f4ecd8',5); b.add(G.capsule(.2,4,8),T(bx,.25,bz,Math.PI/2),'#f4ecd8',5); b.add(G.rbox(.9,.6,1.2,.25,2),T(bx,.4,bz+2.6),'#f4ecd8',5); BOT.push([bx,bz,1.5]);
    b.add(G.disc(28),T(-13,.27,4,0,0,0,2.4,1,2),'#ff6a1f',4); b.add(G.torus(2.5,.25,0,6.28,28,6),T(-13,.28,4,Math.PI/2,0,0,1,.85,1),'#3e322e'); BOT.push([-13,4,2.2]); }
  if(id==='rainbow'){ // floating islets with rainbow bridges and stars
    const fl=[[-30,6,1,3],[28,-10,.9,5],[-14,-30,.8,7],[30,18,.7,2]];
    for(const [x,z,s,h] of fl){ const y=h; b.add(G.lathe([[3*s,0],[2.2*s,-1.5*s],[.6*s,-3.2*s],[0,-3.6*s]],14),T(x,y,z),'#b9a6e8',6); b.add(G.cyl(3*s,3.1*s,.35,18),T(x,y+.15,z),I.gras,2); wolkBoom(b,x,z,.6,r);
      const D=Math.hypot(x,z), e=19*vorm(Math.atan2(z,x)), L=(D-e)/2, m=(D+e)/2/D; for(let c=0;c<5;c++) b.add(G.torus(L-c*.3,.16,0,Math.PI,32,5),T(x*m,0,z*m,0,-Math.atan2(z,x),0,1,.7,1),['#ff5a5a','#ffd23f','#5ee07a','#59c8ff','#b98cff'][c],4); }
    for(let k=0;k<30;k++){ const a=r()*6.28, d=25+r()*30; b.add(G.lathe([[.0,.25],[.25,0],[0,-.25]],4),T(Math.cos(a)*d,4+r()*14,Math.sin(a)*d,0,k,0,1.4),'#fff2a8',4); } }
}
function bouwEiland(i){
  const I=EILAND[i], b=new Build(), r=rng(1000+i*77); BOT.length=0; PLEK=BASIS; vormF=VORM[I.id]||VORM.coconut;
  const V=(x,z)=>{ const k=vorm(Math.atan2(z,x)); return [x*k,z*k]; };
  if(I.regenboog){ // floating island: rocky underside, a sea of clouds far below
    b.add(kust(G.lathe([[23,-.6],[19,-3.5],[12,-7.5],[5,-10.5],[0,-11.5]],96)),M4.id(),'#b9a6e8',6);
    for(let k=0;k<26;k++){ const a=k/26*6.28; b.add(blob(k,.1),T(Math.cos(a)*(34+k%3*12),-16+Math.sin(k)*1.5,Math.sin(a)*(34+k%3*12),0,k,0,9,2.4,7),['#ffd9e8','#ffe9c9','#fff7c2','#d9f7dc','#d6ecff','#e9dcff'][k%6],6); }
    b.add(G.disc(48),T(0,-17,0,0,0,0,130),'#f6ecff',6);
  } else b.add(G.disc(48),T(0,-.35,0,0,0,0,130),I.diep,5);
  b.add(kust(G.lathe([[23,-.6],[22,-.1],[20.5,.05],[19.2,.12],[0,.12]],128)),M4.id(),I.zand,1);
  b.add(kust(G.lathe([[18.2,.1],[17.6,.2],[16,.24],[0,.24]],128)),M4.id(),I.gras,2);
  for(let k=0;k<40;k++){ const a=r()*6.28, d=r()*15*vorm(a); b.add(G.disc(12),T(Math.cos(a)*d,.245,Math.sin(a)*d,0,0,0,.6+r()*1.4,1,.6+r()*1.4),Array.isArray(I.gras2)?I.gras2[k%I.gras2.length]:I.gras2,2); }
  // pad van de steiger naar het midden en naar elk gebouw
  const pad=(x0,z0,x1,z1)=>{ const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/.85); for(let k=0;k<=n;k++){const t=k/n; b.add(G.cyl(.3,.32,.06,10),T(x0+(x1-x0)*t+(r()-.5)*.15,.26,z0+(z1-z0)*t+(r()-.5)*.15,0,r()*3),Array.isArray(I.pad)?I.pad[k%I.pad.length]:I.pad,Array.isArray(I.pad)?5:1);} };
  pad(0,15.2,0,2); for(const k of['ei','fusie','boom','weeg','klok','kast']){ const p=PLEK[k]; pad(0,2,p.mat[0],p.mat[1]); }
  // bloemen of stenen
  for(let k=0;k<34;k++){ const a=r()*6.28, d=3+r()*13.5*vorm(a), x=Math.cos(a)*d, z=Math.sin(a)*d; if(Object.values(PLEK).some(p=>Math.hypot(p.x-x,p.z-z)<p.r+1.2))continue;
    if(I.deco==='steen'||I.deco==='rots') b.add(blob(k,.2),T(x,.3,z,0,k,0,.3+r()*.3,.22,.3),I.deco==='rots'?'#4a3e3a':'#c9d3dc');
    else if(I.deco==='paddo'){ b.add(G.cyl(.06,.07,.3,8),T(x,.4,z),'#fff4e0'); b.add(G.lathe([[.22,0],[.2,.06],[.1,.14],[0,.16]],14),T(x,.53,z),k%2?'#e5392f':'#b98cff',5); b.add(wSPHs,T(x+.06,.64,z,0,0,0,.035),'#ffffff'); }
    else if(I.deco==='snoep'){ b.add(G.cyl(.015,.015,.4,6),T(x,.45,z),'#ffffff'); b.add(G.cyl(.13,.13,.04,16),T(x,.7,z,Math.PI/2,r()*3),['#ff6fb5','#59c8ff','#ffd23f','#b98cff'][k%4],5); }
    else if(I.deco==='regenboog') b.add(blob(k,.15),T(x,.4,z,0,k,0,.45,.3,.4),'#ffffff',6);
    else{ b.add(G.capsule(.02,.25,4),T(x,.37,z),'#3a8a2a'); b.add(wSPHs,T(x,.52,z,0,0,0,.1,.06,.1),['#ff5a8a','#ffd21f','#ffffff','#b98cff','#ff8a1f'][k%5],5); } }
  // bomen langs de rand
  for(let k=0;k<30;k++){ const a=k/30*Math.PI*2+r()*.15, d=(15.3+r()*1.6)*vorm(a), x=Math.cos(a)*d, z=Math.sin(a)*d; if(Math.abs(x)<2.6&&z>10)continue; if(Object.values(PLEK).some(p=>Math.hypot(p.x-x,p.z-z)<p.r+1.3))continue;
    const s=.85+r()*.35; ({palm:()=>palm(b,x,z,s,r),jungle:()=>jungleBoom(b,x,z,s,r),den:()=>den(b,x,z,s),paddo:()=>paddo(b,x,z,s,r),snoep:()=>snoep(b,x,z,s,r),acacia:()=>acacia(b,x,z,s,r),varen:()=>varen(b,x,z,s,r),wolk:()=>wolkBoom(b,x,z,s,r)})[I.boom](); }
  if(I.vulkaan){ b.add(G.lathe([[14,0],[9,5],[4,11],[3,11.6],[2.6,11]],28),T(-6,-.4,-34),'#5a4a44'); b.add(G.cyl(2.9,2.9,.3,24),T(-6,11.1,-34),'#ff6a1f',4); for(let k=0;k<5;k++)b.add(G.capsule(.5,3,8),T(-6+(k-2)*1.4,9.5-Math.abs(k-2),-31.6,.3,0,(k-2)*.15),'#ff8a2a',4); BOT.push([-6,-34,13.2]); }
  if(I.regenboog) for(let k=0;k<6;k++) b.add(G.torus(26-k*1.1,.55,0,Math.PI,48,6),T(0,-2,-30),['#ff5a5a','#ff9a3a','#ffd23f','#5ee07a','#59c8ff','#b98cff'][k],4);
  extra(I,b,r,V);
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
    for(let k=0;k<7;k++){ const a=k/7*6.28; b.add(blob(k+30,.12),T(x+Math.cos(a)*1.2,3.6+Math.sin(k*2)*.4,z+Math.sin(a)*1.2,0,k,0,1.3,1,1.3),BLAD[I.id]?BLAD[I.id][k%3]:['#3f9a3a','#4fae43','#2f8a35'][k%3],3); }
    b.add(blob(9,.1),T(x,4.6,z,0,0,0,1.6,1.1,1.6),BLAD[I.id]?BLAD[I.id][1]:'#4fae43',3);
    for(let k=0;k<6;k++){ const a=k*1.05; b.add(wSPHs,T(x+Math.cos(a)*1.9,3.2+Math.sin(k)*.6,z+Math.sin(a)*1.9,0,0,0,.18),['#ff5a8a','#ffd21f','#ff8a1f'][k%3],5); }
    BOT.push([x,z,1.1]);
  }
  // ---- weegschaal (onderstel) ----
  { const x=PLEK.weeg.x,z=PLEK.weeg.z; b.add(G.lathe([[.7,0],[.5,.3],[.2,.4],[.15,1.6],[.25,1.7],[0,1.75]],16),T(x,.2,z),'#e5392f',5); BOT.push([x,z,1]); }
  // ---- klokkentoren ----
  { const x=PLEK.klok.x,z=PLEK.klok.z; b.add(G.rbox(2.4,4.4,2.4,.1,2),T(x,2.4,z),'#f4e3c4'); b.add(G.lathe([[1.75,0],[0,1.8]],4),T(x,4.6,z,0,Math.PI/4),'#e5392f'); b.add(G.cyl(1.05,1.05,.15,32),T(x,3.4,z+1.22,Math.PI/2),'#17264d'); b.add(G.cyl(.92,.92,.16,32),T(x,3.4,z+1.24,Math.PI/2),'#fffaf0'); for(let k=0;k<12;k++){const a=k/12*6.28; b.add(G.rbox(.06,k%3?.12:.22,.04,.01,1),T(x+Math.sin(a)*.78,3.4+Math.cos(a)*.78,z+1.33,0,0,-a),'#17264d');} b.add(G.rbox(1,1.6,.1,.08,2),T(x,.8,z+1.2),'#8a5a2c'); BOT.push([x,z,1.6]); }
  // ---- boek (verzamelboek) ----
  { const x=PLEK.boek.x,z=PLEK.boek.z; b.add(G.rbox(.9,.9,.6,.08,2),T(x,.45,z),'#b8793a'); b.add(G.rbox(1.2,.16,.9,.06,2),T(x,1.0,z,-.35),'#7a4fd0'); b.add(G.rbox(1.05,.1,.8,.04,2),T(x,1.08,z,-.35),'#fffaf0'); BOT.push([x,z,.7]); }
  // ---- dress-up shop ----
  { const x=PLEK.kast.x,z=PLEK.kast.z; b.add(G.rbox(1.8,1.9,1.4,.12,2),T(x,1.05,z),'#b98cff'); b.add(G.lathe([[1.3,0],[0,1.1]],4),T(x,2,z,0,Math.PI/4),'#ffd23f'); b.add(G.rbox(.9,1.3,.1,.08,2),T(x,.75,z+.72),'#7a4fd0');
    b.add(G.cyl(.32,.34,.06,18),T(x,3.25,z),'#1d1b24'); b.add(G.cyl(.2,.21,.38,18),T(x,3.47,z),'#1d1b24'); b.add(G.cyl(.212,.212,.07,18),T(x,3.33,z),'#e5392f'); BOT.push([x,z,1.2]); }
  // scale the whole world
  SCH=I.k; ROND=17.5*SCH; PLEK={}; for(const k in BASIS){ const p=BASIS[k]; PLEK[k]={x:p.x*SCH,z:p.z*SCH,r:p.r*SCH,mat:[p.mat[0]*SCH,p.mat[1]*SCH]}; } for(const q of BOT){ q[0]*=SCH; q[1]*=SCH; q[2]*=SCH; }
  WM.eiland?.free?.(); WM.eiland=b.mesh();
  const wit=new Build(); if(!I.regenboog) for(let k=0;k<96;k++){ const a=k/96*Math.PI*2, d=19.6*vorm(a); wit.add(blob(k,.2),T(Math.cos(a)*d,.08,Math.sin(a)*d,0,a,0,.9,.06,.4),'#ffffff',4); } WM.schuim?.free?.(); WM.schuim=wit.v.length?wit.mesh():null;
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
  E.draw(WM.eiland,T(0,0,0,0,0,0,SCH)); E.draw(WM.wolk,T(Math.sin(t*.02)*4,0,0),{noShadow:true});
  if(WM.schuim)E.draw(WM.schuim,T(0,Math.sin(t*1.2)*.02,0,0,0,0,SCH*(1+Math.sin(t*.9)*.006),1,SCH*(1+Math.sin(t*.9)*.006)),{noShadow:true,alpha:.75});
  E.draw(WM.boot,T(1.9*SCH,-.15+Math.sin(t*1.3)*.06,18.4*SCH,Math.sin(t*1.1)*.04,.1,Math.sin(t*.9)*.05,.9));
  // klok: echte (spel)tijd
  const k=PLEK.klok, u=opt.uur, mm=opt.min;
  E.draw(WM.wijzer,T(k.x,3.4*SCH,k.z+1.36*SCH,0,0,-(u%12+mm/60)/12*Math.PI*2,1.1*SCH,.5*SCH,SCH));
  E.draw(WM.wijzer,T(k.x,3.4*SCH,k.z+1.38*SCH,0,0,-mm/60*Math.PI*2,.8*SCH,.75*SCH,SCH));
  // weegschaal wiebelt
  const w=PLEK.weeg; E.draw(WM.balk,T(w.x,2.05*SCH,w.z,0,Math.PI/2,Math.sin(t*.9)*.12,SCH));
  // fusiemachine lampje
  const f=PLEK.fusie, pul=.9+Math.sin(t*5)*.1; E.draw(WM.vlek,T(f.x,3.25*SCH,f.z-.5*SCH,0,0,0,.32*pul*SCH),{alpha:.35,noShadow:true});
}
