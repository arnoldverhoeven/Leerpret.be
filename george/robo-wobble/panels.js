'use strict';
/* Robo Wobble: cards: the worlds, Bolt's workshop, the robo book, settings and unlocking everything. */
const CARDS = { kaart: '#kaartDicht', kast: '#kastDicht', boek: '#boekDicht', maak: '#maakDicht', instel: '#instelDicht', slot: '#slotTerug' };
const anyOpen = () => Object.keys(CARDS).some(s => !$('#' + s).hidden);
function openCard(sel) { paused = true; PL.frozen = true; stickEnd(); $(sel).hidden = false; $(sel).scrollTop = 0; }
function closeCard(sel) { $(sel).hidden = true; PICQ.length = 0; if (!anyOpen()) { paused = false; PL.frozen = false; } }
for (const [k, done] of Object.entries(CARDS)) { const b = document.createElement('button'); b.className = 'sluit'; b.setAttribute('aria-label', 'Close'); b.textContent = '✕'; b.onclick = () => $(done).click(); $('#' + k).prepend(b); }

/* ---------- a fact, next to the thing it is about ---------- */
let factT = 0; const feit = $('#feit');
function showFact(I) { feit.hidden = false; feit.querySelector('b').textContent = `💡 ${TRX(I.name)}`; feit.querySelector('p').textContent = I.fact; feit.classList.remove('weg'); requestAnimationFrame(() => feit.classList.add('in')); if (!S.infos.includes(I.id)) { S.infos.push(I.id); nutsUp(2, mePos()); SND.good(); pop($('#boekB')); hud(); if (S.infos.length === 1) setTimeout(() => hint('📘 This fact is now in your robo book!', 3.5), 1500); } else SND.beep(); }
function hideFact() { feit.classList.remove('in'); }

