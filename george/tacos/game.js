'use strict';
{
const $ = id => document.getElementById(id);
const cv = $('c'), R = Math.random, kies = a => a[Math.floor(R()*a.length)], klem=(v,a,b)=>Math.max(a,Math.min(b,v));
const lees = (k,d) => { try { const v=JSON.parse(localStorage.getItem(k)); return v??d; } catch { return d; } };
const schrijf = (k,v) => { try { localStorage.setItem(k,JSON.stringify(v)); } catch {} };

/* ---------- instellingen van het spel: hier kan je makkelijk aan draaien ---------- */
const PRIJS = 3, BAKJE = 1;
const DAGEN = [
  {naam:'Maandag',  lucht:'zon',   jacht:45, verkoop:75, maxN:4, ing:[2,2], wissel:0, geduld:34, ballen:1, uitleg:'De blaadjes op de speelplaats zijn geld: geel is 1 euro, oranje 2 euro en rood 5 euro. Raap er zoveel mogelijk en pas op voor de bal!'},
  {naam:'Dinsdag',  lucht:'wolk',  jacht:45, verkoop:80, maxN:5, ing:[2,3], wissel:1, geduld:40, ballen:2, uitleg:'Vandaag betalen de klanten soms te veel. Geef het juiste aantal euro terug.'},
  {naam:'Woensdag', lucht:'regen', jacht:40, verkoop:70, maxN:6, ing:[2,3], wissel:.6, geduld:38, ballen:1, uitleg:'Het regent en het is maar een halve dag. In de plassen loop je traag.'},
  {naam:'Donderdag',lucht:'wind',  jacht:45, verkoop:80, maxN:7, ing:[2,3], wissel:.7, geduld:38, ballen:3, uitleg:'Het waait hard, dus de blaadjes vliegen alle kanten op. En de juf heeft grote honger!'},
  {naam:'Vrijdag',  lucht:'feest', jacht:50, verkoop:95, maxN:9, ing:[3,4], wissel:.8, geduld:38, ballen:2, uitleg:'Het grote tacofeest! Iedereen komt taco\'s eten, dus zorg voor veel bakjes.'}
];
const EXTRA = {
  schoenen:['Loopschoenen','Sneller blaadjes rapen',8], mand:['Grote mand','Blaadjes komen naar je toe',10],
  parasol:['Parasol','Klanten wachten langer',10], saus:['Geheime saus','1 euro fooi per klant',14], muziek:['Muziekbox','15 seconden langer open',18], bel:['Tacobel','Klanten komen sneller',6]
};

/* ---------- geluid ---------- */
let AC=null, stil=lees('tacos-stil',false), master;
function wek(){ if(AC){ if(AC.state==='suspended')AC.resume(); return; } try{ AC=new (window.AudioContext||window.webkitAudioContext)(); master=AC.createGain(); master.gain.value=stil?0:.5; master.connect(AC.destination); muziek(); }catch{} }
function toon(f,d=.15,type='triangle',v=.3,t=0,naar){ if(!AC)return; const s=AC.currentTime+t,o=AC.createOscillator(),g=AC.createGain(); o.type=type;o.frequency.setValueAtTime(f,s); if(naar)o.frequency.exponentialRampToValueAtTime(naar,s+d); g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.008);g.gain.exponentialRampToValueAtTime(.001,s+d); o.connect(g).connect(master);o.start(s);o.stop(s+d+.02); }
const snd = {
  blad:w=>{const f={1:660,2:784,5:988}[w];toon(f,.1);toon(f*1.5,.16,'triangle',.25,.06);}, klik:()=>toon(520,.06,'square',.08), goed:()=>[523,659,784,1047].forEach((f,i)=>toon(f,.18,'triangle',.28,i*.07)),
  fout:()=>{toon(190,.22,'sawtooth',.12,0,120);}, plop:()=>toon(330,.12,'sine',.4,0,720), au:()=>toon(420,.3,'square',.14,0,110),
  geld:()=>[988,1319,1568].forEach((f,i)=>toon(f,.22,'triangle',.25,i*.06)), weg:()=>[392,330,262].forEach((f,i)=>toon(f,.22,'triangle',.25,i*.14)),
  bel:()=>{for(let i=0;i<14;i++){toon(i%2?1180:1480,.09,'square',.09,i*.07);}}, wind(){ if(!AC)return; const n=AC.sampleRate*1.6,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0); for(let i=0;i<n;i++)d[i]=(R()*2-1)*Math.sin(i/n*Math.PI); const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(); f.type='bandpass';f.frequency.value=500;g.gain.value=.35;s.buffer=b;s.connect(f).connect(g).connect(master);s.start(); }
};
function muziek(){ let n=0; const bas=[131,131,175,196], mel=[[0,4,7,12,7,4],[0,4,9,12,9,4],[5,9,12,17,12,9],[7,11,14,19,14,11]];
  setInterval(()=>{ if(!AC||stil||document.hidden)return; const m=Math.floor(n/12)%4,b=n%12,v=.045; if(b%6===0)toon(bas[m],.35,'triangle',.11); if([0,3,4,6,9,10].includes(b)){const s=mel[m][[0,3,4,6,9,10].indexOf(b)];toon(262*Math.pow(2,s/12),.22,'triangle',v);} n++; },165); }
const geluidTekst=()=>{$('geluid').textContent=$('pGeluid').textContent=stil?'Geluid uit':'Geluid aan';}; geluidTekst();
$('pGeluid').onclick=$('geluid').onclick=()=>{stil=!stil;schrijf('tacos-stil',stil);wek();if(master)master.gain.value=stil?0:.5;geluidTekst();};
addEventListener('pointerdown',wek); addEventListener('keydown',wek);

/* ---------- toestand ---------- */
let toest='titel', tijd=0, vorige=0, S=null, kinderen=[], juf, env=LUCHT.zon, ICO={};
const cam={eye:[0,4,9],at:[0,1.6,-3],fov:.8,shift:0,focus:[0,0,0],size:14};
const doel={eye:[0,4,9],at:[0,1.6,-3],shift:0,size:14,snel:3};
const nieuw=()=>({dag:0,euro:0,omzet:0,bakjes:0,extra:{},raper:0,verkoper:1,klanten:0});
const SCH=['titel','kies','uitleg','winkel','dag','kleed','duel','betaal'];
function toon_(naam){ SCH.forEach(s=>$(s).hidden=s!==naam); $('balk').hidden=!['jacht','verkoop'].includes(naam); $('toog').hidden=naam!=='verkoop'; $('wolkje').hidden=true; $('stick').hidden=true; $('geluid').hidden=naam!=='titel'; $('bPauze').hidden=!['jacht','verkoop'].includes(naam); $('bVol').hidden=naam!=='titel'||!kanVol(); $('naamkaart').hidden=true; sluitPauze(); toest=naam; }
let meldT=0; function meld(t,d=1.3){ const m=$('melding'); m.textContent=t; m.hidden=false; meldT=d; }
function zweef(t,p,min){ const q=E.project(p); const e=document.createElement('div'); e.className='zweef'+(min?' min':''); e.textContent=t; e.style.left=q.x+'px'; e.style.top=q.y+'px'; document.body.append(e); setTimeout(()=>e.remove(),950); }
const conf=[]; function confetti(x,y,z,n=40){ for(let i=0;i<n;i++)conf.push({x,y,z,vx:(R()-.5)*6,vy:3+R()*5,vz:(R()-.5)*6,a:R()*6,b:R()*6,m:kies(M.conf),t:2.4}); }
const kr=(i,s)=>KIDS[i][s];
let D=null, pauze=false;
const DUEL={naam:'Samen spelen',lucht:'zon',jacht:45,verkoop:60,maxN:5,ing:[2,3],wissel:.5,geduld:36,ballen:0};
const DAG=()=>D?DUEL:DAGEN[S.dag];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const rngVan=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const IN_APP=!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());

/* ---------- invoer ---------- */
const toets={}, stick={aan:false,x:0,y:0,ox:0,oy:0};
addEventListener('keydown',e=>{toets[e.key.toLowerCase()]=1; if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(e.key.toLowerCase())&&toest==='jacht')e.preventDefault();});
addEventListener('keyup',e=>{toets[e.key.toLowerCase()]=0;}); addEventListener('blur',()=>{for(const k in toets)toets[k]=0;});
cv.addEventListener('pointerdown',e=>{ if(toest!=='jacht')return; stick.aan=true;stick.id=e.pointerId;stick.ox=e.clientX;stick.oy=e.clientY;stick.x=stick.y=0; const s=$('stick'); s.hidden=false;s.style.left=e.clientX+'px';s.style.top=e.clientY+'px';s.firstChild.style.transform=''; try{cv.setPointerCapture(e.pointerId);}catch{} });
cv.addEventListener('pointermove',e=>{ if(!stick.aan||e.pointerId!==stick.id)return; let x=(e.clientX-stick.ox)/52,y=(e.clientY-stick.oy)/52; const l=Math.hypot(x,y); if(l>1){x/=l;y/=l;} stick.x=x;stick.y=y; $('stick').firstChild.style.transform=`translate(${x*46}px,${y*46}px)`; });
for(const t of['pointerup','pointercancel'])cv.addEventListener(t,()=>{stick.aan=false;stick.x=stick.y=0;$('stick').hidden=true;});

