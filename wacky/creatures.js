'use strict';
/* Wacky Isle: de dieren, hun weetjes en de bouwer die er 3D-wezens (en mengwezens) van maakt.
   Een wezen = lichaam van dier A + kop van dier B + een snack/accessoire + kleurtje. */

/* ---------- de dieren ----------
   eiland: 0 = Sunny Isle (gratis), 1 = Jungle Isle, 2 = Frosty Isle
   gewicht, snel, groot: echte verhoudingen (enkel om te vergelijken, nooit met eenheden)
   eten/thuis/kan: voor de weetjesboom */
const DIER = {
  kroko: {eil:0, nl:'Krokodil',  en:'Crocodile', pre:'Kroko',  suf:'dillo',  kl:['#4f9a3e','#c9d77a','#2f6a28'], body:{k:'vier',len:1.05,w:.34,h:.42,ht:.26,poot:.17,staart:'lang'}, kop:{k:'kroko'}, gewicht:500, snel:35, groot:450, eten:'vlees', thuis:'rivier', kan:['zwem'],
    feit:{nl:'Een krokodil kan heel lang onder water blijven zonder adem te halen.', en:'A crocodile can stay under water for a very long time without breathing.'}},
  haai:  {eil:0, nl:'Haai',      en:'Shark',     pre:'Squa',   suf:'lino',   kl:['#6d8fb3','#f2f4f6','#47658a'], body:{k:'vis',len:1.1,w:.34,h:.55}, kop:{k:'haai'}, gewicht:800, snel:50, groot:500, eten:'vis', thuis:'zee', kan:['zwem'],
    feit:{nl:'Haaien krijgen hun hele leven nieuwe tanden.', en:'Sharks grow new teeth their whole life.'}},
  kikker:{eil:0, nl:'Kikker',    en:'Frog',      pre:'Rano',   suf:'cchio',  kl:['#5ccb3a','#f3e36b','#2e8a23'], body:{k:'vier',len:.55,w:.4,h:.34,ht:.3,poot:.1,staart:'geen',hurk:1}, kop:{k:'kikker'}, gewicht:.3, snel:8, groot:10, eten:'insect', thuis:'vijver', kan:['zwem','spring'],
    feit:{nl:'Een kikker drinkt niet met zijn mond, maar neemt water op door zijn huid.', en:'A frog does not drink with its mouth: it soaks up water through its skin.'}},
  flamingo:{eil:0, nl:'Flamingo',en:'Flamingo',  pre:'Flami',  suf:'ngetto', kl:['#ff8fb0','#ffc1d4','#e85d8a'], body:{k:'twee',w:.26,h:.5,ht:.27,poot:.62,dun:1,nek:.42}, kop:{k:'snavel',kl:'#2a2224',krom:1,lang:.22,klein:1}, gewicht:3, snel:55, groot:140, eten:'garnaal', thuis:'meer', kan:['vlieg','zwem'],
    feit:{nl:'Flamingo\'s zijn roze door de kleine garnaaltjes die ze eten.', en:'Flamingos are pink because of the tiny shrimp they eat.'}},
  schild:{eil:0, nl:'Schildpad', en:'Turtle',    pre:'Tarta',  suf:'rughino',kl:['#7b9a3c','#b9d77b','#4d6a24'], body:{k:'schild',len:.6,w:.5,h:.3}, kop:{k:'rond',klein:1,snavel:1}, gewicht:150, snel:1, groot:120, eten:'plant', thuis:'zee', kan:['zwem'],
    feit:{nl:'Sommige schildpadden worden meer dan 100 jaar oud.', en:'Some turtles live to be more than 100 years old.'}},
  aap:   {eil:0, nl:'Aap',       en:'Monkey',    pre:'Scimmi', suf:'otto',   kl:['#8a5a35','#f0c9a0','#5e3a20'], body:{k:'twee',w:.3,h:.62,ht:.32,poot:.28,armen:1,staart:'krul'}, kop:{k:'aap'}, gewicht:8, snel:35, groot:60, eten:'fruit', thuis:'jungle', kan:['klim'],
    feit:{nl:'Apen kunnen met hun staart aan een tak hangen.', en:'Some monkeys can hang from a branch with their tail.'}},

  olifant:{eil:1, nl:'Olifant',  en:'Elephant',  pre:'Elefa',  suf:'ntone',  kl:['#9aa3ad','#c8ced5','#6d757f'], body:{k:'vier',len:.9,w:.5,h:.82,ht:.46,poot:.4,dik:1,staart:'kort'}, kop:{k:'olifant'}, gewicht:5000, snel:25, groot:600, eten:'plant', thuis:'savanne', kan:['zwem'],
    feit:{nl:'Een olifant gebruikt zijn slurf om te drinken, te ruiken én om hallo te zeggen.', en:'An elephant uses its trunk to drink, to smell and to say hello.'}},
  giraf: {eil:1, nl:'Giraf',     en:'Giraffe',   pre:'Gira',   suf:'ffina',  kl:['#f2c14e','#fff1c7','#9a5a1c'], body:{k:'vier',len:.7,w:.3,h:1.0,ht:.3,poot:.75,nek:.9,staart:'kwast',vlek:1}, kop:{k:'giraf'}, gewicht:1200, snel:55, groot:550, eten:'blad', thuis:'savanne', kan:[],
    feit:{nl:'De giraf is het hoogste dier ter wereld.', en:'The giraffe is the tallest animal in the world.'}},
  tijger:{eil:1, nl:'Tijger',    en:'Tiger',     pre:'Tigr',   suf:'otto',   kl:['#f08a24','#fff4e6','#1d1512'], body:{k:'vier',len:.9,w:.34,h:.6,ht:.3,poot:.32,staart:'lang',streep:1}, kop:{k:'kat',streep:1}, gewicht:220, snel:60, groot:300, eten:'vlees', thuis:'jungle', kan:['zwem','klim'],
    feit:{nl:'Geen twee tijgers hebben dezelfde strepen.', en:'No two tigers have the same stripes.'}},
  papegaai:{eil:1,nl:'Papegaai', en:'Parrot',    pre:'Pappa',  suf:'gallo',  kl:['#e8352b','#2f6fe0','#ffd21f'], body:{k:'twee',w:.26,h:.62,ht:.3,poot:.16,vleugel:1,staart:'veer'}, kop:{k:'snavel',kl:'#ffd21f',krom:1,lang:.16}, gewicht:1, snel:50, groot:40, eten:'fruit', thuis:'jungle', kan:['vlieg','klim'],
    feit:{nl:'Sommige papegaaien kunnen woorden nazeggen.', en:'Some parrots can copy words they hear.'}},
  panda: {eil:1, nl:'Panda',     en:'Panda',     pre:'Pando',  suf:'lino',   kl:['#f7f5f0','#1d1b1e','#1d1b1e'], body:{k:'vier',len:.72,w:.45,h:.6,ht:.4,poot:.28,dik:1,staart:'kort',panda:1}, kop:{k:'beer',panda:1}, gewicht:110, snel:30, groot:160, eten:'bamboe', thuis:'bos', kan:['klim'],
    feit:{nl:'Een panda eet bijna de hele dag bamboe.', en:'A panda eats bamboo almost all day long.'}},
  luiaard:{eil:1,nl:'Luiaard',   en:'Sloth',     pre:'Bradi',  suf:'pino',   kl:['#a58a6a','#e4d3b8','#5b4632'], body:{k:'twee',w:.32,h:.6,ht:.34,poot:.2,armen:1,lang:1}, kop:{k:'luiaard'}, gewicht:5, snel:.3, groot:60, eten:'blad', thuis:'jungle', kan:['klim','zwem'],
    feit:{nl:'Een luiaard slaapt soms wel 15 uur per dag.', en:'A sloth can sleep up to 15 hours a day.'}},

  pinguin:{eil:2,nl:'Pinguïn',   en:'Penguin',   pre:'Pingui', suf:'nello',  kl:['#23252d','#ffffff','#ff9a1f'], body:{k:'twee',w:.34,h:.62,ht:.4,poot:.08,vleugel:2,buik:1}, kop:{k:'snavel',kl:'#ff9a1f',lang:.13}, gewicht:30, snel:10, groot:110, eten:'vis', thuis:'ijs', kan:['zwem'],
    feit:{nl:'Pinguïns kunnen niet vliegen, maar ze zwemmen supersnel.', en:'Penguins cannot fly, but they are super fast swimmers.'}},
  ijsbeer:{eil:2,nl:'IJsbeer',   en:'Polar bear',pre:'Orso',   suf:'polo',   kl:['#f4f1ea','#e4ded0','#26232a'], body:{k:'vier',len:.95,w:.46,h:.66,ht:.4,poot:.34,dik:1,staart:'kort'}, kop:{k:'beer'}, gewicht:500, snel:40, groot:250, eten:'vis', thuis:'ijs', kan:['zwem'],
    feit:{nl:'Onder zijn witte vacht heeft een ijsbeer een zwarte huid.', en:'Under its white fur, a polar bear has black skin.'}},
  walrus:{eil:2, nl:'Walrus',    en:'Walrus',    pre:'Triche', suf:'cone',   kl:['#b07a5a','#d6a585','#7a4d34'], body:{k:'vis',len:1.0,w:.5,h:.5,dik:1}, kop:{k:'walrus'}, gewicht:1200, snel:30, groot:350, eten:'schelp', thuis:'ijs', kan:['zwem'],
    feit:{nl:'Een walrus gebruikt zijn slagtanden om zich uit het water te trekken.', en:'A walrus uses its tusks to pull itself out of the water.'}},
  uil:   {eil:2, nl:'Uil',       en:'Owl',       pre:'Guf',    suf:'etto',   kl:['#f3f0ea','#d9d2c4','#8a7a66'], body:{k:'twee',w:.36,h:.55,ht:.36,poot:.08,vleugel:3,buik:1}, kop:{k:'uil'}, gewicht:2, snel:65, groot:60, eten:'muis', thuis:'bos', kan:['vlieg'],
    feit:{nl:'Een uil kan zijn kop bijna helemaal rond draaien.', en:'An owl can turn its head almost all the way around.'}},
  vos:   {eil:2, nl:'Poolvos',   en:'Arctic fox',pre:'Volp',   suf:'ino',    kl:['#f5f3ef','#ffffff','#2a2428'], body:{k:'vier',len:.75,w:.26,h:.45,ht:.24,poot:.24,staart:'pluim'}, kop:{k:'vos'}, gewicht:4, snel:50, groot:70, eten:'muis', thuis:'ijs', kan:['zwem'],
    feit:{nl:'De poolvos is in de winter wit en in de zomer bruin.', en:'The arctic fox is white in winter and brown in summer.'}},
  zeehond:{eil:2,nl:'Zeehond',   en:'Seal',      pre:'Foch',   suf:'ino',    kl:['#8d95a0','#c9ced6','#5d6470'], body:{k:'vis',len:.95,w:.36,h:.44,vlek:1}, kop:{k:'zeehond'}, gewicht:100, snel:30, groot:170, eten:'vis', thuis:'zee', kan:['zwem'],
    feit:{nl:'Zeehonden kunnen onder water slapen.', en:'Seals can sleep under water.'}}
};
const DIEREN = Object.keys(DIER);

