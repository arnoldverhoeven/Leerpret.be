'use strict';
/* Alles wat je in 3D ziet: kinderen, taco's, blaadjes, kraam en speelplaats. */

/* ---------- personages ---------- */
const HUID = ['#ffd9b8','#f0bd92','#d79a6b','#b0744a','#85532f'];
const HAARKLEUR = ['#2a1b14','#4a2d1c','#7b4a26','#b9812f','#e8c063','#b8452b'];
const TRUI = ['#e5392f','#ff8a1f','#f7c21b','#3fa34d','#17a2a8','#2f6fe0','#7a4fd0','#e85a9b'];
const HAAR = ['kort','stekels','krullen','kuif','pet','lang','staart','knotjes','vlechten'];
const RAAP = {snel:['Super fast','Runs faster'], magneet:['Magnet','Pulls leaves closer'], geluk:['Lucky','Finds more red leaves']};
const KRAAM = {geduld:['Friendly','Customers wait longer'], fooi:['Tip champion','€1 tip per customer'], hulp:['Math whiz','Gets a math tip']};
const HAARNAAM = {kort:'Short',stekels:'Spiky',krullen:'Curly',kuif:'Quiff',pet:'Cap',lang:'Long',staart:'Ponytail',knotjes:'Buns',vlechten:'Braids'};
// Uiterlijk en krachten zijn verzonnen: in de kleedkamer kan je alles aanpassen.
const KIDS = [
  {naam:'George',         huid:0, haar:'kuif',     hk:2, trui:5, raap:'snel',    kraam:'geduld'},
  {naam:'Alvin',          huid:2, haar:'stekels',  hk:0, trui:3, raap:'magneet', kraam:'fooi'},
  {naam:'Yunus Emre',     huid:1, haar:'kort',     hk:1, trui:0, raap:'geluk',   kraam:'hulp'},
  {naam:'Mohammed-Amin',  huid:1, haar:'krullen',  hk:0, trui:1, raap:'snel',    kraam:'fooi'},
  {naam:'Mohamed',        huid:2, haar:'pet',      hk:0, trui:4, raap:'magneet', kraam:'hulp'},
  {naam:'Salomao',        huid:3, haar:'kort',     hk:0, trui:2, raap:'geluk',   kraam:'geduld'},
  {naam:'Amal',           huid:1, haar:'staart',   hk:1, trui:6, raap:'snel',    kraam:'hulp'},
  {naam:'Rania',          huid:2, haar:'lang',     hk:0, trui:7, raap:'magneet', kraam:'geduld'},
  {naam:'Laila',          huid:1, haar:'vlechten', hk:2, trui:4, raap:'geluk',   kraam:'fooi'}
];
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(4242);
const SPHx = G.sphere(36,24), SPH = G.sphere(22,14), SPHs = G.sphere(12,7);
function blobGeo(seed, amp=.16) { // bolletje met bulten, voor boomkruinen en wolken
  const g=G.sphere(20,13); const f=(x,y,z)=>1+amp*(Math.sin(x*4+seed)*Math.cos(y*3.3+seed*2)+Math.sin(z*5+seed*3)*.7);
  for(let i=0;i<g.p.length;i+=3){const k=f(g.p[i],g.p[i+1],g.p[i+2]);g.p[i]*=k;g.p[i+1]*=k;g.p[i+2]*=k;} return g;
}
const mulc = (c,k) => lin(c).map(v=>Math.min(1,v*k));