/* ---------- plaatjes van 3D-dingen ---------- */
function maakPlaatjes(){
  const lv={...LUCHT.zon,sun:[-.5,.8,.8]};
  const p=(fn,eye,at,fov=.5)=>E.icon(fn,{eye,at,fov,shift:0,size:3,focus:[0,.6,0]},lv);
  ICO.kid=kinderen.map(k=>p(()=>k.draw({x:0,z:0,t:.6-k.fase,ry:.22,hy:0}),[0,1.3,2.7],[0,1.12,0]));
  INGS.forEach(g=>ICO[g]=p(()=>{E.draw(M.kom[g],T(0,-.08,0));E.draw(M.berg[g],T(0,.06,0,0,.5,0,1.1));},[0,.75,1.15],[0,.06,0]));
  [1,2,5].forEach(w=>ICO['b'+w]=p(()=>E.draw(M.blad[w],T(0,0,-.02,1.25,Math.PI,.2,1.1)),[0,.1,1.6],[0,0,0]));
  ICO.taco=p(()=>E.draw(M.reus,T(0,0,0,.1,-.5,0)),[0,.35,2],[0,.1,0],.62);
  $('wImg').src=ICO.taco;
}

/* ---------- titel en keuze ---------- */
function naarTitel(){ toon_('titel'); env=LUCHT.zon; const s=lees('tacos-week',null); $('bVerder').hidden=!s; if(s)$('bVerder').textContent='Verder met '+DAGEN[s.dag].naam.toLowerCase(); }
let kiesStap=0;
function naarKies(nieuwSpel=true){ if(nieuwSpel||!S)S=nieuw(); kiesStap=0; toon_('kies'); tekenKies(); }
function tekenKies(){
  $('kTitel').textContent=kiesStap?'Wie verkoopt de taco\'s?':'Wie raapt de blaadjes?';
  $('kGrid').replaceChildren(...KIDS.map((k,i)=>{ const b=document.createElement('button'); b.className='kid'; const kp=kiesStap?KRAAM[k.kraam]:RAAP[k.raap]; b.innerHTML=`<img alt="" src="${ICO.kid[i]}">${k.naam}<small>${kp[1]}</small>`; if(kiesStap&&i===S.raper){b.style.opacity=.35;b.disabled=true;} b.onclick=()=>{snd.klik(); if(!kiesStap){S.raper=i;kiesStap=1;tekenKies();}else{S.verkoper=i;naarUitleg();}}; return b; }));
}
function naarUitleg(){ if(!D&&S.dag>=GRATIS_DAGEN&&!volledig){naarBetaal();return;} const d=DAG(); env=LUCHT[d.lucht]; toon_('uitleg'); $('uWeek').innerHTML=DAGEN.map((x,i)=>`<span class="${i===S.dag?'nu':i<S.dag?'af':''}">${x.naam.slice(0,2)}</span>`).join(''); $('uTitel').textContent=d.naam; $('uTekst').textContent=d.uitleg+(matchMedia('(pointer:coarse)').matches?' Sleep met je vinger om te lopen.':' Loop met de pijltjestoetsen, of sleep met de muis.'); }

/* ---------- deel 1: blaadjesjacht ---------- */
let J=null;
function waarde(){ const g=!D&&kr(S.raper,'raap')==='geluk', r=R(); return r<(g?.16:.05)?5:r<(g?.42:.3)?2:1; }
function nieuwBlad(val){ const b={x:VELD.x0+R()*(VELD.x1-VELD.x0),z:VELD.z0+1+R()*(VELD.z1-VELD.z0-1),y:.06,vx:0,vz:0,ry:R()*6,rx:0,w:waarde(),st:val?'val':'grond',f:R()*6}; if(val)b.y=5+R()*3; for(const[x,z,r]of HINDERNIS)if(Math.hypot(b.x-x,b.z-z)<r+.4){b.z=3+R()*6;b.x=(R()-.5)*14;} return b; }
function startJacht(){
  const d=DAG(); J={t:d.jacht,x:0,z:2,ry:0,v:0,blad:[],bal:[],stun:0,veilig:0,wind:6,vlaag:0,wx:0,wz:0,val:0,plas:[],npc:[],raap:0,eind:0};
  for(let i=0;i<15;i++)J.blad.push(nieuwBlad());
  for(let i=0;i<d.ballen;i++){const a=R()*6.28;J.bal.push({x:-8+i*7,z:8-i*3,vx:Math.cos(a)*4.6,vz:Math.sin(a)*4.6,h:0,rx:0,rz:0});}
  if(d.lucht==='regen')for(const p of[[-4,1,1.7],[5,4,2],[-7,7.5,1.8],[2,8.5,1.5],[9,-1.5,1.8]])J.plas.push(p);
  KIDS.forEach((k,i)=>{ if(i!==S.raper&&i!==S.verkoper&&!(D&&D.hij&&i===D.hij.kid)){const a=i*1.1;J.npc.push({i,x:Math.cos(a)*9,z:3+Math.sin(a)*6,ry:0,tx:0,tz:0,w:R()*3,an:'sta'});} });
  toon_('jacht'); cam.eye=[0,8,14]; balk(); snd.bel(); meld('Raap de blaadjes!',1.6);
}
function bots(o,r){ for(const[x,z,q]of HINDERNIS){const dx=o.x-x,dz=o.z-z,l=Math.hypot(dx,dz);if(l<q+r){o.x=x+dx/(l||1)*(q+r);o.z=z+dz/(l||1)*(q+r);}} o.x=klem(o.x,VELD.x0,VELD.x1);o.z=klem(o.z,VELD.z0,VELD.z1); }
function pasJacht(dt){
  const d=DAG(), raap=kr(S.raper,'raap');
  J.t-=dt; if(J.t<=0&&!J.eind){J.eind=1.6;snd.bel();meld('Rrring!',1.5);} if(J.eind){J.eind-=dt;if(J.eind<=0){D?duelRonde2():naarWinkel();return;}}
  // speler
  let mx=(toets.arrowright||toets.d?1:0)-(toets.arrowleft||toets.q||toets.a?1:0)+stick.x, mz=(toets.arrowdown||toets.s?1:0)-(toets.arrowup||toets.z||toets.w?1:0)+stick.y; const ml=Math.hypot(mx,mz); if(ml>1){mx/=ml;mz/=ml;}
  J.stun=Math.max(0,J.stun-dt); J.veilig=Math.max(0,J.veilig-dt);
  const nat=J.plas.some(([x,z,r])=>Math.hypot(J.x-x,J.z-z)<r), v=5.2*(raap==='snel'?1.3:1)*(S.extra.schoenen?1.2:1)*(nat?.5:1); J.v=0;
  if(ml>.12&&!J.stun&&!J.eind){J.x+=mx*v*dt;J.z+=mz*v*dt;J.v=1;const g=Math.atan2(mx,mz);let dd=((g-J.ry+Math.PI*3)%(Math.PI*2))-Math.PI;J.ry+=dd*Math.min(1,dt*12);}
  bots(J,.4);
  // wind
  J.wind-=dt; if(J.wind<0){J.wind=d.lucht==='wind'?5:13;J.vlaag=1.5;const a=R()*6.28;J.wx=Math.cos(a);J.wz=Math.sin(a);snd.wind();meld('Wind!',.8);} J.vlaag=Math.max(0,J.vlaag-dt);
  // blaadjes
  J.val-=dt; if(J.val<0&&J.blad.length<26&&(!D||D.host)){J.val=1.5;const nb=nieuwBlad(true);if(D){nb.id=D.idTel++;D.kamer.stuur({t:'blad',b:[nb.id,+nb.x.toFixed(2),+nb.z.toFixed(2),nb.w,+nb.y.toFixed(2)]});}J.blad.push(nb);}
  const bereik=(raap==='magneet'?1.9:1)+(S.extra.mand?.6:0);
  for(const b of J.blad){
    if(b.st==='pak'){const P=D&&b.wie&&b.wie!==ME.id&&D.hij?D.hij:J;b.p+=dt*4;const k=Math.min(1,b.p);b.x+=(P.x-b.x)*k;b.z+=(P.z-b.z)*k;b.y+=(.9-b.y)*k;b.ry+=dt*14;if(b.p>=.9){b.weg=1;if(P===J){S.euro+=b.w;J.raap+=b.w;snd.blad(b.w);zweef('+'+b.w,[J.x,1.9,J.z]);if(D)D.kamer.stuur({t:'score',s:S.euro});balk();}}continue;}
    if(b.st==='val'){b.age=(b.age||0)+dt;b.y-=dt*1.5;b.x+=Math.sin(b.age*2+b.f)*dt*.9;b.rx=Math.sin(tijd*3+b.f)*.8;b.ry+=dt*1.5;if(b.y<=.06){b.y=.06;b.st='grond';b.rx=0;}}
    if(J.vlaag){b.vx+=J.wx*dt*9;b.vz+=J.wz*dt*9;b.y=Math.max(b.y,.06+Math.abs(Math.sin(tijd*6+b.f))*.35);b.ry+=dt*6;}else if(b.st==='grond')b.y=Math.max(.06,b.y-dt);
    b.vx*=1-2.2*dt;b.vz*=1-2.2*dt;b.x+=b.vx*dt;b.z+=b.vz*dt;
    if(b.vx||b.vz){const q={x:b.x,z:b.z};bots(q,.2);b.x=q.x;b.z=q.z;}
    if(!J.eind&&!J.stun&&!(b.t>tijd)&&b.y<1.6&&Math.hypot(b.x-J.x,b.z-J.z)<bereik){ if(!D){b.st='pak';b.p=0;} else if(D.host)pakDuel(b,ME.id); else if(!(b.vraag>tijd)){b.vraag=tijd+1;D.kamer.stuur({t:'claim',id:b.id});} }
  }
  J.blad=J.blad.filter(b=>!b.weg);
  // ballen
  for(const b of J.bal){ b.x+=b.vx*dt;b.z+=b.vz*dt;b.rx+=b.vz*dt*3;b.rz-=b.vx*dt*3; if(b.x<VELD.x0||b.x>VELD.x1){b.vx*=-1;b.x=klem(b.x,VELD.x0,VELD.x1);} if(b.z<VELD.z0+2||b.z>VELD.z1){b.vz*=-1;b.z=klem(b.z,VELD.z0+2,VELD.z1);}
    for(const[x,z,q]of HINDERNIS){const dx=b.x-x,dz=b.z-z,l=Math.hypot(dx,dz);if(l<q+.3){const nx=dx/l,nz=dz/l,vn=b.vx*nx+b.vz*nz;if(vn<0){b.vx-=2*vn*nx;b.vz-=2*vn*nz;}}}
    if(!J.veilig&&!J.eind&&Math.hypot(b.x-J.x,b.z-J.z)<.72){J.stun=.8;J.veilig=2.4;snd.au();const n=Math.min(2,S.euro);S.euro-=n;J.raap-=n;if(n)zweef('-'+n,[J.x,1.9,J.z],1);for(let i=0;i<n;i++){const q=nieuwBlad();q.x=J.x;q.z=J.z;q.w=1;q.t=tijd+1;q.vx=(R()-.5)*9;q.vz=(R()-.5)*9;J.blad.push(q);}b.vx*=-1;b.vz*=-1;balk();} }
  // andere kinderen
  for(const n of J.npc){ n.w-=dt; const dx=n.tx-n.x,dz=n.tz-n.z,l=Math.hypot(dx,dz); if(n.an==='loop'){if(l<.3||n.w<-4){n.an=R()<.35?'zwaai':R()<.5?'juich':'sta';n.w=1+R()*2.5;}else{n.x+=dx/l*2.9*dt;n.z+=dz/l*2.9*dt;n.ry=Math.atan2(dx,dz);bots(n,.35);}}else if(n.w<0){n.an='loop';n.tx=-11+R()*22;n.tz=-1+R()*11;} }
  if(D)duelJachtTik(dt);
  doel.eye=[J.x*.94,6.6,J.z+7.4];doel.at=[J.x*.94,.4,J.z-.9];doel.shift=0;doel.size=13;doel.snel=5;cam.focus=[J.x,0,J.z-2];
  pil('p1',Math.ceil(Math.max(0,J.t))+' s',J.t<10);
}
function tekenJacht(){
  kinderen[S.raper].draw({x:J.x,z:J.z,ry:J.ry,t:tijd,anim:J.stun?'au':J.v?'loop':'sta',mood:J.stun?'sip':'blij'});
  E.draw(M.ringGeel,T(J.x,.04,J.z,0,0,0,1.15),{noShadow:true});
  for(const n of J.npc)kinderen[n.i].draw({x:n.x,z:n.z,ry:n.ry,t:tijd,anim:n.an,mood:n.an==='juich'?'lach':'blij'});
  (D?juf:kinderen[S.verkoper]).draw({x:0,z:-4.95,ry:0,y:.2,t:tijd,anim:'werk',schort:1});
  if(D&&D.hij&&D.hij.x!=null)kinderen[D.hij.kid].draw({x:D.hij.x,z:D.hij.z,ry:D.hij.ry,t:tijd+2,anim:D.hij.v?'loop':'sta'});
  for(const b of J.blad)E.draw(M.blad[b.w],T(b.x,b.y,b.z,b.rx,b.ry,0,{1:1.25,2:1.45,5:1.75}[b.w]));
  for(const b of J.bal)E.draw(M.bal,M4.mul(T(b.x,.3,b.z,b.rx,0,b.rz),T(0,0,0,0,0,0,.3)));
  for(const[x,z,r]of J.plas)E.draw(M.plas,T(x,.02,z,0,x,0,r,1,r*.75),{alpha:.75,noShadow:true});
}

