'use strict';
/* Cards: wardrobe, Dream Shop, Piggy Bank, career and transfer offers, unlocking everything, playing together. */

const anyOpen = () => ['#album', '#instel', '#kast', '#winkel', '#vraagK', '#carriere', '#samen', '#slot', '#uitslag'].some(s => !$(s).hidden);
function openCard(sel) { paused = true; PLY.frozen = true; $(sel).hidden = false; }
function closeCard(sel) { $(sel).hidden = true; PICQ.length = 0; if (!anyOpen()) { paused = false; PLY.frozen = false; } }
// a round close button that stays in the corner while you scroll
for (const [k, done] of Object.entries({ album: '#albumDicht', kast: '#kastDicht', winkel: '#winkelDicht', carriere: '#carDicht', instel: '#instelDicht', slot: '#slotTerug' })) { const b = document.createElement('button'); b.className = 'sluit'; b.setAttribute('aria-label', 'Close'); b.textContent = '✕'; b.onclick = () => $(done).click(); $('#' + k).prepend(b); }
// a small card with buttons: [[label, fn, cls], ...]
function vraag(html, buttons) {
  $('#vraagIn').innerHTML = html + `<div class="rij2">${buttons.map((b, i) => `<button class="knop ${b[2] || (i ? 'licht' : 'groot')}" data-i="${i}">${b[0]}</button>`).join('')}</div>`;
  $('#vraagIn').querySelectorAll('[data-i]').forEach(x => x.onclick = () => { closeCard('#vraagK'); buttons[+x.dataset.i][1](); });
  openCard('#vraagK');
}
// a maths question inside a card; cb(ok)
function vraagQ(html, Q, cb) {
  $('#vraagIn').innerHTML = html + `<p style="font:800 24px/1.2 'Baloo 2',sans-serif;color:var(--navy);margin:10px 0 ${tipOf(Q) ? 2 : 10}px">${esc(Q.q)}</p>${tipOf(Q) ? `<p style="font:700 19px/1.2 'Baloo 2',sans-serif;color:#8b8f99;margin:0 0 10px">💡 ${esc(tipOf(Q))}</p>` : ''}<div id="mgA" class="vq" style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">${Q.o.map((o, i) => `<button class="knop" data-i="${i}" style="font-size:22px;padding:10px 4px;background:${['#2f80e0', '#f2a900', '#e8458f'][i]}">${esc(o)}</button>`).join('')}</div><p id="vqLeer" class="leer" hidden></p>`;
  const bs = [...$('#vraagIn').querySelectorAll('[data-i]')];
  bs.forEach(x => x.onclick = () => { if (x.disabled) return; bs.forEach(y => y.disabled = true); const ok = Q.o[+x.dataset.i] === Q.a;
    bs.forEach(y => { if (Q.o[+y.dataset.i] === Q.a) y.style.background = '#1f9a55'; else if (y === x) y.style.background = '#8b8f99'; });
    if (ok) SND.good(); else SND.wrong(); const L = $('#vqLeer'); L.hidden = false; L.textContent = (ok ? '✅ ' : '💡 ') + Q.learn; setTimeout(() => cb(ok), ok ? 900 : 1900); });
  openCard('#vraagK');
}

/* ---------- settings: music, sound, weather, picture ---------- */
function drawSettings() { const on = (id, v) => $(id).querySelectorAll('button').forEach(b => b.classList.toggle('aan', b.dataset.v === String(v))); on('#insM', S.music ? 1 : 0); on('#insS', S.sound ? 1 : 0); on('#insW', S.wx || 'auto'); on('#insQ', typeof S.q_ === 'number' ? S.q_ : 'auto'); }
const chooser = (id, f) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; f(b.dataset.v); save(); drawSettings(); SND.tap(); });
chooser('#insM', v => { S.music = v === '1'; AU.vol(S.music, S.sound); }); chooser('#insS', v => { S.sound = v === '1'; AU.vol(S.music, S.sound); });
chooser('#insW', v => { S.wx = v; if (!MATCH) { flash(); setWeather(homeWX()); setScene(1); } });
chooser('#insQ', v => { S.q_ = v === 'auto' ? undefined : +v; const q = v === 'auto' ? S.qa ?? (coarse ? 1 : 2) : +v; E.scale = 1; if (q !== E.q) { E.setQ(q); setScene(1); } PF.skip = 3; });
$('#instelB').addEventListener('click', () => { if (MG || MATCH) return; openCard('#instel'); drawSettings(); }); $('#instelDicht').addEventListener('click', () => closeCard('#instel'));
AU.vol(S.music, S.sound);

/* ---------- unlocking everything (app only) ---------- */
const PRODUCT = 'be.agvit.footballfame.allclubs'; let priceTxt = '€2.99', NP = null;
const capPlugin = n => { const C = window.Capacitor || {}; try { return C.registerPlugin ? C.registerPlugin(n) : (C.Plugins && C.Plugins[n]) || null; } catch (e) { return (C.Plugins && C.Plugins[n]) || null; } };
if (IN_APP) { try { NP = capPlugin('NativePurchases'); } catch (e) {} }
const owns = l => (l || []).some(p => p && p.productIdentifier === PRODUCT && (p.purchaseState == null || p.purchaseState === '1' || p.purchaseState === 'PURCHASED' || p.purchaseState === 1));
function unlockAll() { S.unlocked = true; save(); reallySave(); }
async function checkBuy() { if (!NP) return; try { const { purchases } = await NP.getPurchases({ productType: 'inapp' }); if (owns(purchases)) unlockAll(); } catch (e) {}
  try { const { product } = await NP.getProduct({ productIdentifier: PRODUCT, productType: 'inapp' }); if (product && product.priceString) { priceTxt = product.priceString; $('#slotKoop').textContent = `🏆 Unlock everything · ${priceTxt}`; } } catch (e) {} }