function kidMeshes(l) {
  const skin=lin(HUID[l.huid]), hair=HAARKLEUR[l.hk], shirt=TRUI[l.trui], R=.42;
  const jeans = l.trui===5 ? '#5a4636' : '#2c4272';
  // hoofd: draaipunt = nek, middelpunt van het hoofd op y=.36
  const h=new Build(), at=(x,y,z,...r)=>T(x,y+.36,z,...r);
  h.add(SPHx,at(0,0,0,0,0,0,R,R*.97,R*.96),skin,6);
  for(const s of[-1,1]){
    h.add(SPHs,at(s*R*.98,-.04,-.02,0,0,0,.07,.1,.08),skin,6);
    h.add(SPHs,at(s*.235,-.12,.325,0,s*.62,0,.07,.045,.02),[Math.min(1,skin[0]*1.02),skin[1]*.62,skin[2]*.6],6);
    h.add(G.capsule(.018,.09,8),at(s*.155,.125,.378,-.3,s*.35,Math.PI/2-s*.14),mulc(hair,.8));
  }
  h.add(SPHs,at(0,-.065,.405,0,0,0,.042,.036,.04),skin.map((v,i)=>v*[.97,.86,.82][i]),6);
  const cap=(k=1)=>h.add(SPHx,at(0,.062,-.062,0,0,0,.437*k,.425*k,.43*k),hair);
  const H=l.haar;
  if(H!=='krullen') cap();
  if(H==='kort') for(const s of[-1,1]) h.add(SPHs,at(s*.385,-.02,.04,0,0,0,.05,.11,.07),hair);
  if(H==='stekels') for(let i=0;i<24;i++){const a=i*2.4,r=.36*Math.sqrt(i/24); const x=Math.cos(a)*r, z=Math.sin(a)*r-.06; h.add(G.cyl(.1,.005,.24,8),at(x,.4-r*.32,z+.02,z*1.7+.1,0,-x*1.7),hair);}
  if(H==='krullen') for(let i=0;i<110;i++){const y=1-2*(i+.5)/110,r=Math.sqrt(1-y*y),a=i*2.39996,x=Math.cos(a)*r,z=Math.sin(a)*r; if(y-z*.95>.0&&y>-.45) h.add(SPHs,at(x*.42,y*.42+.04,z*.41-.03,0,0,0,.1+.02*Math.sin(i*7)),hair);}
  if(H==='kuif') for(let i=0;i<5;i++) h.add(SPH,at(-.17+i*.085,.41+Math.sin(i*.8)*.035,.16,-.5,0,-.35,.1,.085,.17),hair);
  if(H==='pet'){ h.add(SPH,at(0,.12,-.045,-.12,0,0,.44,.37,.445),shirt); h.add(G.sheet((u,v)=>{const a=(u-.5)*2.3,r=.4+v*.27;return[Math.sin(a)*r*.86,-.05*v-.18*Math.sin(a)*Math.sin(a)*(.4+v*.4),Math.cos(a)*r];},14,5,.03),at(0,.24,-.02),mulc(shirt,.75)); h.add(SPHs,at(0,.49,-.05,0,0,0,.045),'#ffffff'); }
  if(H==='lang'){ h.add(SPH,at(0,-.23,-.2,.1,0,0,.4,.46,.22),hair); for(const s of[-1,1])h.add(SPH,at(s*.37,-.2,.0,0,0,s*.12,.1,.34,.15),hair); h.add(G.torus(.425,.028,.35,Math.PI-.35,20,8),at(0,.03,.03,-.5),shirt,5); }
  if(H==='staart'){ h.add(G.torus(.09,.04),at(0,.2,-.46,.5),shirt); h.add(SPH,at(0,.02,-.62,.35,0,0,.14,.34,.15),hair); h.add(SPH,at(0,-.22,-.67,0,0,0,.08,.17,.09),hair); }
  if(H==='knotjes') for(const s of[-1,1]){h.add(SPH,at(s*.29,.41,-.06,0,0,0,.17),hair);h.add(G.torus(.11,.035),at(s*.23,.32,-.05,Math.PI/2,0,-s*.6),shirt);}
  if(H==='vlechten') for(const s of[-1,1]){ for(let i=0;i<5;i++)h.add(SPHs,at(s*(.41+.02*i),-.06-i*.12,-.08,0,0,0,.105-.011*i),hair); h.add(G.torus(.06,.028),at(s*.49,-.6,-.08,Math.PI/2),shirt); h.add(SPHs,at(s*.5,-.67,-.08,0,0,0,.06,.09,.06),hair); }
  // romp: draaipunt = heup (y=.34)
  const b=new Build();
  b.add(G.lathe([[0,-.06],[.2,-.05],[.25,.02],[.255,.12],[.235,.28],[.2,.42],[.12,.49],[0,.5]],22),T(0,0,0,0,0,0,1,1,.82),shirt);
  b.add(G.lathe([[.253,.14],[.262,.15],[.256,.21],[.243,.22]],22),T(0,0,0,0,0,0,1,1,.83),'#fff6e4');
  b.add(G.lathe([[0,-.1],[.2,-.08],[.247,0],[.25,.03],[0,.03]],22),T(0,0,0,0,0,0,1,1,.83),jeans);
  b.add(G.cyl(.1,.1,.1,14),T(0,.5,0),skin,6);
  const a=new Build(); // arm: draaipunt = schouder
  a.add(G.capsule(.085,.12),T(0,-.08,0),shirt).add(G.capsule(.062,.16),T(0,-.22,0),skin,6).add(SPHs,T(0,-.36,.01,0,0,0,.085),skin,6);
  const p=new Build(); // been: draaipunt = heup
  p.add(G.capsule(.098,.16),T(0,-.1,0),jeans).add(G.rbox(.17,.12,.29,.06),T(0,-.27,.045),shirt).add(G.lathe([[0,-.02],[.085,-.018],[.1,0],[.09,.02],[0,.022]],18),T(0,-.315,.045,0,0,0,1,1,1.6),'#ffffff');
  return {hoofd:h.mesh(),romp:b.mesh(),arm:a.mesh(),been:p.mesh()};
}
let GEZ = null, SCHORT = null; // gedeelde gezichten en schort
function bouwGezichten() {
  const R=.36;
  const oog=new Build(); for(const s of[-1,1]){ oog.add(SPHs,T(s*.15,0,.372,0,s*.36,0,.053,.082,.03),'#1d1512',5); oog.add(SPHs,T(s*.15+.017,.03,.4,0,0,0,.018,.022,.012),'#ffffff',4); }
  const blij=new Build().add(G.torus(.085,.016,Math.PI*1.12,Math.PI*1.88,14,6),T(0,R-.125,.385,.28),'#7a2a22');
  const lach=new Build(); lach.add(G.sheet((u,v)=>{const a=Math.PI*(1+u);return[Math.cos(a)*.1*v,Math.sin(a)*.1*v,0];},16,3,.012),T(0,R-.14,.392,.28),'#6b1f1c').add(SPHs,T(0,R-.21,.378,.28,0,0,.045,.03,.012),'#f0787a');
  const sip=new Build().add(G.torus(.07,.016,Math.PI*.15,Math.PI*.85,14,6),T(0,R-.25,.36,.35),'#7a2a22');
  GEZ={oog:oog.mesh(),blij:blij.mesh(),lach:lach.mesh(),sip:sip.mesh()};
  const s=new Build(); s.add(G.sheet((u,v)=>{const a=(u-.5)*2.1,y=v*.42-.12,r=.268-.02*Math.max(0,y*2);return[Math.sin(a)*r*(1.03-.25*v),y,Math.cos(a)*r*.9];},12,6,.02),T(0,0,.0),'#fff8ea').add(G.rbox(.17,.1,.02,.01),T(0,.03,.252),'#ff8a1f');
  SCHORT=s.mesh();
  const hoed=new Build().add(G.lathe([[.3,0],[.31,.1],[.31,.1],[.38,.2],[.36,.32],[.2,.4],[0,.41]],22),T(0,.68,-.07,-.12),'#ffffff'); GEZ.hoed=hoed.mesh();
}
class Kid {
  constructor(l,i){ this.l=l; this.i=i; this.bouw(); this.fase=i*1.7; }
  bouw(){ if(this.m) Object.values(this.m).forEach(m=>m.free()); this.m=kidMeshes(this.l); }
  // anim: sta | loop | zwaai | juich | au | dans
  draw(o) {
    const t=o.t+this.fase, S=o.s||1, an=o.anim||'sta'; let y=o.y||0, lean=0, aL=[0,.14], aR=[0,-.14], lL=0, lR=0, hx=Math.sin(t*1.3)*.03, hy=Math.sin(t*.7)*.12, sq=1+Math.sin(t*2.6)*.012, roll=0;
    if(an==='loop'){const s=Math.sin(t*11); lL=s*.95;lR=-s*.95;aL=[-s*.9,.2];aR=[s*.9,-.2];y+=Math.abs(Math.cos(t*11))*.09;lean=.17;hy=0;hx=-.1;}
    if(an==='zwaai'){aR=[0,-2.5+Math.sin(t*9)*.35];hy=.1;}
    if(an==='juich'){const s=Math.abs(Math.sin(t*6));y+=s*.34;aL=[0,2.7];aR=[0,-2.7];lL=-.25*s;lR=.25*s;sq=.95+.07*s;}
    if(an==='dans'){const s=Math.sin(t*5);roll=s*.14;aL=[.9+s*.5,.7];aR=[.9-s*.5,-.7];y+=Math.abs(s)*.1;hy=s*.3;}
    if(an==='au'){roll=Math.sin(t*16)*.2;aL=[0,1.5];aR=[0,-1.5];}
    if(an==='werk'){const s=Math.sin(t*8);aL=[1.15+s*.2,.1];aR=[1.15-s*.2,-.1];hx=.12;}
    if(o.hy!==undefined) hy=o.hy;
    const root=M4.mul(T(o.x,y,o.z,0,o.ry||0,roll,S,S*sq,S),T(0,0,0,lean)), P=(m,q)=>E.draw(m,M4.mul(root,q),o.opt);
    P(this.m.been,T(-.115,.335,0,-lL)); P(this.m.been,T(.115,.335,0,-lR));
    P(this.m.romp,T(0,.38,0)); P(this.m.arm,T(-.245,.75,0,-aL[0],0,-aL[1])); P(this.m.arm,T(.245,.75,0,-aR[0],0,-aR[1]));
    const hd=T(0,.83,.01,hx,hy,0); P(this.m.hoofd,hd);
    const knip=(t%3.7)<.12?.12:1; P(GEZ.oog,M4.mul(hd,T(0,.375,0,0,0,0,1,knip,1))); P(GEZ[o.mood||'blij'],hd);
    if(o.schort){P(SCHORT,T(0,.38,0));P(GEZ.hoed,hd);}
  }
}