/* ---------- inkopen ---------- */
let W=0;
function naarWinkel(){ if(S.euro+S.bakjes<3)S.bakjes+=3; W=Math.min(12,S.euro); toon_('winkel'); doel.eye=[2,3,6];doel.at=[0,1.8,-4];doel.shift=0;doel.snel=2; tekenWinkel(); }
function tekenWinkel(){
  W=klem(W,0,S.euro); const tot=W+S.bakjes;
  $('wGeld').innerHTML=`<img alt="" src="${ICO.b1}">${S.euro-W*BAKJE} euro`; $('wN').textContent=W;
  $('wTxt').textContent=(S.bakjes?`Je hebt er al ${S.bakjes} staan. `:'')+(tot?`Alles verkocht? Dan krijg je ${tot} × 3 = ${tot*3} euro.`:'Zonder bakjes kan je niets verkopen.');
  $('wKoop').replaceChildren(...Object.entries(EXTRA).map(([k,[n,u,p]])=>{const b=document.createElement('button');b.className='ding'+(S.extra[k]?' bezit':'');b.disabled=!!S.extra[k]||S.euro<p;b.innerHTML=`<span><b>${n}</b><small>${u}</small></span><span class="prijs">${S.extra[k]?'Gekocht':p+' euro'}</span>`;b.onclick=()=>{S.euro-=p;S.extra[k]=1;snd.geld();tekenWinkel();};return b;}));
  $('bOpen').disabled=!tot;
}
$('wMin').onclick=()=>{W--;snd.klik();tekenWinkel();}; $('wPlus').onclick=()=>{W++;snd.klik();tekenWinkel();};

