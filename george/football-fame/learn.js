'use strict';
/* Clubs, opponents (invented club names, real cities with a fun fact) and the maths questions. */

const CLUBS = [
  { id: 'hove', name: 'Hove Sport', short: 'HOVE', need: 0, kit: 'hove', mult: 1, col: '#e3262b', league: 'Antwerp Kids League' },
  { id: 'scheldt', name: 'Scheldt City', short: 'SCHELDT', need: 20, kit: 'scheldt', mult: 2, col: '#2f80e0', league: 'Belgian Youth League' },
  { id: 'royal', name: 'Royal Diamonds', short: 'ROYAL', need: 60, kit: 'royal', mult: 3, pay: 1, col: '#5b2a9e', league: 'Belgian Top League' },
  { id: 'sol', name: 'Atlético Sol', short: 'SOL', need: 120, kit: 'sol', mult: 4, pay: 1, col: '#ffcc1f', league: 'Spanish League' },
  { id: 'london', name: 'London Lightning', short: 'LONDON', need: 200, kit: 'london', mult: 6, pay: 1, col: '#16224a', league: 'English League' },
  { id: 'stars', name: 'World Stars', short: 'STARS', need: 300, kit: 'stars', mult: 8, pay: 1, col: '#f2b51b', league: 'World Cup' }
];
// opponents per club level: invented team names, real places, one fun fact each
const OPP = [
  [['Ghent Gnomes', 'Ghent', '🇧🇪', 'Ghent has a real castle right in the middle of the city: the Gravensteen!', '#2f6fe0', '#ffffff'],
   ['Bruges Ducks', 'Bruges', '🇧🇪', 'Bruges has so many canals that people call it the Venice of the North.', '#3fa34d', '#ffcc1f'],
   ['Mechelen Moons', 'Mechelen', '🇧🇪', 'The church tower in Mechelen has 538 steps. Can you count them all?', '#ffcc1f', '#1d1f2a'],
   ['Lier Larks', 'Lier', '🇧🇪', 'Lier has the Zimmer Tower, with a clock that shows the moon and the tides!', '#7a4fd0', '#ffffff'],
   ['Ostend Seagulls', 'Ostend', '🇧🇪', 'Ostend lies by the sea. Big ferries sail from there to England.', '#17a2a8', '#ffffff']],
  [['Brussels Sprouts', 'Brussels', '🇧🇪', 'The Atomium in Brussels is 102 metres tall and looks like a giant shiny molecule.', '#3fa34d', '#ffffff'],
   ['Liège Lions', 'Liège', '🇧🇪', 'Liège has a staircase with 374 steps, called the Montagne de Bueren.', '#e3262b', '#1d1f2a'],
   ['Namur Snails', 'Namur', '🇧🇪', 'Namur has a huge fortress on a hill where two rivers meet.', '#ffcc1f', '#e3262b'],
   ['Leuven Owls', 'Leuven', '🇧🇪', 'Leuven is a city full of students, with one of the oldest universities in the world.', '#1d1f2a', '#ffffff'],
   ['Hasselt Hedgehogs', 'Hasselt', '🇧🇪', 'Hasselt has a big Japanese garden with a waterfall and koi fish.', '#ff7a1a', '#ffffff']],
  [['Amsterdam Tulips', 'Amsterdam', '🇳🇱', 'Amsterdam has more bicycles than people!', '#ff7a1a', '#ffffff'],
   ['Paris Croissants', 'Paris', '🇫🇷', 'The Eiffel Tower in Paris is about 330 metres tall.', '#2f4fb0', '#e3262b'],
   ['Rotterdam Rockets', 'Rotterdam', '🇳🇱', 'Rotterdam has the biggest port in Europe, full of giant ships.', '#1d1f2a', '#ffcc1f'],
   ['Cologne Comets', 'Cologne', '🇩🇪', 'The cathedral in Cologne has two towers of 157 metres.', '#ffffff', '#e3262b'],
   ['Luxembourg Lynx', 'Luxembourg', '🇱🇺', 'Luxembourg is one of the smallest countries in Europe.', '#7fd3f7', '#e3262b']],
  [['Madrid Meteors', 'Madrid', '🇪🇸', 'Madrid is the capital of Spain and lies right in the middle of the country.', '#ffffff', '#7a4fd0'],
   ['Lisbon Trams', 'Lisbon', '🇵🇹', 'Lisbon has little yellow trams that climb up very steep hills.', '#ffcc1f', '#2f8a3a'],
   ['Rome Gladiators', 'Rome', '🇮🇹', 'The Colosseum in Rome is almost 2,000 years old!', '#8a1c2b', '#ffcc1f'],
   ['Barcelona Beach FC', 'Barcelona', '🇪🇸', 'The Sagrada Família church in Barcelona has been built since 1882 — and it is still not finished!', '#17a2a8', '#ff5fa8'],
   ['Berlin Bears', 'Berlin', '🇩🇪', 'Berlin has a famous gate with horses on top: the Brandenburg Gate.', '#1d1f2a', '#e3262b']],
  [['Manchester Bees', 'Manchester', '🇬🇧', 'The worker bee is the symbol of Manchester.', '#ffcc1f', '#1d1f2a'],
   ['Munich Pretzels', 'Munich', '🇩🇪', 'In Munich, people surf on a wave in a river in the middle of a park!', '#e3262b', '#ffffff'],
   ['Milan Pizzas', 'Milan', '🇮🇹', 'The cathedral in Milan has more than 3,000 statues.', '#1d1f2a', '#2f80e0'],
   ['Dublin Shamrocks', 'Dublin', '🇮🇪', 'Dublin lies on the river Liffey, and Ireland is called the Emerald Isle.', '#2f8a3a', '#ffffff'],
   ['Copenhagen Mermaids', 'Copenhagen', '🇩🇰', 'Copenhagen has a famous little statue of a mermaid sitting on a rock.', '#e3262b', '#ffffff']],
  [['Rio Samba Stars', 'Rio de Janeiro', '🇧🇷', 'Rio has a giant statue on a mountain, high above the city and the beaches.', '#ffcc1f', '#2f8a3a'],
   ['Tokyo Tigers', 'Tokyo', '🇯🇵', 'About 37 million people live in and around Tokyo — the biggest city area in the world!', '#ffffff', '#e3262b'],
   ['Cairo Pyramids', 'Cairo', '🇪🇬', 'The Great Pyramid near Cairo is about 4,500 years old.', '#e0b04a', '#1d1f2a'],
   ['Sydney Kangaroos', 'Sydney', '🇦🇺', 'Sydney has an opera house with a roof that looks like big white sails.', '#ffcc1f', '#2f8a3a'],
   ['New York Rockets', 'New York', '🇺🇸', 'The Statue of Liberty in New York was a present from France.', '#2f4fb0', '#ffffff'],
   ['Mexico City Cactus', 'Mexico City', '🇲🇽', 'Mexico City was built on a lake, a long, long time ago.', '#2f8a3a', '#e3262b']]
].map(L => L.map(([name, city, flag, fact, c1, c2]) => ({ name, city, flag, fact, short: ({ 'Rio de Janeiro': 'RIO', 'Mexico City': 'MEXICO' })[city] || city.toUpperCase(), kit: 'opp_' + name.replace(/\W/g, '').toLowerCase(), c1, c2 })));
for (const L of OPP) for (const o of L) KITS.push({ id: o.kit, hide: 1, name: o.name, shirt: o.c1, sleeve: o.c1, shorts: o.c2, socks: o.c1, boots: '#1d1f2a', text: o.c2, trim: o.c2 });
KITS.push({ id: 'gk', hide: 1, gl: '#ffcc1f', ls: 1, name: 'Keeper', shirt: '#3fe08a', sleeve: '#1d1f2a', shorts: '#1d1f2a', socks: '#3fe08a', boots: '#1d1f2a', text: '#1d1f2a', trim: '#1d1f2a' });
KITS.push({ id: 'gk2', hide: 1, gl: '#ffffff', ls: 1, name: 'Keeper', shirt: '#ff7a1a', sleeve: '#1d1f2a', shorts: '#1d1f2a', socks: '#ff7a1a', boots: '#1d1f2a', text: '#1d1f2a', trim: '#1d1f2a' });