/* ---------- taco's en blaadjes ---------- */
const TR=.5, Tr=.13, TA=1.22;
const tacoPunt=(x,s)=>{ const k=Math.sign(s)||1,q=Math.abs(s); if(q<Tr*TA){const a=s/Tr;return[x,-Tr*Math.cos(a),Tr*Math.sin(a)];} const e=q-Tr*TA; return[x,-Tr*Math.cos(TA)+e*Math.sin(TA),k*(Tr*Math.sin(TA)+e*Math.cos(TA))]; };
const tacoSchelp=()=>G.sheet((u,v)=>{const a=(u-.5)*Math.PI,x=TR*Math.sin(a),h=TR*Math.cos(a);return tacoPunt(x,(v*2-1)*h*.92);},28,28,.035);
const rand=x=>Math.max(0,TR*Math.sqrt(Math.max(0,1-(x/TR)**2))*.92-Tr*TA)*Math.sin(TA)-Tr*Math.cos(TA);
const ING = {
  kip:   {naam:'Chicken',    stuk:(b,m,r)=>b.add(G.rbox(.13,.1,.1,.04,1),M4.mul(m,T(0,0,0,r()*3,r()*3,r()*3)),r()>.5?'#c9793a':'#a85d28')},
  sla:   {naam:'Lettuce',    stuk:(b,m,r)=>b.add(G.sheet((u,v)=>{const a=(u-.5)*2.4;return[Math.sin(a)*.12*(.4+v),v*.14+.02*Math.sin(u*25),.04*Math.sin(u*18)*v];},12,4,.01),M4.mul(m,T(0,-.06,0,r()-.5,r()*6,r()-.5)),r()>.5?'#6cc52f':'#4aa524')},
  kaas:  {naam:'Cheese',   stuk:(b,m,r)=>b.add(G.rbox(.2,.026,.026,.009,1),M4.mul(m,T(0,.02,0,r()-.5,r()*6,r()-.5)),r()>.5?'#f39a12':'#f7ae2a',6)},
  tomaat:{naam:'Tomato', stuk:(b,m,r)=>{const q=M4.mul(m,T(0,0,0,r()*3,r()*3,r()*3));b.add(G.rbox(.1,.1,.1,.03,1),q,'#e5281e',5);b.add(G.rbox(.07,.102,.07,.02,1),q,'#ff7a5c');}},
  mais:  {naam:'Corn',   stuk:(b,m,r)=>b.add(SPHs,M4.mul(m,T(0,0,0,0,0,0,.045,.04,.045)),'#ffe86a',5)},
  saus:  {naam:'Salsa',  stuk:(b,m,r)=>{b.add(SPHs,M4.mul(m,T(0,.03,0,0,0,0,.09,.035,.075)),'#9e1a10',5);b.add(SPHs,M4.mul(m,T(.03,.06,.01,0,0,0,.018,.01,.018)),'#3f9a2a');}}
};
const INGS = Object.keys(ING);
const M = {}; // alle gebouwde meshes

