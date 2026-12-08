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
const geluidTekst=()=>{$('geluid').textContent=stil?'Geluid uit':'Geluid aan';}; geluidTekst();
$('geluid').onclick=()=>{stil=!stil;schrijf('tacos-stil',stil);wek();if(master)master.gain.value=stil?0:.5;geluidTekst();};
addEventListener('pointerdown',wek); addEventListener('keydown',wek);

/* ---------- toestand ---------- */
let toest='titel', tijd=0, vorige=0, S=null, kinderen=[], juf, env=LUCHT.zon, ICO={};
const cam={eye:[0,4,9],at:[0,1.6,-3],fov:.8,shift:0,focus:[0,0,0],size:14};
const doel={eye:[0,4,9],at:[0,1.6,-3],shift:0,size:14,snel:3};
const nieuw=()=>({dag:0,euro:0,omzet:0,bakjes:0,extra:{},raper:0,verkoper:1,klanten:0});
const SCH=['titel','kies','uitleg','winkel','dag','kleed'];
function toon_(naam){ SCH.forEach(s=>$(s).hidden=s!==naam); $('balk').hidden=!['jacht','verkoop'].includes(naam); $('toog').hidden=naam!=='verkoop'; $('wolkje').hidden=true; $('stick').hidden=true; $('geluid').hidden=!['titel','jacht','verkoop'].includes(naam); toest=naam; }
let meldT=0; function meld(t,d=1.3){ const m=$('melding'); m.textContent=t; m.hidden=false; meldT=d; }
function zweef(t,p,min){ const q=E.project(p); const e=document.createElement('div'); e.className='zweef'+(min?' min':''); e.textContent=t; e.style.left=q.x+'px'; e.style.top=q.y+'px'; document.body.append(e); setTimeout(()=>e.remove(),950); }
const conf=[]; function confetti(x,y,z,n=40){ for(let i=0;i<n;i++)conf.push({x,y,z,vx:(R()-.5)*6,vy:3+R()*5,vz:(R()-.5)*6,a:R()*6,b:R()*6,m:kies(M.conf),t:2.4}); }
const kr=(i,s)=>KIDS[i][s];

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
function naarKies(){ S=nieuw(); kiesStap=0; toon_('kies'); tekenKies(); }
function tekenKies(){
  $('kTitel').textContent=kiesStap?'Wie verkoopt de taco\'s?':'Wie raapt de blaadjes?';
  $('kGrid').replaceChildren(...KIDS.map((k,i)=>{ const b=document.createElement('button'); b.className='kid'; const kp=kiesStap?KRAAM[k.kraam]:RAAP[k.raap]; b.innerHTML=`<img alt="" src="${ICO.kid[i]}">${k.naam}<small>${kp[1]}</small>`; if(kiesStap&&i===S.raper){b.style.opacity=.35;b.disabled=true;} b.onclick=()=>{snd.klik(); if(!kiesStap){S.raper=i;kiesStap=1;tekenKies();}else{S.verkoper=i;naarUitleg();}}; return b; }));
}
function naarUitleg(){ const d=DAGEN[S.dag]; env=LUCHT[d.lucht]; toon_('uitleg'); $('uWeek').innerHTML=DAGEN.map((x,i)=>`<span class="${i===S.dag?'nu':i<S.dag?'af':''}">${x.naam.slice(0,2)}</span>`).join(''); $('uTitel').textContent=d.naam; $('uTekst').textContent=d.uitleg+(matchMedia('(pointer:coarse)').matches?' Sleep met je vinger om te lopen.':' Loop met de pijltjestoetsen, of sleep met de muis.'); }