function openSlot(why) {
  $('#slotTitel').textContent = '🏆 Unlock the whole career!'; $('#slotMsg').textContent = ''; $('#slotCode').hidden = true;
  $('#slotTekst').innerHTML = `${why ? esc(why) + '<br>' : ''}Play for <b>Royal Diamonds, Atlético Sol, London Lightning</b> and the <b>World Stars</b>, live in a <b>villa with a pool slide</b> or a <b>football castle</b>, drive a <b>race car</b>, fly a <b>helicopter</b> and wear all the <b>fun kits</b>. One-time purchase, no ads.`;
  $('#slotPic').innerHTML = ['home/villa', 'home/castle', 'ride/car', 'ride/heli', 'pet/parrot'].map(q => `<img alt="" ${thingPic(...q.split('/'))}>`).join('') + CLUBS.slice(2).map(c => `<img class="w" alt="" src="${crestUrl(c)}">`).join('');
  openCard('#slot');
}
function bought() { unlockAll(); closeCard('#slot'); SND.win(); banner('Everything unlocked! 🏆', 'All clubs, homes, rides and kits'); hud(); }
$('#slotKoop').addEventListener('click', async () => {
  const m = $('#slotMsg'); if (!NP) { m.textContent = 'Buying works in the app.'; return; }
  m.textContent = 'One moment…'; $('#slotKoop').disabled = true;
  try { await NP.purchaseProduct({ productIdentifier: PRODUCT, productType: 'inapp', quantity: 1 }); m.textContent = ''; bought(); }
  catch (e) { const t = String(e && (e.message || e.code) || ''); m.textContent = /cancel|1$/i.test(t) ? '' : 'That didn\'t work. Please try again.'; }
  $('#slotKoop').disabled = false; });
$('#slotHerstel').addEventListener('click', async () => { const m = $('#slotMsg'); if (!NP) return; m.textContent = 'Checking…'; try { await NP.restorePurchases(); } catch (e) {} await checkBuy(); if (S.unlocked) { m.textContent = ''; bought(); } else m.textContent = 'No purchase found.'; });
$('#slotIn').addEventListener('keydown', e => { if (e.key === 'Enter') $('#slotOk').click(); });
$('#slotCodeB').addEventListener('click', () => { $('#slotCode').hidden = false; setTimeout(() => $('#slotIn').focus(), 50); });
$('#slotOk').addEventListener('click', () => { if (parseInt($('#slotIn').value, 10) === 58204617) bought(); else { SND.bad(); $('#slotMsg').textContent = 'That code is not right.'; $('#slotIn').value = ''; } });
$('#slotTerug').addEventListener('click', () => closeCard('#slot'));
checkBuy();

/* ---------- wardrobe: name, number, kits (try the locked ones on), hair, skin ---------- */
const ENVI = { sun: [.42, .78, .46], sunC: [1.05, 1, .92], sky: [.74, .78, .86], gnd: [.46, .43, .4], fog: 0, fogMin: 999, fill: .5, disc: 0, cheer: 0 };
// 3D pictures on the cards are made one by one while the card is already open; they stay ready for the next time
const PICS = {}, PICQ = [], PIC0 = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
function pic(key, make) { if (!PICS[key] && !PICQ.some(q => q[0] === key)) PICQ.push([key, make]); return `data-pic="${key}" src="${PICS[key] || PIC0}"`; }
function setPic(im, key, make) { im.dataset.pic = key; if (PICS[key]) im.src = PICS[key]; else pic(key, make); }
function picTick() { const t0 = performance.now(); while (PICQ.length && performance.now() - t0 < 12) { const [k, f] = PICQ.shift(); PICS[k] = f().toDataURL(); document.querySelectorAll('[data-pic]').forEach(m => { if (m.dataset.pic === k) { m.src = PICS[k]; m.classList.add('pop'); } }); } }
const esc_ = s => String(s).replace(/[^A-Za-z0-9 _-]/g, '');
const kidPic = (look, back, name, num, size) => [`${look.hat || ''}${look.huid}-${look.haar}-${look.hk}-${look.kit}-${look.g}-${look.acc}-${back ? 1 : 0}-${esc_(name)}-${num}-${size}`, () => E.icon(() => drawKid(look, { M: T(0, 0, 0, 0, back ? Math.PI + .3 : -.3, 0), t: 1, anim: 'sta', name, num }), { eye: [0, 1.1, 3.5], at: [0, look.hat ? 1.08 : .84, 0], fov: look.hat ? .8 : .58, near: .1, far: 50, focus: [0, .6, 0], size: 3 }, ENVI, size)];
// a hat on George's head
const hatPic = (id, size = 180) => { const L = { ...myLook(), hat: id }; return pic(`hat_${id}_${L.huid}${L.haar}${L.hk}${L.g}${L.kit}${size}`, () => E.icon(() => drawKid(L, { M: T(0, 0, 0, 0, .32, 0), t: 1, anim: 'sta', mood: 'lach', name: '', num: '' }), { eye: [0, 1.62, 2.7], at: [0, 1.46, 0], fov: .62, near: .1, far: 50, focus: [0, .9, 0], size: 3 }, ENVI, size)); };
const portrait = (look, back, name = S.name, num = S.num, size = 220) => pic(...kidPic(look, back, name, num, size));
// homes, rides and pets of the Dream Shop
const ENVH = { ...ENVI, sun: [-.42, .78, -.5] }, SEEN = { flat: [4.3, 25], house: [3.3, 24], villa: [3.1, 25], castle: [5.9, 37], bike: [.62, 4.3], scooter: [.68, 4.1], kart: [.42, 4.2], car: [.45, 6.2], heli: [1.25, 9.4], dog: [.44, 2.1], cat: [.44, 1.9], parrot: [.28, 1.6] };
const thingPic = (kind, id) => pic(`${kind}_${id}`, () => { const [y, d] = SEEN[id], home = kind === 'home', at_ = home ? [HX, y, HZ + 1] : [0, y, 0], q = V.norm(home ? [-.5, .34, -1] : [.72, .36, 1]);
  return E.icon(() => { if (home) E.draw(homeMini(id), T(), {}); else if (kind === 'ride') { E.draw(rideM[id], T(), OL); if (id === 'heli') E.draw(rotorM, T(0, 2.34, .2, 0, .7, 0), OL); } else { E.draw(petM[id], T(), OL); if (id === 'dog') E.draw(tailM, T(0, .45, -.34, -.8, 0, .2), OL); } },
    { eye: add(at_, mul(q, d)), at: at_, fov: home ? .52 : .5, near: .1, far: 120, focus: at_, size: home ? 14 : d * .6 }, home ? ENVH : ENVI, 260); });