/* ---------- plaatjes voor de knoppen: herkenbare, hele voorwerpen ---------- */
function bouwIco(){
  const I={}, rg=(seed=>()=>{seed=(seed*16807)%2147483647;return seed/2147483647;})(7);
  // kippenbout
  { const b=new Build();
    b.add(G.lathe([[0,-.24],[.09,-.2],[.15,-.1],[.16,.02],[.12,.12],[.06,.17],[.035,.2],[0,.21]],20),T(0,.02,0,0,0,.5),'#b8682c',5);
    b.add(G.cyl(.03,.03,.16,10),T(-.13,.24,0,0,0,.5),'#fff6e6',6); b.add(SPHs,T(-.17,.31,-.02,0,0,0,.045),'#fff6e6',6); b.add(SPHs,T(-.15,.32,.03,0,0,0,.045),'#fff6e6',6);
    I.kip=b.mesh(); }
  // krop sla
  { const b=new Build(); b.add(SPH,T(0,0,0,0,0,0,.2,.17,.2),'#a6e06a');
    for(let i=0;i<9;i++){const a=i/9*6.283;b.add(G.sheet((u,v)=>{const x=(u-.5)*2;return[x*.17*(.4+v*.8),v*.3+.03*Math.sin(u*20)*v,-.05*x*x+.04*Math.sin(u*14)*v];},12,6,.012),T(Math.sin(a)*.12,-.15,Math.cos(a)*.12,-.35,a,0),i%2?'#5cbf2f':'#47a522');}
    I.sla=b.mesh(); }
  // stuk kaas (driehoek met gaatjes)
  { const b=new Build(); b.add(G.lathe([[0,-.11],[.26,-.11],[.26,.11],[0,.11]],3),T(0,0,0,0,.52,0),'#ffc12e',6);
    for(const[x,y,z,r]of[[.06,.04,.13,.035],[-.08,-.03,.12,.028],[.13,-.05,.06,.03],[-.12,.06,-.03,.025]])b.add(SPHs,T(x,y,z,0,0,0,r),'#d9900f',6);
    I.kaas=b.mesh(); }
  // tomaat
  { const b=new Build(); b.add(SPHx,T(0,0,0,0,0,0,.22,.18,.22),'#e5281e',5);
    for(let i=0;i<5;i++){const a=i/5*6.283;b.add(G.rbox(.1,.012,.035,.006,1),T(Math.sin(a)*.05,.175,Math.cos(a)*.05,0,a+1.57,-.25),'#3d9a2a');}
    b.add(G.cyl(.012,.016,.07,8),T(0,.21,0),'#2f7d22'); I.tomaat=b.mesh(); }
  // maiskolf
  { const b=new Build(), L=.46, R=.085; b.add(G.capsule(R*.92,L,16),T(0,0,0,0,0,1.15),'#f0c540');
    for(let i=0;i<14;i++)for(let j=0;j<10;j++){const y=-L/2+.03+i*(L-.06)/13,a=j/10*6.283+i*.31,q=M4.mul(T(0,0,0,0,0,1.15),T(Math.cos(a)*R,y,Math.sin(a)*R,0,-a,0,.03,.028,.022));b.add(SPHs,q,'#ffd93a',5);}
    for(const s of[-1,1])b.add(G.sheet((u,v)=>[(u-.5)*.12*(1-v*.8),v*.36,.03*Math.sin(u*3.14)],8,6,.01),T(.2,-.1,s*.03,0,s*.5,-.4+s*.2),'#79c43a');
    I.mais=b.mesh(); }
  // fles salsa
  { const b=new Build(); b.add(G.lathe([[0,-.24],[.1,-.24],[.11,-.21],[.11,.06],[.06,.14],[.04,.17],[.04,.2],[0,.2]],22),T(0,0,0),'#c42116',5);
    b.add(G.cyl(.112,.112,.13,22),T(0,-.08,0),'#fff3d6',6); b.add(G.cyl(.045,.045,.06,14),T(0,.23,0),'#2f8f3a',5);
    for(let i=0;i<3;i++)b.add(G.lathe([[0,-.03],[.018,-.01],[.012,.03],[0,.04]],8),T(-.04+i*.04,-.08,.11,1.57,0,.3*(i-1),.9),'#e53b1c'); // pepertjes op het etiket
    I.saus=b.mesh(); }
  // extra's
  { const b=new Build(); for(const s of[-1,1]){const x=s*.12,z=s*.05; b.add(G.rbox(.13,.05,.3,.03,2),T(x,-.1,z),'#ffffff',6); b.add(G.rbox(.12,.11,.27,.05,2),T(x,-.03,z-.01),s>0?'#2f6fe0':'#e5392f',5); b.add(G.rbox(.1,.1,.1,.04,2),T(x,.04,z-.09),s>0?'#2f6fe0':'#e5392f',5); for(let k=0;k<3;k++)b.add(G.rbox(.09,.012,.012,.004,1),T(x,.03+k*.0,z+.02+k*.04),'#ffffff');}
    I.schoenen=b.mesh(); }
  { const b=new Build(); b.add(G.lathe([[0,-.13],[.2,-.13],[.25,.06],[.26,.08],[.23,.07],[.19,-.11],[0,-.11]],24),T(0,0,0),'#c9883e',3); b.add(G.torus(.21,.018,0,Math.PI,20,6),T(0,.07,0,0,0,0),'#a8692b',3);
    for(const[x,z,c]of[[-.08,.04,'#ffc81a'],[.06,-.05,'#ff7a12'],[.02,.08,'#e01f1f']])b.add(G.rbox(.14,.01,.1,.004,1),T(x,.08,z,.3,x*9,.2),c);
    I.mand=b.mesh(); }
  // parasol met strepen: rode en witte banen
  { const b=new Build(); for(let i=0;i<8;i++){const a0=i/8*6.283,a1=(i+1)/8*6.283;b.add(G.sheet((u,v)=>{const a=a0+(a1-a0)*u;return[Math.cos(a)*.34*(1-v),.06+v*.16,Math.sin(a)*.34*(1-v)];},6,3,.006),M4.id(),i%2?'#ffffff':'#e5392f',6);}
    b.add(G.cyl(.012,.012,.52,8),T(0,-.18,0),'#6b4a2b'); b.add(SPHs,T(0,.23,0,0,0,0,.02),'#e5392f'); I.parasol=b.mesh(); }
  { const b=new Build(); b.add(G.lathe([[0,-.22],[.085,-.22],[.09,-.2],[.09,.02],[.04,.1],[.03,.15],[0,.15]],20),T(0,0,0),'#6a2bd0',5);
    b.add(G.cyl(.092,.092,.1,20),T(0,-.08,0),'#fff3d6',6); b.add(G.lathe([[0,-.02],[.04,-.02],[.05,.01],[.03,.05],[0,.06]],12),T(0,.17,0),'#ffc81a',5);
    for(const[x,y,z]of[[-.16,.12,.05],[.15,.02,.08],[.13,.2,-.04]])b.add(G.lathe([[0,-.03],[.012,0],[0,.03]],4),T(x,y,z,.4,.6,0),'#ffd21f',4);
    I.geheim=b.mesh(); }
  { const b=new Build(); b.add(G.rbox(.46,.24,.14,.04,3),T(0,0,0),'#2b2f45',5); for(const x of[-.13,.13]){b.add(G.cyl(.075,.075,.02,20),T(x,0,.07,1.57,0,0),'#11131d');b.add(G.cyl(.03,.03,.024,14),T(x,0,.075,1.57,0,0),'#ff8a1f',5);}
    b.add(G.rbox(.08,.04,.01,.008,1),T(0,.05,.072),'#7fd6ff',4); b.add(G.torus(.13,.016,0,Math.PI,16,6),T(0,.12,0),'#c9c9d4',5);
    for(const[x,y]of[[-.2,.26],[.22,.22]]){b.add(SPHs,T(x,y,0,0,0,0,.025,.02,.02),'#ff4fa0');b.add(G.cyl(.006,.006,.07,6),T(x+.022,y+.04,0),'#ff4fa0');}
    I.muziek=b.mesh(); }
  { const b=new Build(); b.add(G.cyl(.18,.18,.03,28),T(0,-.12,0),'#3a2a20',5); b.add(G.lathe([[0,0],[.15,0],[.14,.05],[.1,.11],[.05,.14],[0,.145]],28),T(0,-.105,0),'#f4c430',5);
    b.add(G.cyl(.015,.015,.05,8),T(0,.06,0),'#d6d6dc',5); b.add(G.cyl(.03,.03,.015,12),T(0,.09,0),'#d6d6dc',5); I.bel=b.mesh(); }
  return I;
}