/* ---------- deel 1: blaadjesjacht ---------- */
let J=null;
function waarde(){ const g=kr(S.raper,'raap')==='geluk', r=R(); return r<(g?.16:.05)?5:r<(g?.42:.3)?2:1; }
function nieuwBlad(val){ const b={x:VELD.x0+R()*(VELD.x1-VELD.x0),z:VELD.z0+1+R()*(VELD.z1-VELD.z0-1),y:.06,vx:0,vz:0,ry:R()*6,rx:0,w:waarde(),st:val?'val':'grond',f:R()*6}; if(val)b.y=5+R()*3; for(const[x,z,r]of HINDERNIS)if(Math.hypot(b.x-x,b.z-z)<r+.4){b.z=3+R()*6;b.x=(R()-.5)*14;} return b; }
function startJacht(){
  const d=DAGEN[S.dag]; J={t:d.jacht,x:0,z:2,ry:0,v:0,blad:[],bal:[],stun:0,veilig:0,wind:6,vlaag:0,wx:0,wz:0,val:0,plas:[],npc:[],raap:0,eind:0};
  for(let i=0;i<15;i++)J.blad.push(nieuwBlad());
  for(let i=0;i<d.ballen;i++){const a=R()*6.28;J.bal.push({x:-8+i*7,z:8-i*3,vx:Math.cos(a)*4.6,vz:Math.sin(a)*4.6,h:0,rx:0,rz:0});}
  if(d.lucht==='regen')for(const p of[[-4,1,1.7],[5,4,2],[-7,7.5,1.8],[2,8.5,1.5],[9,-1.5,1.8]])J.plas.push(p);
  KIDS.forEach((k,i)=>{ if(i!==S.raper&&i!==S.verkoper){const a=i*1.1;J.npc.push({i,x:Math.cos(a)*9,z:3+Math.sin(a)*6,ry:0,tx:0,tz:0,w:R()*3,an:'sta'});} });
  toon_('jacht'); cam.eye=[0,8,14]; balk(); snd.bel(); meld('Raap de blaadjes!',1.6);
}
function bots(o,r){ for(const[x,z,q]of HINDERNIS){const dx=o.x-x,dz=o.z-z,l=Math.hypot(dx,dz);if(l<q+r){o.x=x+dx/(l||1)*(q+r);o.z=z+dz/(l||1)*(q+r);}} o.x=klem(o.x,VELD.x0,VELD.x1);o.z=klem(o.z,VELD.z0,VELD.z1); }
function pasJacht(dt){
  const d=DAGEN[S.dag], raap=kr(S.raper,'raap');
  J.t-=dt; if(J.t<=0&&!J.eind){J.eind=1.6;snd.bel();meld('Rrring!',1.5);} if(J.eind){J.eind-=dt;if(J.eind<=0){naarWinkel();return;}}
  // speler
  let mx=(toets.arrowright||toets.d?1:0)-(toets.arrowleft||toets.q||toets.a?1:0)+stick.x, mz=(toets.arrowdown||toets.s?1:0)-(toets.arrowup||toets.z||toets.w?1:0)+stick.y; const ml=Math.hypot(mx,mz); if(ml>1){mx/=ml;mz/=ml;}
  J.stun=Math.max(0,J.stun-dt); J.veilig=Math.max(0,J.veilig-dt);
  const nat=J.plas.some(([x,z,r])=>Math.hypot(J.x-x,J.z-z)<r), v=5.2*(raap==='snel'?1.3:1)*(S.extra.schoenen?1.2:1)*(nat?.5:1); J.v=0;
  if(ml>.12&&!J.stun&&!J.eind){J.x+=mx*v*dt;J.z+=mz*v*dt;J.v=1;const g=Math.atan2(mx,mz);let dd=((g-J.ry+Math.PI*3)%(Math.PI*2))-Math.PI;J.ry+=dd*Math.min(1,dt*12);}
  bots(J,.4);
  // wind
  J.wind-=dt; if(J.wind<0){J.wind=d.lucht==='wind'?5:13;J.vlaag=1.5;const a=R()*6.28;J.wx=Math.cos(a);J.wz=Math.sin(a);snd.wind();meld('Wind!',.8);} J.vlaag=Math.max(0,J.vlaag-dt);
  // blaadjes
  J.val-=dt; if(J.val<0&&J.blad.length<26){J.val=1.5;J.blad.push(nieuwBlad(true));}
  const bereik=(raap==='magneet'?1.9:1)+(S.extra.mand?.6:0);
  for(const b of J.blad){
    if(b.st==='pak'){b.p+=dt*4;const k=Math.min(1,b.p);b.x+=(J.x-b.x)*k;b.z+=(J.z-b.z)*k;b.y+=(.9-b.y)*k;b.ry+=dt*14;if(b.p>=.9){b.weg=1;S.euro+=b.w;J.raap+=b.w;snd.blad(b.w);zweef('+'+b.w,[J.x,1.9,J.z]);balk();}continue;}
    if(b.st==='val'){b.y-=dt*1.5;b.x+=Math.sin(tijd*2+b.f)*dt*.9;b.rx=Math.sin(tijd*3+b.f)*.8;b.ry+=dt*1.5;if(b.y<=.06){b.y=.06;b.st='grond';b.rx=0;}}
    if(J.vlaag){b.vx+=J.wx*dt*9;b.vz+=J.wz*dt*9;b.y=Math.max(b.y,.06+Math.abs(Math.sin(tijd*6+b.f))*.35);b.ry+=dt*6;}else if(b.st==='grond')b.y=Math.max(.06,b.y-dt);
    b.vx*=1-2.2*dt;b.vz*=1-2.2*dt;b.x+=b.vx*dt;b.z+=b.vz*dt;
    if(b.vx||b.vz){const q={x:b.x,z:b.z};bots(q,.2);b.x=q.x;b.z=q.z;}
    if(!J.eind&&!J.stun&&!(b.t>tijd)&&b.y<1.6&&Math.hypot(b.x-J.x,b.z-J.z)<bereik){b.st='pak';b.p=0;}
  }
  J.blad=J.blad.filter(b=>!b.weg);
  // ballen
  for(const b of J.bal){ b.x+=b.vx*dt;b.z+=b.vz*dt;b.rx+=b.vz*dt*3;b.rz-=b.vx*dt*3; if(b.x<VELD.x0||b.x>VELD.x1){b.vx*=-1;b.x=klem(b.x,VELD.x0,VELD.x1);} if(b.z<VELD.z0+2||b.z>VELD.z1){b.vz*=-1;b.z=klem(b.z,VELD.z0+2,VELD.z1);}
    for(const[x,z,q]of HINDERNIS){const dx=b.x-x,dz=b.z-z,l=Math.hypot(dx,dz);if(l<q+.3){const nx=dx/l,nz=dz/l,vn=b.vx*nx+b.vz*nz;if(vn<0){b.vx-=2*vn*nx;b.vz-=2*vn*nz;}}}
    if(!J.veilig&&!J.eind&&Math.hypot(b.x-J.x,b.z-J.z)<.72){J.stun=.8;J.veilig=2.4;snd.au();const n=Math.min(2,S.euro);S.euro-=n;J.raap-=n;if(n)zweef('-'+n,[J.x,1.9,J.z],1);for(let i=0;i<n;i++){const q=nieuwBlad();q.x=J.x;q.z=J.z;q.w=1;q.t=tijd+1;q.vx=(R()-.5)*9;q.vz=(R()-.5)*9;J.blad.push(q);}b.vx*=-1;b.vz*=-1;balk();} }
  // andere kinderen
  for(const n of J.npc){ n.w-=dt; const dx=n.tx-n.x,dz=n.tz-n.z,l=Math.hypot(dx,dz); if(n.an==='loop'){if(l<.3||n.w<-4){n.an=R()<.35?'zwaai':R()<.5?'juich':'sta';n.w=1+R()*2.5;}else{n.x+=dx/l*2.9*dt;n.z+=dz/l*2.9*dt;n.ry=Math.atan2(dx,dz);bots(n,.35);}}else if(n.w<0){n.an='loop';n.tx=-11+R()*22;n.tz=-1+R()*11;} }
  doel.eye=[J.x*.94,6.6,J.z+7.4];doel.at=[J.x*.94,.4,J.z-.9];doel.shift=0;doel.size=13;doel.snel=5;cam.focus=[J.x,0,J.z-2];
  pil('p1',Math.ceil(Math.max(0,J.t))+' s',J.t<10);
}
function tekenJacht(){
  kinderen[S.raper].draw({x:J.x,z:J.z,ry:J.ry,t:tijd,anim:J.stun?'au':J.v?'loop':'sta',mood:J.stun?'sip':'blij'});
  E.draw(M.ringGeel,T(J.x,.04,J.z,0,0,0,1.15),{noShadow:true});
  for(const n of J.npc)kinderen[n.i].draw({x:n.x,z:n.z,ry:n.ry,t:tijd,anim:n.an,mood:n.an==='juich'?'lach':'blij'});
  kinderen[S.verkoper].draw({x:0,z:-4.95,ry:0,y:.2,t:tijd,anim:'werk',schort:1});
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
  S.euro-=W*BAKJE;S.bakjes+=W; const d=DAGEN[S.dag];
  K={t:d.verkoop+(S.extra.muziek?15:0),rij:[],wacht:.2,bed:0,weg:0,winst:0,vul:{},pop:0,over:[],jufOk:d.lucht!=='wind',laatste:-1,eind:0};
  toon_('verkoop'); $('toog').replaceChildren(); balk(); snd.bel(); meld('De kraam is open!',1.5); paneel();
}
function nieuweKlant(){
  const d=DAGEN[S.dag], vrij=S.bakjes-K.rij.reduce((s,k)=>s+k.n,0); if(vrij<1)return;
  let kid, n; if(!K.jufOk&&K.bed>=1&&vrij>=10){kid=juf;n=10;K.jufOk=true;} else { const ok=KIDS.map((_,i)=>i).filter(i=>i!==S.verkoper&&i!==K.laatste&&!K.rij.some(k=>k.kid===kinderen[i])&&!K.over.some(k=>k.kid===kinderen[i])); kid=kinderen[kies(ok)]; n=1+Math.floor(R()*Math.min(d.maxN,vrij)); if(n===1&&R()<.5&&vrij>1)n=2; n=Math.min(n,vrij); }
  if(kid!==juf)K.laatste=kid.i;
  const a=d.ing[0]+Math.floor(R()*(d.ing[1]-d.ing[0]+1)), g=[...INGS].sort(()=>R()-.5).slice(0,a);
  const max=d.geduld*(kr(S.verkoper,'kraam')==='geduld'?1.4:1)*(S.extra.parasol?1.25:1);
  K.rij.push({kid,n,g,x:9+R()*2,z:4+R()*3,ry:0,ged:max,max,stap:'maak',wis:R()<d.wissel});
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
function betaald(k){ k.stap='klaar'; const fooi=(kr(S.verkoper,'kraam')==='fooi'?1:0)+(S.extra.saus?1:0), e=k.n*PRIJS+fooi; S.euro+=e;S.omzet+=e;S.bakjes-=k.n;S.klanten++;K.bed++;K.winst+=e;K.sold=(K.sold||0)+k.n; snd.geld();zweef('+'+e+' euro',[k.x,1.9,k.z]);confetti(k.x,1.4,k.z,26);balk();vertrek(k); }

/* ---------- einde van de dag ---------- */
function naarDag(){
  const d=DAGEN[S.dag], laatste=S.dag===4, ster=K.weg===0&&(K.bed>=5||K.sold>=10&&S.bakjes<=0)?3:K.bed>=3?2:K.bed>0?1:0;
  toon_('dag'); doel.eye=[0,2.4,4];doel.at=[0,1.8,-4];doel.shift=0;doel.snel=2;doel.size=14;
  $('dSter').innerHTML=[0,1,2].map(i=>`<img alt="" class="${i<ster?'':'leeg'}" src="${ICO.taco}">`).join('');
  if(!laatste){ $('dTitel').textContent=`${d.naam} zit erop!`; $('dCijf').innerHTML=`<div><b>${K.sold||0}</b>taco's verkocht</div><div><b>${K.winst}</b>euro verdiend</div><div><b>${S.euro}</b>euro in de kas</div>`; $('dTekst').textContent=K.weg?`${K.weg} ${K.weg>1?'klanten vonden':'klant vond'} het te lang duren. Morgen beter!`:K.bed?'Alle klanten gingen blij naar huis.':'Morgen nieuwe kans!'; $('bDag').textContent='Volgende dag'; if(ster)snd.goed(); }
  else { const rec=lees('tacos-record',0), nieuwR=S.omzet>rec; if(nieuwR)schrijf('tacos-record',S.omzet); const titel=S.omzet>=280?'Tacokoning van de speelplaats':S.omzet>=190?'Tacokampioen':S.omzet>=100?'Tacochef':'Tacoleerling'; $('dTitel').textContent=titel+'!'; $('dCijf').innerHTML=`<div><b>${S.omzet}</b>euro verdiend</div><div><b>${S.klanten}</b>blije klanten</div><div><b>${Math.max(rec,S.omzet)}</b>record</div>`; $('dTekst').textContent=nieuwR?`Een nieuw record voor ${KIDS[S.raper].naam} en ${KIDS[S.verkoper].naam}!`:`Knap gewerkt, ${KIDS[S.raper].naam} en ${KIDS[S.verkoper].naam}!`; $('bDag').textContent='Opnieuw spelen'; snd.goed(); }
  const los=S.dag+1; try{ laatste?localStorage.removeItem('tacos-week'):schrijf('tacos-week',{...S,dag:los}); }catch{}
}
$('bDag').onclick=()=>{ snd.klik(); if(S.dag===4){naarTitel();return;} S.dag++; naarUitleg(); };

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
function balk(){ const b=$('balk'); const v=toest==='verkoop'; b.innerHTML=`<span class="pil tekst">${DAGEN[S.dag].naam}</span><span class="pil tekst" id="p1">0 s</span><span class="pil"><img alt="" src="${ICO.b1}">${S.euro} euro</span>`+(v?`<span class="pil"><img alt="" src="${ICO.taco}">${S.bakjes}</span>`:''); if(J&&!v)pil('p1',Math.ceil(Math.max(0,J.t))+' s',J.t<10); if(K&&v)pil('p1',Math.ceil(Math.max(0,K.t))+' s',K.t<10); }
function pil(id,t,h){ const e=$(id); if(e){ if(e.textContent!==t)e.textContent=t; e.classList.toggle('haast',!!h); } }

/* ---------- knoppen ---------- */
$('bSpeel').onclick=()=>{wek();snd.klik();naarKies();}; $('bKleed').onclick=()=>{wek();snd.klik();naarKleed();};
$('bVerder').onclick=()=>{wek();S={...nieuw(),...lees('tacos-week',{})};naarUitleg();};
$('bStart').onclick=()=>{wek();startJacht();}; $('bOpen').onclick=()=>startVerkoop();

/* ---------- hoofdlus ---------- */
const PLEK=[[-2.5,-1.9,.35,'zwaai'],[1.35,-1.3,-.15,'juich'],[-1.35,-1.3,.15,'sta'],[2.5,-1.9,-.3,'zwaai'],[-3.6,-1.3,.5,'dans'],[3.6,-1.3,-.5,'sta'],[-4.7,-2.2,.6,'juich'],[4.7,-2.2,-.5,'dans'],[0,-4.95,0,'zwaai']];
let traag=0, telF=0;
function lus(nu){
  requestAnimationFrame(lus); const ms=nu-vorige; let dt=Math.min(.05,ms/1000||0); vorige=nu; if(document.hidden)return; stap(dt);
  if(ms<200){traag+=ms;if(++telF===90){if(traag/90>30&&E.scale>.55){E.scale-=.15;if(E.shadowSize>1024){E.shadowSize=1024;E.makeShadow();}}traag=telF=0;}}
}
function stap(dt){
  tijd+=dt; if(meldT>0){meldT-=dt;if(meldT<=0)$('melding').hidden=true;}
  if(toest==='jacht')pasJacht(dt); if(toest==='verkoop')pasVerkoop(dt);
  if(toest==='titel'||toest==='kies'){const por=innerWidth<innerHeight;doel.eye=[Math.sin(tijd*.25)*(por?1.2:2.6),2.1,por?9.5:6];doel.at=[0,por?2.1:1.95,-3.6];doel.shift=por?.0:-.1;doel.size=12;doel.snel=2;cam.focus=[0,0,-2];}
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
}
async function begin(){
  if(!E.init(cv)){ $('titel').innerHTML='<div class="paneel"><h2>Dit toestel kan geen 3D tonen</h2><p>Probeer het in een recente versie van Chrome, Safari, Edge of Firefox.</p></div>'; return; }
  try{ await Promise.race([Promise.all([document.fonts.load('800 80px "Baloo 2"'),document.fonts.load('700 20px "Baloo 2"')]),new Promise(r=>setTimeout(r,2500))]); }catch{}
  const ls=lees('tacos-looks',null); if(Array.isArray(ls))ls.forEach((x,i)=>{ if(KIDS[i]&&HAAR.includes(x.haar)&&HUID[x.huid]&&HAARKLEUR[x.hk]&&TRUI[x.trui]&&RAAP[x.raap]&&KRAAM[x.kraam])Object.assign(KIDS[i],x); });
  bouwGezichten(); bouwEten(); bouwWereld(); kinderen=KIDS.map((l,i)=>new Kid(l,i)); juf=new Kid({naam:'De juf',huid:0,haar:'knotjes',hk:3,trui:6,raap:'snel',kraam:'hulp'},12);
  E.resize(); maakPlaatjes(); naarTitel(); window.TACOS={get S(){return S},get J(){return J},get K(){return K},get toest(){return toest},stap,DAGEN,KIDS}; requestAnimationFrame(lus);
}
begin();
}