let kastTab = 'kit';
const kitOpen = K => S.kits.includes(K.id) || (K.club != null && S.clubs.includes(K.club));
const busy = () => { if (MG || MATCH) { hint('Finish the game first! ⚽', 2); return true; } return false; };
function openKast() { if (busy()) return; openCard('#kast'); $('#naamIn').value = S.name; drawKast(); }
function cleanName(v) { return v.toUpperCase().replace(/[^A-Z\- ]/g, '').replace(/\s+/g, ' ').trimStart().slice(0, 10); }
$('#naamIn').addEventListener('input', e => { const v = cleanName(e.target.value); if (v !== e.target.value) e.target.value = v; });
$('#naamIn').addEventListener('change', e => { S.name = cleanName(e.target.value).trim() || 'GEORGE'; e.target.value = S.name; save(); drawKast(); SND.good(); });
$('#naamIn').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); e.stopPropagation(); });
$('#numMin').onclick = () => { S.num = S.num <= 1 ? 99 : S.num - 1; save(); drawKast(); };
$('#numPlus').onclick = () => { S.num = S.num >= 99 ? 1 : S.num + 1; save(); drawKast(); };
document.querySelectorAll('#kast .tab').forEach(t => t.onclick = () => { kastTab = t.dataset.t; drawKast(); });
$('#kastDicht').onclick = () => { const v = cleanName($('#naamIn').value).trim(); if (v) S.name = v; save(); closeCard('#kast'); hud(); if (trial) hint(trial.kit ? `👀 Trying on the ${kitOf(trial.kit).name} kit for ${Math.ceil(trial.t)} seconds!` : `👀 Trying on the ${hatOf(trial.hat).name} for ${Math.ceil(trial.t)} seconds!`, 3); if (NETS) NETS.kamer.track(); };
function drawKast() {
  const look = myLook(); setPic($('#vbVoor'), ...kidPic(look, false, S.name, S.num, 260)); setPic($('#vbAchter'), ...kidPic(look, true, S.name, S.num, 260));
  $('#numN').textContent = S.num; $('#kastMunt').textContent = `💰 ${S.coins}`;
  document.querySelectorAll('#kast .tab').forEach(t => t.classList.toggle('aan', t.dataset.t === kastTab));
  const box_ = $('#kastIn');
  if (kastTab === 'kit') {
    box_.innerHTML = `<div class="grid">${KITS.filter(K => !K.hide).map(K => { const own = kitOpen(K), wear = (trial && trial.kit ? trial.kit : S.kit) === K.id, locked = K.pay && !S.unlocked, clubK = K.club != null ? CLUBS[K.club] : null;
      const status = wear ? '✔ Wearing' : own ? 'Wear' : clubK ? `Join ${clubK.name}` : locked ? '🔒 Unlock' : `${K.cost} 💰`;
      return `<div class="ding ${wear ? 'op' : ''} ${!own && (locked || clubK) ? 'slot' : ''}" data-id="${K.id}">${!own && (locked || clubK) ? '<span class="lock">🔒</span>' : ''}<img alt="" ${portrait({ ...look, kit: K.id }, true, S.name, S.num, 150)}><b>${esc(K.name)}</b>
        <button class="kn" data-a="main">${status}</button>${!own && !wear ? '<button class="kn b" data-a="try">👀 Try on</button>' : ''}</div>`; }).join('')}</div>`;
    box_.querySelectorAll('.ding').forEach(d => { const K = kitOf(d.dataset.id);
      d.querySelector('[data-a="main"]').onclick = () => { if (kitOpen(K)) { S.kit = K.id; trial = null; save(); SND.good(); drawKast(); return; }
        if (K.club != null) { SND.bad(); hint(`Play for ${CLUBS[K.club].name} to get this kit!`, 3); return; }
        if (K.pay && !S.unlocked) { openSlot(`The ${K.name} kit is part of the full game.`); return; }
        if (S.coins < K.cost) { SND.bad(); hint(`You need ${K.cost - S.coins} more coins`, 3); return; }
        S.coins -= K.cost; S.kits.push(K.id); S.kit = K.id; trial = null; SND.buy(); save(); hud(); drawKast(); };
      const tb = d.querySelector('[data-a="try"]'); if (tb) tb.onclick = () => { trial = { kit: K.id, t: 30 }; SND.good(); drawKast(); }; });
  } else if (kastTab === 'hat') {
    const now = trial && trial.hat ? trial.hat : S.hat;
    box_.innerHTML = `<p class="leer">🎩 Win a match and you get the hat of the other team! ${S.hats.length} / ${HATS.length}</p><div class="grid"><div class="ding ${now ? '' : 'op'}" data-ht=""><img alt="" ${hatPic(null, 150)}><b>No hat</b><button class="kn" data-a="main">${now ? 'Wear' : '✔ Wearing'}</button></div>${[...HATS].sort((a, b) => S.hats.includes(b.id) - S.hats.includes(a.id)).map(h => { const own = S.hats.includes(h.id), wear = now === h.id;
      return `<div class="ding ${wear ? 'op' : ''} ${own ? '' : 'slot'}" data-ht="${h.id}">${own ? '' : '<span class="lock">🔒</span>'}<img alt="" ${hatPic(h.id, 150)}><b>${esc(h.name)}</b>${own ? `<button class="kn" data-a="main">${wear ? '✔ Wearing' : 'Wear'}</button>` : `<small>Beat ${esc(h.team)}</small>${wear ? '' : '<button class="kn b" data-a="try">👀 Try on</button>'}`}</div>`; }).join('')}</div>`;
    box_.querySelectorAll('.ding').forEach(d => { const id = d.dataset.ht || null, mb = d.querySelector('[data-a="main"]'), tb = d.querySelector('[data-a="try"]');
      if (mb) mb.onclick = () => { S.hat = id; if (trial && trial.hat) trial = null; save(); SND.good(); drawKast(); }; if (tb) tb.onclick = () => { trial = { hat: id, t: 30 }; SND.good(); drawKast(); }; });
  } else if (kastTab === 'hair') {
    box_.innerHTML = `<div class="grid">${HAIRS.map(h => `<div class="ding ${S.haar === h ? 'op' : ''}" data-h="${h}"><img alt="" ${portrait({ ...look, haar: h }, false, S.name, S.num, 150)}><b>${HAIRNAME[h]}</b></div>`).join('')}</div>
      <p><b>Hair colour</b></p><div class="kleur">${HAARKLEUR.map((c, i) => `<button aria-label="hair colour ${i + 1}" data-c="${i}" class="${S.hk === i ? 'aan' : ''}" style="background:${c}"></button>`).join('')}</div>`;
    box_.querySelectorAll('[data-h]').forEach(d => d.onclick = () => { S.haar = d.dataset.h; save(); SND.good(); drawKast(); });
    box_.querySelectorAll('[data-c]').forEach(d => d.onclick = () => { S.hk = +d.dataset.c; save(); SND.good(); drawKast(); });
  } else {
    box_.innerHTML = `<p><b>I am a…</b></p><div class="rij2" style="margin:6px 0 12px"><button class="knop ${S.g ? 'licht' : ''}" data-gg="0">👦 Boy</button><button class="knop ${S.g ? '' : 'licht'}" data-gg="1">👧 Girl</button></div>
      <p><b>Extras</b></p><div class="grid">${ACCS.map(a => `<div class="ding ${(S.acc || 'none') === a ? 'op' : ''}" data-ac="${a}"><img alt="" ${portrait({ ...look, acc: a }, false, S.name, S.num, 120)}><b>${ACCNAME[a]}</b></div>`).join('')}</div>
      <p><b>Skin colour</b></p><div class="kleur">${HUID.map((c, i) => `<button aria-label="skin colour ${i + 1}" data-s="${i}" class="${S.huid === i ? 'aan' : ''}" style="background:${c}"></button>`).join('')}</div>`;
    box_.querySelectorAll('[data-s]').forEach(d => d.onclick = () => { S.huid = +d.dataset.s; save(); SND.good(); drawKast(); });
    box_.querySelectorAll('[data-gg]').forEach(d => d.onclick = () => { const g = +d.dataset.gg; if (g === (S.g || 0)) return; S.g = g;
      if (g && ['kuif', 'kort', 'stekels'].includes(S.haar)) S.haar = 'paard'; if (!g && ['paard', 'vlechten', 'lang', 'knot', 'bob'].includes(S.haar)) S.haar = 'kuif';
      if (S.name === 'GEORGE' && g) S.name = 'GEORGIA'; else if (S.name === 'GEORGIA' && !g) S.name = 'GEORGE'; $('#naamIn').value = S.name; save(); SND.good(); drawKast(); });
    box_.querySelectorAll('[data-ac]').forEach(d => d.onclick = () => { S.acc = d.dataset.ac; save(); SND.good(); drawKast(); });
  }
}
$('#kastB').addEventListener('click', openKast);