function bouwEten() {
  const s=new Build(); s.add(tacoSchelp(),M4.id(),'#f2b640'); for(let i=0;i<26;i++){const x=(rnd()-.5)*.7,sd=rnd()>.5?1:-1,q=tacoPunt(x,sd*(Tr*TA+rnd()*Math.max(0,rand(x)+.02)*.8));s.add(SPHs,T(q[0],q[1],q[2]+sd*.014,0,0,0,.018+.012*rnd(),.02,.006),'#d08f27');} M.schelp=s.mesh();
  const vul={kip:[10,.02],sla:[13,.1],kaas:[16,.15],tomaat:[8,.13],mais:[13,.16],saus:[7,.19]};
  M.vul={}; M.berg={}; M.kom={};
  for(const k of INGS){
    const b=new Build(),[n,hy]=vul[k]; for(let i=0;i<n;i++){const x=-.36+.72*(i+.5)/n+(rnd()-.5)*.03;ING[k].stuk(b,T(x,Math.max(-.02,rand(x)-.1)+hy*.75+rnd()*.03,(rnd()-.5)*.14),rnd);} M.vul[k]=b.mesh();
    const g=new Build(); for(let i=0;i<48;i++){const r=.24*Math.sqrt(rnd()),a=rnd()*6.28;ING[k].stuk(g,T(Math.cos(a)*r,(.06-r*r)*3*rnd()+.02,Math.sin(a)*r),rnd);} M.berg[k]=g.mesh();
    M.kom[k]=new Build().add(G.lathe([[0,0],[.16,0],[.2,.03],[.29,.17],[.3,.19],[.27,.18],[.2,.13],[0,.12]],24),M4.id(),'#fffaf0',5).mesh();
  }
  const reus=new Build(); reus.add(tacoSchelp(),M4.id(),'#f2b640'); for(const k of['kip','sla','tomaat','kaas','mais']){const[n,hy]=vul[k];for(let i=0;i<n;i++){const x=-.38+.76*(i+.5)/n;ING[k].stuk(reus,T(x,Math.max(-.02,rand(x)-.1)+hy*.9,(rnd()-.5)*.16),rnd);}} M.reus=reus.mesh(); M.ico=bouwIco();
  // esdoornblad
  const tri=x=>1-Math.abs((x-Math.floor(x))*2-1), blad=kleur=>{const b=new Build(),r=a=>{const k=a/(Math.PI*2)+.5,lob=tri(k*5),q=.72+.28*Math.cos(a);return (.15+.2*lob*lob*.6+.2*lob*.4+.03*tri(k*25))*q+.03;}; b.add(G.sheet((u,v)=>{const a=(u-.5)*Math.PI*2,q=r(a)*Math.max(v,.02);return[Math.sin(a)*q,.02+.06*v*v*Math.pow(tri(u*5),1),Math.cos(a)*q];},100,5,.012),M4.id(),kleur); b.add(G.capsule(.012,.2,6),T(0,.0,-.16,Math.PI/2-.2),'#7a4a20'); return b.mesh();};
  M.blad={1:blad('#ffc81a'),2:blad('#ff7a12'),5:blad('#e01f1f')};
  // voetbal
  const bal=new Build().add(SPH,M4.id(),'#ffffff',5); for(let i=0;i<12;i++){const y=1-2*(i+.5)/12,q=Math.sqrt(1-y*y),a=i*2.39996;bal.add(SPHs,T(Math.cos(a)*q*.9,y*.9,Math.sin(a)*q*.9,0,0,0,.2),'#20242e');} M.bal=bal.mesh();
  M.schijf=new Build().add(G.disc(),M4.id(),'#000000',4).mesh();
  M.ringGeel=new Build().add(G.ring(.42,.5),M4.id(),'#ffd21f',4).mesh();
  M.plas=new Build().add(G.disc(),M4.id(),'#5d7590',5).mesh();
  const regen=new Build(); for(let i=0;i<420;i++)regen.add(G.rbox(.015,.5,.015,.004,1),T((rnd()-.5)*26,rnd()*14,(rnd()-.5)*8),'#cfe0f2',4); M.regen=regen.mesh();
  const conf=['#e5392f','#f7c21b','#3fa34d','#2f6fe0','#e85a9b','#ff8a1f']; M.conf=conf.map(c=>new Build().add(G.rbox(.12,.015,.08,.005,1),M4.id(),c,4).mesh());
}