/* ---------- little 3D pictures, made one by one while a card is open ---------- */
const PICS = {}, PICQ = [], PIC0 = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
function pic(key, make) { key = key.replace(/["<>&]/g, '\''); if (!PICS[key] && !PICQ.some(q => q[0] === key)) PICQ.push([key, make]); return `<img data-pic="${key}" src="${PICS[key] || PIC0}" alt="">`; }
function picTick() { const t0 = performance.now(); while (PICQ.length && performance.now() - t0 < 12) { const [k, f] = PICQ.shift(); try { PICS[k] = f().toDataURL(); } catch (e) { PICS[k] = PIC0; } document.querySelectorAll('[data-pic]').forEach(m => { if (m.dataset.pic === k) { m.src = PICS[k]; m.classList.add('pop'); } }); } }
const PENV = () => ({ sun: [.42, .78, .46], sunC: [1.05, 1, .92], sky: [.74, .78, .86], gnd: [.46, .43, .4], fog: 0, fogMin: 999, fill: .5, disc: 0, cheer: 0 }); // the light of a photo studio
// cuts a picture out and makes it fill its frame
function fitPic(c, w, h = w, m = .04) { const W_ = c.width, H = c.height, d = c.getContext('2d').getImageData(0, 0, W_, H).data; let x0 = W_, x1 = -1, y0 = H, y1 = -1; for (let y = 0; y < H; y += 2) for (let x = 0; x < W_; x += 2) if (d[(y * W_ + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (x1 < 0) return c; x0 = Math.max(0, x0 - 2); y0 = Math.max(0, y0 - 2); const bw = Math.min(W_, x1 + 3) - x0, bh = Math.min(H, y1 + 3) - y0, k = Math.min(w * (1 - 2 * m) / bw, h * (1 - 2 * m) / bh), o = document.createElement('canvas'); o.width = w; o.height = h; const g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, x0, y0, bw, bh, (w - bw * k) / 2, (h - bh * k) / 2, bw * k, bh * k); return o; }
const boltPic = (look, o = {}) => pic('b_' + JSON.stringify([look, o.back || 0]), () => fitPic(E.icon(() => drawBolt({ M: T(0, 0, 0, 0, o.back ? Math.PI + .5 : .32, 0), t: 1.1, anim: 'wave', look }), { eye: [0, 1.6, 6.2], at: [0, 1.15, 0], fov: .62, near: .1, far: 20 }, PENV(), 300), 200));
const petPic = id => pic('p_' + id, () => fitPic(E.icon(() => drawPet(id, { M: T(0, 0, 0, 0, .55, 0), t: 1.1, ph: 0 }), { eye: [0, 1.6, 4.6], at: [0, .8, 0], fov: .66, near: .1, far: 20 }, PENV(), 300), 190));
const npcPic = id => pic('n_' + id, () => fitPic(E.icon(() => NPCR[id](T(0, 0, 0, 0, .28, 0), 1.3, {}), { eye: [0, 2.6, 10], at: [0, 1.8, 0], fov: .66, near: .1, far: 40 }, PENV(), 340), 210));

/* ---------- the worlds ---------- */
const BOUGHT = () => APPV && S.unlocked, canGo = i => worldOpen(i) || BOUGHT() || !paidOK(WORLDS[i]);
const openMap = () => { openCard('#kaart'); drawMap(); };
function drawMap() {
  const G_ = $('#kGrid'); G_.innerHTML = ''; $('#kaartS').textContent = `⭐ ${totalStars()}/150`;
  if (!S.unlocked) { const u = document.createElement('button'); u.className = 'knop'; u.style.cssText = 'grid-column:1/-1;background:var(--oranje)'; u.id = 'kUn'; u.textContent = '🤖 Unlock all worlds'; u.onclick = () => { closeCard('#kaart'); openSlot('Unlock all robot worlds'); }; G_.append(u); }
  { const u = document.createElement('button'); u.className = 'knop licht'; u.id = 'mkB'; u.textContent = '✏️ Make your own puzzle'; u.onclick = () => { SND.tap(); $('#kaart').hidden = true; openMaak(); }; G_.append(u); }
  WORLDS.forEach((w, i) => { const paid = !paidOK(w), open = canGo(i), here = W && W.id === w.id, st = worldStars(w.id), b = document.createElement('button'), nx = !paid && open && !S.seen.includes(w.id); b.className = 'wk' + (here ? ' hier' : '') + (open ? '' : ' dicht');
    b.innerHTML = `<img src="w_${w.id}.jpg" alt="" loading="lazy" onerror="this.style.opacity=0"><span class="hoek${st === 15 ? ' gd' : ''}">${here ? '📍' : paid ? '👀 0:30' : open ? nx ? '✨' : `⭐ ${st}/15` : '🔒'}</span><div><b>${w.emo} ${w.name}</b><small>${paid ? 'Have a look around!' : open ? `⭐ ${st}/15 · 🔩 ${(S.roam[w.id] || []).length}/24${S.gears.includes(w.id) ? ' · ⚙️' : ''}` : `Solve 3 puzzles in ${WORLDS[i - 1].name}`}</small></div>`;
    b.onclick = () => { if (!open) { SND.bad(); hint(`Solve 3 puzzles in ${WORLDS[i - 1].name} first!`, 3); return; } SND.tap(); closeCard('#kaart'); if (here) { hint('You are already here! 😄', 2); return; } goWorld(w.id); }; G_.append(b); });
}
$('#kaartB').addEventListener('click', () => { SND.tap(); openMap(); }); $('#kaartDicht').addEventListener('click', () => closeCard('#kaart'));

/* ---------- Bolt's workshop ---------- */
let kastTab = 'head'; const openKast = () => { openCard('#kast'); drawKast(); }, KL = { head: HEADS, paint: PAINTS, feet: FEET, back: BACKS, pet: PETS, trail: TRAILS };
const own = (k, it) => k === 'trail' ? S.gears.length >= it.need : it.id === 'dusty' ? S.dog : !it.cost || S.owned.includes(k === 'head' || k === 'paint' ? it.id : k + ':' + it.id);
const TRICO = { none: '—', spark: '✨', heart: '💖', bubble: '🫧', star: '⭐', rainbow: '🌈' };
function drawKast() {
  const n = totalStars(), rk = rankOf(n), nx = RANKS.find(x => x[0] > n); $('#kastN').textContent = `🔩 ${S.nuts}`; $('#rang').innerHTML = `Robot rank<b>🎖️ ${rk[1]}</b>${n} of 150 stars${nx ? ` · ${nx[0] - n} more to become <u>${nx[1]}</u>` : ' · you are a legend!'}<i style="--w:${Math.round(n / 1.5)}%"></i>`;
  document.querySelectorAll('#kast .tab').forEach(b => b.classList.toggle('aan', b.dataset.t === kastTab)); const G_ = $('#kastGrid'), y = $('#kast').scrollTop; G_.innerHTML = '';
  for (const it of KL[kastTab]) { const k = kastTab, el = document.createElement('div'), has = own(k, it), on = S[k] === it.id && has || (k === 'pet' && it.id === 'none' && S.pet === 'dusty' && !S.dog), look = { ...myLook(), [k]: it.id }; el.className = 'ding2' + (on ? ' op' : '') + (!has && (k === 'trail' || it.id === 'dusty' || S.nuts < it.cost) ? ' duur' : '');
    const P = k === 'pet' ? it.id === 'none' ? '<div class="vl">—</div>' : petPic(it.id) : k === 'trail' ? `<div class="vl">${TRICO[it.id]}</div>` : boltPic(look, { back: k === 'back' && it.id !== 'none' ? 1 : 0 }), nt = it.info || (!has && k === 'trail' ? (it.need === 1 ? '🔒 Find a golden gear' : `🔒 Find ${it.need} golden gears`) : !has && it.id === 'dusty' ? '🔒 Solve all 5 puzzles of a world' : k === 'pet' && it.id !== 'none' ? 'Sniffs out golden nuts!' : '');
    el.innerHTML = `${P}<span>${it.name}</span>${nt ? `<small>${nt}</small>` : ''}<button class="kn">${on ? '✔ Using' : has ? 'Use' : k === 'trail' || it.id === 'dusty' ? '🔒' : `🔩 ${it.cost}`}</button>`;
    el.querySelector('button').onclick = () => { if (!has) { if (k === 'trail' || it.id === 'dusty' || S.nuts < it.cost) { SND.bad(); if (it.cost) el.querySelector('button').textContent = `${it.cost - S.nuts} 🔩 …`; return; } S.nuts -= it.cost; S.owned.push(k === 'head' || k === 'paint' ? it.id : k + ':' + it.id); SND.buy(); hud(); } S[k] = it.id; save(); SND.pick(); PL.happy = 1.6; petS.x = 1e4; drawKast(); if (MODE === 'roam') roamControls(); }; G_.append(el); }
  $('#kast').scrollTop = y;
}
document.querySelectorAll('#kast .tab').forEach(b => b.onclick = () => { kastTab = b.dataset.t; SND.tap(); PICQ.length = 0; drawKast(); $('#kast').scrollTop = 0; }); $('#kastB').addEventListener('click', () => { SND.tap(); openKast(); }); $('#kastDicht').addEventListener('click', () => closeCard('#kast'));

/* ---------- the robo book: facts, friends, records ---------- */
let boekTab = 'how'; const openBoek = () => { openCard('#boek'); drawBoek(); };
const fmtT = s => `${s.toFixed(1)} s`, RECS = [['crane', '🧲', 'Cars crushed', v => v], ['sort', '🍬', 'Sweets sorted', v => v], ['pin', '🎳', 'Milk bowling', v => `${v}/6`], ['pinball', '🎰', 'Pinball', v => v], ['dance', '🕺', 'Dance moves', v => v], ['paint', '🖍️', 'Shapes drawn', v => `${v}/7`], ['clock', '🕒', 'Clock quiz', v => v], ['surf', '🏄', 'Lava surfing', v => `🐚 ${v}`], ['rocket', '🚀', 'Space flight', v => `⭐ ${v}`], ['race', '🏎️', 'Robo Rally', fmtT]];
function drawBoek() {
  document.querySelectorAll('#boekTabs .tab').forEach(b => b.classList.toggle('aan', b.dataset.t === boekTab)); let h = '';
  if (boekTab === 'how') { const L = Object.values(FACTS).flat().length; h = `<p>${S.infos.length} of ${L} facts found. Look for the yellow posts with a question mark!</p>` + WORLDS.map(w => `<h4>${w.emo} ${w.name}</h4>` + (FACTS[w.id] || []).map((f, i) => S.infos.includes(`${w.id}:${i}`) ? `<div class="weet"><span class="em">💡</span><div><b>${f[0]}</b><p>${f[1]}</p></div></div>` : `<div class="weet nee"><span class="em">❔</span><div><b>???</b></div></div>`).join('')).join(''); }
  if (boekTab === 'friends') h = `<div class="grid">${WORLDS.map(w => { const v = S.seen.includes(w.id), n = Math.min((S.q[w.id] || { i: 0 }).i, 3); return `<div class="stempel ${v ? 'ja' : 'nee'} ${n === 3 ? 'goud' : ''}">${npcPic(w.id)}<i>${v ? w.npc.name : '???'}</i><small>${w.name}<br><b>${v ? `${n}/3 jobs done` : ''}</b></small></div>`; }).join('')}</div>`;
  if (boekTab === 'games') h = `<div class="chips"><span>⭐ ${totalStars()}/150</span><span>⚙️ ${S.gears.length}/10</span><span>💬 ${questsDone()}/30</span><span>💡 ${S.infos.length}</span></div>` + RECS.map(([k, e, n, f]) => `<div class="weet ${S.score[k] === undefined ? 'nee' : ''}"><span class="em">${e}</span><div><b>${n}</b><p>${S.score[k] === undefined ? '—' : f(S.score[k])}</p></div></div>`).join('');
  $('#boekIn').innerHTML = h;
}
document.querySelectorAll('#boekTabs .tab').forEach(b => b.onclick = () => { boekTab = b.dataset.t; SND.tap(); PICQ.length = 0; drawBoek(); $('#boek').scrollTop = 0; }); $('#boekB').addEventListener('click', () => { SND.tap(); openBoek(); }); $('#boekDicht').addEventListener('click', () => closeCard('#boek'));

/* ---------- settings ---------- */
function drawSettings() { const on = (id, v) => $(id).querySelectorAll('button').forEach(b => b.classList.toggle('aan', b.dataset.v === String(v))); on('#insM', S.music ? 1 : 0); on('#insS', S.sound ? 1 : 0); on('#insQ', typeof S.q_ === 'number' ? S.q_ : 'auto'); }
const chooser = (id, f) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; f(b.dataset.v); save(); drawSettings(); SND.tap(); });
chooser('#insM', v => { S.music = v === '1'; AU.vol(S.music, S.sound); }); chooser('#insS', v => { S.sound = v === '1'; AU.vol(S.music, S.sound); });
chooser('#insQ', v => { S.q_ = v === 'auto' ? undefined : +v; const q = v === 'auto' ? S.qa ?? (coarse ? 1 : 2) : +v; E.scale = 1; if (q !== E.q) { E.setQ(q); rebake(); } PF.skip = 3; });
$('#instelB').addEventListener('click', () => { openCard('#instel'); drawSettings(); }); $('#instelDicht').addEventListener('click', () => closeCard('#instel')); AU.vol(S.music, S.sound);

/* ---------- unlocking everything (app only) ---------- */
const PRODUCT = 'be.agvit.robowobble.allworlds', SLOTALL = '7 more worlds with 35 puzzles, 21 jobs and lots of games: be the ball in Pinball Palace, make music in the Robot Disco, fly a rocket to the moon and race in the big Robo Rally. One purchase, no ads, no subscriptions.'; let priceTxt = '€2.99', NP = null;
function openSlot(t) { $('#slotTitel').textContent = t; $('#slotTekst').textContent = SLOTALL; $('#slotMsg').textContent = ''; $('#slotCode').hidden = true; $('#slotPic').innerHTML = ['pinball', 'disco', 'toy', 'clock', 'lava', 'rocket', 'rally'].map(w => npcPic(w)).join(''); openCard('#slot'); }
const capPlugin = n => { const C = window.Capacitor || {}; try { return C.registerPlugin ? C.registerPlugin(n) : (C.Plugins && C.Plugins[n]) || null; } catch (e) { return (C.Plugins && C.Plugins[n]) || null; } }; // the native bridge exposes plugins as Capacitor.Plugins
if (IN_APP) { try { NP = capPlugin('NativePurchases'); } catch (e) {} }
const owns = l => (l || []).some(p => p && p.productIdentifier === PRODUCT && (p.purchaseState == null || p.purchaseState === '1' || p.purchaseState === 'PURCHASED' || p.purchaseState === 1));
function unlockAll() { S.unlocked = true; save(); reallySave(); }
async function checkBuy() { if (!NP) return; try { const { purchases } = await NP.getPurchases({ productType: 'inapp' }); if (owns(purchases)) { const was = S.unlocked; unlockAll(); if (!was) afterBuy(); } } catch (e) {} try { const { product } = await NP.getProduct({ productIdentifier: PRODUCT, productType: 'inapp' }); if (product && product.priceString) { priceTxt = product.priceString; $('#slotKoop').textContent = `🤖 Unlock all worlds · ${priceTxt}`; } } catch (e) {} }
function afterBuy() { peekT = 0; $('#kijk').hidden = true; mcK = ''; missionCard(); }
function bought() { unlockAll(); closeCard('#slot'); SND.win(); banner('All worlds unlocked! 🤖', 'Have fun, coder!'); if (MODE === 'roam') { burst(add(mePos(), [0, 1.5, 0]), 44); PL.happy = 2.4; } afterBuy(); }
$('#slotTerug').addEventListener('click', () => { closeCard('#slot'); if (W && !paidOK(W.id) && peekT <= 0 && MODE !== 'title') goWorld(WORLDS.filter((w, i) => w.free && worldOpen(i)).pop().id); });
$('#slotKoop').addEventListener('click', async () => { const m = $('#slotMsg'); if (!NP) { m.textContent = 'Buying works in the app.'; return; } m.textContent = 'One moment…'; $('#slotKoop').disabled = true; try { await NP.purchaseProduct({ productIdentifier: PRODUCT, productType: 'inapp', quantity: 1 }); m.textContent = ''; bought(); } catch (e) { const t = String(e && (e.message || e.code) || ''); m.textContent = /cancel|1$/i.test(t) ? '' : 'That didn\'t work. Please try again.'; } $('#slotKoop').disabled = false; });
$('#slotHerstel').addEventListener('click', async () => { const m = $('#slotMsg'); if (!NP) { m.textContent = 'Buying works in the app.'; return; } m.textContent = 'Checking…'; try { await NP.restorePurchases(); } catch (e) {} await checkBuy(); if (S.unlocked) { m.textContent = ''; bought(); } else m.textContent = 'No purchase found.'; });
$('#slotCodeB').addEventListener('click', () => { $('#slotCode').hidden = false; setTimeout(() => $('#slotIn').focus(), 50); }); $('#slotOk').addEventListener('click', () => { if (parseInt($('#slotIn').value, 10) === 58204617) bought(); else { SND.bad(); $('#slotMsg').textContent = 'That code is not right.'; $('#slotIn').value = ''; } }); checkBuy();
