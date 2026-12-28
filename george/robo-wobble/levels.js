'use strict';
/* Robo Wobble puzzle rules + all levels. Shared by the game and by the level checker (node).
   Tiles: . floor  _ hole/water  # wall  x crate (jump over)  S start  G goal flag  n golden nut
          i ice (slide)  > < ^ v conveyor  o bumper (bounces 2 ahead)  T/U teleporter pair
          k key  D door (needs key)  c gate open on even steps  C gate open on odd steps
          l platform up on even steps  L platform up on odd steps
   Commands: F forward  L turn left  R turn right  J jump 2  M magnet (grab nut/key up to 4 ahead)  W wait
             X repeat (n times) the command before it (or the next one if 🔁 comes first) */
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const CMD = {
  F: { ic: '⬆', name: 'Forward', cls: 't1' }, L: { ic: '↰', name: 'Turn left', cls: 't2' }, R: { ic: '↱', name: 'Turn right', cls: 't2r' },
  J: { ic: '🦘', name: 'Jump', cls: 't3' }, M: { ic: '🧲', name: 'Magnet', cls: 't5' }, W: { ic: '⏳', name: 'Wait', cls: 't6' }, X: { ic: '🔁', name: 'Repeat', cls: 't4' }
};
function parseLevel(L) {
  const g = L.grid.map(r => r.split('')), h = g.length, w = g[0].length; let sx = 0, sy = 0, gx = 0, gy = 0; const nuts = [], tele = {};
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = g[y][x];
    if (c === 'S') { sx = x; sy = y; g[y][x] = '.'; } if (c === 'G') { gx = x; gy = y; } if (c === 'n') nuts.push(x + ',' + y); if (c === 'T' || c === 'U') tele[c] = [x, y]; }
  return { ...L, g, w, h, sx, sy, gx, gy, nuts, tele, dir: L.dir || 0 };
}
const tileAt = (P, x, y) => (x < 0 || y < 0 || x >= P.w || y >= P.h) ? '#' : P.g[y][x];
function newState(P) { return { x: P.sx, y: P.sy, d: P.dir, tau: 0, key: false, got: [], open: [], done: false, fail: null }; }
// is the tile solid ground at time tau (for standing)
function solid(P, st, c, tau) { if (c === '_') return false; if (c === 'l') return tau % 2 === 0; if (c === 'L') return tau % 2 === 1; return true; }
// can we enter this tile at time tau
function enterable(P, st, x, y, tau) { const c = tileAt(P, x, y);
  if (c === '#' || c === 'x') return false; if (c === 'D') return st.key || st.open.includes(x + ',' + y);
  if (c === 'c') return tau % 2 === 0; if (c === 'C') return tau % 2 === 1; return true; }
function pickAt(P, st, x, y, ev) { const k = x + ',' + y, c = tileAt(P, x, y);
  if (c === 'n' && !st.got.includes(k)) { st.got.push(k); ev.push({ t: 'nut', x, y }); }
  if (c === 'k' && !st.key) { st.key = true; ev.push({ t: 'key', x, y }); }
  if (c === 'D' && !st.open.includes(k)) { st.open.push(k); ev.push({ t: 'door', x, y }); } }