/* ---------- speelplaats ---------- */
// cirkels waar je niet doorheen kan: [x,z,straal]
const HINDERNIS = [[-1.2,-4.6,1.1],[0,-4.6,1.1],[1.2,-4.6,1.1],[-12.6,-5,.9],[12.6,-4,.9],[-13.2,7.5,.9],[13.2,8.5,.9],[-10.4,-.6,1.5],[-8.9,.2,.9],[8.5,-7,1],[10,-7,1]];
const VELD = {x0:-13.5,x1:13.5,z0:-8.2,z1:11};
const BOMEN = [[-12.6,-5,1.15,'#f08a1c'],[12.6,-4,1.2,'#e5a81b'],[-13.2,7.5,1,'#d94f1e'],[13.2,8.5,1.05,'#f08a1c']];
function tex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return E.texture(c);}
function boom(b,x,z,s,kl){
  b.add(G.lathe([[.5*s,0],[.3*s,.35*s],[.24*s,1.6*s],[.2*s,2.6*s],[.1*s,3.4*s]],14),T(x,0,z),'#6a4226');
  for(const[a,e]of[[.6,.7],[3,.6],[4.6,.8]])b.add(G.capsule(.09*s,1*s,8),T(x+Math.sin(a)*.4*s,2.5*s,z+Math.cos(a)*.4*s,e*Math.cos(a),0,-e*Math.sin(a)),'#6a4226');
  [[0,4.1,0,1.35],[1,3.5,.35,1],[-1,3.55,.1,1.05],[.2,3.4,1,.95],[-.1,3.5,-1,1],[.6,4.4,-.5,.8],[-.6,4.5,.4,.85]].forEach(([dx,dy,dz,r],i)=>b.add(blobGeo(i*1.7+x,.1),T(x+dx*s,dy*s,z+dz*s,0,i,0,r*s),mulc(kl,.8+.1*(i%4)),3));
}
function bouwWereld() {
  const b=new Build(), doos=(w,h,d,x,y,z,c,aux=0,r=.04,rx=0,ry=0,rz=0)=>b.add(G.rbox(w,h,d,r,2),T(x,y,z,rx,ry,rz),c,aux);
  // grond
  const vlak=(w,d,x,y,z,c,aux)=>b.add({p:[-w/2,0,-d/2,w/2,0,-d/2,w/2,0,d/2,-w/2,0,d/2],n:[0,1,0,0,1,0,0,1,0,0,1,0],i:[0,1,2,0,2,3]},T(x,y,z),c,aux);
  vlak(160,160,0,-.05,0,'#7fa346',2); vlak(30,23.5,0,0,1.8,'#8d8f9a',1); vlak(30,3,0,.012,-8.4,'#b8a58e',1);
  for(const[x,z,w,d]of[[-15.1,1.8,.3,23.8],[15.1,1.8,.3,23.8]])doos(w,.16,d,x,.06,z,'#cfc9bd');
  doos(30.4,.16,.3,0,.06,13.6,'#cfc9bd');
  // geschilderde lijnen
  const wit='#f4f2ea', lijn=(w,d,x,z,c=wit)=>vlak(w,d,x,.015,z,c,1);
  lijn(9,.1,-6.8,2.2);lijn(9,.1,-6.8,9.8);lijn(.1,7.6,-11.3,6);lijn(.1,7.6,-2.3,6);lijn(.1,7.6,-6.8,6); b.add(G.ring(1.15,1.25),T(-6.8,.016,6),wit,1);
  [['#e5392f',2.2],['#ff8a1f',1.85],['#f7c21b',1.5],['#3fa34d',1.15],['#2f6fe0',.8]].forEach(([c,r],i)=>b.add(G.ring(r-.35,r),T(5.2,.016+i*.001,9),c,1));
  // school
  doos(30,6.4,4,0,3.2,-12.6,'#b4573c',7,.06); doos(30.6,.5,4.6,0,6.5,-12.6,'#efe6d6'); doos(30,1,.14,0,.5,-10.56,'#8f8a86',1);
  for(let k=-4;k<=4;k++){ if(k===0)continue; for(const y of[2.1,4.7]){const x=k*3.1; doos(2,1.7,.18,x,y,-10.58,'#fbf7ee');doos(1.72,1.42,.1,x,y,-10.5,'#8fc4de',5);doos(.08,1.42,.1,x,y,-10.46,'#fbf7ee');doos(1.72,.08,.1,x,y,-10.46,'#fbf7ee');doos(2.2,.12,.36,x,y-.92,-10.5,'#efe6d6'); if(y<3){doos(.4,.3,.04,x-.45,y-.45,-10.44,TRUI[(k+9)%8]);doos(.34,.34,.04,x+.4,y-.4,-10.44,TRUI[(k+12)%8]);}} }
  doos(3.4,3.4,.3,0,1.7,-10.55,'#17264d'); doos(1.4,2.9,.14,-.75,1.5,-10.4,'#ff8a1f');doos(1.4,2.9,.14,.75,1.5,-10.4,'#ff8a1f'); for(const s of[-1,1]){doos(.9,1.1,.06,s*.75,2.1,-10.32,'#9fd0e6',5);b.add(SPHs,T(s*.2,1.4,-10.28,0,0,0,.08),'#ffe9a8',5);}
  doos(4.4,.22,1.5,0,3.6,-10,'#17264d'); b.add(G.cyl(.8,.8,.12,28),T(0,5.1,-10.5,Math.PI/2),'#17264d').add(G.cyl(.68,.68,.14,28),T(0,5.1,-10.48,Math.PI/2),'#ffffff'); doos(.07,.5,.06,0,5.3,-10.38,'#17264d');doos(.36,.07,.06,.16,5.1,-10.38,'#e5392f');
  // hek links en rechts
  for(const x of[-15.4,15.4]){ for(let z=-9;z<14;z+=1)doos(.12,1.3,.12,x,.65,z,['#e5392f','#f7c21b','#3fa34d','#2f6fe0'][(z+9)%4],0,.05); doos(.07,.09,23,x,.95,2.3,wit);doos(.07,.09,23,x,.4,2.3,wit); }
  for(let i=0;i<16;i++)b.add(blobGeo(i,.1),T(-14.5+i*1.95,.28,14.6,0,i,0,1.15,.62,.6),i%2?'#4f8a35':'#5c9a3d',3);
  BOMEN.forEach(q=>boom(b,...q)); BOMEN.forEach(([x,,])=>0);
  for(const[x,z]of BOMEN)b.add(G.torus(1,.13,0,Math.PI*2,28,8),T(x,.06,z,Math.PI/2),'#d8cfbf');
  // klimrek met glijbaan
  const kx=-10.4,kz=-.6; for(const[x,z]of[[-.7,-.7],[.7,-.7],[-.7,.7],[.7,.7]])b.add(G.capsule(.08,2.7,10),T(kx+x,1.4,kz+z),'#e5392f',5);
  doos(1.6,.14,1.6,kx,1.35,kz,'#2f6fe0'); b.add(G.lathe([[1.45,0],[0,.95]],4),T(kx,2.75,kz,0,Math.PI/4),'#f7c21b'); for(const z of[-.7,.7])doos(1.4,.5,.08,kx,1.75,kz+z,'#3fa34d');
  b.add(G.sheet((u,v)=>{const a=(v-.5)*Math.PI;return[u*2.1,1.42*(1-u)*(1-u*.25)+.12*u+.0+.28*(1-Math.cos(a)),Math.sin(a)*.42];},14,10,.05),T(kx+.75,-.02,kz+.0,0,-.35),'#ffd21f',5);
  for(let i=0;i<5;i++)b.add(G.capsule(.045,.9,8),T(kx-.9-.06*(4-i),.28*i+.15,kz,Math.PI/2),'#fff2d6');
  // banken en vuilnisbak
  for(const x of[8.5,10]){} doos(3,.1,.55,9.25,.55,-7,'#c98a4b',0,.04);doos(3,.5,.09,9.25,.95,-7.28,'#c98a4b',0,.04);for(const x of[8.1,10.4])doos(.12,.55,.5,x,.28,-7,'#444b58');
  b.add(G.cyl(.3,.36,.9,18),T(12,.45,-7.2),'#3fa34d',5).add(G.cyl(.4,.4,.1,18),T(12,.93,-7.2),'#2c7a3a',5);
  // wolken
  [[-22,15,-38,2.6],[2,18,-44,3.2],[24,14,-36,2.3],[-30,17,30,3],[8,17,44,3.2],[30,15,32,2.5]].forEach(([x,y,z,s],k)=>{for(let i=0;i<5;i++)b.add(blobGeo(i+k,.06),T(x+(i-2)*1.15*s,y+Math.sin(i*2+k)*.3*s,z,0,i,0,s*(1-.16*Math.abs(i-2)),s*.62*(1-.12*Math.abs(i-2)),s*.7),'#ffffff',6);});
  M.wereld=b.mesh();

  // overkant van de straat (enkel zichtbaar vanuit de kraam)
  const o=new Build(); vl(o,60,5,0,.0,20.5,'#6b6e78',1);
  function vl(q,w,d,x,y,z,c,a){q.add({p:[-w/2,0,-d/2,w/2,0,-d/2,w/2,0,d/2,-w/2,0,d/2],n:[0,1,0,0,1,0,0,1,0,0,1,0],i:[0,1,2,0,2,3]},T(x,y,z),c,a);}
  ['#e8d9bd','#c96f55','#f2c879','#9fb8c9','#d99a7a','#efe3cf','#b7c99f','#cf8a5f','#e8d9bd'].forEach((c,i)=>{const x=-18+i*4.5,h=5+((i*7)%4)*.9; o.add(G.rbox(4.4,h,4,.05,2),T(x,h/2,26,0),c); for(let s=0;s<5;s++)o.add(G.rbox(4.4-s*.85,.36,3.6,.02,1),T(x,h+.18+s*.36,26),mulc(c,.8)); for(let f=0;f<Math.floor(h/1.7);f++)for(const k of[-1,1])o.add(G.rbox(1,1.1,.1,.03,2),T(x+k*1.05,1.2+f*1.65,23.98),'#eaf4fa',5).add(G.rbox(.8,.9,.12,.02,2),T(x+k*1.05,1.2+f*1.65,23.95),'#5f8fb0',5);});
  boom(o,-8.5,17.2,1.2,'#e5a81b');boom(o,7.5,17,1.1,'#d94f1e');boom(o,-16,17.5,1.2,'#f08a1c');boom(o,15.5,17.4,1.25,'#e5a81b');
  M.straat=o.mesh();

  // ---- de tacokraam ----
  const k=new Build(), D=(w,h,d,x,y,z,c,aux=0,r=.04,rx=0,ry=0,rz=0)=>k.add(G.rbox(w,h,d,r,2),T(x,y,z,rx,ry,rz),c,aux);
  for(let i=0;i<9;i++)D(.4,.92,.1,-1.64+i*.41,.46,-3.72,i%2?'#d8924a':'#c57f39');
  D(3.7,.1,1,0,.97,-4.05,'#f0c48a',0,.05); D(3.5,.06,.6,0,.45,-4.1,'#b06f30'); for(const s of[-1,1])D(.1,.92,.8,s*1.72,.46,-4.1,'#c57f39');
  for(const x of[-1.75,1.75])for(const z of[-3.7,-5.6])k.add(G.cyl(.07,.07,2.75,12),T(x,1.37,z),'#fff2d6');
  for(let i=0;i<10;i++){const x=-1.89+i*.42,c=i%2?'#fff6e4':'#e5392f'; D(.43,.06,3,x,2.83,-4.55,c,0,.02,.14); D(.43,.06,.0+.34,x,2.5,-3.0,c,0,.03,1.35); k.add(G.cyl(.215,.215,.06,16),T(x,2.36,-2.97,Math.PI/2-.2),c);}
  D(3,.95,.12,0,3.35,-3.5,'#17264d',0,.06); D(3.16,1.1,.08,0,3.35,-3.56,'#ff8a1f',0,.08);
  for(const x of[-1.2,1.2])D(.1,.7,.1,x,2.9,-3.6,'#fff2d6');
  // krijtbord
  D(1,1.25,.07,2.75,.72,-3.15,'#8a5a2c',0,.03,-.16,-.25); D(.08,1.2,.06,2.65,.6,-3.55,'#8a5a2c',0,.02,.2,-.25);
  // houten kist met sla en tomaten naast de kraam
  D(.9,.5,.6,-2.5,.25,-3.6,'#b8793a',0,.03,0,.3); for(let i=0;i<10;i++)k.add(SPHs,T(-2.75+(i%5)*.13,.54+(i%2)*.04,-3.72+Math.floor(i/5)*.22,0,0,0,.12),i%3?'#e5281e':'#6cc52f',5);
  M.kraam=k.mesh();
  INGS.forEach((g,i)=>{});
  // vlaggetjes voor het tacofeest
  const fl=new Build(), lijnF=(a,c,n)=>{for(let i=0;i<n;i++){const t=(i+.5)/n,p=V.mix(a,c,t);p[1]+=.4-Math.sin(t*Math.PI)*.7; fl.add({p:[-.2,0,0,.2,0,0,0,-.45,0,-.2,0,-.01,.2,0,-.01,0,-.45,-.01],n:[0,0,1,0,0,1,0,0,1,0,0,-1,0,0,-1,0,0,-1],i:[0,1,2,3,4,5]},T(p[0],p[1],p[2],0,Math.atan2(c[0]-a[0],c[2]-a[2])+Math.PI/2),TRUI[i%8]);}};
  lijnF([-1.7,3.6,-3.4],[-12.4,4.4,-5],18);lijnF([1.7,3.6,-3.4],[12.4,4.4,-4],18);lijnF([-12.4,4.6,-5],[-13,4.4,7.5],20);lijnF([12.4,4.6,-4],[13,4.6,8.5],20);lijnF([-13,4.6,14],[13,4.6,14],30); M.vlag=fl.mesh();
  M.quad=new Build().add(G.quad(),M4.id(),'#ffffff').mesh();
  const F='"Baloo 2",sans-serif';
  M.tBord=tex(768,232,(x,w,h)=>{x.fillStyle='#17264d';x.fillRect(0,0,w,h);x.textAlign='center';x.textBaseline='middle';x.font='800 190px '+F;x.lineJoin='round';x.lineWidth=20;x.strokeStyle='#ff8a1f';x.strokeText('TACOS',w/2,h/2+8);x.fillStyle='#fff3d0';x.fillText('TACOS',w/2,h/2+8);});
  M.tKrijt=tex(384,480,(x,w,h)=>{x.fillStyle='#27352f';x.fillRect(0,0,w,h);x.textAlign='center';x.fillStyle='#fff6e4';x.font='800 70px '+F;x.fillText('1 taco',w/2,130);x.fillStyle='#ffd21f';x.font='800 150px '+F;x.fillText('3',w/2,290);x.font='800 80px '+F;x.fillText('euro',w/2,390);});
  M.tHink=tex(256,1024,(x,w,h)=>{x.clearRect(0,0,w,h);const c=['#e5392f','#ff8a1f','#f7c21b','#3fa34d','#2f6fe0','#7a4fd0','#e85a9b','#17a2a8'];const v=[[64,896],[64,768],[0,640],[128,640],[64,512],[0,384],[128,384],[64,256]];v.forEach(([a,y],i)=>{x.fillStyle=c[i];x.globalAlpha=.92;x.fillRect(a+4,y+4,120,120);x.globalAlpha=1;x.strokeStyle='#fff';x.lineWidth=7;x.strokeRect(a+4,y+4,120,120);x.fillStyle='#fff';x.font='800 88px '+F;x.textAlign='center';x.fillText(i+1,a+64,y+95);});});
}
function tekenWereld(o) {
  E.draw(M.wereld,M4.id()); if(o.straat)E.draw(M.straat,M4.id()); E.draw(M.kraam,M4.id());
  E.draw(M.quad,T(0,3.35,-3.43,0,0,0,2.8,.85,1),{tex:M.tBord,noShadow:true});
  E.draw(M.quad,T(2.735,.73,-3.1,-.16,-.25,0,.86,1.08,1),{tex:M.tKrijt,noShadow:true});
  E.draw(M.quad,T(9.4,.02,3,-Math.PI/2,0,0,1.6,6.4,1),{tex:M.tHink,noShadow:true,blend:true});
  E.draw(M.reus,T(0,4.35,-3.75,.12,Math.sin(o.t*.6)*.35,0,2.1));
  INGS.forEach((g,i)=>{const x=(i<3?-1.55+i*.42:.71+(i-3)*.42); E.draw(M.kom[g],T(x,1.02,-4.15,0,0,0,.68)); E.draw(M.berg[g],T(x,1.12,-4.15,0,i,0,.72),{noShadow:true});});
  if(o.feest)E.draw(M.vlag,M4.id());
}