/* snacks en accessoires (met een nep-Italiaans tweede woord) */
const SNACK = {
  geen:     {nl:'Niets',         en:'Nothing',      w:''},
  banaan:   {nl:'Banaan',        en:'Banana',       w:'Bananini'},
  sneakers: {nl:'Sneakers',      en:'Sneakers',     w:'Sneakerini'},
  bril:     {nl:'Zonnebril',     en:'Sunglasses',   w:'Occhialoni'},
  donut:    {nl:'Donut',         en:'Donut',        w:'Donutto'},
  kroon:    {nl:'Kroon',         en:'Crown',        w:'Coronato'},
  ijsje:    {nl:'IJsje',         en:'Ice cream',    w:'Gelatino'},
  ananas:   {nl:'Ananas',        en:'Pineapple',    w:'Ananassa'},
  croissant:{nl:'Croissant',     en:'Croissant',    w:'Croissantino'}
};
const SNACKS = Object.keys(SNACK).filter(s=>s!=='geen');
const KLEUR = [null,'#ff6fb5','#59c8ff','#b98cff','#ffd23f','#5ee07a']; // 0 = natuurlijke kleur

/* een wezen: {a: lichaam, b: kop, s: snack, c: kleur} */
const wezenSleutel = w => `${w.a}.${w.b}.${w.s}.${w.c}`;
function wezenNaam(w){
  const A=DIER[w.a], B=DIER[w.b], n = w.a===w.b ? B.pre+B.suf : B.pre+A.suf;
  return n + (w.s!=='geen' ? ' '+SNACK[w.s].w : '');
}
// zeldzaamheid: 0 gewoon, 1 zeldzaam, 2 episch, 3 legendarisch
const zeldzaam = w => Math.min(3, (w.a!==w.b?1:0) + (w.s!=='geen'?1:0) + (w.c>0?1:0));
const ZELD = [{nl:'Gewoon',en:'Common',kl:'#8a93a6'},{nl:'Zeldzaam',en:'Rare',kl:'#2f9a45'},{nl:'Episch',en:'Epic',kl:'#7a4fd0'},{nl:'Legendarisch',en:'Legendary',kl:'#e6a100'}];
const inkomen = w => [1,2,4,8][zeldzaam(w)];