// arrive on a tile (after a move); handles slides, belts, bumpers, teleporters, holes, goal
function arrive(P, st, ev, dir, tau, depth = 0) {
  if (depth > 20) return;
  const c = tileAt(P, st.x, st.y); pickAt(P, st, st.x, st.y, ev);
  if (!solid(P, st, c, tau)) { st.fail = 'fall'; ev.push({ t: 'fall', x: st.x, y: st.y }); return; }
  if (c === 'G') { st.done = true; ev.push({ t: 'win', x: st.x, y: st.y }); return; }
  const [dx, dy] = DIRS[dir];
  if (c === 'i') { // keep sliding
    const nx = st.x + dx, ny = st.y + dy; if (!enterable(P, st, nx, ny, tau)) return;
    st.x = nx; st.y = ny; ev.push({ t: 'slide', x: nx, y: ny, d: dir }); return arrive(P, st, ev, dir, tau, depth + 1);
  }
  const belt = { '^': 0, '>': 1, 'v': 2, '<': 3 }[c];
  if (belt !== undefined) { const [bx, by] = DIRS[belt], nx = st.x + bx, ny = st.y + by; if (!enterable(P, st, nx, ny, tau)) return;
    st.x = nx; st.y = ny; ev.push({ t: 'belt', x: nx, y: ny, d: belt }); return arrive(P, st, ev, belt, tau, depth + 1); }
  if (c === 'o') { const nx = st.x + dx * 2, ny = st.y + dy * 2; if (!enterable(P, st, nx, ny, tau)) { ev.push({ t: 'boing', x: st.x, y: st.y }); return; }
    st.x = nx; st.y = ny; ev.push({ t: 'bounce', x: nx, y: ny, d: dir }); return arrive(P, st, ev, dir, tau, depth + 1); }
  if ((c === 'T' || c === 'U') && depth < 19) { const o = P.tele[c === 'T' ? 'U' : 'T']; if (o) { st.x = o[0]; st.y = o[1]; ev.push({ t: 'tele', x: o[0], y: o[1], from: c }); pickAt(P, st, st.x, st.y, ev); if (tileAt(P, st.x, st.y) === 'G') { st.done = true; ev.push({ t: 'win', x: st.x, y: st.y }); } } }
}
// run one command; returns list of events
function doCmd(P, st, cmd) {
  const ev = []; if (st.done || st.fail) return ev;
  const tau = st.tau + 1, [dx, dy] = DIRS[st.d];
  if (cmd === 'L' || cmd === 'R') { st.d = (st.d + (cmd === 'R' ? 1 : 3)) % 4; ev.push({ t: 'turn', d: st.d, x: st.x, y: st.y }); }
  else if (cmd === 'W') ev.push({ t: 'wait', x: st.x, y: st.y });
  else if (cmd === 'M') { let hit = null;
    for (let k = 1; k <= 4; k++) { const x = st.x + dx * k, y = st.y + dy * k, c = tileAt(P, x, y), key = x + ',' + y;
      if (c === '#' || c === 'D' && !st.open.includes(key)) break;
      if (c === 'n' && !st.got.includes(key)) { st.got.push(key); hit = { t: 'magnet', x, y, what: 'nut' }; break; }
      if (c === 'k' && !st.key) { st.key = true; hit = { t: 'magnet', x, y, what: 'key' }; break; } }
    ev.push(hit || { t: 'magnet', x: st.x + dx * 4, y: st.y + dy * 4, what: null }); }
  else if (cmd === 'F') { const nx = st.x + dx, ny = st.y + dy;
    if (!enterable(P, st, nx, ny, tau)) { st.fail = 'bonk'; ev.push({ t: 'bonk', x: st.x, y: st.y, d: st.d, at: [nx, ny] }); st.tau = tau; return ev; }
    st.x = nx; st.y = ny; ev.push({ t: 'move', x: nx, y: ny, d: st.d }); arrive(P, st, ev, st.d, tau); st.tau = tau; return ev; }
  else if (cmd === 'J') { const mx = st.x + dx, my = st.y + dy, nx = st.x + dx * 2, ny = st.y + dy * 2, mc = tileAt(P, mx, my);
    if (mc === '#' || mc === 'D' && !st.key || !enterable(P, st, nx, ny, tau)) { st.fail = 'bonk'; ev.push({ t: 'bonk', x: st.x, y: st.y, d: st.d, at: [mx, my], jump: true }); st.tau = tau; return ev; }
    st.x = nx; st.y = ny; ev.push({ t: 'jump', x: nx, y: ny, d: st.d }); arrive(P, st, ev, st.d, tau); st.tau = tau; return ev; }
  st.tau = tau;
  // standing still: does the platform under me sink?
  const c = tileAt(P, st.x, st.y); if (!solid(P, st, c, tau)) { st.fail = 'fall'; ev.push({ t: 'fall', x: st.x, y: st.y }); }
  return ev;
}
// expand a program (array of {c, n}) into single commands
function expand(prog) { const out = []; for (let i = 0; i < prog.length; i++) { const p = prog[i];
  // 🔁×n repeats the tile right BEFORE it, so "⬆️ 🔁×4" walks 4 steps (reads like "forward ×4")
  // (kids who put 🔁 first still get what they mean: then it repeats the tile after it)
  if (p.c === 'X') { const pv = prog[i - 1], nx = prog[i + 1];
    if (pv && pv.c !== 'X') for (let k = 1; k < (p.n || 2); k++) out.push({ c: pv.c, from: i - 1, rep: i });
    else if (nx && nx.c !== 'X') { for (let k = 0; k < (p.n || 2); k++) out.push({ c: nx.c, from: i + 1, rep: i }); i++; } }
  else out.push({ c: p.c, from: i }); } return out; }