/* ---------- Dream Shop ---------- */
let shopTab = 'home';
function openShop(tab) { shopTab = tab || shopTab; openCard('#winkel'); drawShop(); }
document.querySelectorAll('#winkelTabs .tab').forEach(t => t.onclick = () => { shopTab = t.dataset.t; drawShop(); });
$('#winkelDicht').onclick = () => closeCard('#winkel');
function drawShop() {
  $('#winkelMunt').textContent = `💰 ${S.coins}`; document.querySelectorAll('#winkelTabs .tab').forEach(t => t.classList.toggle('aan', t.dataset.t === shopTab));
  const L = shopTab === 'home' ? HOMES : shopTab === 'ride' ? RIDES : PETS, have = shopTab === 'home' ? S.homes : shopTab === 'ride' ? S.rides : S.pets, cur = shopTab === 'home' ? S.home : shopTab === 'ride' ? S.ride : S.pet;
  $('#winkelIn').innerHTML = `<div class="grid">${L.map(it => { const own = have.includes(it.id), locked = it.pay && !S.unlocked;
    const status = own ? (cur === it.id ? (shopTab === 'home' ? '✔ Living here' : '✔ With you') : shopTab === 'home' ? 'Move in' : 'Take along') : locked ? '🔒 Unlock' : `${it.price} 💰`;
    return `<div class="ding ${cur === it.id ? 'op' : ''} ${!own && locked ? 'slot' : ''}" data-id="${it.id}">${!own && locked ? '<span class="lock">🔒</span>' : ''}<img alt="" ${thingPic(shopTab, it.id)}><b>${esc(it.name)}</b><small>${esc(it.desc)}</small><button class="kn">${status}</button></div>`; }).join('')}</div>
    <p class="leer">💡 Earn coins by playing matches and training. Save coins in the Piggy Bank and they grow!</p>`;
  $('#winkelIn').querySelectorAll('.ding').forEach(d => d.querySelector('.kn').onclick = () => { const it = L.find(x => x.id === d.dataset.id); shopClick(it, have); });
}
function shopClick(it, have) {
  if (have.includes(it.id)) { if (shopTab === 'home') { S.home = it.id; if (!ROOM) { PLY.x = SPOT.home[0]; PLY.z = SPOT.home[2] - 1.5; } } else if (shopTab === 'ride') { S.ride = S.ride === it.id ? null : it.id; } else { S.pet = S.pet === it.id ? null : it.id; PET.x = PLY.x - 1; PET.z = PLY.z; }
    SND.good(); save(); hud(); drawShop(); return; }
  if (it.pay && !S.unlocked) { openSlot(`The ${it.name} is part of the full game.`); return; }
  if (S.coins < it.price) { SND.bad(); $('#winkelIn').querySelector('.leer').textContent = `💡 The ${it.name} costs ${it.price} coins. You have ${S.coins}, so you need ${it.price - S.coins} more.`; return; }
  // the smart shopper question: get it right for 10% cashback
  const Q = moneyQ(S.coins, it.price); closeCard('#winkel');
  vraagQ(`<h3>${it.em} ${esc(it.name)}</h3><p>Smart shopper bonus: answer right and get <b>10% back</b>!</p>`, Q, ok => {
    closeCard('#vraagK'); S.coins -= it.price; have.push(it.id); stick((shopTab === 'home' ? 'home_' : shopTab === 'ride' ? 'ride_' : 'pet_') + it.id); const back = ok ? Math.max(1, Math.floor(it.price / 10)) : 0;
    if (shopTab === 'home') { S.home = it.id; } else if (shopTab === 'ride') S.ride = it.id; else { S.pet = it.id; PET.x = PLY.x - 1; PET.z = PLY.z; }
    SND.buy(); flash(); burst(mePos(), 30); banner(`${it.em} It's yours!`, back ? `+${back} coins cashback (${percentText(it.price, 10)})` : it.name); if (back) S.coins += back;
    save(); hud(); if (shopTab === 'home') { if (ROOM) hint('🏠 Your new home is ready! Go and have a look', 3.5); else { PLY.x = SPOT.home[0]; PLY.z = SPOT.home[2] - 1.5; PLY.yaw = 0; camYaw = 0; hint('🏠 Welcome to your new home!', 3); } }
    if (shopTab === 'ride') hint(`${it.em} Tap the ride button at the top to get on or off`, 3.5); });
}

