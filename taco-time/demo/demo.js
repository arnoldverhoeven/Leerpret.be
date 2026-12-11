// Automatische rondleiding, alleen voor de video voor App Review (wordt niet in de echte app gezet).
(async()=>{
  const sl=ms=>new Promise(r=>setTimeout(r,ms));
  const q=s=>document.querySelector(s);
  const ck=async(s,w=1000)=>{const e=q(s); if(e)e.click(); await sl(w);};
  while(!window.TACOS) await sl(200);
  const T=window.TACOS;
  await sl(3500);
  await ck('#bSpeel',1800); await ck('.kid:nth-child(1)',1400); await ck('.kid:nth-child(8)',2500);
  await ck('#bStart',800);
  while(T.toest==='jacht'){
    const J=T.J; let best=null,bd=1e9;
    for(const b of J.blad){ if(b.st==='pak')continue; const d=Math.hypot(b.x-J.x,b.z-J.z); if(d<bd){bd=d;best=b;} }
    if(best){ const dx=best.x-J.x,dz=best.z-J.z,l=Math.hypot(dx,dz)||1; T.stick.x=dx/l; T.stick.y=dz/l; } else { T.stick.x=T.stick.y=0; }
    await sl(50);
  }
  T.stick.x=T.stick.y=0;
  await sl(2500);
  for(let i=0;i<4;i++) await ck('#wPlus',450);
  await sl(800); await ck('#bOpen',3000);
  while(T.toest==='verkoop'){
    const k=T.K.rij[0]; if(!k){await sl(300);continue;}
    if(k.stap==='maak'){ for(const g of k.g){ if(!T.K.vul[g]){ const b=q('.ing[data-g="'+g+'"]'); if(b){ b.click(); await sl(750);} } } await sl(600); }
    else if(k.stap==='reken'){ await sl(900); const b=q('[data-ok="1"]'); if(b)b.click(); await sl(900); }
    else if(k.stap==='wissel'){ const o=q('output[data-terug]'); if(o){ let t=+o.dataset.terug; for(const w of [5,2,1]) while(t>=w){ const b=q('.ing[data-w="'+w+'"]'); if(b)b.click(); t-=w; await sl(650);} } await sl(800); }
    else await sl(300);
  }
  await sl(4000);
  await ck('#dMenu',2000);
  // naar woensdag: de betaalpagina
  T.S.dag=2; await ck('#bVerder',4500);
  await ck('#bzCode',1500);
  const inp=q('#bzIn'); if(inp){ for(const c of '73195046'){ inp.value+=c; await sl(180);} } await sl(800);
  await ck('#bzOk',4000);
  await ck('#uMenu',2000);
  await ck('#bDuel',3500);
  await ck('#duNeem',3000);
  await ck('#duMaak',6000);
})();