/* ---------- deel 2: taco's verkopen ---------- */
let K=null;
const RIJ=[[0,-2.75],[1.3,-1.7],[2.4,-.6]];
function startVerkoop(){
  S.euro-=W*BAKJE;S.bakjes+=W; const d=DAG();
  K={t:d.verkoop+(S.extra.muziek?15:0),rij:[],wacht:.2,bed:0,weg:0,winst:0,vul:{},pop:0,over:[],jufOk:d.lucht!=='wind',laatste:-1,eind:0};
  toon_('verkoop'); $('toog').replaceChildren(); balk(); snd.bel(); meld('De kraam is open!',1.5); paneel();
}
function nieuweKlant(){
  const d=DAG(), vrij=S.bakjes-K.rij.reduce((s,k)=>s+k.n,0); if(vrij<1)return; const r=K.seed!=null?rngVan(K.seed+(K.nr++)*7919):R;
  let kid, n; if(!K.jufOk&&K.bed>=1&&vrij>=10){kid=juf;n=10;K.jufOk=true;} else { const ok=KIDS.map((_,i)=>i).filter(i=>i!==S.verkoper&&i!==K.laatste&&!K.rij.some(k=>k.kid===kinderen[i])&&!K.over.some(k=>k.kid===kinderen[i])); kid=kinderen[ok[Math.floor(r()*ok.length)]]; n=1+Math.floor(r()*Math.min(d.maxN,vrij)); if(n===1&&r()<.5&&vrij>1)n=2; n=Math.min(n,vrij); }
  if(kid!==juf)K.laatste=kid.i;
  const a=d.ing[0]+Math.floor(r()*(d.ing[1]-d.ing[0]+1)), g=[...INGS].sort(()=>r()-.5).slice(0,a);
  const max=d.geduld*(kr(S.verkoper,'kraam')==='geduld'?1.4:1)*(S.extra.parasol?1.25:1);
  K.rij.push({kid,n,g,x:9+r()*2,z:4+r()*3,ry:0,ged:max,max,stap:'maak',wis:r()<d.wissel});
}
const naam=k=>k.kid.l.naam;
function pasVerkoop(dt){
  K.t-=dt; pil('p1',Math.ceil(Math.max(0,K.t))+' s',K.t<10);
  K.wacht-=dt; if(K.t>0&&K.wacht<0&&K.rij.length<3){const l=K.rij.length;nieuweKlant();K.wacht=K.rij.length>l?(S.extra.bel?1.5:3.5):1;}
  K.rij.forEach((k,i)=>{const[tx,tz]=RIJ[i],dx=tx-k.x,dz=tz-k.z,l=Math.hypot(dx,dz);k.loop=l>.08;if(k.loop){const s=Math.min(l,(S.extra.bel?8:5.5)*dt);k.x+=dx/l*s;k.z+=dz/l*s;k.ry=Math.atan2(dx,dz);}else{k.ry=Math.PI;if(i===0&&!k.er){k.er=1;paneel();}}});
  const k=K.rij[0];
  if(k&&k.er){k.ged-=dt;if(k.ged<=0){K.weg++;snd.weg();zweef('Te traag!',[k.x,1.9,k.z],1);k.sip=1;vertrek(k);}}
  for(const o of K.over){o.w-=dt;if(o.w<0){o.x+=(o.sip?-4:-5)*dt;o.z+=2.4*dt;o.ry=-1.1;o.loop=1;}} K.over=K.over.filter(o=>o.x>-14);
  K.pop=Math.max(0,K.pop-dt*3);
  const klaar=(K.t<=0||S.bakjes<=0)&&!K.rij.some(q=>q.er); if(klaar&&!K.eind){K.eind=1.8;K.rij.forEach(q=>{q.w=0;K.over.push(q);});K.rij=[];K.t=Math.min(K.t,0);snd.bel();meld(S.bakjes<=0?'Uitverkocht!':'Rrring!',1.6);paneel();}
  if(K.eind){K.eind-=dt;if(K.eind<=0){naarDag();return;}}
  const por=innerWidth<innerHeight; doel.eye=por?[.1,2.6,-8]:[.2,2.5,-7.7];doel.at=[0,1.15,-3];doel.shift=por?.16:.3;doel.size=9;doel.snel=3;cam.focus=[0,0,-2];
  wolkje();
}
function vertrek(k){ K.rij.shift();k.w=k.sip?0:.9;K.over.push(k);K.vul={};paneel(); }
function tekenVerkoop(){
  K.rij.forEach((k,i)=>k.kid.draw({x:k.x,y:i===0&&k.er&&k.kid!==juf?.22:0,z:k.z,ry:k.ry,t:tijd,s:k.kid===juf?1.28:1,anim:k.loop?'loop':i===0&&k.ged<k.max*.3?'zwaai':'sta',mood:k.ged<k.max*.3?'sip':'blij',hy:i===0?0:undefined}));
  for(const k of K.over)k.kid.draw({x:k.x,z:k.z,ry:k.ry,t:tijd,s:k.kid===juf?1.28:1,anim:k.loop?'loop':'juich',mood:k.sip?'sip':'lach'});
  kinderen[S.verkoper].draw({x:-1.4,z:-5,ry:.5,t:tijd,anim:'werk',schort:1});
  const k=K.rij[0]; if(k&&k.er){const s=.72*(1+.25*K.pop),m=T(0,1.13,-4.4,-.3,Math.sin(tijd*.8)*.25,0,s);E.draw(M.schelp,m);for(const g in K.vul)E.draw(M.vul[g],m);}
}
function wolkje(){ const k=K.rij[0],w=$('wolkje'); if(!k||!k.er){w.hidden=true;return;} const p=E.VP?E.project([k.x,k.kid===juf?2.25:1.98,k.z]):null; if(!p)return; if(w.hidden||w.dataset.k!==k.n+k.g.join()+k.kid.l.naam){w.hidden=false;w.dataset.k=k.n+k.g.join()+k.kid.l.naam;w.innerHTML=`<span>${naam(k)}: ${k.n} ${k.n>1?"taco's":'taco'}</span><div class="wat">${k.g.map(g=>`<img alt="${ING[g].naam}" data-g="${g}" src="${ICO[g]}">`).join('')}</div><div class="ged"><i></i></div>`;}
  const h=w.offsetHeight, b=w.offsetWidth/2+8; const laag=innerHeight<520; w.classList.toggle('opzij',laag); w.style.left=klem(p.x-(laag?b+70:0),b,innerWidth-b)+'px'; w.style.top=Math.max(h+($('balk').offsetHeight||50)+16,p.y-12)+'px'; const q=w.querySelector('.ged i'),f=k.ged/k.max; q.style.width=f*100+'%'; q.style.background=f>.5?'#2f9a45':f>.25?'#ff8a1f':'#d8302a'; w.querySelectorAll('img').forEach(i=>i.classList.toggle('ok',!!K.vul[i.dataset.g])); }
function schud(){ const t=$('toog'); t.classList.remove('schud'); void t.offsetWidth; t.classList.add('schud'); }
function fout(k){ snd.fout(); schud(); k.ged=Math.max(2,k.ged-k.max*.08); }
function paneel(){
  const t=$('toog'), k=K.rij[0]; t.innerHTML='';
  if(!k||!k.er){ t.hidden=true; return; } t.hidden=toest!=='verkoop';
  const p=document.createElement('p'); t.append(p); const hulp=kr(S.verkoper,'kraam')==='hulp';
  const tip=s=>{let e=p.querySelector('.tip');if(!e){e=document.createElement('span');e.className='tip';p.append(e);}e.textContent=s;};
  if(k.stap==='maak'){
    p.textContent=`Maak de taco met ${k.g.map(g=>ING[g].naam.toLowerCase()).join(', ').replace(/, ([^,]*)$/,' en $1')}`;
    const r=document.createElement('div');r.className='ings';t.append(r);
    INGS.forEach(g=>{const b=document.createElement('button');b.className='ing'+(K.vul[g]?' klaar':'');b.dataset.g=g;b.innerHTML=`<img alt="" src="${ICO[g]}">${ING[g].naam}`;b.onclick=()=>{ if(K.rij[0]!==k||k.stap!=='maak')return; if(!k.g.includes(g)){fout(k);return;} K.vul[g]=1;K.pop=1;snd.plop();b.classList.add('klaar'); if(k.g.every(q=>K.vul[q])){k.stap='reken';setTimeout(()=>K.rij[0]===k&&paneel(),350);} };r.append(b);});
  } else if(k.stap==='reken'){
    const s=k.n*PRIJS, som=()=>tip(k.n<=6?Array(k.n).fill(3).join(' + ')+' = ?':`${k.n} × 3 is hetzelfde als 10 × 3 ${k.n===10?'':'− '+(10-k.n)+' × 3'}`.trim());
    p.append(`${k.n} ${k.n>1?"taco's":'taco'} van 3 euro. Hoeveel moet ${naam(k)} betalen?`); if(hulp)som();
    const o=new Set([s]); for(const q of[s+3,s-3,k.n+3,s+1,s-1,s+2].sort(()=>R()-.5))if(o.size<4&&q>0)o.add(q);
    const r=document.createElement('div');r.className='antw';t.append(r);
    [...o].sort((a,b)=>a-b).forEach(q=>{const b=document.createElement('button');b.textContent=q;b.dataset.ok=+(q===s);b.onclick=()=>{ if(K.rij[0]!==k||k.stap!=='reken')return; if(q!==s){b.classList.add('fout');som();fout(k);return;} snd.goed(); if(k.wis){k.geeft=kies([5,10,20,50].filter(x=>x>s).slice(0,k.n<4?2:1));k.stap='wissel';paneel();}else betaald(k); };r.append(b);});
  } else if(k.stap==='wissel'){
    const s=k.n*PRIJS, terug=k.geeft-s; let som=0; p.append(`${naam(k)} geeft ${k.geeft} euro en moet ${s} euro betalen. Geef terug:`); const rt=()=>tip(`Van ${s} naar ${k.geeft}: hoeveel komt erbij?`); if(hulp)rt();
    const r=document.createElement('div');r.className='wissel';t.append(r); const out=document.createElement('output');out.textContent='0 euro';out.dataset.terug=terug;r.append(out);
    for(const w of[1,2,5]){const b=document.createElement('button');b.className='ing';b.dataset.w=w;b.innerHTML=`<img alt="" src="${ICO['b'+w]}">${w} euro`;b.onclick=()=>{ if(K.rij[0]!==k||k.stap!=='wissel')return; som+=w; out.textContent=som+' euro'; if(som===terug){snd.goed();betaald(k);} else if(som>terug){fout(k);rt();som=0;setTimeout(()=>out.textContent='0 euro',400);} else snd.blad(w); };r.append(b);}
    const c=document.createElement('button');c.className='knop';c.textContent='Wis';c.onclick=()=>{som=0;out.textContent='0 euro';snd.klik();};r.append(c);
  }
}
function betaald(k){ k.stap='klaar'; const fooi=(kr(S.verkoper,'kraam')==='fooi'?1:0)+(S.extra.saus?1:0), e=k.n*PRIJS+fooi; S.euro+=e;S.omzet+=e;S.bakjes-=k.n;S.klanten++;K.bed++;K.winst+=e;K.sold=(K.sold||0)+k.n; snd.geld();zweef('+'+e+' euro',[k.x,1.9,k.z]);confetti(k.x,1.4,k.z,26);if(D)D.kamer.stuur({t:'score',s:S.euro});balk();vertrek(k); }