/* ---------- Piggy Bank ---------- */
function openBank() { openCard('#vraagK'); drawBank(); }
function drawBank() {
  const it = Math.min(100 * club().mult, Math.floor(S.saved * .1));
  $('#vraagIn').innerHTML = `<h3>🐷 Piggy Bank</h3><p>Coins in the Piggy Bank grow by <b>10%</b> after every match you play!</p>
    <div style="display:flex;justify-content:space-around;margin:10px 0"><div style="text-align:center">In your pocket<div class="groot2">💰 ${S.coins}</div></div><div style="text-align:center">In the piggy<div class="groot2">🐷 ${S.saved}</div></div></div>
    <p class="leer">${S.saved >= 10 ? `After your next match: +${it} coins (${percentText(S.saved, 10)})` : 'Put in at least 10 coins to start earning interest.'}</p>
    <div class="rij2"><button class="knop" data-a="10">Put in 10</button><button class="knop" data-a="50">Put in 50</button><button class="knop" data-a="all">Put in all</button></div>
    <div class="rij2"><button class="knop licht" data-a="out10">Take out 10</button><button class="knop licht" data-a="outall">Take out all</button></div>
    <button class="knop licht" data-a="dicht">✔ Done</button>`;
  $('#vraagIn').querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const a = b.dataset.a;
    if (a === 'dicht') { closeCard('#vraagK'); return; }
    const amt = a === '10' ? 10 : a === '50' ? 50 : a === 'all' ? S.coins : a === 'out10' ? -10 : -S.saved;
    if (amt > 0 && S.coins < amt || amt === 0) { SND.bad(); return; } if (amt < 0 && S.saved < -amt) { SND.bad(); return; }
    S.coins -= amt; S.saved += amt; SND.coin(); save(); hud(); drawBank(); });
}

