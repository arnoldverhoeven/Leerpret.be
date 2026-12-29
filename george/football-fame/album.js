'use strict';
/* The sticker album: George collects a sticker for every first time, every club, home, ride and pet,
   and a city sticker (with a fun fact) for every team he beats. */
const STICK = [
  // moments
  ['goal1', '⚽', 'First goal', 'Score a goal', 'm'], ['goal10', '🔟', 'Goal machine', 'Score 10 goals', 'm'], ['match1', '📣', 'Match day', 'Play your first match', 'm'],
  ['win1', '🏆', 'First win', 'Win a match', 'm'], ['win5', '🥇', 'Winner x5', 'Win 5 matches', 'm'], ['hattrick', '🎩', 'Hat-trick', 'Score 3 goals in one match', 'm'],
  ['clean', '🧤', 'Clean sheet', 'Win without letting in a goal', 'm'], ['perfect', '🎯', 'Perfect penalties', 'Score 3 of 3 in penalty training', 'm'],
  ['dribble', '🔢', 'Number dribbler', 'Finish the number dribble', 'm'], ['sprint', '🏃', 'Sprint champion', 'Win the sprint race', 'm'],
  ['crossbar', '🔔', 'Crossbar ding', 'Hit the crossbar', 'm'], ['sprinkler', '💦', 'Splash!', 'Run through a sprinkler', 'm'], ['tramp', '🤸', 'Backflip', 'Jump on the trampoline', 'm'],
  ['fox', '🦊', 'Dance-off', 'Dance next to Hovey', 'm'], ['icecream', '🍦', 'Brain freeze', 'Get an ice cream from Mr. Scoop', 'm'], ['waffle', '🧇', 'Waffle time', 'Eat a waffle', 'm'],
  ['piggy', '🐷', 'Smart saver', 'Feed the piggy in the bank', 'm'], ['vault', '💰', 'The golden vault', 'Open the vault', 'm'], ['homework', '📚', 'Homework hero', 'Do your homework', 'm'],
  ['nap', '😴', 'Power nap', 'Take a nap in your bed', 'm'], ['tv', '📺', 'Couch coach', 'Watch football on TV', 'm'], ['slide', '🎢', 'Pool slide', 'Slide into your pool', 'm'], ['five', '✋', 'High five', 'High-five a friend', 'm'],
  // the neighbourhood
  ['quest', '📋', 'Mission done', 'Finish a mission from the board', 'm'], ['quest10', '🏅', 'Hove hero', 'Finish 10 missions', 'm'], ['panna', '🥷', 'Street legend', 'Beat Panna Pete in the cage', 'm'],
  ['numrun', '🏁', 'Number runner', 'Finish the Number Run', 'm'], ['quiz', '🏫', 'Top of the class', 'Get 3 of 3 in Miss Lotte\'s quiz', 'm'], ['deliver', '📦', 'Waffle courier', 'Deliver waffles to a house', 'm'],
  ['autograph', '✍️', 'Superstar', 'Sign an autograph for a fan', 'm'], ['goldballs', '🟡', 'Treasure hunter', 'Find all 12 golden balls', 'm'], ['skate', '🛹', 'Skater', 'Jump off a skate ramp', 'm'],
  ['biscuit', '🐶', 'Dog rescuer', 'Bring Biscuit home', 'm'], ['swing', '🎠', 'Swing high', 'Swing in the playground', 'm'], ['fries', '🍟', 'Power shot', 'Eat Fox Fries', 'm'],
  ['paint', '🎨', 'Painter', 'Paint your home', 'm'], ['flowers', '💐', 'Sweetheart', 'Give someone flowers', 'm'], ['barber', '💇', 'New look', 'Visit Hair Hero', 'm'],
  // new in the big update
  ['keeper', '🧤', 'Super keeper', 'Save a shot as keeper', 'm'], ['pass', '🔁', 'Playmaker', 'Finish the passing training', 'm'], ['rain', '🌧️', 'Rain or shine', 'Play a match in the rain', 'm'], ['snow', '❄️', 'Snow match', 'Play a match in the snow', 'm'],
  ['cans', '🥫', 'Strike!', 'Kick over all the cans in the park', 'm'], ['basket', '🏀', 'Slam dunk', 'Score at the school basket', 'm'], ['bell', '🔔', 'Victory bell', 'Ring the bell at the stadium', 'm'], ['hydrant', '🚰', 'Shower time', 'Open the hydrant', 'm'], ['gnome', '🧙', 'Sorry, gnome!', 'Hit the garden gnome', 'm'],
  ['hats5', '🎩', 'Hat collector', 'Win 5 funny hats', 'm'], ['hats15', '👑', 'Hat king', 'Win 15 funny hats', 'm'],
  // clubs, homes, rides, pets
  ...CLUBS.map((c, i) => ['club' + i, '🏟️', c.name, i ? `Sign for ${c.name}` : 'Start at Hove Sport', 'c', c.col]),
  ...HOMES.slice(1).map(h => ['home_' + h.id, h.em, h.name, `Buy a ${h.name.toLowerCase()}`, 'c']),
  ...RIDES.map(r => ['ride_' + r.id, r.em, r.name, `Buy the ${r.name.toLowerCase()}`, 'c']),
  ...PETS.map(p => ['pet_' + p.id, p.em, p.name, `Adopt the ${p.name.split(' ')[0].toLowerCase()}`, 'c']),
  // cities: beat a team from that city
  ...OPP.flat().map(o => ['city_' + o.city, o.flag, o.city, `Beat ${o.name}`, 't', null, o.fact])
].map(([id, em, name, how, g, col, fact]) => ({ id, em, name, how, g, col, fact }));
if (!S.album) S.album = ['club0'];
function stick(id) {
  if (S.album.includes(id) || !STICK.some(s => s.id === id)) return; S.album.push(id); save();
  const s = STICK.find(x => x.id === id);
  setTimeout(() => { SND.win(); banner(`New sticker! ${s.em}`, `${s.name} · +5 coins`, 2400); gain(5, 0, null); pop($('#albumB')); albumPill(); }, 900);
}
function albumPill() { $('#albumN').textContent = `${S.album.length}/${STICK.length}`; }
let albumTab = 'm';
function openAlbum() { if (typeof busy === 'function' && busy()) return; openCard('#album'); drawAlbum(); }
// clubs, cities, homes, rides and pets have a real picture on their sticker
const stickPic = s => { const [k, id] = s.id.split(/_(.*)/s); if (/^club\d$/.test(s.id)) return `<img alt="" src="${crestUrl(CLUBS[+s.id[4]])}">`; if (k === 'city') return `<img alt="" src="${crestUrl(OPP.flat().find(o => o.city === id))}">`; return ['home', 'ride', 'pet'].includes(k) ? `<img alt="" ${thingPic(k, id)}>` : s.em; };
function drawAlbum() {
  document.querySelectorAll('#album .tab').forEach(t => t.classList.toggle('aan', t.dataset.t === albumTab));
  const L = STICK.filter(s => s.g === albumTab), got = L.filter(s => S.album.includes(s.id)).length;
  $('#albumIn').innerHTML = `<p style="text-align:center;font-weight:800">${got} of ${L.length} stickers</p><div class="balk2"><i style="width:${got / L.length * 100}%"></i></div>
    <div class="stickers">${L.map(s => { const has = S.album.includes(s.id);
      return `<div class="sticker ${has ? 'ja' : ''}" ${s.col && has ? `style="--c:${s.col}"` : ''}><b>${has ? stickPic(s) : '❓'}</b><i>${esc(s.name)}</i><small>${esc(has && s.fact ? s.fact : s.how)}</small></div>`; }).join('')}</div>`;
}
document.querySelectorAll('#album .tab').forEach(t => t.onclick = () => { albumTab = t.dataset.t; drawAlbum(); });
$('#albumDicht').onclick = () => closeCard('#album');
$('#albumB').addEventListener('click', openAlbum);
// catch up on things done before the album existed
function albumCheck() {
  if (S.goals >= 1) stick('goal1'); if (S.goals >= 10) stick('goal10'); if (S.matches >= 1) stick('match1'); if (S.wins >= 1) stick('win1'); if (S.wins >= 5) stick('win5');
  S.clubs.forEach(i => stick('club' + i)); S.homes.forEach(h => h !== 'flat' && stick('home_' + h)); S.rides.forEach(r => stick('ride_' + r)); S.pets.forEach(p => stick('pet_' + p));
}
albumPill();