/* ---------- einde van de dag ---------- */
function naarDag(){
  if(D){duelEinde();return;}
  const d=DAG(), laatste=S.dag===4, ster=K.weg===0&&(K.bed>=5||K.sold>=10&&S.bakjes<=0)?3:K.bed>=3?2:K.bed>0?1:0;
  toon_('dag'); doel.eye=[0,2.4,4];doel.at=[0,1.8,-4];doel.shift=0;doel.snel=2;doel.size=14;
  $('dSter').innerHTML=[0,1,2].map(i=>`<img alt="" class="${i<ster?'':'leeg'}" src="${ICO.taco}">`).join('');
  if(!laatste){ $('dTitel').textContent=`${d.naam} zit erop!`; $('dCijf').innerHTML=`<div><b>${K.sold||0}</b>taco's verkocht</div><div><b>${K.winst}</b>euro verdiend</div><div><b>${S.euro}</b>euro in de kas</div>`; $('dTekst').textContent=K.weg?`${K.weg} ${K.weg>1?'klanten vonden':'klant vond'} het te lang duren. Morgen beter!`:K.bed?'Alle klanten gingen blij naar huis.':'Morgen nieuwe kans!'; $('bDag').textContent='Volgende dag'; if(ster)snd.goed(); }
  else { const rec=lees('tacos-record',0), nieuwR=S.omzet>rec; if(nieuwR)schrijf('tacos-record',S.omzet); const titel=S.omzet>=280?'Tacokoning van de speelplaats':S.omzet>=190?'Tacokampioen':S.omzet>=100?'Tacochef':'Tacoleerling'; $('dTitel').textContent=titel+'!'; $('dCijf').innerHTML=`<div><b>${S.omzet}</b>euro verdiend</div><div><b>${S.klanten}</b>blije klanten</div><div><b>${Math.max(rec,S.omzet)}</b>record</div>`; $('dTekst').textContent=nieuwR?`Een nieuw record voor ${KIDS[S.raper].naam} en ${KIDS[S.verkoper].naam}!`:`Knap gewerkt, ${KIDS[S.raper].naam} en ${KIDS[S.verkoper].naam}!`; $('bDag').textContent='Opnieuw spelen'; snd.goed(); }
  const los=S.dag+1; try{ laatste?localStorage.removeItem('tacos-week'):schrijf('tacos-week',{...S,dag:los}); }catch{}
}
$('bDag').onclick=()=>{ snd.klik(); if(S.dag===4){naarTitel();return;} S.dag++; naarUitleg(); };
$('dMenu').onclick=()=>{ snd.klik(); naarTitel(); };

/* ---------- kleedkamer ---------- */
let kl=0;
function naarKleed(){ toon_('kleed'); tekenKleed(); }
function tekenKleed(){
  const l=KIDS[kl]; $('klNaam').textContent=l.naam; const o=$('klOpt'); o.innerHTML='';
  const zet=(k,v)=>{l[k]=v;snd.klik();if(k!=='raap'&&k!=='kraam')kinderen[kl].bouw();schrijf('tacos-looks',KIDS.map(({naam,...r})=>r));const s=$('kleed').querySelector('.paneel'),y=s.scrollTop;tekenKleed();s.scrollTop=y;};
  const rij=(t,k,arr,fn)=>{const h=document.createElement('span');h.className='lab';h.textContent=t;const r=document.createElement('div');r.className='stalen';arr.forEach((a,i)=>r.append(fn(a,i,k)));o.append(h,r);};
  const kleur=(a,i,k)=>{const b=document.createElement('button');b.className='staal'+(l[k]===i?' aan':'');b.style.background=a;b.setAttribute('aria-label',k+' '+(i+1));b.onclick=()=>zet(k,i);return b;};
  const chip=(v,tx,k)=>{const b=document.createElement('button');b.className='chip'+(l[k]===v?' aan':'');b.textContent=tx;b.onclick=()=>zet(k,v);return b;};
  rij('Haar','haar',HAAR,(a,i,k)=>chip(a,a[0].toUpperCase()+a.slice(1),k)); rij('Haarkleur','hk',HAARKLEUR,kleur); rij('Huid','huid',HUID,kleur); rij('Trui','trui',TRUI,kleur);
  rij('Kracht bij het rapen','raap',Object.keys(RAAP),(a,i,k)=>chip(a,RAAP[a][0],k)); rij('Kracht in de kraam','kraam',Object.keys(KRAAM),(a,i,k)=>chip(a,KRAAM[a][0],k));
}
$('klV').onclick=()=>{kl=(kl+8)%9;snd.klik();tekenKleed();}; $('klN').onclick=()=>{kl=(kl+1)%9;snd.klik();tekenKleed();};
$('klKlaar').onclick=()=>{maakPlaatjes();snd.klik();naarTitel();};

/* ---------- spelbalk ---------- */
function balk(){ const b=$('balk'); const v=toest==='verkoop'; if(D){ b.innerHTML=`<span class="pil"><img alt="" src="${ICO.b1}">Jij: ${S.euro}</span><span class="pil tekst" id="p1">0 s</span>`+(D.hij?`<span class="pil ander">${esc(D.hij.naam)}: ${D.hijScore|0}</span>`:''); const T_=v?K:J; if(T_)pil('p1',Math.ceil(Math.max(0,T_.t))+' s',T_.t<10); return; } b.innerHTML=`<span class="pil tekst">${DAG().naam}</span><span class="pil tekst" id="p1">0 s</span><span class="pil"><img alt="" src="${ICO.b1}">${S.euro} euro</span>`+(v?`<span class="pil"><img alt="" src="${ICO.taco}">${S.bakjes}</span>`:''); if(J&&!v)pil('p1',Math.ceil(Math.max(0,J.t))+' s',J.t<10); if(K&&v)pil('p1',Math.ceil(Math.max(0,K.t))+' s',K.t<10); }
function pil(id,t,h){ const e=$(id); if(e){ if(e.textContent!==t)e.textContent=t; e.classList.toggle('haast',!!h); } }

/* ---------- knoppen ---------- */
$('bSpeel').onclick=()=>{wek();snd.klik();naarKies();}; $('bKleed').onclick=()=>{wek();snd.klik();naarKleed();};
$('bVerder').onclick=()=>{wek();S={...nieuw(),...lees('tacos-week',{})};naarUitleg();};
$('bStart').onclick=()=>{wek();startJacht();};
$('kTerug').onclick=()=>{snd.klik(); if(kiesStap){kiesStap=0;tekenKies();} else naarTitel();};
$('uTerug').onclick=()=>{snd.klik(); naarKies(false);};
$('uMenu').onclick=()=>{snd.klik(); naarTitel();};
$('bDuel').onclick=()=>{wek();snd.klik();naarDuel();}; $('bOpen').onclick=()=>startVerkoop();

