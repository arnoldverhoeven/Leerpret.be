/* Demo walkthrough for the App Review screen recording (only added to the special recording build,
   never to the store build or the website). It plays Robo Wobble like a child would and shows every tap
   as a white circle: start → walk to a puzzle pad → build a program → GO → stars → next puzzle →
   world map → "Unlock all worlds" (in-app purchase) → parent code → a paid world → Bolt's workshop. */
(() => {
  const SLOW = window.DEMO_SLOW || 1;
  const wait = ms => new Promise(r => setTimeout(r, ms * SLOW));
  const $ = s => document.querySelector(s);
  const vis = el => el && !el.hidden && el.getClientRects().length;
  const until = async (fn, ms) => { const t0 = Date.now(); while (!fn()) { if (Date.now() - t0 > ms * SLOW) return false; await wait(100); } return true; };
  const ring = document.createElement('div');
  ring.style.cssText = 'position:fixed;z-index:99999;width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;border:4px solid #fff;background:#ffffff55;box-shadow:0 0 0 3px #1d2b4a88;pointer-events:none;opacity:0;transition:opacity .15s,transform .25s;left:0;top:0';
  const cap = document.createElement('div');
  cap.style.cssText = 'position:fixed;z-index:99998;left:50%;bottom:14px;transform:translateX(-50%);max-width:92%;background:#1d2b4acc;color:#fff;font:600 14px system-ui;padding:7px 12px;border-radius:12px;text-align:center;pointer-events:none;opacity:0;transition:opacity .2s';
  addEventListener('load', () => document.body.append(ring, cap));
  const say = (t, ms = 3500) => { cap.textContent = t; cap.style.opacity = 1; clearTimeout(say.t); say.t = setTimeout(() => cap.style.opacity = 0, ms * SLOW); };
  async function tap(el) {
    if (typeof el === 'string') el = $(el);
    if (!vis(el)) return false;
    const r = el.getBoundingClientRect();
    ring.style.left = r.left + r.width / 2 + 'px'; ring.style.top = r.top + r.height / 2 + 'px';
    ring.style.transform = 'scale(1.3)'; ring.style.opacity = 1; await wait(350);
    ring.style.transform = 'scale(.85)'; await wait(200);
    el.click(); await wait(250); ring.style.opacity = 0; ring.style.transform = 'scale(1)';
    return true;
  }
  const knob = () => $('#knuppel');
  function stick(x, y) { RW.step(x, y); const k = knob(); if (k) k.style.transform = `translate(${x * 34}px,${y * 34}px)`; }
  async function walkTo(x, z, near, ms) {
    const t0 = Date.now();
    while (Date.now() - t0 < ms * SLOW) {
      const dx = x - RW.PL.x, dz = z - RW.PL.z, d = Math.hypot(dx, dz);
      if (d < near) break;
      const ux = dx / d, uz = dz / d, cy = camYaw;
      stick(ux * Math.cos(cy) - uz * Math.sin(cy), ux * Math.sin(cy) + uz * Math.cos(cy));
      await wait(60);
    }
    stick(0, 0);
  }
  async function solvePuzzle() {
    const L = RW.PZ.L, sol = solveLevel(L);
    for (const t of sol) {
      await tap(`#tray [data-c="${t.c}"]`); await wait(450);
      if (t.c === 'X') { const k = RW.PZ.prog.length - 1; for (let n = 2; n < (t.n || 2); n++) { await wait(900); await tap(`#prog .tile[data-k="${k}"]`); } }
    }
    await wait(900); await tap('#go');
    await until(() => vis($('#uitslag')), 40000); await wait(3500);
  }
  async function padPuzzle(i) {
    const p = PADS[i]; await walkTo(p[0], p[1], 1.4, 15000); await wait(900);
    if (vis($('#actie'))) await tap('#actie');
    await until(() => RW.mode === 'puzzle' || vis($('#slot')), 4000); await wait(1500);
  }
  const log = m => console.log('DEMO ' + m + ' t=' + Math.round(performance.now() / 1000));
  async function tour() {
    if (window.DEMO_TEST) RW.S.unlocked = false;
    await until(() => vis($('#start')), 15000);
    await wait(3000);
    log('start'); await tap('#start'); await wait(2500);
    say('Walk around: touch the screen and slide (on-screen joystick)');
    await padPuzzle(0);
    say('Puzzle: tap the arrow tiles to build a little program, then GO!', 5000);
    log('puzzle1'); await solvePuzzle();
    say('Bolt follows the program. Stars for reaching the flag, the nuts and few tiles.', 4500);
    await tap('#uVerder'); await wait(2500);
    log('puzzle2'); await solvePuzzle();
    await tap('#uVerder'); await wait(2000);
    await tap('#codeX'); await wait(1500);
    // fast-forward: pretend the child solved the free worlds (3 puzzles each) so the paid worlds open up
    const S = RW.S; S.lv = S.lv || {}; ['junk', 'candy', 'fridge'].forEach(id => { const a = S.lv[id] || []; for (let k = 0; k < 3; k++) a[k] = Math.max(a[k] || 0, 3); S.lv[id] = a; });
    say('(Fast-forward: the free worlds 1–3 are played)', 3000); await wait(3000);
    log('map'); await tap('#kaartB'); await wait(3500);
    const kaart = $('#kaart'); if (kaart) kaart.scrollTop = 9999; await wait(1500);
    say('Worlds 4–10 are paid: "Unlock all worlds" opens the in-app purchase', 4500);
    log('unlock'); await tap('#kaartKoop'); await wait(5000);
    say('Tapping "Unlock all worlds" opens the App Store purchase (one-time, €2.99)', 5000);
    log('buy'); await wait(2500); // (in the real app "Unlock all worlds" opens Apple's purchase sheet; the simulator has no Apple Account, so the recording uses the parent code)
    if (vis($('#slot'))) {
      say('A parent code can also unlock everything (for App Review: 58204617)', 5000);
      await tap('#slotCodeB'); await wait(1200);
      const inp = $('#slotIn'); if (inp) { for (const ch of '58204617') { inp.value += ch; await wait(160); } }
      await wait(600); await tap('#slotOk'); await wait(3500);
    }
    log('paid world'); await tap('#kaartB'); await wait(2500);
    const cards = [...document.querySelectorAll('#kGrid .wk')]; await tap(cards[3]); await wait(4000);
    say('Paid content: Pinball Palace (world 4) and its puzzles', 4000);
    await padPuzzle(0); await wait(3000);
    await solvePuzzle(); await tap('#uOpnieuw'); await wait(800); await tap('#codeX'); await wait(1500);
    log('shop'); say("Bolt's workshop: spend the nuts on paint and funny heads", 4000);
    await tap('#shopB'); await wait(4500); await tap('#shopDicht'); await wait(1500);
    say('No ads, no account, no chat, no data collection.', 5000); log('end');
  }
  addEventListener('load', () => setTimeout(() => tour().catch(e => console.log('DEMO err', e)), 500));
})();