/* ---------- career ladder and transfer offers ---------- */
function openCareer() { if (busy()) return;
  const n = nextClub();
  $('#carIn').innerHTML = `<h3>🏟️ My career</h3><p>⚽ Matches: ${S.matches} · 🏆 Wins: ${S.wins} · ⭐ Stars: ${S.stars}</p>
    ${n ? `<p>Next: <b>${esc(n.name)}</b> at ${n.need} ⭐</p><div class="balk2"><i style="width:${Math.min(100, S.stars / n.need * 100)}%"></i></div>` : ''}
    ${n && S.stars >= n.need ? '<button class="knop goud" id="carOffer" style="width:100%;margin:6px 0 10px">📨 Read your transfer offer!</button>' : ''}
    <div class="ladder">${CLUBS.map((c, i) => `<div class="trede ${i === S.club ? 'nu' : i > S.club ? 'nee' : ''}"><img alt="" src="${crestUrl(c)}"><div><b>${esc(c.name)}</b><small>${esc(c.league)} · ${c.need} ⭐ · ${c.mult}× coins${c.pay && !S.unlocked ? ' · 🔒' : ''}</small></div>${i === S.club ? '⭐' : i < S.club ? '✔' : ''}</div>`).reverse().join('')}</div>`;
  openCard('#carriere'); const b = $('#carOffer'); if (b) b.onclick = () => { closeCard('#carriere'); openOffer(); };
}
$('#clubB').addEventListener('click', openCareer); $('#carDicht').onclick = () => closeCard('#carriere');
function checkOffer() { const n = nextClub(); if (n && S.stars >= n.need && S.offerSeen < S.club + 1) { S.offerSeen = S.club + 1; save(); setTimeout(openOffer, 400); } }
function openOffer() {
  const c = club(), n = nextClub(); if (!n) return; SND.win();
  const Q = Qm(`You earn ${25 * c.mult} coins for a win now. At ${n.name} you earn ${25 * n.mult}. How many more coins is that?`, 25 * (n.mult - c.mult), `${25 * n.mult} − ${25 * c.mult} = ${25 * (n.mult - c.mult)}`);
  vraagQ(`<h3>📨 Transfer offer!</h3><p class="wapen"><img alt="" src="${crestUrl(n)}"><b>${esc(n.name)}</b> (${esc(n.league)}) want <b>${esc(S.name)}</b> in their team!</p>`, Q, () => {
    closeCard('#vraagK');
    if (n.pay && !S.unlocked) { openSlot(`${n.name} want you! Unlock the full game to sign the contract.`); return; }
    vraag(`<h3>✍️ Sign for ${esc(n.name)}?</h3><p class="wapen"><img alt="" src="${crestUrl(n)}">You get their kit and earn <b>${n.mult}×</b> more coins. Your old kits stay in the wardrobe.</p>`, [['✍️ Sign the contract!', () => joinClub(S.club + 1)], ['Not yet', () => {}]]); });
}
function joinClub(i) { stick('club' + i); S.club = i; if (!S.clubs.includes(i)) S.clubs.push(i); S.kit = CLUBS[i].kit; trial = null; save(); reallySave(); hud(); flash(); SND.win(); SND.cheer(); crowdJump = 3; burst(mePos(), 50);
  banner(`Welcome to ${CLUBS[i].name}!`, `${CLUBS[i].league} · new kit unlocked`, 3200); PLY.dance = 3; PLY.danceK = 1; missionCard(); clubTex(); }

/* ---------- playing together (live rooms, up to 4 friends, no chat — only emotes) ---------- */
const ADJ = ['Zippy', 'Bubbly', 'Funky', 'Jolly', 'Wobbly', 'Sunny', 'Splashy', 'Turbo', 'Mega', 'Super', 'Happy', 'Silly', 'Bouncy', 'Sparkly', 'Fluffy', 'Snappy'];
const WORD = ['Panda', 'Koala', 'Mango', 'Kiwi', 'Banana', 'Turtle', 'Gecko', 'Lemur', 'Otter', 'Parrot', 'Dolphin', 'Squid', 'Pickle', 'Noodle', 'Donut', 'Waffle'];
const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ', EMOS = ['👋', '😂', '❤️', '⚽'];
let ME = (() => { try { const m = ['footballfame-player', 'compasskids-player', 'subsquad-player', 'planethop-player', 'wacky-speler'].map(k => JSON.parse(localStorage.getItem(k))).find(Boolean); return m && typeof m.id === 'string' && typeof m.naam === 'string' && typeof m.geheim === 'string' ? m : null; } catch { return null; } })();
let NETS = null, friends = {}, spView = 'menu', spErr = '', offer = null, busyNet = false, myWave = -99, fiveCD = {};
const newOffer = () => { offer = [pick(ADJ), pick(WORD), 10 + Math.floor(Math.random() * 90)]; };
function openSamen() { if (busy()) return; if (!ME) { newOffer(); spView = 'name'; } else spView = NETS ? 'lobby' : 'menu'; spErr = ''; drawSamen(); openCard('#samen');
  if (ME) NET.check(ME.id, ME.geheim).then(ok => { if (!ok) { ME = null; try { localStorage.removeItem('footballfame-player'); } catch {} if (spView === 'menu') { newOffer(); spView = 'name'; drawSamen(); } } }).catch(() => {}); }