/* ---------- pauze, zoom en volledig scherm ---------- */
function openPauze(){ if(!['jacht','verkoop'].includes(toest))return; pauze=true; $('pauze').hidden=false; $('pTekst').textContent=D?'Het spel loopt verder voor je vriend. Stop je, dan verlies je dit spel.':'Stop je nu, dan begin je deze dag later opnieuw.'; for(const k in toets)toets[k]=0; stick.aan=false; $('stick').hidden=true; }
function sluitPauze(){ pauze=false; $('pauze').hidden=true; }
$('bPauze').onclick=()=>{snd.klik();openPauze();}; $('bDoor').onclick=()=>{snd.klik();sluitPauze();};
$('bStop').onclick=()=>{snd.klik(); if(D)verlaat(); naarTitel();};
document.addEventListener('visibilitychange',()=>{ if(document.hidden){ if(AC)AC.suspend(); if(!D)openPauze(); } else if(AC&&!stil)AC.resume(); });
for(const t of['gesturestart','gesturechange','gestureend'])document.addEventListener(t,e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{ if(e.touches.length>1)e.preventDefault(); },{passive:false});
document.addEventListener('dblclick',e=>e.preventDefault(),{passive:false});
{ const vp=document.querySelector('meta[name=viewport]'), c=vp.content; window.visualViewport&&visualViewport.addEventListener('resize',()=>{ if(visualViewport.scale>1.01){ vp.content=c.replace('initial-scale=1','initial-scale=1.0001'); setTimeout(()=>vp.content=c,50); } }); }
const volEl=document.documentElement;
function kanVol(){ return !IN_APP&&!matchMedia('(display-mode: standalone)').matches&&!!(document.fullscreenEnabled||document.webkitFullscreenEnabled); }
function isVol(){ return !!(document.fullscreenElement||document.webkitFullscreenElement); }
$('bVol').onclick=()=>{ snd.klik(); try{ if(isVol())(document.exitFullscreen||document.webkitExitFullscreen).call(document); else (volEl.requestFullscreen||volEl.webkitRequestFullscreen).call(volEl); }catch{} };
for(const t of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(t,()=>{$('bVol').textContent=isVol()?'Klein scherm':'Volledig scherm';});
const capPlugin = n => { const C = window.Capacitor || {}; try { return C.registerPlugin ? C.registerPlugin(n) : (C.Plugins && C.Plugins[n]) || null; } catch (e) { return (C.Plugins && C.Plugins[n]) || null; } }; // the native bridge exposes plugins as Capacitor.Plugins (no @capacitor/core bundled)
if(IN_APP){ try{ const App=capPlugin('App'); App.addListener('backButton',()=>{ if(pauze){sluitPauze();return;} if(toest==='titel')App.exitApp(); else if(toest==='jacht'||toest==='verkoop')openPauze(); else { if(D)verlaat(); naarTitel(); } }); }catch{} }

/* ---------- volledige week ontgrendelen (enkel in de app) ---------- */
const PRODUCT='be.agvit.tacotime.volledig', GRATIS_DAGEN=2;
let volledig=!IN_APP||lees('taco-volledig',false)===true, prijsTekst='€2,99', NP=null;
if(IN_APP){ try{ NP=capPlugin('NativePurchases'); }catch{} }
window.__iap={ get np(){ return !!NP; }, get full(){ return volledig; } }; // for automated purchase tests
const isGekocht=l=>(l||[]).some(p=>p&&p.productIdentifier===PRODUCT&&(p.purchaseState==null||p.purchaseState==='1'||p.purchaseState==='PURCHASED'||p.purchaseState===1));
function zetVolledig(){ volledig=true; schrijf('taco-volledig',true); }
async function controleerAankoop(){ if(!NP)return; try{ const {purchases}=await NP.getPurchases({productType:'inapp'}); if(isGekocht(purchases))zetVolledig(); }catch{} try{ const {product}=await NP.getProduct({productIdentifier:PRODUCT,productType:'inapp'}); if(product&&product.priceString)prijsTekst=product.priceString; }catch{} }
function naarBetaal(){ toon_('betaal'); $('bzPoort').hidden=true; $('bzMelding').textContent=''; $('bzKoop').textContent='Ontgrendel voor '+prijsTekst; $('bzKoop').disabled=!NP; if(!NP)$('bzMelding').textContent='Kopen kan hier niet.'; }
async function koop(){ $('bzPoort').hidden=true; $('bzMelding').textContent='Even geduld…'; $('bzKoop').disabled=true;
  try{ await NP.purchaseProduct({productIdentifier:PRODUCT,productType:'inapp',quantity:1}); zetVolledig(); snd.goed(); confetti(0,3,-1,60); $('bzMelding').textContent=''; naarUitleg(); }
  catch(e){ const m=String(e&&(e.message||e.code)||''); $('bzMelding').textContent=/cancel|annul|1$/i.test(m)?'':'Kopen lukte niet. Probeer het later opnieuw.'; }
  $('bzKoop').disabled=false; }
$('bzKoop').onclick=()=>{ snd.klik(); if(NP)koop(); };
$('bzCode').onclick=()=>{ snd.klik(); $('bzPoort').hidden=false; $('bzMelding').textContent=''; $('bzIn').value=''; setTimeout(()=>$('bzIn').focus(),50); };
$('bzOk').onclick=()=>{ const v=parseInt($('bzIn').value,10); if(v===0x45cde26){ zetVolledig(); snd.goed(); $('bzPoort').hidden=true; naarUitleg(); return; } snd.fout(); $('bzMelding').textContent='Die code klopt niet.'; $('bzIn').value=''; };
$('bzIn').onkeydown=e=>{ if(e.key==='Enter')$('bzOk').click(); };
$('bzTerugPoort').onclick=()=>{ snd.klik(); $('bzPoort').hidden=true; };
$('bzHerstel').onclick=async()=>{ snd.klik(); if(!NP)return; $('bzMelding').textContent='Even kijken…'; try{ await NP.restorePurchases(); }catch{} await controleerAankoop(); if(volledig){ snd.goed(); $('bzMelding').textContent=''; naarUitleg(); } else $('bzMelding').textContent='Geen eerdere aankoop gevonden.'; };
$('bzMenu').onclick=()=>{ snd.klik(); naarTitel(); };
controleerAankoop();

/* ---------- samen spelen ---------- */
const BIJV=['Snelle','Blije','Slimme','Coole','Gekke','Dappere','Vrolijke','Stoere','Super','Turbo','Mega','Zonnige','Knappe','Grappige','Pittige','Krokante'];
const WOORD=['Taco','Tomaat','Avocado','Burrito','Nacho','Paprika','Cactus','Lama','Tijger','Panda','Raket','Draak','Vos','Uil','Dolfijn','Komeet'];
const LETTERS='BCDFGHJKLMNPQRSTVWXZ';
let ME=lees('taco-speler',null), duView='menu', duFout='', duWacht='', voorstel=null, bezig=false;
if(!(ME&&typeof ME.id==='string'&&typeof ME.naam==='string'&&typeof ME.geheim==='string'))ME=null;
const nieuwVoorstel=()=>{voorstel=[kies(BIJV),kies(WOORD),10+Math.floor(R()*90)];};
const hijNaam=()=>D&&D.hij?D.hij.naam:'je vriend';
function naarDuel(){ toon_('duel'); duFout=''; if(!ME){nieuwVoorstel();duView='naam';} else duView='menu'; tekenDuel();
  if(ME) NET.check(ME.id,ME.geheim).then(ok=>{ if(!ok){ME=null;try{localStorage.removeItem('taco-speler');}catch{} if(toest==='duel'&&duView==='menu'){nieuwVoorstel();duView='naam';tekenDuel();}} }).catch(()=>{}); }
function knop(id,tekst,kl='knop'){ return `<button class="${kl}" id="${id}">${tekst}</button>`; }
function tekenDuel(){
  const p=$('duPaneel'), f=duFout?`<p class="duFout">${esc(duFout)}</p>`:''; let h='';
  if(duView==='naam') h=`<h2>Kies je spelersnaam</h2><p style="margin-top:6px;font-weight:500">Zo zien je vrienden jou. Elke naam bestaat maar één keer.</p><div class="spnaam">${esc(voorstel.join(' '))}</div>${f}<div class="rij">${knop('duNeem','Deze wil ik','knop groot')}${knop('duAnder','Andere naam')}${knop('duTerug','Terug','knop licht')}</div>`;
  else if(duView==='menu') h=`<h2>Samen spelen</h2><p style="margin:6px 0 4px;font-weight:500">Speel tegen een vriend op een andere gsm, tablet of computer. Eerst rapen jullie samen blaadjes, daarna verkoopt ieder taco's. Wie het meeste euro heeft, wint!</p><div class="spnaam">${esc(ME.naam)}</div>${f}<div class="rij">${knop('duMaak','Nieuw spel','knop groot')}${knop('duCode','Meedoen met code')}${knop('duTerug','Terug','knop licht')}</div><p style="margin-top:12px"><button class="knop klein licht" id="duHernoem">Andere naam kiezen</button></p>`;
  else if(duView==='code') h=`<h2>Typ de code van je vriend</h2><input class="codein" id="duIn" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" inputmode="text" aria-label="Spelcode">${f}<div class="rij">${knop('duJoin','Meedoen','knop groot')}${knop('duTerug','Terug','knop licht')}</div>`;
  else if(duView==='wacht') h=`<h2>${esc(duWacht)}</h2>${f}<div class="rij" style="margin-top:16px">${knop('duStop','Stoppen','knop licht')}</div>`;
  else if(duView==='lobby'){
    const ik=`<div class="speler"><img alt="" src="${ICO.kid[D.kid]}">${esc(ME.naam)}<br><small>Jij</small></div>`, hij=D.hij?`<div class="speler"><img alt="" src="${ICO.kid[D.hij.kid]}">${esc(D.hij.naam)}</div>`:`<div class="speler leeg"><img alt="" src="${ICO.taco}">Wachten op een vriend…</div>`;
    h=(D.host?`<h2>Geef deze code aan je vriend</h2><div class="code">${esc(D.code)}</div>`:`<h2>Spel ${esc(D.code)}</h2>`)+`<div class="spelers">${ik}${hij}</div><span class="lab">Met welk kind speel jij?</span><div class="mini">${KIDS.map((k,i)=>`<button data-k="${i}" class="${i===D.kid?'aan':''}" aria-label="${esc(k.naam)}"><img alt="" src="${ICO.kid[i]}"></button>`).join('')}</div>${f}<div class="rij">`+(D.host?knop('duStart','Start!','knop groot')+(D.hij?'':''):`<p style="font-weight:600">${D.hij?'Wachten tot '+esc(D.hij.naam)+' start…':'Verbinden…'}</p>`)+knop('duStop','Stoppen','knop licht')+`</div>`;
  }
  else if(duView==='einde'){
    const a=D.mijn|0,b=D.klaarHij|0, w=a>b?'Je hebt gewonnen!':a<b?esc(hijNaam())+' wint!':'Gelijkspel!';
    h=`<h2 style="text-align:center">${w}</h2><div class="cijfers" style="grid-template-columns:1fr 1fr"><div><b>${a}</b>euro voor jou</div><div><b>${b}</b>euro voor ${esc(hijNaam())}</div></div>${f}<div class="rij" style="justify-content:center">`+(D.host?knop('duNog','Nog een keer','knop groot'):`<p style="font-weight:600;width:100%;text-align:center">${esc(hijNaam())} kan een nieuw spel starten.</p>`)+knop('duStop','Stoppen','knop licht')+`</div>`;
  }
  else if(duView==='weg') h=`<h2>${esc(duWacht)}</h2><div class="rij" style="margin-top:16px">${knop('duStop','Terug','knop groot')}</div>`;
  p.innerHTML=h;
  const on=(id,fn)=>{const e=$(id);if(e)e.onclick=()=>{snd.klik();fn();};};
  on('duAnder',()=>{nieuwVoorstel();duFout='';tekenDuel();});
  on('duNeem',neemNaam);
  on('duTerug',()=>{ if(duView==='code'){duView='menu';duFout='';tekenDuel();} else naarTitel(); });
  on('duHernoem',()=>{nieuwVoorstel();duView='naam';duFout='';tekenDuel();});
  on('duMaak',()=>{ let c='';for(let i=0;i<4;i++)c+=LETTERS[Math.floor(R()*LETTERS.length)]; startKamer(c,true); });
  on('duCode',()=>{duView='code';duFout='';tekenDuel();setTimeout(()=>{const i=$('duIn');i&&i.focus();},50);});
  on('duJoin',doeJoin);
  on('duStop',()=>{verlaat();naarDuel();});
  on('duStart',()=>{ if(!D.hij){duFout='Wacht tot je vriend er is.';tekenDuel();return;} duelStart(); });
  on('duNog',()=>{ D.kamer.stuur({t:'lobby'}); naarLobby(); });
  const inp=$('duIn'); if(inp){ inp.oninput=()=>{inp.value=inp.value.toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);}; inp.onkeydown=e=>{if(e.key==='Enter')doeJoin();}; }
  p.querySelectorAll('.mini button').forEach(b=>b.onclick=()=>{snd.klik();D.kid=+b.dataset.k;schrijf('taco-kid',D.kid);D.kamer.track();tekenDuel();});
}
async function neemNaam(){
  if(bezig)return; bezig=true; duFout=''; $('duNeem').disabled=true;
  try{ for(let poging=0;poging<6;poging++){ const r=await NET.claim(voorstel[0],voorstel[1],voorstel[2]);
      if(r&&r.id){ ME={id:r.id,naam:r.naam,geheim:r.geheim}; schrijf('taco-speler',ME); snd.goed(); duView='menu'; break; }
      voorstel[2]=10+Math.floor(R()*90); }
    if(!ME||duView==='naam')duFout='Die naam is al bezet. Kies een andere.';
  }catch{ duFout='Geen verbinding. Samen spelen werkt alleen met internet.'; }
  bezig=false; if(toest==='duel')tekenDuel();
}
function doeJoin(){ const c=($('duIn')||{}).value||''; if(!/^[A-Z]{4}$/.test(c)){duFout='Een code heeft 4 letters.';tekenDuel();return;} startKamer(c,false); }
function verlaat(){ if(D){ try{D.kamer&&D.kamer.weg();}catch{} clearTimeout(D.tm); } D=null; }
async function startKamer(code,host){
  verlaat(); duFout=''; duView='wacht'; duWacht='Verbinden…'; tekenDuel();
  try{ await NET.laad(); }catch{ duFout='Geen verbinding. Samen spelen werkt alleen met internet.'; duView='menu'; tekenDuel(); return; }
  const kid=klem(lees('taco-kid',0)|0,0,8);
  const d=D={code,host,kid,fase:'lobby',hij:null,t0:Date.now(),idTel:1,hijScore:0,klaarHij:null,mijn:0,posT:0,posStil:0,r2:null,wachtR2:false};
  d.kamer=NET.kamer(code,ME.id,{
    klaar:()=>{ if(D!==d)return; naarLobby(); if(!host)d.tm=setTimeout(()=>{ if(D===d&&!d.hij){ verlaat(); duFout=`Geen spel gevonden met code ${code}.`; duView='code'; tekenDuel(); } },6000); },
    fout:()=>{ if(D!==d||d.fase!=='lobby')return; verlaat(); duFout='Verbinden lukt niet. Is er internet?'; duView='menu'; if(toest==='duel')tekenDuel(); },
    leden:st=>{ if(D===d)ledenSync(st); },
    bericht:p=>{ if(D===d)ontvang(p); }
  },()=>({naam:ME.naam,kid:d.kid,host,t:d.t0}));
}
function naarLobby(){ if(!D)return; D.fase='lobby'; D.klaarHij=null; if(toest!=='duel')toon_('duel'); duView='lobby'; tekenDuel(); }
function ledenSync(st){
  const L=Object.entries(st).map(([id,a])=>{const x=a&&a[0]||{};return{id,naam:typeof x.naam==='string'?x.naam.slice(0,40):'Speler',kid:klem(x.kid|0,0,8),host:x.host===true,t:+x.t||0};}).sort((a,b)=>a.t-b.t).slice(0,2);
  if(!L.some(x=>x.id===ME.id)){ if(Object.keys(st).length>2){ verlaat(); duFout='Dit spel is al vol.'; duView='code'; if(toest==='duel')tekenDuel(); } return; }
  const o=L.find(x=>x.id!==ME.id), was=D.hij;
  if(o&&(D.host||o.host)){ D.hij=Object.assign(was&&was.id===o.id?was:{x:null,z:null,ry:0,v:0},o); clearTimeout(D.tm); }
  else if(was){ D.hij=null; if(D.fase!=='lobby'){ const n=was.naam; verlaat(); toon_('duel'); duView='weg'; duWacht=`${n} heeft het spel verlaten.`; tekenDuel(); return; } }
  if(toest==='duel'&&duView==='lobby')tekenDuel(); if(toest==='jacht'||toest==='verkoop')balk();
}
const getal=(v,a,b)=>Number.isFinite(v)?klem(v,a,b):null;
function mkBlad(q){ if(!Array.isArray(q))return null; const[id,x,z,w,y]=q; if(!Number.isInteger(id)||getal(x,-30,30)==null||getal(z,-30,30)==null||![1,2,5].includes(w))return null;
  const yy=getal(y,0,12)??.06; return {id,x,z,y:yy,vx:0,vz:0,ry:id*1.7,rx:0,w,st:yy>.1?'val':'grond',f:id*.37}; }