/* ---------- 3D-bouwer ---------- */
const cSPH = G.sphere(30,20), cSPHs = G.sphere(16,10);
const kegel = (r,h,seg=12) => G.lathe([[r,0],[r*.98,.02],[0,h]],seg);
const mix = (a,b,t) => { const x=lin(a),y=lin(b); return x.map((v,i)=>v*(1-t)+y[i]*t); };
const kleurVan = (hex,w,ii=0) => (w.c>0 && ii===0) ? mix(hex,KLEUR[w.c],.55) : lin(hex);

// lichaam: geeft {nek:[x,y,z], voet:[[x,y,z],...], poot:lengte, dik, top:y, kopS:schaal}
function bouwLijf(b, A, w, mat) {
  const p=A.body, K=A.kl, c0=kleurVan(K[0],w), c1=kleurVan(K[1],w,1), c2=lin(K[2]);
  const add=(g,m,c,aux=0)=>b.add(g,M4.mul(mat,m),c,aux);
  const out={voet:[],poot:p.poot||.15,dun:p.dun?1:0,dik:p.dik?1:0,top:0};
  if(p.k==='vier'){
    const y=p.poot+p.ht*.8, L=p.len/2;
    add(cSPH,T(0,y,0,0,0,0,p.w,p.ht,L),c0);
    if(p.panda){ add(cSPH,T(0,y+.02,-L*.05,0,0,0,p.w*1.02,p.ht*.7,L*.42),lin('#1d1b1e')); }
    else add(cSPH,T(0,y-p.ht*.35,L*.1,0,0,0,p.w*.8,p.ht*.6,L*.75),c1);
    if(p.streep) for(let i=0;i<4;i++){ const z=-L*.55+i*L*.36; for(const sd of[-1,1]) add(G.torus(1,.035,sd>0?-.1:Math.PI*.55,sd>0?Math.PI*.45:Math.PI*1.1,10,5),T(0,y,z,0,0,0,p.w*1.02,p.ht*1.03,.6),c2); }
    if(p.vlek) for(let i=0;i<14;i++){ const a=i*2.39, u=(i%7)/7*2-1, sx=Math.cos(a)*.9, sy=Math.abs(Math.sin(a))*.6+.35; add(cSPHs,T(sx*p.w*.96,y+sy*p.ht*.95,u*L*.8,0,a,0,.07,.025,.07),c2); }
    for(const sx of[-1,1])for(const sz of[-1,1]) out.voet.push([sx*p.w*.6,0,sz*L*.62]);
    let nek=[0,y+p.ht*.55,L*.92];
    if(p.nek){ for(let i=0;i<7;i++){ const t=i/6; add(G.capsule(p.w*.42*(1-t*.3),.12,10),T(0,y+p.ht*.5+t*p.nek,L*.8+t*.12),c0); if(p.vlek&&i%2) add(cSPHs,T(p.w*.3,y+p.ht*.5+t*p.nek,L*.85+t*.12,0,0,0,.05,.07,.05),c2); } nek=[0,y+p.ht*.5+p.nek+.08,L*.8+.18]; }
    if(p.staart==='lang') for(let i=0;i<6;i++){ const t=i/5; add(cSPHs,T(0,y-t*p.ht*.4,-L-t*.45,0,0,0,(.14-t*.1)*(p.w/.34),(.1-t*.07)*(p.w/.34),.14),c0); }
    if(p.staart==='kort') add(cSPHs,T(0,y+p.ht*.2,-L*.98,0,0,0,.08,.08,.06),c0);
    if(p.staart==='kwast'){ add(G.capsule(.025,.4,6),T(0,y-.05,-L-.05,-.6),c0); add(cSPHs,T(0,y-.25,-L-.18,0,0,0,.06,.1,.06),c2); }
    if(p.staart==='pluim') for(let i=0;i<5;i++){ const t=i/4; add(cSPH,T(0,y+.05+t*.18,-L-.1-t*.28,0,0,0,.14-t*.04,.13-t*.03,.18),i===4?lin('#ffffff'):c0); }
    out.nek=nek; out.top=y+p.ht; out.hy=y; out.r=Math.max(p.w,L*.8);
  } else if(p.k==='twee'){
    const y=p.poot+p.h*.45;
    add(cSPH,T(0,y,0,0,0,0,p.w,p.h*.5,p.w*.92),c0);
    if(p.buik) add(cSPH,T(0,y-.02,p.w*.18,0,0,0,p.w*.82,p.h*.43,p.w*.8),c1);
    else add(cSPH,T(0,y-.04,p.w*.25,0,0,0,p.w*.7,p.h*.35,p.w*.7),c1);
    if(p.vleugel===1) for(const s of[-1,1]) add(cSPH,T(s*p.w*.92,y+.02,-.02,.2,0,s*.25,.08,p.h*.36,.2),lin(A.kl[1]));
    if(p.vleugel===2) for(const s of[-1,1]) add(cSPH,T(s*p.w*.95,y-.02,0,0,0,s*.3,.06,p.h*.38,.16),c0);
    if(p.vleugel===3) for(const s of[-1,1]) add(cSPH,T(s*p.w*.9,y,-.05,.1,0,s*.15,.1,p.h*.4,.24),lin(A.kl[2]));
    if(p.armen) for(const s of[-1,1]) add(G.capsule(.07,p.lang?.48:.34,8),T(s*(p.w+.04),y-.05,.05,.35,0,s*.35),c0);
    if(p.staart==='krul') add(G.torus(.14,.035,0,Math.PI*1.5,14,6),T(0,y-.05,-p.w-.12,0,Math.PI/2),c0);
    if(p.staart==='veer') for(let i=-1;i<=1;i++) add(G.capsule(.04,.36,6),T(i*.05,y-p.h*.35,-p.w*.8,-.9,0,i*.25),lin(A.kl[i===0?1:2]));
    for(const s of[-1,1]) out.voet.push([s*p.w*.42,0,.02]);
    out.nek=[0,y+p.h*.42,p.w*.12+(p.nek?.05:0)];
    if(p.nek){ for(let i=0;i<6;i++){ const t=i/5; add(G.capsule(.055,.12,8),T(0,y+p.h*.4+t*p.nek,.05+Math.sin(t*3)*.12),c0); } out.nek=[0,y+p.h*.4+p.nek+.05,.12]; }
    out.top=y+p.h*.5; out.hy=y; out.r=p.w;
  } else if(p.k==='vis'){
    const y=.18+p.h*.5, L=p.len/2;
    add(G.lathe([[0,-L],[p.w*.35,-L*.85],[p.w*.8,-L*.3],[p.w,.1*L],[p.w*.75,L*.75],[0,L]],28),M4.mul(T(0,y,0),T(0,0,0,Math.PI/2,0,0,1,1,(p.h*.5)/p.w)),c0);
    add(cSPH,T(0,y-p.h*.22,L*.05,0,0,0,p.w*.78,p.h*.3,L*.75),c1);
    if(A===DIER.haai){ add(G.lathe([[.22,0],[.0,.36]],3),T(0,y+p.h*.35,-L*.05,-.35,0,0,1,1,.25),c0); add(G.lathe([[.2,0],[0,.32]],3),T(0,y+.08,-L-.1,-1.2,0,0,1,1,.25),c0); }
    else { for(const s of[-1,1]) add(cSPH,T(s*.15,y-.05,-L-.05,0,s*.6,0,.16,.05,.12),c0); }
    if(p.vlek) for(let i=0;i<10;i++){ const a=i*2.39; add(cSPHs,T(Math.cos(a)*p.w*.85,y+Math.abs(Math.sin(a))*p.h*.4,(i/10-.5)*L*1.4,0,0,0,.05,.02,.05),c2); }
    for(const s of[-1,1])for(const sz of[-1,1]) out.voet.push([s*p.w*.55,0,sz*L*.45]);
    out.poot=.18; out.nek=[0,y+p.h*.1,L*.8]; out.top=y+p.h*.5; out.hy=y; out.r=L;
  } else if(p.k==='schild'){
    const y=.22, L=p.len/2;
    add(G.lathe([[0,0],[p.w*.98,0],[p.w,.05],[p.w*.85,p.h*.6],[p.w*.45,p.h*.95],[0,p.h]],20),T(0,y,0,0,0,0,1,1,L/p.w*1.1),c0);
    for(let i=0;i<7;i++){ const a=i/7*Math.PI*2; add(cSPH,T(Math.cos(a)*p.w*.55,y+p.h*.55,Math.sin(a)*L*.6,0,0,0,.14,.05,.14),c2); }
    add(cSPH,T(0,y+p.h*.95,0,0,0,0,.18,.06,.18),c2);
    add(G.cyl(p.w*.98,p.w*.98,.06,20),T(0,y+.01,0,0,0,0,1,1,L/p.w*1.1),c1);
    for(const sx of[-1,1])for(const sz of[-1,1]) out.voet.push([sx*p.w*.65,0,sz*L*.65]);
    out.poot=.22; out.nek=[0,y+.1,L*1.05]; out.top=y+p.h; out.hy=y; out.r=Math.max(p.w,L);
  }
  return out;
}
// poot (draaipunt bovenaan), met of zonder sneakers
function bouwPoot(b, A, w, lengte, sneak, dun) {
  const c=A.body.panda?lin(A.kl[2]):kleurVan(A.kl[0],w), r=dun?.03:Math.min(.09,.05+lengte*.08);
  b.add(G.capsule(r,Math.max(.01,lengte-r*2),8),T(0,-lengte/2,0),dun?lin(A.kl[2]):c);
  if(sneak){ b.add(G.rbox(.16,.1,.24,.05,2),T(0,-lengte+.03,.04),lin(['#e5392f','#2f6fe0','#ffd21f','#3fa34d'][w.c%4]),0); b.add(G.rbox(.17,.035,.25,.015,1),T(0,-lengte-.005,.04),'#ffffff'); b.add(G.rbox(.1,.02,.06,.01,1),T(0,-lengte+.085,.1),'#ffffff'); }
  else b.add(cSPHs,T(0,-lengte+.02,.03,0,0,0,r*1.25,.04,r*1.6),dun?lin(A.kl[2]):c);
}
// kop: draaipunt = nek. Geeft {oog:[x,y,z] (rechteroog), top:[x,y,z]}
function bouwKop(b, A, w, s=1, ogen=b) {
  const p=A.kop, K=A.kl, c0=kleurVan(K[0],w), c1=kleurVan(K[1],w,1), c2=lin(K[2]);
  const add=(g,m,c,aux=0)=>b.add(g,M4.mul(T(0,0,0,0,0,0,s),m),c,aux);
  const oa=(g,m,c,aux=0)=>ogen.add(g,M4.mul(T(0,0,0,0,0,0,s),m),c,aux);
  const blos = !['haai','kroko'].includes(p.k);
  const oog=(x,y,z,r=.07)=>{ r*=1.32; for(const k of[-1,1]){ const X=k*x;
      oa(cSPHs,T(X,y,z,0,0,0,r,r*1.08,r*.78),'#ffffff',5);
      oa(cSPHs,T(X+k*r*.04,y-r*.06,z+r*.5,0,0,0,r*.68,r*.76,r*.42),'#3a2618',5);
      oa(cSPHs,T(X+k*r*.04,y-r*.06,z+r*.66,0,0,0,r*.44,r*.5,r*.32),'#0d0a10',5);
      oa(cSPHs,T(X+r*.24,y+r*.26,z+r*.86,0,0,0,r*.22,r*.24,r*.12),'#ffffff',4);
      oa(cSPHs,T(X-r*.2,y-r*.3,z+r*.8,0,0,0,r*.1,r*.1,r*.08),'#ffffff',4);
      if(blos) add(cSPHs,T(X*1.08+k*r*.35,y-r*1.25,z+r*.15,0,k*.5,0,r*.55,r*.32,r*.18),'#ff8fa3',6); } };
  let o={oog:[.12,.2,.2],top:[0,.42,0]};
  const k=p.k;
  if(k==='kroko'){
    add(cSPH,T(0,.1,.08,0,0,0,.22,.15,.22),c0); add(G.rbox(.3,.12,.46,.06,2),T(0,.04,.36),c0); add(G.rbox(.28,.06,.44,.03,2),T(0,-.04,.35),c1);
    for(let i=0;i<6;i++)for(const k2 of[-1,1]) add(kegel(.02,.06,6),T(k2*.13,-.01,.2+i*.065,Math.PI),'#ffffff',5);
    for(const k2 of[-1,1]) add(cSPHs,T(k2*.1,.2,.12,0,0,0,.08,.07,.08),c0); oog(.1,.24,.15,.065); add(cSPHs,T(.06,.1,.58,0,0,0,.025),c2); add(cSPHs,T(-.06,.1,.58,0,0,0,.025),c2);
    o={oog:[.1,.24,.2],top:[0,.3,.08]};
  } else if(k==='haai'){
    add(G.lathe([[0,-.05],[.2,.02],[.22,.2],[.14,.42],[0,.52]],28),T(0,.08,0,Math.PI/2,0,0,1,1,.9),c0); add(cSPH,T(0,.0,.18,0,0,0,.18,.08,.28),c1);
    add(G.torus(.13,.02,Math.PI*1.1,Math.PI*1.9,12,5),T(0,.05,.34,.4),'#5a2230'); for(let i=0;i<7;i++){const a=Math.PI*(1.15+i*.1); add(kegel(.018,.05,5),T(Math.cos(a)*.12,.06+Math.sin(a)*.12+.02,.36,Math.PI),'#ffffff',5);}
    oog(.15,.16,.24,.055); o={oog:[.15,.16,.26],top:[0,.28,.1]};
  } else if(k==='kikker'){
    add(cSPH,T(0,.08,.08,0,0,0,.3,.16,.24),c0); add(cSPH,T(0,.02,.14,0,0,0,.26,.08,.2),c1);
    for(const k2 of[-1,1]) add(cSPH,T(k2*.15,.24,.12,0,0,0,.1,.1,.1),c0); oog(.15,.26,.16,.085);
    add(G.torus(.16,.016,Math.PI*1.1,Math.PI*1.9,16,5),T(0,.13,.28,.15),'#2a1a1a'); o={oog:[.15,.26,.24],top:[0,.33,.1]};
  } else if(k==='snavel'){
    const kl=p.klein?.17:.24; add(cSPH,T(0,.12,0,0,0,0,kl,kl*1.02,kl),c0);
    if(A.body.buik) add(cSPH,T(0,.08,.05,0,0,0,kl*.8,kl*.75,kl*.8),c1);
    const L=p.lang; if(p.krom){ add(G.torus(L*.7,.045,-.2,1.5,12,6),T(0,.1,kl*.8,0,Math.PI/2,Math.PI),lin(p.kl)); add(cSPHs,T(0,.1-L*.6,kl*.8+L*.25,0,0,0,.05),p.klein?lin('#2a2224'):lin(p.kl)); }
    else add(kegel(.07,L,10),T(0,.08,kl*.85,Math.PI/2),lin(p.kl));
    oog(kl*.55,.17,kl*.72,.05); o={oog:[kl*.55,.17,kl*.78],top:[0,.12+kl,0]};
  } else if(k==='rond'){
    add(cSPH,T(0,.1,.05,0,0,0,.16,.15,.18),c1); add(G.torus(.05,.012,Math.PI*1.15,Math.PI*1.85,10,4),T(0,.07,.215,.2),'#3a2a1a'); oog(.09,.15,.13,.05); o={oog:[.09,.15,.17],top:[0,.25,.05]};
  } else if(k==='aap'){
    add(cSPH,T(0,.18,0,0,0,0,.24,.23,.22),c0); add(cSPH,T(0,.14,.12,0,0,0,.18,.16,.13),c1); add(cSPH,T(0,.06,.2,0,0,0,.13,.08,.08),c1);
    for(const k2 of[-1,1]){ add(cSPH,T(k2*.25,.2,-.02,0,0,0,.09,.1,.04),c0); add(cSPH,T(k2*.25,.2,0,0,0,0,.06,.07,.03),c1); }
    oog(.08,.21,.2,.05); add(G.torus(.06,.012,Math.PI*1.15,Math.PI*1.85,12,5),T(0,.08,.27,.2),'#3a2216'); o={oog:[.08,.21,.24],top:[0,.41,0]};
  } else if(k==='olifant'){
    add(cSPH,T(0,.22,.05,0,0,0,.32,.3,.3),c0);
    for(const k2 of[-1,1]) add(cSPH,T(k2*.36,.2,-.06,0,k2*.3,0,.06,.3,.26),c0);
    for(let i=0;i<7;i++){ const t=i/6; add(G.capsule(.075-.03*t,.09,8),T(0,.15-t*.42,.32+Math.sin(t*1.5)*.12,.2+t*.6),c0); }
    for(const k2 of[-1,1]) add(kegel(.035,.22,8),T(k2*.12,.05,.3,1.9,0,0),'#fff6e6',5);
    oog(.17,.28,.27,.055); o={oog:[.17,.28,.32],top:[0,.52,.05]};
  } else if(k==='giraf'){
    add(cSPH,T(0,.12,.05,0,0,0,.15,.15,.2),c0); add(cSPH,T(0,.07,.2,0,0,0,.09,.075,.08),lin('#e9c98a'));
    for(const k2 of[-1,1]){ add(G.capsule(.025,.12,6),T(k2*.07,.33,0),c2); add(cSPHs,T(k2*.07,.4,0,0,0,0,.04),c2); add(cSPH,T(k2*.17,.22,-.04,0,0,k2*1.1,.04,.09,.025),c0); }
    oog(.1,.18,.14,.05); o={oog:[.1,.18,.18],top:[0,.44,0]};
  } else if(k==='kat'||k==='vos'||k==='beer'){
    const vos=k==='vos', beer=k==='beer', r=beer?.26:.23;
    add(cSPH,T(0,.18,0,0,0,0,r,r*.95,r*.95),c0);
    if(vos){ add(kegel(.12,.24,12),T(0,.13,.14,Math.PI/2),c0); add(cSPHs,T(0,.13,.39,0,0,0,.035),'#1d1512'); }
    else { add(cSPH,T(0,.1,r*.75,0,0,0,r*.55,r*.38,r*.4),p.panda?lin('#f7f5f0'):c1); add(cSPH,T(0,.16,r*1.08,0,0,0,.05,.035,.035),'#1d1512'); }
    for(const k2 of[-1,1]){ if(vos||k==='kat') add(G.lathe([[.08,0],[0,.16]],8),T(k2*.14,.36,-.02,0,0,-k2*.3,1,1,.5),beer?c2:c0); else add(cSPH,T(k2*.18,.38,-.02,0,0,0,.08,.08,.04),p.panda?lin('#1d1b1e'):c0); }
    if(p.panda) for(const k2 of[-1,1]) add(cSPH,T(k2*.1,.22,r*.82,0,0,k2*.5,.08,.1,.04),'#1d1b1e');
    if(p.streep) for(const k2 of[-1,1]) for(let i=0;i<2;i++) add(G.rbox(.03,.12,.04,.01,1),T(k2*(.2-i*.04),.24,.08+i*.02,0,0,k2*.4),c2);
    oog(vos?.08:.09,.23,r*.85,.055); o={oog:[vos?.08:.09,.23,r*.9],top:[0,.18+r,0]};
  } else if(k==='luiaard'){
    add(cSPH,T(0,.16,0,0,0,0,.22,.2,.2),c0); add(cSPH,T(0,.14,.1,0,0,0,.17,.14,.12),c1);
    for(const k2 of[-1,1]) add(cSPH,T(k2*.08,.18,.2,0,0,k2*.6,.08,.04,.02),c2);
    oog(.08,.18,.2,.045); add(cSPHs,T(0,.11,.23,0,0,0,.035,.025,.02),'#1d1512'); add(G.torus(.05,.01,Math.PI*1.2,Math.PI*1.8,10,4),T(0,.08,.22,.2),'#3a2216'); o={oog:[.08,.18,.24],top:[0,.36,0]};
  } else if(k==='uil'){
    add(cSPH,T(0,.18,0,0,0,0,.3,.26,.26),c0); add(cSPH,T(0,.18,.1,0,0,0,.26,.2,.18),c1);
    for(const k2 of[-1,1]){ add(G.lathe([[.06,0],[0,.14]],6),T(k2*.2,.4,0,0,0,-k2*.35),lin(A.kl[2])); add(cSPHs,T(k2*.11,.21,.22,0,0,0,.1,.1,.03),'#ffffff',5); add(cSPHs,T(k2*.11,.21,.25,0,0,0,.07,.07,.03),'#f2b31f',5); add(cSPHs,T(k2*.11,.21,.27,0,0,0,.045,.045,.03),'#16121a',5); }
    add(kegel(.04,.09,6),T(0,.12,.26,Math.PI/2+.4),'#e09a1f'); o={oog:[.11,.21,.28],top:[0,.44,0]};
  } else if(k==='walrus'||k==='zeehond'){
    const wl=k==='walrus'; add(cSPH,T(0,.15,0,0,0,0,.25,.22,.24),c0); add(cSPH,T(0,.09,.17,0,0,0,.17,.11,.1),c1);
    for(const k2 of[-1,1]){ for(let i=0;i<3;i++) add(G.capsule(.006,.16,4),T(k2*.16,.08+i*.025,.24,0,k2*.6,Math.PI/2+k2*(i-1)*.15),'#efe6da'); if(wl) add(kegel(.035,.3,8),T(k2*.07,.02,.22,Math.PI+.25),'#fff6e6',5); }
    add(cSPHs,T(0,.13,.27,0,0,0,.05,.035,.03),'#1d1512'); oog(.1,.22,.18,wl?.045:.07); o={oog:[.1,.22,.23],top:[0,.37,0]};
  }
  // snacks op de kop
  const top=o.top, S=w.s;
  if(S==='banaan') for(let i=0;i<7;i++){ const t=i/6, a=-1+t*2; add(G.capsule(.045-Math.abs(a)*.012,.05,8),T(Math.sin(a)*.17,top[1]+.06+Math.cos(a)*.04-.04,top[2],0,0,-a),i===0||i===6?'#6a4a1c':'#ffd93a'); }
  if(S==='kroon'){ add(G.cyl(.13,.14,.08,16),T(0,top[1]+.03,top[2]),'#ffc21f',5); for(let i=0;i<6;i++){const a=i/6*Math.PI*2; add(kegel(.035,.08,6),T(Math.cos(a)*.125,top[1]+.07,top[2]+Math.sin(a)*.125),'#ffc21f',5); add(cSPHs,T(Math.cos(a)*.14,top[1]+.03,top[2]+Math.sin(a)*.14,0,0,0,.02),'#e5392f',5);} }
  if(S==='ijsje'){ add(kegel(.07,.24,10),T(0,top[1]+.16,top[2],Math.PI),'#e6a95a'); add(cSPH,T(0,top[1]+.22,top[2],0,0,0,.1),'#ff9ec7'); add(cSPHs,T(0,top[1]+.33,top[2],0,0,0,.035),'#e5392f'); }
  if(S==='ananas'){ add(cSPH,T(0,top[1]+.1,top[2],0,0,0,.1,.13,.1),'#f5b82a'); for(let i=0;i<6;i++){const a=i/6*Math.PI*2; add(G.lathe([[.035,0],[0,.18]],4),T(Math.cos(a)*.03,top[1]+.2,top[2]+Math.sin(a)*.03,Math.sin(a)*.45,0,-Math.cos(a)*.45),'#3fa34d');} }
  if(S==='croissant') add(G.torus(.12,.055,.2,Math.PI*1.5,14,8),T(0,top[1]+.04,top[2],Math.PI/2,0,0,1,1,1.2),'#e09a3a');
  if(S==='bril'){ const [x,y,z]=o.oog; for(const k2 of[-1,1]) add(G.cyl(.075,.075,.025,14),T(k2*x,y,z+.03,Math.PI/2),'#16121a',5); add(G.rbox(x*2,.025,.025,.01,1),T(0,y+.02,z+.03),'#16121a'); }
  return o;
}
// alles samen: één mesh voor lijf, één voor kop, één poot
function bouwWezen(w) {
  const A=DIER[w.a], B=DIER[w.b], lijf=new Build(), kop=new Build(), poot=new Build(), ogen=new Build();
  const L=bouwLijf(lijf, A, w, M4.id());
  if(w.s==='donut'){ const r=(L.r||.4)*1.05; lijf.add(G.torus(r,.09,0,Math.PI*2,24,10),T(0,L.hy,0,Math.PI/2),'#f2a65a'); lijf.add(G.torus(r,.075,0,Math.PI*2,24,10),T(0,L.hy+.04,0,Math.PI/2,0,0,1,1,.8),'#ff7fb8'); }
  const ks = (A.body.k==='twee' ? .95 : (A.body.dik?1.2:1.05)) * 1.3;
  const K=bouwKop(kop, B, w, ks, ogen);
  bouwPoot(poot, A, w, L.poot, w.s==='sneakers', L.dun);
  const hoogte = Math.max(L.top, L.nek[1]+K.top[1]*ks);
  return {lijf:lijf.mesh(), kop:kop.mesh(), poot:poot.mesh(), ogen:ogen.mesh(), oogY:K.oog[1]*ks, L, hoogte, vrij(){this.lijf.free();this.kop.free();this.poot.free();this.ogen.free();}};
}
const WCACHE = new Map();
function wezenMesh(w){ const k=wezenSleutel(w); let m=WCACHE.get(k); if(!m){ m=bouwWezen(w); WCACHE.set(k,m); } return m; }
// tekenen met animatie: o = {x,z,ry,t,loop,s,juich,id,aura}
const AURA = {}; const LIJNKL = lin('#1a1230'); // gloed onder zeldzame wezens
function tekenWezen(w, o) {
  const m=wezenMesh(w), L=m.L, S=(o.s||1)*schaalVan(w), t=o.t||0, lp=o.loop?1:0, nr=(o.id||0)*1.618;
  // stappen met wiebel, of rustig ademen; bij juichen springen met plet-en-rek
  const sp=Math.sin(t*9), hopV=lp?Math.abs(sp)*.07:0, juich=o.juich?Math.abs(Math.sin(t*7)):0;
  const adem=Math.sin(t*2.4+nr)*.02, sq=1+adem+(lp?Math.cos(t*18)*.035:0)-(o.juich?(1-juich)*.12:0);
  const y=(o.y||0)+hopV+juich*.45, wieg=lp?sp*.08:Math.sin(t*1.3+nr)*.025;
  const root=T(o.x,y,o.z,0,o.ry||0,wieg,S,S*sq,S*(2-sq)), opt=o.lijn===false?o.opt:{...(o.opt||{}),lijn:.016/S*(o.dik||1),lijnKl:LIJNKL};
  if(o.aura!==false){ const z=zeldzaam(w); if(z>=2) tekenAura(w,o,z,S,t); }
  E.draw(m.lijf,root,opt);
  L.voet.forEach(([x,,z],i)=>{ const sw=lp?Math.sin(t*9+((i+(i>1?1:0))%2?Math.PI:0))*.65:0; E.draw(m.poot,M4.mul(root,T(x,L.poot,z,sw)),opt); });
  // kop: rondkijken, knikken; knipperen met de ogen
  const kijk=Math.sin(t*.7+nr)*.35+Math.sin(t*1.9+nr*2)*.12, kn=lp?sp*.06:Math.sin(t*1.1+nr)*.07-(o.juich?.15:0);
  const kop=M4.mul(root,T(L.nek[0],L.nek[1],L.nek[2],kn,o.kijk??kijk,Math.sin(t*.9+nr)*.06));
  E.draw(m.kop,kop,opt);
  const kp=((t+nr*3)%4.2)<.13, oy=m.oogY;
  E.draw(m.ogen, kp?M4.mul(M4.mul(kop,T(0,oy,0,0,0,0,1,.12,1)),T(0,-oy,0)):kop, o.opt);
}
function tekenAura(w,o,z,S,t){
  if(!AURA.ring){ AURA.ring=[0,0,new Build().add(G.disc(28),M4.id(),'#b98cff',4).mesh(), new Build().add(G.disc(28),M4.id(),'#ffd23f',4).mesh()]; AURA.vonk=new Build().add(G.sphere(6,4),M4.id(),'#fff6c0',4).mesh(); }
  const r=(DIER[w.a].body.len||.6)*.9*S+.2, p=.85+Math.sin(t*3)*.15;
  E.draw(AURA.ring[z],T(o.x,.27,o.z,0,0,0,r*p,1,r*p),{alpha:.35,noShadow:true});
  const n=z===3?6:3; for(let i=0;i<n;i++){ const a=t*1.4+i/n*6.283, h=((t*.6+i/n)%1); E.draw(AURA.vonk,T(o.x+Math.cos(a)*r*.8,.4+h*1.6*S,o.z+Math.sin(a)*r*.8,0,0,0,.06*(1-h)+.02),{noShadow:true,alpha:1-h}); }
}
// grote dieren iets groter tekenen, maar binnen de perken (op het eiland passen ze allemaal)
const schaalVan = w => { const g=DIER[w.a].gewicht; return .85+Math.min(.45,Math.log10(Math.max(1,g))*.12); };