function closeSamen() { closeCard('#samen'); }
function drawSamen() {
  const err = spErr ? `<p class="fout">${esc(spErr)}</p>` : ''; let h = '';
  if (spView === 'name') h = `<h3>🤝 Your player name</h3><p>This is the name your friends will see. (Your shirt name stays on your own screen.)</p><div class="naam">${esc(offer.join(' '))}</div>${err}<div class="rij"><button class="knop groot" id="sTake">That's me!</button><button class="knop licht" id="sOther">🎲 Another name</button><button class="knop licht" id="sClose">✖ Close</button></div>`;
  else if (spView === 'menu') h = `<h3>🤝 Play with friends</h3><p>Walk around Hove together and kick the ball — up to 4 friends!</p><div class="naam">${esc(ME.naam)}</div>${err}<div class="rij"><button class="knop groot" id="sNew">⚽ Start a new game</button><button class="knop" id="sJoin">🔑 Join a friend</button><button class="knop licht" id="sClose">✖ Close</button></div>`;
  else if (spView === 'code') h = `<h3>🔑 Type your friend's code</h3><input id="sIn" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Game code">${err}<div class="rij"><button class="knop groot" id="sGo">Join!</button><button class="knop licht" id="sBack">⬅ Back</button></div>`;
  else if (spView === 'wait') h = `<h3>Connecting… 📡</h3>${err}<div class="rij"><button class="knop licht" id="sStop">✖ Stop</button></div>`;
  else if (spView === 'lobby') { const names = [ME.naam + ' (you)', ...Object.values(friends).map(f => `⚽ ${f.name}`)];
    h = `<h3>Your game code</h3><div class="code">${esc(NETS.code)}</div><p>Tell your friends this code. They tap <b>Join a friend</b> and type it in.</p><div class="lijst">${names.map(n => `<div>${esc(n)}</div>`).join('')}</div>${err}<div class="rij"><button class="knop groot" id="sPlay">▶ Let's play!</button><button class="knop licht" id="sLeave">👋 Leave game</button></div>`; }
  $('#samenIn').innerHTML = h;
  const on = (id, f) => { const e = document.getElementById(id); if (e) e.onclick = f; };
  on('sOther', () => { newOffer(); spErr = ''; drawSamen(); }); on('sTake', takeName); on('sClose', closeSamen);
  on('sNew', () => { let c = ''; for (let i = 0; i < 4; i++) c += LETTERS[Math.floor(Math.random() * LETTERS.length)]; startRoom(c); });
  on('sJoin', () => { spView = 'code'; spErr = ''; drawSamen(); setTimeout(() => { const i = $('#sIn'); i && i.focus(); }, 50); });
  on('sBack', () => { spView = 'menu'; drawSamen(); }); on('sGo', doJoin); on('sStop', () => { leaveRoom(); spView = 'menu'; drawSamen(); });
  on('sLeave', () => { leaveRoom(); spView = 'menu'; drawSamen(); }); on('sPlay', () => { closeSamen(); if (!$('#titel').hidden) $('#start').click(); });
  const i = $('#sIn'); if (i) { i.oninput = () => { i.value = i.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4); }; i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') doJoin(); }; }
}
async function takeName() { if (busyNet) return; busyNet = true; spErr = '';
  try { for (let k = 0; k < 6; k++) { const r = await NET.claim(offer[0], offer[1], offer[2]); if (r && r.id) { ME = { id: r.id, naam: r.naam, geheim: r.geheim }; localStorage.setItem('footballfame-player', JSON.stringify(ME)); SND.good(); spView = 'menu'; break; } offer[2] = 10 + Math.floor(Math.random() * 90); }
    if (!ME) spErr = 'That name is taken — try another one!'; } catch { spErr = 'No internet connection right now.'; }
  busyNet = false; drawSamen(); }