function pakDuel(b,wie){ b.st='pak';b.p=0;b.wie=wie; D.kamer.stuur({t:'pakt',id:b.id,wie}); }
function duelStart(){ const blad=[]; S={...nieuw(),raper:D.kid,verkoper:D.kid}; for(let i=0;i<16;i++){const b=nieuwBlad();blad.push([D.idTel++,+b.x.toFixed(2),+b.z.toFixed(2),b.w]);} D.kamer.stuur({t:'start',blad}); startDuelJacht(blad); }
function startDuelJacht(blad){
  S={...nieuw(),raper:D.kid,verkoper:D.kid}; D.fase='jacht'; D.hijScore=0; D.klaarHij=null; D.r2=null; D.wachtR2=false; env=LUCHT.zon;
  startJacht(); J.blad=blad.map(mkBlad).filter(Boolean); J.bal=[]; J.wind=1e9; J.x=D.host?-2.5:2.5; if(D.hij){D.hij.x=D.host?2.5:-2.5;D.hij.z=2;} balk(); meld('Wie raapt het meeste?',1.6);
}
function duelJachtTik(dt){
  D.posT-=dt; D.posStil-=dt; const q=[+J.x.toFixed(2),+J.z.toFixed(2),+J.ry.toFixed(2),J.v?1:0], s=q.join();
  if(D.posT<0&&(s!==D.laatst||D.posStil<0)){ D.posT=.15; D.posStil=1; D.laatst=s; D.kamer.stuur({t:'pos',p:q}); }
  const h=D.hij; if(h&&h.tx!=null){ if(h.x==null){h.x=h.tx;h.z=h.tz;} const k=Math.min(1,dt*9); h.x+=(h.tx-h.x)*k; h.z+=(h.tz-h.z)*k; let dd=((h.tr-h.ry+Math.PI*3)%(Math.PI*2))-Math.PI; h.ry+=dd*k; }
  for(const b of J.blad) if(b.vraag&&b.vraag<tijd&&b.st!=='pak')b.vraag=0;
}
function duelRonde2(){ if(D.host){ const seed=Math.floor(R()*1e9); D.kamer.stuur({t:'ronde2',seed}); startDuelVerkoop(seed); } else if(D.r2!=null)startDuelVerkoop(D.r2); else { D.wachtR2=true; J.eind=9999; meld('Even wachten…',3); } }
function startDuelVerkoop(seed){ D.fase='verkoop'; S.bakjes=99; W=0; startVerkoop(); K.seed=seed; K.nr=0; meld('Verkoop zoveel mogelijk!',1.6); }
function duelEinde(){ D.fase='einde'; D.mijn=S.euro; D.kamer.stuur({t:'klaar',s:S.euro}); toon_('duel');
  if(D.klaarHij==null){ duView='wacht'; duWacht=`Wachten op ${hijNaam()}…`; tekenDuel(); const d=D; setTimeout(()=>{ if(D===d&&d.fase==='einde'&&d.klaarHij==null){ d.klaarHij=d.hijScore; toonUitslag(); } },6000); }
  else toonUitslag(); }
