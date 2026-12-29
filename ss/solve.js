// plays the mini game that is open, by itself. gives a short report
window.SOLVE=(max=160)=>{ const m=MINI; if(!m) return 'no mini'; const id=m.id, t0=time; let n=0; if(m.Q&&m.L&&m.next) return BOT(max); const every=k=>(n=(n+1)%k)===0; const F={
 puff:()=>{ if(m.st===0){ input.hold=true; } else if(m.st===1){ input.hold=m.v<m.want-.12; } else input.hold=false; },
 trash:()=>{ if(!(m.w>0)&&!m.end_&&every(12)){ const e=document.querySelector('#trE').textContent; const T={'🥤':0,'🧴':0,'🥫':0,'🛍️':0,'📰':1,'📦':1,'✉️':1,'📚':1,'🍾':2,'🫙':2,'🍷':2,'🍌':3,'🍎':3,'🥕':3,'🦴':3}; document.querySelectorAll('#miniP [data-b]')[T[e]].click(); } },
 socks:()=>{ if(!(m.w>0)&&!m.end_&&every(8)){ const o=m.open[0]; const c=o?m.D.find(c=>c.k===o.k&&c!==o):m.D.find(c=>!c.got&&!c.on); if(c) m.flip(c.i); } },
 clams:()=>{ if(m.st===2&&every(9)) m.press(m.seq[m.i]); }, bubbles:()=>{ if(!m.shot&&!(m.w>0)&&!m.end_&&m.B.every(b=>b.s>=1)) m.fire(m.B.findIndex(b=>b.v===m.want)); },
 lights:()=>{ if(!(m.w>0)&&!m.end_&&every(8)){ const s=m.sol(); if(s.length) m.press(s[0]); } }, party:()=>{ const a=m.L.find(a=>!a.st&&Math.abs(a.t-m.T)<.05); if(a) m.press(a.k); },
 worms:()=>{ if(m.st===1&&m.T>1.2&&every(5)) m.hit(m.val.indexOf(m.want)); }, dig:()=>{ if(!(m.w>0)&&!m.end_&&every(10)) m.dig(m.c,m.q); }, mosaic:()=>{ if(!(m.w>0)&&!m.end_&&!(m.badT>0)&&every(4)){ const k=m.R.L.findIndex(v=>v===null); if(k>=0){ m.col=m.D.L[k]; m.put(k); } } },
 derby:()=>{ const f=m.F.find(f=>!f.st); if(f&&m.h<=.02&&(f.a-m.a)*12.5/m.v<.34) input.jumpHit=true; }, mix:()=>{ if(!(m.w>0)&&!m.end_&&every(8)){ const k=m.q.slice(0,2).find(i=>!m.sel.includes(i)); if(k!==undefined) m.pick(k); } },
 bowl:()=>{ if(m.st===0&&m.T>.6&&Math.abs(m.a-.06)<.03) m.go(); if(m.st===3&&every(10)){ const k=m.pins.filter(p=>!p.down).length; const b=[...document.querySelectorAll('#miniP [data-v]')].find(b=>+b.dataset.v===k); if(b) b.onclick(); } },
 claw:()=>{ if(!m.act&&!(m.w>0)&&!m.end_){ for(let b=1;b<64;b++){ let t=0; const L=[]; m.I.forEach((i,k)=>{ if(b>>k&1){ t+=i.w; L.push(k); } }); if(t===m.want&&m.I.every((i,k)=>!i.in||L.includes(k))){ const k=L.find(k=>!m.I[k].in); if(k!==undefined) m.pick(k); break; } } } } };
 const slide=()=>{ const q=m.L.filter(e=>!e.got&&e.s>m.s&&e.s<m.s+13), st=q.find(e=>e.k!=='rock'), ro=q.find(e=>e.k==='rock'&&Math.abs(e.a-m.a)<.5&&e.s<m.s+6); let w=st?st.a:0; if(ro) w=ro.a+(m.a>ro.a?.8:-.8); input.x=clamp((w-m.a)*2.4,-1,1); };
 const f=F[id]||(m.LEN?slide:null); if(!f) return id+' NO SOLVER'; SIM(max,()=>{ if(MINI!==m) return false; f(); }); input.x=input.y=0; input.hold=input.down=false; return id+' '+(MINI===m?'NOT finished ':'finished ')+(time-t0).toFixed(0)+'s'; };
return 1;