function doJoin() { const c = ($('#sIn') || {}).value || ''; if (!/^[A-Z]{4}$/.test(c)) { spErr = 'A code has 4 letters.'; drawSamen(); return; } startRoom(c); }
function leaveRoom() { if (NETS) { try { NETS.kamer.weg(); } catch {} NETS = null; } friends = {}; $('#emo').hidden = true; samenPill(); }
// friends see your kit, number, hair and ride — never the name you typed on your shirt
const myInfo = () => ({ name: ME.naam, kit: myLook().kit, num: S.num, huid: S.huid, haar: S.haar, hk: S.hk, g: S.g || 0, acc: S.acc || 'none', hat: myLook().hat, t: NETS ? NETS.t0 : 0 });
async function startRoom(code) {
  leaveRoom(); spView = 'wait'; spErr = ''; drawSamen();
  try { await NET.load(); } catch { spErr = 'No internet connection right now.'; spView = 'menu'; drawSamen(); return; }
  const d = NETS = { code, t0: Date.now(), posT: 0 };
  d.kamer = NET.room(code, ME.id, {
    ready: () => { if (NETS !== d) return; spView = 'lobby'; drawSamen(); renderEmo(); samenPill(); },
    fail: () => { if (NETS !== d) return; leaveRoom(); spErr = 'Could not connect. Try again!'; spView = 'menu'; drawSamen(); },
    members: st => { if (NETS === d) members(st); },
    msg: p => { if (NETS === d) receive(p); }
  }, myInfo);
}
function members(st) {
  const L = Object.entries(st).map(([id, a]) => { const x = a && a[0] || {}; return { id, name: typeof x.name === 'string' ? x.name.slice(0, 40) : '?', kit: KITS.some(k => k.id === x.kit) ? x.kit : 'hove', num: Number.isInteger(x.num) && x.num > 0 && x.num < 100 ? x.num : 7,
    huid: Number.isInteger(x.huid) && HUID[x.huid] ? x.huid : 0, haar: HAIRS.includes(x.haar) ? x.haar : 'kort', hk: Number.isInteger(x.hk) && HAARKLEUR[x.hk] ? x.hk : 0, g: x.g ? 1 : 0, acc: ACCS.includes(x.acc) ? x.acc : 'none', hat: HATS.some(h => h.id === x.hat) ? x.hat : null, t: +x.t || 0 }; }).sort((a, b) => a.t - b.t);
  if (L.length > 4 && L.findIndex(x => x.id === ME.id) >= 4) { leaveRoom(); spErr = 'That game is full (4 players).'; spView = 'code'; drawSamen(); return; }
  const nw = {};
  for (const p of L.slice(0, 4)) { if (p.id === ME.id) continue; const old = friends[p.id]; nw[p.id] = Object.assign(old || { mode: 'none', cur: null, emo: null, ph: 0 }, p); if (!old && MODE !== 'title') hint(`🤝 ${p.name} joined the game!`, 3); }
  for (const id in friends) if (!nw[id]) hint(`👋 ${friends[id].name} left the game`, 3);
  friends = nw; samenPill(); if (!$('#samen').hidden && spView === 'lobby') drawSamen();
}
const num_ = v => typeof v === 'number' && Number.isFinite(v);
const ANIMS = ['sta', 'loop', 'sprint', 'kick', 'juich', 'zit', 'dans1', 'dans2', 'dans3', 'dans4', 'think', 'val'];
function receive(p) {
  const f = friends[p.id]; if (!f) return;
  if (p.t === 'pos' && Array.isArray(p.a) && p.a.every(num_)) {
    if (p.m === 1 && p.a.length === 7) { f.mode = 'walk'; f.tgt = { pos: p.a.slice(0, 3).map(v => clamp(v, -200, 200)), yaw: p.a[3], mv: clamp(p.a[4], 0, 1), anim: ANIMS[p.a[5]] || 'sta', ride: RIDES[p.a[6]] ? RIDES[p.a[6]].id : null }; if (!f.cur) f.cur = { ...f.tgt }; }
    else f.mode = 'none';
  } else if (p.t === 'emo' && Number.isInteger(p.e) && EMOS[p.e]) { f.emo = { e: EMOS[p.e], t: 2.5 }; if (p.e === 0) { f.wave = time; tryHighFive(p.id); } }
  else if (p.t === 'goal') hint(`⚽ ${f.name} scored a goal!`, 2.5);
}
const friendPos = f => f.mode !== 'none' && f.cur ? f.cur.pos : null;
function tryHighFive(id) {
  const f = friends[id]; if (!f || time - myWave > 3 || time - (f.wave || -99) > 3 || (fiveCD[id] || 0) > time) return;
  const fp = friendPos(f); if (!fp || dist(fp, mePos()) > 6) return;
  fiveCD[id] = time + 10; stick('five'); gain(0, 2, mePos()); SND.win(); banner('High five! ✋', `with ${f.name} · +2 ⭐`);
}
let myEmo = null;
function renderEmo() { const b = $('#emo'); b.hidden = false; b.innerHTML = EMOS.map((e, i) => `<button data-i="${i}" aria-label="emote ${e}">${e}</button>`).join('');
  b.querySelectorAll('button').forEach(x => x.onclick = () => { const i = +x.dataset.i; myEmo = { e: EMOS[i], t: 2.5 }; if (NETS) NETS.kamer.stuur({ t: 'emo', id: ME.id, e: i }); if (i === 0) { myWave = time; for (const id in friends) tryHighFive(id); } }); }
function samenPill() { const n = Object.keys(friends).length; $('#samenB').classList.toggle('in', !!NETS); $('#samenN').textContent = NETS ? `${NETS.code} · ${n + 1}` : 'Friends'; }
function netTick(dt) {
  if (!NETS) return; NETS.posT -= dt;
  if (NETS.posT < 0) { NETS.posT = .12; const r = v => Math.round(v * 100) / 100;
    if (MODE === 'walk' && !MG && !ROOM) NETS.kamer.stuur({ t: 'pos', id: ME.id, m: 1, a: [r(PLY.x), r(PLY.h), r(PLY.z), r(PLY.yaw), r(PLY.mv), Math.max(0, ANIMS.indexOf(PLY.anim)), RIDES.findIndex(x => x.id === S.ride)] });
    else NETS.kamer.stuur({ t: 'pos', id: ME.id, m: 2, a: [] }); }
  const k = Math.min(1, dt * 8);
  for (const id in friends) { const f = friends[id]; if (f.emo && (f.emo.t -= dt) <= 0) f.emo = null; if (!f.tgt || !f.cur) continue;
    f.cur.pos = mix3(f.cur.pos, f.tgt.pos, k); f.cur.yaw += angDiff(f.tgt.yaw, f.cur.yaw) * k; f.cur.mv = f.tgt.mv; f.cur.anim = f.tgt.anim; f.cur.ride = f.tgt.ride; f.ph += dt * 11 * f.cur.mv; }
  if (myEmo && (myEmo.t -= dt) <= 0) myEmo = null;
}
$('#samenB').addEventListener('click', openSamen);
$('#startSamen').addEventListener('click', openSamen);
$('#rideB').addEventListener('click', () => { const own = RIDES.filter(r => S.rides.includes(r.id)); if (!own.length) return;
  const i = own.findIndex(r => r.id === S.ride); S.ride = i < 0 ? own[0].id : own[i + 1] ? own[i + 1].id : null; if (!S.ride) PLY.h = Math.min(PLY.h, 7);
  SND.engine(); if (S.ride === 'bike') SND.ring(); save(); hud(); });