function toonUitslag(){ duView='einde'; duFout=''; tekenDuel(); if(D.mijn>=D.klaarHij){snd.goed();confetti(0,3,-1,60);} else snd.weg(); }
function ontvang(p){
  const t=p.t;
  if(t==='pos'&&D.hij&&Array.isArray(p.p)){ const[x,z,r,v]=p.p; if(getal(x,-30,30)!=null&&getal(z,-30,30)!=null){ D.hij.tx=x; D.hij.tz=z; D.hij.tr=getal(r,-20,20)??0; D.hij.v=v===1; } }
  else if(t==='score'){ const s=getal(p.s,0,99999); if(s!=null){ D.hijScore=s|0; if(toest==='jacht'||toest==='verkoop')balk(); } }
  else if(t==='start'&&!D.host&&(D.fase==='lobby'||D.fase==='einde')&&Array.isArray(p.blad)) startDuelJacht(p.blad.slice(0,40));
  else if(t==='blad'&&!D.host&&D.fase==='jacht'&&J&&J.blad.length<60){ const b=mkBlad(p.b); if(b)J.blad.push(b); }
  else if(t==='claim'&&D.host&&D.fase==='jacht'&&J&&D.hij){ const b=J.blad.find(x=>x.id===p.id); if(b&&b.st!=='pak'&&!J.eind)pakDuel(b,D.hij.id); }
  else if(t==='pakt'&&!D.host&&D.fase==='jacht'&&J){ const b=J.blad.find(x=>x.id===p.id); if(b&&b.st!=='pak'){ b.st='pak'; b.p=0; b.wie=p.wie===ME.id?ME.id:'hij'; } }
  else if(t==='ronde2'&&!D.host){ const s=getal(p.seed,0,1e9); if(s!=null){ D.r2=s; if(D.fase==='jacht')startDuelVerkoop(s); } }
  else if(t==='klaar'){ const s=getal(p.s,0,99999); if(s!=null){ D.klaarHij=s|0; if(D.fase==='einde'&&duView==='wacht')toonUitslag(); } }
  else if(t==='lobby'&&!D.host) naarLobby();
}
function naamkaart(){ const n=$('naamkaart'); if(!(D&&D.hij&&toest==='jacht'&&D.hij.x!=null)){ if(!n.hidden)n.hidden=true; return; } const q=E.project([D.hij.x,2.25,D.hij.z]); if(!q.ok){n.hidden=true;return;} if(n.textContent!==D.hij.naam)n.textContent=D.hij.naam; n.hidden=false; n.style.left=q.x+'px'; n.style.top=q.y+'px'; }

/* ---------- hoofdlus ---------- */
const PLEK=[[-2.5,-1.9,.35,'zwaai'],[1.35,-1.3,-.15,'juich'],[-1.35,-1.3,.15,'sta'],[2.5,-1.9,-.3,'zwaai'],[-3.6,-1.3,.5,'dans'],[3.6,-1.3,-.5,'sta'],[-4.7,-2.2,.6,'juich'],[4.7,-2.2,-.5,'dans'],[0,-4.95,0,'zwaai']];
let traag=0, telF=0;
function lus(nu){
  requestAnimationFrame(lus); const ms=nu-vorige; let dt=Math.min(.05,ms/1000||0); vorige=nu; if(document.hidden)return; stap(dt);
  if(ms<200){traag+=ms;if(++telF===90){if(traag/90>30&&E.scale>.55){E.scale-=.15;if(E.shadowSize>1024){E.shadowSize=1024;E.makeShadow();}}traag=telF=0;}}
}
function stap(dt){
  tijd+=dt; if(meldT>0){meldT-=dt;if(meldT<=0)$('melding').hidden=true;}
  if(!pauze||D){ if(toest==='jacht')pasJacht(dt); if(toest==='verkoop')pasVerkoop(dt); }
  if(toest==='titel'||toest==='kies'||toest==='duel'||toest==='betaal'){const por=innerWidth<innerHeight;doel.eye=[Math.sin(tijd*.25)*(por?1.2:2.6),2.1,por?9.5:6];doel.at=[0,por?2.1:1.95,-3.6];doel.shift=por?.0:-.1;doel.size=12;doel.snel=2;cam.focus=[0,0,-2];}
  if(toest==='kleed'){const por=innerWidth<innerHeight;doel.eye=por?[0,1.3,9.2]:[.75,1.3,8.3];doel.at=por?[0,.85,5]:[.75,.85,5];doel.shift=por?.5:0;doel.size=5;doel.snel=6;cam.focus=[0,0,5];}
  if(toest==='uitleg'){doel.eye=[0,7,14];doel.at=[0,1.5,0];doel.shift=0;doel.size=16;doel.snel=2;cam.focus=[0,0,0];}
  const k=1-Math.exp(-doel.snel*dt); cam.eye=V.mix(cam.eye,doel.eye,k);cam.at=V.mix(cam.at,doel.at,k);cam.shift+=(doel.shift-cam.shift)*k;cam.size=doel.size;
  for(const c of conf){c.t-=dt;c.vy-=9*dt;c.vx*=.98;c.vz*=.98;c.x+=c.vx*dt;c.y=Math.max(.02,c.y+c.vy*dt);c.z+=c.vz*dt;c.a+=dt*7;c.b+=dt*5;} for(let i=conf.length;i--;)if(conf[i].t<0)conf.splice(i,1);
  if(toest==='dag'&&S.dag===4&&R()<dt*2.5)confetti((R()-.5)*8,3,-1+R()*3,22);
  // tekenen
  E.resize(); const feest=S&&S.dag===4&&!['titel','kies','kleed'].includes(toest), achter=toest==='verkoop';
  tekenWereld({t:tijd,straat:achter,feest});
  if(toest==='jacht')tekenJacht(); else if(toest==='verkoop')tekenVerkoop();
  else if(toest==='kleed')kinderen[kl].draw({x:0,z:5,ry:Math.sin(tijd*.7)*.8,t:tijd,anim:'zwaai',hy:0});
  else PLEK.forEach(([x,z,ry,an],i)=>{const q=S&&toest!=='titel'&&toest!=='kies'?(8-((i+9-S.verkoper)%9)+9)%9:i;kinderen[i].draw({x:PLEK[q][0],z:PLEK[q][1],ry:PLEK[q][2],t:tijd,anim:toest==='dag'?(PLEK[q][3]==='sta'?'juich':PLEK[q][3]):PLEK[q][3],mood:PLEK[q][3]==='sta'?'blij':'lach',schort:q===8,y:q===8?.2:0});});
  for(const c of conf)E.draw(c.m,T(c.x,c.y,c.z,c.a,c.b),{noShadow:true});
  const e=achter?{...env,sun:[-.85,.6,-.2],sky:env.sky.map(v=>v*1.35),gnd:env.gnd.map(v=>v*1.7)}:env;
  if(env===LUCHT.regen)E.draw(M.regen,T(cam.at[0],-((tijd*13)%14),cam.at[2]+(achter?4:0)),{alpha:.4,noShadow:true}),E.draw(M.regen,T(cam.at[0],14-((tijd*13)%14),cam.at[2]+(achter?4:0)),{alpha:.4,noShadow:true});
  E.render(cam,e,tijd);
  naamkaart();
}
async function begin(){
  if(!E.init(cv)){ $('titel').innerHTML='<div class="paneel"><h2>Dit toestel kan geen 3D tonen</h2><p>Probeer het in een recente versie van Chrome, Safari, Edge of Firefox.</p></div>'; return; }
  try{ await Promise.race([Promise.all([document.fonts.load('800 80px "Baloo 2"'),document.fonts.load('700 20px "Baloo 2"')]),new Promise(r=>setTimeout(r,2500))]); }catch{}
  const ls=lees('tacos-looks',null); if(Array.isArray(ls))ls.forEach((x,i)=>{ if(KIDS[i]&&HAAR.includes(x.haar)&&HUID[x.huid]&&HAARKLEUR[x.hk]&&TRUI[x.trui]&&RAAP[x.raap]&&KRAAM[x.kraam])Object.assign(KIDS[i],x); });
  bouwGezichten(); bouwEten(); bouwWereld(); kinderen=KIDS.map((l,i)=>new Kid(l,i)); juf=new Kid({naam:'De juf',huid:0,haar:'knotjes',hk:3,trui:6,raap:'snel',kraam:'hulp'},12);
  E.resize(); maakPlaatjes(); naarTitel(); window.TACOS={get S(){return S},get J(){return J},get K(){return K},get D(){return D},get toest(){return toest},stap,DAGEN,KIDS,stick}; requestAnimationFrame(lus);
}
begin();
}
