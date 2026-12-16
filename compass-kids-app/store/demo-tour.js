/* Demo walkthrough for the App Review screen recording (only added to the special recording build,
   never to the store build or the website). It plays the app like a child would and shows every tap
   as a white circle, so the reviewer can follow: start → walk around Antwerp → photo of a landmark →
   talk to Pierre the pigeon → world map → passport → fly the balloon to France (a locked country) →
   the unlock screen with the in-app purchase → tap "Unlock". */
(() => {
  const SLOW = window.DEMO_SLOW || 1;
  const wait = ms => new Promise(r => setTimeout(r, ms * SLOW));
  const $ = s => document.querySelector(s);
  const until = async (fn, ms) => { const t0 = Date.now(); while (!fn()) { if (Date.now() - t0 > ms * SLOW) return false; await wait(100); } return true; };
  const ring = document.createElement('div');
  ring.style.cssText = 'position:fixed;z-index:99999;width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;border:4px solid #fff;background:#ffffff55;box-shadow:0 0 0 3px #0b2a4a88;pointer-events:none;opacity:0;transition:opacity .15s,transform .25s;left:0;top:0';
  document.body.append(ring);
  async function tap(el) {
    if (typeof el === 'string') el = $(el);
    if (!el || el.hidden || !el.getClientRects().length) return false;
    const r = el.getBoundingClientRect();
    ring.style.left = r.left + r.width / 2 + 'px'; ring.style.top = r.top + r.height / 2 + 'px';
    ring.style.transform = 'scale(1.3)'; ring.style.opacity = 1; await wait(350);
    ring.style.transform = 'scale(.85)'; await wait(200);
    el.click(); await wait(250); ring.style.opacity = 0; ring.style.transform = 'scale(1)';
    return true;
  }
  // a pretend thumb on the joystick
  const knob = () => $('#knuppel');
  function stick(x, y) { CK.step(x, y); const k = knob(); if (k) k.style.transform = `translate(${x * 34}px,${y * 34}px)`; }
  const ang = (a, b) => { let d = (a - b) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
  async function walkTo(x, z, near, ms) {
    const t0 = Date.now();
    while (Date.now() - t0 < ms * SLOW) {
      const dx = x - CK.PLY.x, dz = z - CK.PLY.z, d = Math.hypot(dx, dz);
      if (d < near) break;
      if (CK.PLY.frozen) { stick(0, 0); await wait(150); continue; }
      const cy = camYaw, cf = [Math.sin(cy), Math.cos(cy)], cr = [-Math.cos(cy), Math.sin(cy)], ux = dx / d, uz = dz / d;
      stick(ux * cr[0] + uz * cr[1], -(ux * cf[0] + uz * cf[1]));
      await wait(60);
    }
    stick(0, 0);
  }
  async function flyTo(Z, ms) {
    const t0 = Date.now();
    while (Date.now() - t0 < ms * SLOW && CK.mode === 'sub') {
      if (ZH === Z) break;
      const p = CK.SUB.pos, want = Math.atan2(Z.c[0] - p[0], Z.c[1] - p[2]);
      const sx = Math.max(-1, Math.min(1, ang(CK.SUB.yaw, want) * 1.6));
      const sy = Math.max(-1, Math.min(1, (p[1] - (Math.max(0, gh(p[0], p[2])) + 9)) / 4));
      stick(sx, sy); await wait(60);
    }
    stick(0, 0);
  }

  const log = m => console.log('DEMO ' + m + ' t=' + Math.round(performance.now() / 1000));
  async function tour() {
    await until(() => $('#start') && !$('#titel').hidden, 15000);
    await wait(3500);                                     // title screen
    log('start'); await tap('#start'); await wait(3500);                // into Antwerp, the welcome hint
    if (!window.DEMO_SKIP) {
    const B = CK.ZONES[0], ph = B.photos[0];              // the Brabo fountain
    log('photo'); await walkTo(ph.x, ph.z, ph.rad + 1, 14000);
    await wait(5000);                                     // photo + postcard with a fact
    const hp = B.homePos;                                 // the resident's spot
    if (hp) { await walkTo(hp[0], hp[2], 4.5, 12000); await wait(800);
      if (!landB.hidden) { await tap(landB); await wait(4500); }
      if (!$('#quiz').hidden) {                           // the first mission: a question with big answer buttons
        await wait(2500); const ok = [...document.querySelectorAll('#antw button')];
        const right = ok.find(b => b.onclick && /./.test(b.textContent)) || ok[0];
        await tap(right); await wait(3500);
        if (!$('#quiz').hidden) await tap('#opstijgen');
      } }
    log('map'); await tap('#kaartB'); await wait(5000); await tap('#kaartDicht'); await wait(1200);   // the world map
    await tap('#paspoort'); await wait(4000); await tap('#pasDicht'); await wait(1200);   // the passport
    }
    // call the balloon and fly to France
    if (!$('#roepB').hidden) { await tap('#roepB'); }
    await until(() => !CK.SUB.call, 9000); await wait(600);
    for (let k = 0; k < 4 && CK.mode === 'walk'; k++) {
      await walkTo(CK.SUB.pos[0], CK.SUB.pos[2], 4 - k * .5, 5000); await wait(500);
      if (!landB.hidden && /balloon/i.test(landB.textContent)) { await tap(landB); await until(() => CK.mode !== 'walk', 3000); }
    }
    await until(() => CK.mode === 'sub', 4000); await wait(1500);
    const F = CK.ZONES.find(z => z.id === 'france');
    log('fly'); await flyTo(F, 26000); await wait(1500);              // France is locked: "You can take a peek!"
    { const t0 = Date.now();                              // sink and land
      while (CK.mode === 'sub' && Date.now() - t0 < 12000 * SLOW) {
        if (!landB.hidden && /Land/.test(landB.textContent)) { stick(0, 0); await tap(landB); await until(() => CK.mode === 'walk', 3000); break; }
        stick(0, .9); await wait(80); }
      stick(0, 0); }
    if (CK.mode === 'walk' && F.photos[0]) { await wait(1500); await walkTo(F.photos[0].x, F.photos[0].z, F.photos[0].rad + 1, 8000); }
    await wait(2500);
    // the unlock screen: wardrobe → "Unlock all countries"
    log('unlock ' + (ZH && ZH.id)); await tap('#kastB'); await wait(2500);
    const u = [...document.querySelectorAll('#kastGrid button')].find(b => /Unlock/.test(b.textContent));
    if (u) { await tap(u); await wait(7000); await tap('#slotKoop'); log('buy'); }   // the App Store purchase sheet
  }
  addEventListener('load', () => setTimeout(() => tour().catch(e => console.log('demo', e)), 500));
})();