/* ---------- licht en lucht per dag ---------- */
const L=lin;
const LUCHT = {
  zon:   {sun:[-.5,.85,.6], sunC:[2.1,1.85,1.45], sky:[.62,.76,.98], gnd:[.34,.27,.22], top:L('#3d95e6'), fog:L('#cfe8f7'), fogD:.012},
  wolk:  {sun:[.4,.9,.5],   sunC:[1.6,1.5,1.35],  sky:[.72,.78,.88], gnd:[.36,.32,.28], top:L('#7fb0d8'), fog:L('#e2e8ec'), fogD:.013},
  regen: {sun:[-.3,.95,.3], sunC:[.75,.8,.9],     sky:[.72,.8,.92],  gnd:[.34,.33,.35], top:L('#7b8ea6'), fog:L('#aebccb'), fogD:.022, wet:1},
  wind:  {sun:[.6,.7,.55],  sunC:[2,1.75,1.3],    sky:[.6,.75,.95],  gnd:[.34,.28,.22], top:L('#4aa6d9'), fog:L('#f3e6cc'), fogD:.013},
  feest: {sun:[-.75,.5,.45],sunC:[2.5,1.5,.85],   sky:[.72,.66,.85], gnd:[.42,.28,.22], top:L('#6a7ed0'), fog:L('#ffcf9a'), fogD:.013}
};