/* ---------------- the levels: 10 worlds × 5 puzzles ---------------- */
const LEVELS = {
  junk: [
    { name: "Hello, Bolt!", tools: 'F', max: 4, grid: ['..G..', '..n..', '..n..', '..S..'], par: 3, dir: 0, hint: "Tap ⬆ to add a step. Then press GO!" },
    { name: "Round the corner", tools: 'FLR', max: 6, grid: ['.....', '..nnG', '..n..', '..S..'], par: 5, dir: 0, hint: "↱ turns Bolt to the right – without moving." },
    { name: "Zig-zag scrap", tools: 'FLRJ', max: 7, grid: ['.nG#.', '_n..#', '.._#.', '___#x', '#..x.', '.S..x'], par: 6, dir: 0, hint: "🦘 jumps 2 squares – right over water and crates!" },
    { name: "Mind the gap!", tools: 'FLRJ', max: 7, grid: ['G.__#', '....x', 'x.._x', 'nx.#x', '.xx_.', '.xS#x'], par: 6, dir: 0, hint: "You can jump over a crate, but never over a wall." },
    { name: "Junk jumble", tools: 'FLRJ', max: 8, grid: ['G#_..', '.##_.', 'n#.x_', 'n_##.', 'xx..x', '...S#'], par: 7, dir: 0, hint: "You can jump over a crate, but not over a wall." }
  ],
  candy: [
    { name: "Sugar rush", tools: 'FX', max: 2, grid: ['.G.', '.n.', '.n.', '.n.', '.S.'], par: 2, dir: 0, hint: "Put 🔁 right after ⬆️ to do it again. Tap 🔁 to change how many times: ×2, ×3 or ×4!" },
    { name: "Conveyor ride", tools: 'FLRX', max: 4, grid: ['.....', 'G<<<.', '....^', '....^', 'S>>>^'], par: 3, dir: 1, hint: "Step on a conveyor belt and it carries Bolt along." },
    { name: "Lolly loop", tools: 'FLRXJ', max: 6, grid: ['.>>G_', '....#', '#....', '#>#_>', '#n<>S'], par: 5, dir: 0, hint: "Use 🔁 to make your program shorter." },
    { bug: true, name: "Gumball sorter", tools: 'FLRXJ', max: 7, grid: ['...>G', '.>>.#', '_>v..', 'v<n<>', '^_.^>', 'S..>.'], par: 6, dir: 0, hint: "Ride the belts, then find a way to the flag." },
    { name: "Candy factory", tools: 'FLRXJ', max: 8, grid: ['.v.G>', '.>^_.', '.>_^<', '#n#.#', '_<#..', '<vvS#'], par: 7, dir: 0, hint: "Belts can push you somewhere tricky. Look before you step!" }
  ],
  fridge: [
    { name: "Slippery!", tools: 'FLR', max: 3, grid: ['#.G..', '.....', '.....', '..i..', '..i..', '..S..'], par: 3, dir: 0, hint: "On ice ❄️ Bolt slides until something stops him." },
    { name: "Ice corner", tools: 'FLR', max: 4, grid: ['G....', 'i....', 'i....', 'iiiiS'], par: 3, dir: 3, hint: "Slide, turn, slide again!" },
    { name: "Frozen peas", tools: 'FLRX', max: 6, grid: ['...G.', 'i..i.', 'iiiii', '#_.ii', 'i_in.', '#Si.i'], par: 5, dir: 0, hint: "Sometimes you WANT to stop on the ice. Use a wall!" },
    { name: "Penguin slide", tools: 'FLRX', max: 8, grid: ['iG.ii', 'i#i_i', 'inni#', '_ii#.', '.iii.', 'iS.ii'], par: 7, dir: 0, hint: "Slide, then jump at the right moment." },
    { name: "Freezer maze", tools: 'FLRX', max: 9, grid: ['..nnG', '.###i', 'ii.#i', 'i._i_', 'iii##', '.iSii'], par: 8, dir: 0, hint: "Plan your slides – the walls are your brakes." }
  ],
  pinball: [
    { name: "Boing!", tools: 'FLR', max: 3, grid: ['..G..', '..n..', '__.__', '..o..', '..S..'], par: 2, dir: 0, hint: "A bumper 🔴 bounces Bolt 2 squares further!" },
    { name: "Bumper chain", tools: 'FLR', max: 3, grid: ['..G..', '__.__', '..o..', '__.__', '..o..', '..S..'], par: 1, dir: 0, hint: "Bumpers can bounce you onto other bumpers. Wheee!" },
    { name: "Ping pong", tools: 'FLRXJ', max: 7, grid: ['o...G', '__.._', '#o._o', '....n', '._#o.', 'Sno.o'], par: 6, dir: 0, hint: "Bumpers can bounce you onto other bumpers. Wheee!" },
    { bug: true, name: "Multiball", tools: 'FLRXJ', max: 8, grid: ['...G_', '___..', 'o_...', '.##._', 'o.._.', 'n.S._'], par: 7, dir: 0, hint: "Jump or bounce? Both can work!" },
    { name: "Jackpot", tools: 'FLRXJ', max: 8, grid: ['.G.oo', '._o._', '#._oo', '.....', '.__on', 'S.o..'], par: 7, dir: 0, hint: "Find the path that grabs all the golden nuts!" }
  ],
  disco: [
    { name: "Beam me up", tools: 'FLR', max: 3, grid: ['..G..', '..U..', '#####', '..T..', '..S..'], par: 2, dir: 0, hint: "Step on a disco pad and you pop out of the other one!" },
    { name: "Dance floor", tools: 'FLR', max: 5, grid: ['.G#..', 'U.#..', '###.#', '..T..', '..S..'], par: 4, dir: 0, hint: "You keep facing the same way after a teleport." },
    { name: "Spin move", tools: 'FLRXJ', max: 6, grid: ['#.iUG', '#.._#', '.nT#.', '___#.', '...#i', 'S###i'], par: 5, dir: 0, hint: "Where do you land? Which way are you facing?" },
    { name: "Disco jump", tools: 'FLRXJ', max: 8, grid: ['.oG_n', 'ii#.T', '.U..i', '._._#', '_.iS.'], par: 7, dir: 0, hint: "Teleport, then jump!" },
    { name: "Robot boogie", tools: 'FLRXJ', max: 8, grid: ['#.#nG', 'oi...', '...o.', '..T_#', '.Uio.', '..S_.'], par: 7, dir: 0, hint: "Pads, bumpers and ice – all on one dance floor!" }
  ],
  toy: [
    { name: "Key to the castle", tools: 'FLRX', max: 5, grid: ['..G..', '..D..', '.....', '..k..', '..S..'], par: 2, dir: 0, hint: "Grab the 🔑 key first – then the door opens." },
    { name: "Building blocks", tools: 'FLRJ', max: 9, grid: ['G#...', '.#...', '.D..k', '.x...', '.S...'], par: 5, dir: 0, hint: "Jump the toy blocks, find the key!" },
    { name: "Toy train", tools: 'FLRJX', max: 6, grid: ['D<nG#', '#..x_', '.k#.x', '#_#.x', 'xS._.'], par: 5, dir: 0, hint: "Ride the toy train belt to the key." },
    { bug: true, name: "Teddy tower", tools: 'FLRJX', max: 8, grid: ['G.#.#', 'D.#>#', '.....', 'n..k.', '#x.^.', 'x..S.'], par: 7, dir: 0, hint: "Doors stay open once you unlock them." },
    { name: "Toy box", tools: 'FLRJX', max: 8, grid: ['^#.G#', '..#D>', 'x>_nx', 'x#x..', '##.k.', 'Sx.n.'], par: 7, dir: 0, hint: "Key, door, flag – in the right order!" }
  ],
  clock: [
    { name: "Tick tock", tools: 'FW', max: 4, grid: ['.G.', '.c.', '.S.'], par: 3, dir: 0, hint: "The gate opens and closes every step. ⏳ waits one tick!" },
    { name: "Two gates", tools: 'FW', max: 5, grid: ['..G..', '..C..', '..c..', '..S..'], par: 4, dir: 0, hint: "Gates open on different ticks. Watch the lights!" },
    { name: "Pendulum path", tools: 'FLRWX', max: 7, grid: ['...cG', '#n.C#', '..CC.', 'c.C._', 'CSc#.'], par: 6, dir: 0, hint: "Count the ticks to reach each gate on time." },
    { name: "Gear garden", tools: 'FLRWX', max: 8, grid: ['n..cG', 'C.##C', '.cC.#', 'C_.#.', '..#c#', 'S.##_'], par: 7, dir: 0, hint: "Gates, gaps and a key – take your time!" },
    { name: "Midnight", tools: 'FLRWX', max: 8, grid: ['.#Gc.', '#....', '.._CC', '..#cc', '#.#Cn', '.#C.S'], par: 7, dir: 0, hint: "At midnight all gates are tricky. Wait for your chance!" }
  ],
  lava: [
    { name: "Bubble hop", tools: 'FW', max: 4, grid: ['.G.', '.L.', '.S.'], par: 2, dir: 0, hint: "Lava-lamp blobs go up and down. Step on when they are UP!" },
    { name: "Blob steps", tools: 'FW', max: 5, grid: ['.G.', '.L.', '.l.', '.L.', '.S.'], par: 4, dir: 0, hint: "Keep moving – a blob sinks on the next tick!" },
    { name: "Glow river", tools: 'FLRWJX', max: 6, grid: ['_nlG#', '._.l_', '_nl._', 'll_LL', '..__l', '_S.#.'], par: 5, dir: 0, hint: "Never stand still on a blob that is about to sink." },
    { bug: true, name: "Lava jump", tools: 'FLRWJX', max: 8, grid: ['L.G.L', 'L_._.', '.L#Ln', '__#lL', '.L__.', 'l.l#S'], par: 7, dir: 0, hint: "Jumping takes one tick too!" },
    { name: "Lagoon finale", tools: 'FLRWJX', max: 8, grid: ['GL_##', '.#.._', 'n..._', '.___L', 'LlL_L', 'lSl__'], par: 7, dir: 0, hint: "Up, down, up, down – find the rhythm!" }
  ],
  rocket: [
    { name: "Magnet hand", tools: 'FLRM', max: 6, grid: ['..G...', '..D...', '..S_k.', '......'], par: 5, dir: 0, hint: "🧲 pulls a key or nut towards Bolt – even across water!" },
    { name: "Fuel nuts", tools: 'FLRMX', max: 5, grid: ['G....', '.....', 'S_n..'], par: 4, dir: 1, hint: "Grab the far nuts with your magnet." },
    { name: "Launch pad", tools: 'FLRMJWX', max: 7, grid: ['G##..', '.._D#', 'T_nc.', '_kU#.', '_._c_', '#.nS_'], par: 6, dir: 0, hint: "Teleport, magnet, door – blast off!" },
    { name: "Countdown", tools: 'FLRMJWX', max: 8, grid: ['.cG_#', '._D._', '.T___', '#kn..', 'c##._', '.U_S_'], par: 7, dir: 0, hint: "3… 2… 1… think before you launch!" },
    { name: "Moon landing", tools: 'FLRMJWX', max: 8, grid: ['D..Gn', 'n.#__', 'U.#__', 'k._c.', '_..T.', 'S.c..'], par: 7, dir: 0, hint: "Everything you learned – in one rocket mission!" }
  ],
  rally: [
    { name: "Start your engines", tools: 'FLRJX', max: 6, grid: ['G..n.', '.###.', '.>>>^', 'i#.#^', 'i..S^'], par: 6, dir: 1, hint: "Belts and ice on the race track!" },
    { name: "Hairpin", tools: 'FLRJWX', max: 9, grid: ['G.o..', '_##c_', 'n.i..', '#.#.#', 'S..i.'], par: 8, dir: 0, hint: "Brake with walls, boost with bumpers." },
    { name: "Pit stop", tools: 'FLRMJWX', max: 6, grid: ['_Gi.o', '.o.lk', 'co#i.', '_l.ln', 'lovi.', 'lD.iS'], par: 5, dir: 0, hint: "Grab the key in the pit lane!" },
    { bug: true, name: "Wobble-bot race", tools: 'FLRMJWX', max: 8, grid: ['LG..i', '_#Lli', 'D>oL.', 'k#iiL', 'n_noi', 'S_#..'], par: 7, dir: 0, hint: "The Wobble-bots are fast. Be smarter!" },
    { name: "Grand finale", tools: 'FLRMJWX', max: 9, grid: ['.DLoG', 'nk#Li', '>ni^.', '>_.o.', 'cioi_', 'Slcol'], par: 8, dir: 0, hint: "The ultimate puzzle. You can do it, Bolt!" }
  ]
};
// shortest program (in tiles) that reaches the flag with all nuts – used for hints
function solveLevel(L, limit = 12) {
  const P = parseLevel(L), tools = L.tools.replace('X', '').split(''), rep = L.tools.includes('X');
  const clone = s => ({ ...s, got: s.got.slice(), open: s.open.slice() });
  const key = s => [s.x, s.y, s.d, s.tau % 2, s.key ? 1 : 0, s.got.slice().sort().join(';'), s.open.slice().sort().join(';')].join('|');
  const moves = []; for (const c of tools) moves.push({ seq: [c], cost: 1, p: [{ c }] }); if (rep) for (const c of tools) for (const n of [2, 3, 4]) moves.push({ seq: Array(n).fill(c), cost: 2, p: [{ c }, { c: 'X', n }] });
  let best = null, goal = null; const start = newState(P), buckets = [[{ s: start, path: [] }]], seen = new Map([[key(start), 0]]); let n = 0;
  for (let c = 0; c <= limit; c++) { for (const { s, path } of buckets[c] || []) { if (++n > 80000) return best || goal;
      for (const m of moves) { const t = clone(s); for (const cmd of m.seq) { doCmd(P, t, cmd); if (t.fail || t.done) break; }
        if (t.fail) continue; const nc = c + m.cost, np = path.concat(m.p);
        if (t.done) { if (!goal || nc < goal.length) goal = np; if (t.got.length === P.nuts.length && (!best || nc < best.length)) best = np; continue; }
        if (nc > limit) continue; const k = key(t); if (seen.has(k) && seen.get(k) <= nc) continue; seen.set(k, nc); (buckets[nc] = buckets[nc] || []).push({ s: t, path: np }); } }
    if (best) return best; }
  return best || goal;
}
if (typeof module !== 'undefined') module.exports = { LEVELS, parseLevel, newState, step: doCmd, expand, DIRS, tileAt, CMD, solveLevel };