/* ---------- questions ---------- */
// every question: { q: text, a: right answer (string), o: three options (strings, shuffled), learn: a short explanation }
function opts3(ans, fmt = String, spread = null) {
  const s = new Set([ans]), cand = spread || (ans >= 30 ? [10, -10, 1, -1, 5, -5, 2, 20] : ans >= 10 ? [1, -1, 2, -2, 10, -10, 3] : [1, -1, 2, -2, 3]);
  for (const d of shuffleA(cand)) { if (s.size >= 3) break; const v = ans + d; if (v >= 0) s.add(v); }
  while (s.size < 3) s.add(ans + s.size + 3);
  return shuffleA([...s]).map(fmt);
}
const Qm = (q, ans, learn, fmt = String, spread) => ({ q, a: fmt(ans), o: opts3(ans, fmt, spread), learn: learn || `${q.replace(' = ?', '')} = ${fmt(ans)}` });
function mathQ(lvl) {
  const r = Math.random();
  if (lvl <= 0) { if (r < .65) { const a = R_(1, 9), b = R_(1, 9); return Qm(`${a} + ${b} = ?`, a + b); } const a = R_(4, 10), b = R_(1, a); return Qm(`${a} − ${b} = ?`, a - b); }
  if (lvl === 1) { if (r < .4) { const a = R_(6, 15), b = R_(3, 20 - a); return Qm(`${a} + ${b} = ?`, a + b); } if (r < .75) { const a = R_(11, 20), b = R_(2, 9); return Qm(`${a} − ${b} = ?`, a - b); } const a = R_(3, 10); return Qm(`Double ${a} = ?`, a * 2, `Double ${a} is ${a} + ${a} = ${a * 2}`); }
  if (lvl === 2) { if (r < .35) { const a = R_(1, 6) * 10, b = R_(1, 3) * 10; return Qm(`${a} + ${b} = ?`, a + b); } const t = pick([2, 5, 10]), b = R_(2, 10); return Qm(`${t} × ${b} = ?`, t * b); }
  if (lvl === 3) { if (r < .7) { const a = R_(2, 9), b = R_(2, 10); return Qm(`${a} × ${b} = ?`, a * b); } const a = R_(12, 49), b = R_(11, 40); return Qm(`${a} + ${b} = ?`, a + b); }
  if (lvl === 4) { if (r < .45) { const a = R_(3, 10), b = R_(3, 10); return Qm(`${a} × ${b} = ?`, a * b); } if (r < .8) { const d = pick([2, 3, 4, 5, 10]), q = R_(2, 10); return Qm(`${d * q} ÷ ${d} = ?`, q, `${d * q} ÷ ${d} = ${q}, because ${q} × ${d} = ${d * q}`); } const a = R_(40, 90), b = R_(11, a - 10); return Qm(`${a} − ${b} = ?`, a - b); }
  if (r < .35) { const a = R_(6, 12), b = R_(6, 12); return Qm(`${a} × ${b} = ?`, a * b); } if (r < .65) { const d = R_(3, 9), q = R_(4, 12); return Qm(`${d * q} ÷ ${d} = ?`, q, `${d * q} ÷ ${d} = ${q}, because ${q} × ${d} = ${d * q}`); }
  const a = R_(120, 480), b = R_(40, 199); return Qm(`${a} + ${b} = ?`, a + b);
}
function measureQ(lvl) {
  const k = R_(0, 3);
  if (k === 0) { const w = R_(5, 9), g = w + R_(6, lvl < 2 ? 10 : 25); return Qm(`The wall is ${w} m away. The goal is ${g} m away. How far is it from the wall to the goal?`, g - w, `${g} − ${w} = ${g - w} metres`, v => v + ' m'); }
  if (k === 1) { const a = R_(3, 9) * (lvl < 2 ? 1 : 5), b = R_(2, 9) * (lvl < 2 ? 1 : 5); return Qm(`You dribble ${a} m and then ${b} m more. How far did you dribble?`, a + b, `${a} + ${b} = ${a + b} metres`, v => v + ' m'); }
  if (k === 2) { const L = pick(lvl < 2 ? [20, 30, 40, 60] : [50, 70, 90, 100, 120]); return Qm(`The pitch is ${L} m long. How far is it to the middle line?`, L / 2, `Half of ${L} is ${L} ÷ 2 = ${L / 2}`, v => v + ' m', [5, -5, 10, -10]); }
  const n = R_(2, lvl < 2 ? 4 : 9), w = pick([2, 3, 5]); return Qm(`${n} cones stand ${w} m apart in a line, from the first to the last. How long is the line?`, (n - 1) * w, (n - 1 === 1 ? `2 cones have 1 gap: 1 × ${w} = ${w} metres` : `${n} cones have ${n - 1} gaps: ${n - 1} × ${w} = ${(n - 1) * w} metres`), v => v + ' m');
}
function patternQ(lvl) {
  const step = pick([[1, 2], [2, 5], [2, 5, 10], [3, 4, 5, 10], [3, 4, 6, 25], [6, 7, 8, 9, 25, 50]][Math.min(5, lvl)]), down = lvl >= 2 && Math.random() < .3;
  let s = down ? step * R_(6, 10) : step * R_(1, 3); const L = []; for (let i = 0; i < 4; i++) L.push(down ? s - i * step : s + i * step);
  const ans = down ? s - 4 * step : s + 4 * step;
  return Qm(`${L.join(', ')}, ?`, ans, `${down ? 'Count back' : 'Count on'} in steps of ${step}: … ${L[3]}, ${ans}`, String, [step, -step, 1, -1, step * 2]);
}
function timeQ(lvl) {
  const k = R_(0, lvl < 1 ? 1 : 3);
  if (k === 0) return Qm('A match has two halves of 45 minutes. How many minutes is a whole match?', 90, '45 + 45 = 90 minutes', v => v + ' min', [10, -10, 5]);
  if (k === 1) { const m = R_(2, 8) * 5; return Qm(`It is minute ${m}. Half-time is at minute 45. How many minutes until half-time?`, 45 - m, `45 − ${m} = ${45 - m} minutes`, v => v + ' min', [5, -5, 10]); }
  if (k === 2) { const h = R_(1, 9); return Qm(`The match starts at ${h} o'clock and takes 2 hours with the break. When is it over?`, h + 2, `${h} + 2 = ${h + 2} o'clock`, v => v + " o'clock", [1, -1, 2]); }
  const m = R_(46, 85); return Qm(`It is minute ${m}. The match ends at minute 90. How many minutes are left?`, 90 - m, `90 − ${m} = ${90 - m} minutes`, v => v + ' min');
}
function scoreQ(us, them, A, B) {
  if (us === them) return Qm(`It is ${us} – ${them}. How many goals have been scored in total?`, us + them, `${us} + ${them} = ${us + them}`);
  return Math.random() < .5 ? Qm(`${A} ${us} – ${them} ${B}. How many goals in total?`, us + them, `${us} + ${them} = ${us + them}`)
    : Qm(`${A} ${us} – ${them} ${B}. How many goals is the difference?`, Math.abs(us - them), `${Math.max(us, them)} − ${Math.min(us, them)} = ${Math.abs(us - them)}`);
}
function moneyQ(have, price) { return Qm(`You have ${have} coins. It costs ${price} coins. How many coins are left?`, have - price, `${have} − ${price} = ${have - price}`, String, have - price >= 30 ? [10, -10, 5, -5, 1] : [1, -1, 2, -2, 5]); }
function salaryQ(cur, mult) { return Qm(`You earn ${cur} coins for a win now. At the new club you earn ${mult} times as much. How much is that?`, cur * mult, `${cur} × ${mult} = ${cur * mult}`, String, [cur, -cur, 10, 5]); }
// a grey help line under word problems: the sum to work out, without the answer (e.g. "3 + 3 = ? metres")
function tipOf(Q) {
  const n = String(parseInt(Q.a, 10)), L = Q.learn || ''; if (!L || n === 'NaN') return '';
  const re = new RegExp('(^|[^0-9])' + n + '(?![0-9])', 'g'); const i = L.indexOf('=');
  let t; if (i >= 0) t = L.slice(0, i) + L.slice(i).replace(re, '$1?'); else { const m = [...L.matchAll(re)].pop(); if (!m) return ''; const j = m.index + m[1].length; t = L.slice(0, j) + '?' + L.slice(j + n.length); }
  const plain = s => s.replace(/\s+/g, ' ').replace(' = ?', '').trim(); if (Q.q.includes(plain(t))) return ''; return t;
}
const percentText = (n, p) => `${p}% of ${n} is ${Math.floor(n * p / 100)}`;
