'use strict';
/* Planets: big enough to walk around on, each with things to do and discover. */
const SUN = V.norm([.45, .8, .4]);
const PL = [
  { id: 'cheese', name: 'Cheese Moon', pos: [0, 0, 0], r: 42, free: true, who: 'moo', grav: .55 },
  { id: 'jelly', name: 'Jelly Planet', pos: [340, 60, -330], r: 46, free: true, who: 'gloop', grav: 1 },
  { id: 'fizz', name: 'Fizz Planet', pos: [-350, 95, -270], r: 40, free: true, who: 'fizz', grav: .9 },
  { id: 'disco', name: 'Disco Planet', pos: [-780, -40, -580], r: 50, free: false, who: 'dave', grav: 1 },
  { id: 'volcano', name: 'Volcano Planet', pos: [720, -60, -820], r: 52, free: false, who: 'harry', grav: 1 },
  { id: 'icecream', name: 'Ice Cream Planet', pos: [60, 170, -1040], r: 48, free: false, who: 'penny', grav: .9, slippy: true },
  { id: 'dino', name: 'Dino Planet', pos: [-400, -140, -1220], r: 55, free: false, who: 'terry', grav: 1.1 },
  { id: 'pirate', name: 'Pirate Cove', pos: [560, 120, -1560], r: 64, free: false, who: 'squawk', grav: 1 },
  { id: 'toy', name: 'Toy Planet', pos: [-720, 60, -1820], r: 72, free: false, who: 'teddy', grav: .95 },
  { id: 'rainbow', name: 'Rainbow Planet', pos: [90, -80, -2250], r: 84, free: false, who: 'bubbles', grav: .8 }
];
const D2R = Math.PI / 180;
const dirAt = (lat, lon) => [Math.sin(lat * D2R) * Math.cos(lon * D2R), Math.cos(lat * D2R), Math.sin(lat * D2R) * Math.sin(lon * D2R)];
const wp = (p, n, h = 0) => add(p.pos, mul(n, p.r + h));
const seeded = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const onS = (n, r, off, spin = 0) => X(basis(mul(n, r + off), n, [0, 0, 1]), T(0, 0, 0, 0, spin, 0));
const RES_N = dirAt(9, 205), PUMP_N = dirAt(9, 330), START_N = dirAt(6, 95);

// spots on the surface that keep away from the landing area and from each other
function spots(p, count, minLat = 16, maxLat = 172, gap = 5) {
  const R = p.rr, out = [];
  let tries = 0;
  while (out.length < count && tries++ < 4000) {
    const lat = minLat + R() * (maxLat - minLat), lon = R() * 360, n = dirAt(lat, lon);
    if (p.used.some(u => V.dot(u, n) > Math.cos(gap / p.r))) continue;
    out.push(n); p.used.push(n);
  }
  return out;
}
const free = (p, count, minLat, maxLat, gap) => spots(p, count, minLat, maxLat, gap || 4);

/* ---------- missions: each planet has three, plus a fuel pump and a secret sticker ---------- */
// types: collect (pick things up, then bring them back), find (one special thing), visit (talk to little ones),
//        tiles (step on numbers in the right order)
const QUESTS = {
  cheese: [
    { title: 'Cheesy breakfast', icon: '🧀', type: 'collect', mesh: 'cheese', need: 8, text: n => `Collect cheese chunks for Moolinda (${n}/8)`,
      intro: 'Moo! I\'m SO hungry. Can you find 8 cheese chunks for my breakfast?',
      ask() { const k = R_(2, 5); return { q: `You brought 8 cheese chunks. Moolinda eats ${k}. How many are left?`, a: 8 - k, step: 1 }; } },
    { title: 'Hungry mice', icon: '🐭', type: 'visit', mesh: 'mouse', need: 4, text: n => `Feed the hungry cheese mice (${n}/4)`,
      intro: 'The cheese mice are hungry too! Go and talk to all 4 of them.',
      ask() { const a = R_(2, 9), b = R_(1, 6); return { q: `Squeak! I want ${a} + ${b} cheese crumbs. How many is that?`, a: a + b, step: 1 }; } },
    { title: 'Where is Mini-Moo?', icon: '🐮', type: 'find', mesh: 'calf', need: 1, far: true, text: () => 'Find Mini-Moo, Moolinda\'s lost calf',
      intro: 'Oh no! My calf Mini-Moo wandered off to the other side of the moon. Can you find her?',
      ask() { const s = R_(1, 8), d = R_(2, 3); return { q: `Mini-Moo ran off at ${s} o'clock. You found her ${d} hours later. What time was it?`, a: s + d, step: 1, fmt: v => v + ' o\'clock' }; } }
  ],
  jelly: [
    { title: 'Cherry pies', icon: '🍒', type: 'collect', mesh: 'cherry', need: 12, text: n => `Collect cherries for Grandma's pies (${n}/12)`,
      intro: 'Dearie, I\'m baking cherry pies! Can you pick 12 cherries for me?',
      ask() { return { q: 'Grandma bakes 3 pies with 4 cherries each. How many cherries is that?', a: 12, step: 2 }; } },
    { title: 'Lost yarn', icon: '🧶', type: 'collect', mesh: 'yarn', need: 3, far: true, text: n => `Find Grandma's lost balls of yarn (${n}/3)`,
      intro: 'Oh my jiggly jelly, I lost my 3 balls of yarn! They rolled all over the planet.',
      ask() { const k = R_(2, 5); return { q: `Grandma knits ${k} rows with each ball of yarn. She has 3 balls. How many rows?`, a: 3 * k, step: k }; } },
    { title: 'Bouncy stars', icon: '⭐', type: 'collect', mesh: 'jstar', need: 5, high: true, text: n => `Bounce on the trampolines to grab the stars (${n}/5)`,
      intro: 'See the stars up in the sky? Bounce on my jelly trampolines to grab all 5!',
      ask() { return { q: 'You grabbed 5 stars. Each star is worth 2 points. How many points?', a: 10, step: 2 }; } }
  ],
  fizz: [
    { title: 'Bubble trouble', icon: '🫧', type: 'collect', mesh: 'bubble', need: 10, text: n => `Pop the fizzy bubbles (${n}/10). Jump to reach!`,
      intro: 'My experiment went fizzy! Pop 10 bubbles before they float away. Jump to reach them!',
      ask() { const k = R_(2, 6); return { q: `You popped 10 bubbles. ${k} of them were blue. How many were NOT blue?`, a: 10 - k, step: 1 }; } },
    { title: 'Lost goggles', icon: '🥽', type: 'find', mesh: 'goggles', need: 1, far: true, text: () => 'Find the Professor\'s lab goggles',
      intro: 'I can\'t see a thing without my goggles! I left them on the other side of the planet.',
      ask() { const d = R_(2, 5) * 10; return { q: `The goggles were ${d} km away. You walked there and back. How many km did you walk?`, a: d * 2, step: 10, fmt: v => v + ' km' }; } },
    { title: 'Lemon launch', icon: '🍋', type: 'collect', mesh: 'lemon', need: 3, high: true, text: n => `Ride the geysers up to the lemon slices (${n}/3)`,
      intro: 'Jump in a geyser and it shoots you up! Grab the 3 lemon slices floating up high.',
      ask() { return { q: 'You found 3 lemon slices. Each slice has 4 pieces. How many pieces?', a: 12, step: 3 }; } }
  ],
  disco: [
    { title: 'Dance by twos', icon: '🕺', type: 'tiles', seq: [2, 4, 6, 8, 10], decoy: [3, 5, 7, 9], text: n => `Dance on the tiles: count by 2! (${n}/5)`,
      intro: 'Let\'s dance! Step on the tiles counting by twos: 2, 4, 6... Groovy!' },
    { title: 'Lost records', icon: '💿', type: 'collect', mesh: 'record', need: 6, text: n => `Find Dave's lost records (${n}/6)`,
      intro: 'Oh no, the music stopped! My 6 records flew all over the planet.',
      ask() { return { q: 'Dave has 6 records. Each record has 2 songs. How many songs?', a: 12, step: 2 }; } },
    { title: 'Dance by fives', icon: '💃', type: 'tiles', seq: [5, 10, 15, 20, 25], decoy: [6, 12, 14, 21], text: n => `Dance on the tiles: count by 5! (${n}/5)`,
      intro: 'Now the big moves! Count by fives: 5, 10, 15...' }
  ],
  volcano: [
    { title: 'Dragon eggs', icon: '🥚', type: 'collect', mesh: 'egg', need: 3, far: true, text: n => `Find Harry's dragon eggs (${n}/3)`,
      intro: 'My 3 dragon eggs rolled away! *hic* Please find them, they\'re hatching soon!',
      ask() { return { q: 'Each egg hatches 2 baby dragons. You found 3 eggs. How many baby dragons?', a: 6, step: 2 }; } },
    { title: 'Fire gems', icon: '💎', type: 'collect', mesh: 'fire', need: 5, high: true, text: n => `Ride the lava geysers to the fire gems (${n}/5)`,
      intro: 'Jump in a geyser to fly up high and grab 5 fire gems! *hic*',
      ask() { const k = R_(3, 6); return { q: `You have 5 fire gems. Harry hiccups and burns ${k > 4 ? 2 : 1}. How many are left?`, a: 5 - (k > 4 ? 2 : 1), step: 1 }; } },
    { title: 'Baby dragons', icon: '🐉', type: 'visit', mesh: 'babydragon', need: 3, text: n => `Help the baby dragons with their homework (${n}/3)`,
      intro: 'The baby dragons have math homework. *hic* Can you help all 3?',
      ask() { const t = R_(3, 9), a = R_(2, 6); return { q: `Rawr! What is ${a} × ${t}?`, a: a * t, step: t }; } }
  ],
  icecream: [
    { title: 'Scoop hunt', icon: '🍨', type: 'collect', mesh: 'scoop', need: 10, text: n => `Collect ice cream scoops (${n}/10)`,
      intro: 'My ice cream shop is empty! Slide around and collect 10 scoops!',
      ask() { return { q: 'Penny makes 5 cones with 2 scoops each. How many scoops?', a: 10, step: 2 }; } },
    { title: 'Penguin chicks', icon: '🐧', type: 'visit', mesh: 'chick', need: 4, text: n => `Talk to the penguin chicks (${n}/4)`,
      intro: 'My chicks are counting snowflakes. Help all 4 of them!',
      ask() { const a = R_(10, 40), b = R_(2, 9); return { q: `Peep! I counted ${a} snowflakes and ${b} more fell. How many now?`, a: a + b, step: 1 }; } },
    { title: 'The giant cherry', icon: '🍒', type: 'find', mesh: 'cherry', need: 1, high: true, far: true, text: () => 'Get the giant cherry from the top of the sundae mountain',
      intro: 'The giant cherry rolled to the top of Sundae Mountain! Bounce on the marshmallows to get up there.',
      ask() { return { q: 'Sundae Mountain has 3 scoops. Each scoop has 10 sprinkles. How many sprinkles?', a: 30, step: 10 }; } }
  ],
  dino: [
    { title: 'Dino dig', icon: '🦴', type: 'collect', mesh: 'bone', need: 5, text: n => `Dig up dinosaur bones (${n}/5)`,
      intro: 'ROAR! I\'m building a skeleton. Help me find 5 big bones!',
      ask() { return { q: 'The skeleton needs 9 bones. You found 5. How many more does Terry need?', a: 4, step: 1 }; } },
    { title: 'Leafy lunch', icon: '🌿', type: 'collect', mesh: 'leaf', need: 8, text: n => `Collect leaves for the baby dinos (${n}/8)`,
      intro: 'The baby dinos are hungry! Collect 8 juicy leaves.',
      ask() { return { q: '4 baby dinos each eat 2 leaves. How many leaves do they eat?', a: 8, step: 2 }; } },
    { title: 'The big egg', icon: '🥚', type: 'find', mesh: 'egg', need: 1, far: true, text: () => 'Find the biggest dino egg ever',
      intro: 'Somewhere on this planet is the BIGGEST dino egg. Find it before it hatches!',
      ask() { const s = R_(1, 9), d = R_(1, 3); return { q: `The egg hatches at ${s + d} o'clock. It is ${s} o'clock now. How many hours to wait?`, a: d, step: 1, fmt: v => v + (v === 1 ? ' hour' : ' hours') }; } }
  ],
  pirate: [
    { title: 'Pieces of eight', icon: '🪙', type: 'collect', mesh: 'coin', need: 12, text: n => `Collect gold coins for the Captain (${n}/12)`,
      intro: 'Squawk! My gold coins are all over the beach! Find 12 of them! 12 of them!',
      ask() { const k = R_(4, 9); return { q: `Captain Squawk has 12 coins and finds ${k} more. How many coins now?`, a: 12 + k, step: 1 }; } },
    { title: 'X marks the spot', icon: '❌', type: 'collect', mesh: 'chest', need: 3, far: true, text: n => `Dig up the treasure chests at the red X marks (${n}/3)`,
      intro: 'Arrr! There are 3 treasure chests buried under the red X marks. Dig them up! Dig them up!',
      ask() { return { q: 'Each chest has 5 gold bars. You found 3 chests. How many gold bars?', a: 15, step: 5 }; } },
    { title: 'Cannonball ride', icon: '💥', type: 'collect', mesh: 'gem', need: 1, cannon: true, text: () => 'Jump in the cannon and grab the ruby in the sky!',
      intro: 'See that big cannon? Hop in and BOOM! Grab the ruby up in the sky! Up in the sky!',
      ask() { const a = R_(3, 6) * 10, b = R_(1, 4) * 5; return { q: `The cannon shot you ${a} metres high. Then you bounced ${b} metres higher. How high was that?`, a: a + b, step: 5, fmt: v => v + ' m' }; } },
    { title: 'Parrot school', icon: '🦜', type: 'visit', mesh: 'parrot', need: 3, text: n => `Help the little parrots with their sums (${n}/3)`,
      intro: 'My little parrots are learning to count. Help all 3! Help all 3!',
      ask() { const a = R_(12, 45), b = R_(10, 30); return { q: `Squawk! What is ${a} + ${b}? ${a} + ${b}?`, a: a + b, step: 1 }; } },
    { title: 'The secret map', icon: '🗺️', type: 'collect', mesh: 'map', need: 4, far: true, text: n => `Find the 4 pieces of the secret map (${n}/4)`,
      intro: 'The wind blew my treasure map into 4 pieces! Find them all and the map is yours!',
      ask() { return { q: 'The map has 4 pieces. Each piece shows 2 islands. How many islands?', a: 8, step: 2 }; } }
  ],
  toy: [
    { title: 'Block party', icon: '🧱', type: 'collect', mesh: 'block', need: 10, text: n => `Collect toy blocks for Teddy's tower (${n}/10)`,
      intro: '*click-click* I want to build the tallest tower ever! Bring me 10 blocks!',
      ask() { const k = R_(2, 5); return { q: `Teddy stacks 10 blocks. ${k} fall over. How many are still standing?`, a: 10 - k, step: 1 }; } },
    { title: 'Rubber ducks', icon: '🦆', type: 'collect', mesh: 'duck', need: 4, far: true, text: n => `Find the runaway rubber ducks (${n}/4)`,
      intro: 'Oh no, my 4 rubber ducks waddled away! Can you find them?',
      ask() { return { q: 'Each duck says QUACK 3 times. You found 4 ducks. How many quacks?', a: 12, step: 3 }; } },
    { title: 'All aboard!', icon: '🚂', type: 'ride', need: 1, text: () => 'Hop on the toy train and ride all the way around the planet!',
      intro: 'Toot toot! Jump on my toy train and ride all the way around Toy Planet!',
      ask() { return { q: 'The train has 3 wagons. Each wagon has 4 seats. How many seats?', a: 12, step: 4 }; } },
    { title: 'Balloon pop', icon: '🎈', type: 'collect', mesh: 'balloon', need: 6, high: true, text: n => `Bounce on the springs and pop the balloons (${n}/6)`,
      intro: 'My balloons floated up high! Use the big springs to bounce up and pop all 6!',
      ask() { const k = R_(1, 3); return { q: `There were 6 balloons. You popped them all, but Teddy blew up ${k} new ones. How many balloons now?`, a: k, step: 1 }; } },
    { title: 'Toy soldiers', icon: '💂', type: 'visit', mesh: 'soldier', need: 4, text: n => `Help the toy soldiers count their marching steps (${n}/4)`,
      intro: 'My toy soldiers are practising their marching. Help all 4 count their steps!',
      ask() { const t = R_(2, 10), a = R_(2, 10); return { q: `Left, right! We march ${a} rows of ${t} steps. How many steps?`, a: a * t, step: t }; } }
  ],
  rainbow: [
    { title: 'Seven colours', icon: '💎', type: 'collect', mesh: 'gem', need: 7, rainbow: true, text: n => `Collect all 7 rainbow crystals (${n}/7)`,
      intro: 'My rainbow lost its colours! Find all 7 crystals: red, orange, yellow, green, blue, indigo and violet!',
      ask() { return { q: 'A rainbow has 7 colours. You see 3 rainbows. How many colours is that?', a: 21, step: 7 }; } },
    { title: 'Ring jumper', icon: '⭕', type: 'collect', mesh: 'ring', need: 6, high: true, text: n => `Bounce on the clouds and jump through the rings (${n}/6)`,
      intro: 'Bounce on my fluffy clouds and fly through all 6 golden rings! Wheee!',
      ask() { return { q: 'You flew through 6 rings. Each ring gives 5 points. How many points?', a: 30, step: 5 }; } },
    { title: 'Glow-bug lights', icon: '✨', type: 'visit', mesh: 'bug', need: 4, text: n => `Help the glow-bugs light up (${n}/4)`,
      intro: 'The glow-bugs can\'t glow until they solve their sums! Help all 4!',
      ask() { const t = R_(3, 9), a = R_(3, 9); return { q: `Blink blink! ${a} × ${t} = ?`, a: a * t, step: t }; } },
    { title: 'Baby Bubbles', icon: '🐋', type: 'find', mesh: 'babywhale', need: 1, far: true, text: () => 'Find Baby Bubbles somewhere on Rainbow Planet',
      intro: 'My baby went exploring and hasn\'t come back! Can you find Baby Bubbles?',
      ask() { const s = R_(1, 6), d = R_(2, 4); return { q: `Baby Bubbles swam off at ${s} o'clock and you found her at ${s + d} o'clock. How many hours was she gone?`, a: d, step: 1, fmt: v => v + ' hours' }; } },
    { title: 'The Grand Rainbow Race', icon: '🏁', type: 'race', need: 10, time: 75, text: n => `Grab all 10 stars before the time runs out! (${n}/10)`,
      intro: 'Time for the Grand Rainbow Race! Grab 10 stars as fast as you can. Talk to me when you\'re ready!' }
  ]
};

/* ---------- building each planet ---------- */
const rocky = (b, n, r, s, col, sink = .3) => b.add(rockGeo(n[0] * 9), X(onS(n, r, s * (1 - sink) * .8), T(0, 0, 0, 0, 0, 0, s, s * .8, s)), col, 8);
const PALM = (b, n, r, h, R) => { const m = onS(n, r, 0, R() * 6); b.add(G.cyl(.35, .5, h, 10), X(m, T(0, h / 2, 0, .08)), '#9a6a3a', 6);
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; b.add(G.sphere(12, 8), X(m, T(Math.cos(a) * 1.4, h + .1, Math.sin(a) * 1.4, 0, -a, .5, 1.6, .25, .6)), '#3fb24a', 6); } };

for (const p of PL) {
  const r = p.r; p.rr = seeded(p.r * 977 + p.pos[0]); p.used = [RES_N, PUMP_N, START_N, dirAt(0, 0)];
  p.solids = []; p.bounce = []; p.hot = []; p.anim = []; p.tiles = []; p.props = [];
  const prop = (mesh, m, o) => p.props.push({ mesh, m: X(T(...p.pos), m), o });
  const solid = (n, rad, h = 0) => p.solids.push({ c: wp(p, n, h), r: rad });
  const bouncer = (n, rad, pow, kind) => p.bounce.push({ n, c: wp(p, n), r: rad, pow, kind, t: 9 });
  p.mesh = mk(b => {
    // landing pad + fuel pump
    b.add(G.cyl(3, 3.3, .5, 32), T(0, r + .02, 0), '#58628a', 5);
    b.add(G.torus(2.5, .12, 0, TAU, 32, 6), T(0, r + .28, 0, Math.PI / 2), '#ffd21f', 4);
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; b.add(G.sphere(10, 6), T(Math.cos(a) * 2.95, r + .3, Math.sin(a) * 2.95, 0, 0, 0, .13), '#38d6ff', 4); }
    prop(pumpM, onS(PUMP_N, r, 0, 2.2));
    solid(PUMP_N, 1.1);
    const R = p.rr;
    if (p.id === 'cheese') {
      b.add(G.sphere(96, 60), T(0, 0, 0, 0, 0, 0, r), '#ffd34d', 8);
      for (const n of free(p, 70, 10, 178, 3)) { const s = 1.2 + R() * 3.2; b.add(G.disc(24), X(onS(n, r, .02), T(0, 0, 0, 0, 0, 0, s * 1.2, 1, s * 1.2)), '#ffe58a', 8); b.add(G.disc(24), X(onS(n, r, .04), T(0, 0, 0, 0, 0, 0, s, 1, s)), '#d99a26', 8); }
      for (const n of free(p, 14, 18, 170, 8)) { const s = 1.6 + R() * 2; b.add(G.rbox(2.2, 1.5, 1.8, .25), X(onS(n, r, s * .5, R() * 6), T(0, 0, 0, 0, 0, .15, s, s, s)), '#ffc93a', 5);
        for (let k = 0; k < 3; k++) b.add(G.sphere(10, 6), X(onS(n, r, s * .5, R() * 6), T((R() - .5) * 1.6 * s, (R() - .2) * .5 * s, .9 * s, 0, 0, 0, .25 * s, .25 * s, .1 * s)), '#e0a92c', 6); solid(n, 1.4 * s); }
      for (const n of free(p, 4, 30, 160, 14)) { prop(flagM, onS(n, r, 0, R() * 6)); solid(n, .3); }
    } else if (p.id === 'jelly') {
      b.add(G.sphere(96, 60), T(0, 0, 0, 0, 0, 0, r), '#ff5fa8', 5);
      for (const n of free(p, 16, 14, 170, 8)) { b.add(G.sphere(18, 12), X(onS(n, r, 1.6), T(0, 0, 0, 0, 0, 0, 2)), '#e8202a', 5); b.add(G.cyl(.18, .12, 3, 6), X(onS(n, r, 4.5), T(0, 0, 0, 0, 0, .3)), '#3a7a1a', 6); solid(n, 2); }
      for (const n of free(p, 20, 14, 170, 6)) { b.add(G.lathe([[0, 0], [1.1, .05], [1.0, .5], [.7, .8], [.8, 1.0], [.45, 1.35], [.5, 1.5], [0, 2.0]], 18), X(onS(n, r, -.1), T(0, 0, 0, 0, R() * 3, 0, 1.6)), '#fff6fa', 6); solid(n, 1.6); }
      const cols = ['#ffd21f', '#38d6ff', '#4fdc6a', '#ffffff', '#7d5cff', '#ff7a2f'];
      for (let k = 0; k < 420; k++) { const n = dirAt(4 + R() * 174, R() * 360); b.add(G.capsule(.14, .6, 5), X(onS(n, r, .1), X(T(0, 0, 0, 0, R() * TAU, 0), T(0, 0, 0, Math.PI / 2))), cols[Math.floor(R() * 6)], 5); }
      for (const n of free(p, 7, 18, 165, 12)) { prop(trampM, onS(n, r, 0)); bouncer(n, 2.3, 24, 'jelly'); }
    } else if (p.id === 'fizz') {
      b.add(G.sphere(96, 60), T(0, 0, 0, 0, 0, 0, r), '#3fd8c8', 8);
      for (const n of free(p, 7, 18, 165, 10)) { const lean = R() * .5 - .25; for (let k = 0; k < 8; k++) b.add(G.cyl(.6, .6, 1.5, 14), X(onS(n, r, -1 + k * 1.5 + .75), T(0, 0, 0, lean)), k % 2 ? '#ff4a3a' : '#ffffff', 5); solid(n, .9); }
      for (const n of free(p, 12, 14, 170, 7)) { b.add(G.rbox(3, 3, 3, .45, 2), X(onS(n, r, .9), T(0, 0, 0, R(), R() * 3, R())), '#e8fbff', 5); solid(n, 2); }
      for (const n of free(p, 3, 20, 160, 12)) { b.add(G.cyl(3.6, 3.6, .45, 28), X(onS(n, r, .2), T(0, 0, 0, .1)), '#ffd21f', 5); b.add(G.cyl(3.2, 3.2, .5, 28), X(onS(n, r, .22), T(0, 0, 0, .1)), '#fff3a0', 5); }
      for (const n of free(p, 6, 16, 165, 10)) { prop(geyserM, onS(n, r, 0)); bouncer(n, 1.6, 30, 'geyser'); }
      for (let k = 0; k < 22; k++) p.anim.push({ k: 'bub', n: dirAt(8 + R() * 170, R() * 360), ph: R() });
    } else if (p.id === 'disco') {
      b.add(G.sphere(96, 60), T(0, 0, 0, 0, 0, 0, r), '#2a1670', 5);
      const cols = ['#ff5fa8', '#38d6ff', '#ffd21f', '#7d5cff', '#4fdc6a', '#ff7a2f'];
      for (let k = 0; k < 520; k++) { const n = dirAt(26 + R() * 152, R() * 360); b.add(G.rbox(1.2, .16, 1.2, .05, 1), onS(n, r, .02, R()), cols[Math.floor(R() * 6)], 5); }
      for (const n of free(p, 6, 24, 165, 12)) { prop(speakerM, onS(n, r, 0, R() * 6)); solid(n, 1.4); const m = V.norm(add(n, mul(V.norm(V.cross(n, [0, 1, 0])), .06))); bouncer(m, 1.4, 22, 'bass'); p.anim.push({ k: 'spk', n }); }
      // dance floor near the pad
      const n0 = dirAt(19, 100), e1 = V.norm(V.cross(n0, [0, 1, 0])), e2 = V.cross(e1, n0);
      for (let i = 0; i < 9; i++) { const n = V.norm(add(mul(n0, r), add(mul(e1, (i % 3 - 1) * 3.8), mul(e2, (Math.floor(i / 3) - 1) * 3.8)))); p.used.push(n); p.tiles.push({ n, c: wp(p, n), v: 0, lit: 0 }); }
      p.ring = mk(b2 => { for (let k = 0; k < 48; k++) b2.add(G.torus(r * 1.8, .8, k / 48 * TAU, (k + 1) / 48 * TAU, 3, 8), T(0, 0, 0, Math.PI / 2), cols[k % 4], 4); });
    } else if (p.id === 'volcano') {
      b.add(G.sphere(96, 60), T(0, 0, 0, 0, 0, 0, r), '#6a2c24', 8);
      for (const n of free(p, 9, 22, 170, 14)) { b.add(G.cyl(5, 1.5, 6, 22), onS(n, r, 2.6), '#4a221c', 8); b.add(G.disc(20), X(onS(n, r, 5.62), T(0, 0, 0, 0, 0, 0, 1.45)), '#ff6a1a', 4); solid(n, 4.2); p.anim.push({ k: 'smoke', n, ph: R() }); }
      for (const n of free(p, 16, 14, 172, 7)) { const s = 1.8 + R() * 1.6; b.add(G.disc(20), X(onS(n, r, .05), T(0, 0, 0, 0, 0, 0, s, 1, s * .75)), '#ff7a1f', 4); p.hot.push({ c: wp(p, n), r: s * .8 }); }
      for (const n of free(p, 10, 14, 172, 6)) rocky(b, n, r, 1 + R() * 1.4, '#3d2a28');
      for (const n of free(p, 5, 16, 165, 11)) { prop(geyserM, onS(n, r, 0), { tint: [1.4, .6, .35] }); bouncer(n, 1.6, 32, 'lava'); }
      for (const n of free(p, 3, 25, 165, 14)) { prop(nestM, onS(n, r, 0)); p.anim.push({ k: 'nest', n }); }
    } else if (p.id === 'icecream') {
      b.add(G.sphere(96, 60), T(0, 0, 0, 0, 0, 0, r), '#fff1f6', 6);
      const sc = ['#ff9cc8', '#8fe3c0', '#8a5a3a', '#fff3a0', '#c9a8ff'];
      for (const n of free(p, 14, 16, 170, 9)) { const s = 2 + R() * 2.5; b.add(G.sphere(22, 14), X(onS(n, r, s * .35), T(0, 0, 0, 0, 0, 0, s, s * .85, s)), sc[Math.floor(R() * 5)], 6); solid(n, s * .95); }
      for (let k = 0; k < 320; k++) { const n = dirAt(4 + R() * 174, R() * 360); b.add(G.capsule(.12, .5, 5), X(onS(n, r, .08), X(T(0, 0, 0, 0, R() * TAU, 0), T(0, 0, 0, Math.PI / 2))), ['#ff5fa8', '#38d6ff', '#ffd21f', '#4fdc6a'][k % 4], 5); }
      // Sundae Mountain on the far side
      const top = dirAt(150, 30); p.used.push(top); p.sundae = top;
      b.add(G.cyl(6, 2, 7, 28), onS(top, r, 3.4), '#d99a4a', 6);
      [[8.5, 3.4, '#ff9cc8'], [12.5, 2.9, '#8fe3c0'], [15.5, 2.4, '#8a5a3a']].forEach(([h, sc2, c], i) => b.add(G.sphere(24, 16), X(onS(top, r, h, i), T(0, 0, 0, 0, 0, 0, sc2)), c, 6));
      b.add(G.sphere(16, 10), X(onS(top, r, 18.2), T(0, 0, 0, 0, 0, 0, .9)), '#e8202a', 5);
      p.solids.push({ c: wp(p, top, 4), r: 6.5 });
      for (const a of [0, 120, 240]) { const n = V.norm(add(top, mul(V.norm(V.cross(top, dirAt(90, a))), .17))); b.add(G.cyl(1.4, 1.4, 1.2, 20), onS(n, r, .6), '#ffe8f2', 6); bouncer(n, 1.5, 31, 'mallow'); p.sundaeB = p.sundaeB || n; }
      for (const n of free(p, 5, 16, 140, 12)) { b.add(G.cyl(1.4, 1.4, 1.2, 20), onS(n, r, .6), '#ffe8f2', 6); bouncer(n, 1.5, 22, 'mallow'); }
    } else if (p.id === 'pirate') {
      b.add(G.sphere(110, 70), T(0, 0, 0, 0, 0, 0, r), '#f2d08a', 8);
      for (const n of free(p, 9, 20, 172, 16)) { const s2 = 7 + R() * 6; b.add(G.disc(28), X(onS(n, r, .03), T(0, 0, 0, 0, R() * 6, 0, s2, 1, s2 * .7)), '#3fb6e8', 5); b.add(G.disc(28), X(onS(n, r, .015), T(0, 0, 0, 0, 0, 0, s2 * 1.12, 1, s2 * .8)), '#bff0ff', 5); }
      for (const n of free(p, 30, 14, 174, 7)) { PALM(b, n, r, 4 + R() * 3, R); solid(n, .7); }
      for (const n of free(p, 2, 30, 150, 20)) { const m = onS(n, r, 0, R() * 6); b.add(G.rbox(4, 2.2, 10, .8), X(m, T(0, .8, 0, 0, 0, .35)), '#7a4a2a', 6); b.add(G.cyl(.25, .25, 8, 8), X(m, T(0, 4.5, 1, 0, 0, .35)), '#5a3a2a', 6); b.add(G.rbox(.1, 4, 3.5, .05), X(m, T(.6, 5.5, 1, 0, 0, .35)), '#fff6e8', 6); solid(n, 4.5); }
      const skull = free(p, 1, 60, 100, 20)[0]; p.skull = skull; const sm = onS(skull, r, 4);
      b.add(G.sphere(28, 18), X(sm, T(0, 0, 0, 0, 0, 0, 6, 5.5, 5.5)), '#9a96a6', 8); for (const s2 of [-1, 1]) b.add(G.sphere(16, 10), X(sm, T(s2 * 2.2, 1, 4.6, 0, 0, 0, 1.4, 1.6, 1)), '#2a2440', 6); b.add(G.sphere(12, 8), X(sm, T(0, -1, 5.1, 0, 0, 0, .7, .6, .5)), '#2a2440', 6);
      p.solids.push({ c: wp(p, skull, 4), r: 6.2 });
    } else if (p.id === 'toy') {
      for (let k = 0; k < 72; k++) p.used.push(dirAt(90, k * 5));
      b.add(G.sphere(110, 70), T(0, 0, 0, 0, 0, 0, r), '#9fd8ff', 8);
      const bc = ['#ff4a4a', '#ffd21f', '#4fdc6a', '#38b6ff', '#b46bff', '#ff9a2a'];
      for (const n of free(p, 22, 14, 172, 8)) { const s2 = 1.6 + R() * 1.6, h = 1 + Math.floor(R() * 3); for (let k = 0; k < h; k++) b.add(G.rbox(1, 1, 1, .12), X(onS(n, r, s2 * (k + .5), R() * .4), T(0, 0, 0, 0, 0, 0, s2)), bc[Math.floor(R() * 6)], 5); solid(n, s2 * .75); }
      b.add(G.torus(r + .05, .35, 0, TAU, 220, 6), T(0, 0, 0, Math.PI / 2), '#8a5a3a', 6);
      for (let k = 0; k < 140; k++) { const n = dirAt(90, k / 140 * 360); b.add(G.rbox(.25, .1, 2.2, .03), basis(mul(n, r + .03), n, [0, 1, 0]), '#5a3a2a', 6); }
      for (const n of free(p, 6, 18, 165, 12)) { prop(springM, onS(n, r, 0)); bouncer(n, 1.3, 27, 'spring'); }
      for (const n of free(p, 5, 18, 165, 10)) { p.anim.push({ k: 'top', n, ph: R() * 6 }); solid(n, 1.4); }
      for (const n of free(p, 10, 14, 172, 5)) b.add(G.cyl(.6, .6, .1, 16), onS(n, r, .05), bc[Math.floor(R() * 6)], 5);
      p.train = true;
    } else if (p.id === 'rainbow') {
      b.add(G.sphere(120, 76), T(0, 0, 0, 0, 0, 0, r), '#e6d8ff', 8);
      const rc = ['#ff4a4a', '#ff9a2a', '#ffd21f', '#4fdc6a', '#38b6ff', '#5a5aff', '#b46bff'];
      for (const n of free(p, 13, 14, 170, 14)) { const m = onS(n, r, -1, R() * 6); rc.forEach((c, i) => b.add(G.torus(9 - i * .7, .35, 0, Math.PI, 40, 6), X(m, T(0, 0, 0, 0, 0, 0)), c, 6)); }
      for (const n of free(p, 34, 12, 172, 6)) { const c = rc[Math.floor(R() * 7)], m = onS(n, r, 0, R() * 6); for (let k = 0; k < 3; k++) b.add(G.cyl(.5, 0, 2 + k * .8, 6), X(m, T((k - 1) * .6, 1 + k * .4, (k % 2) * .4, 0, 0, (k - 1) * .3)), c, 5); solid(n, 1.1); }
      for (let k = 0; k < 500; k++) { const n = dirAt(4 + R() * 174, R() * 360); b.add(G.sphere(6, 4), X(onS(n, r, .05), T(0, 0, 0, 0, 0, 0, .18, .08, .18)), rc[k % 7], 4); }
      for (const n of free(p, 12, 12, 170, 10)) { prop(cloudM, onS(n, r, -.2)); bouncer(n, 2, 26, 'cloud'); }
      for (let k = 0; k < 16; k++) p.anim.push({ k: 'float', n: dirAt(10 + R() * 160, R() * 360), ph: R() * 6, c: k % 7 });
    } else {
      b.add(G.sphere(96, 60), T(0, 0, 0, 0, 0, 0, r), '#7cc35a', 8);
      for (const n of free(p, 26, 14, 172, 7)) { PALM(b, n, r, 4 + R() * 3, R); solid(n, .7); }
      for (const n of free(p, 12, 14, 172, 6)) rocky(b, n, r, 1.2 + R() * 2, '#8a7a6a');
      for (const n of free(p, 4, 25, 160, 18)) { const m = onS(n, r, 0, R() * 6); // long-neck dino statues
        b.add(G.sphere(22, 14), X(m, T(0, 4, 0, 0, 0, 0, 3.2, 2.2, 2)), '#6aa0d8', 6); b.add(G.cyl(.9, .6, 7, 12), X(m, T(2.5, 7.5, 0, 0, 0, -.6)), '#6aa0d8', 6);
        b.add(G.sphere(16, 10), X(m, T(5, 10.5, 0, 0, 0, 0, 1.2, .8, .8)), '#6aa0d8', 6); for (const s of [-1, 1]) for (const z of [-1, 1]) b.add(G.cyl(.6, .6, 3, 10), X(m, T(s * 1.8, 1.5, z * 1.1)), '#5a8cc0', 6);
        solid(n, 3.4); }
      for (let k = 0; k < 18; k++) { const n = dirAt(10 + R() * 165, R() * 360); b.add(G.disc(12), X(onS(n, r, .03, R() * 6), T(0, 0, 0, 0, 0, 0, .9, 1, 1.3)), '#5a9a3a', 6); }
    }
  });
  if (p.id === 'pirate') { // a cannon that aims at the sky near Skull Rock
    const cn = dirAt(30, 0); const to = V.norm(V.sub(wp(p, p.skull), wp(p, cn))), dir = V.norm(V.sub(to, mul(cn, V.dot(to, cn))));
    p.props.push({ mesh: cannonM, m: X(T(...p.pos), basis(mul(cn, r), cn, dir)) }); p.bounce.push({ n: cn, c: wp(p, cn), r: 1.6, pow: 25, kind: 'cannon', dir, t: 9 });
    const apexD = 17 * (25 / 24), an = V.norm(add(cn, mul(dir, apexD / r))); p.cannonItem = { n: an, h: 12 };
    p.xMarks = free(p, 3, 95, 172, 14); for (const n of p.xMarks) p.props.push({ mesh: xM, m: X(T(...p.pos), onS(n, r, 0)) });
  }
  p.padPos = add(p.pos, [0, r + .25, 0]);
  p.charPos = wp(p, RES_N);
  p.pumpPos = wp(p, PUMP_N);
  // a secret golden sticker somewhere far away
  p.secret = free(p, 1, 120, 175, 6)[0];
  // mission items
  p.quests = (QUESTS[p.id] || []).map((q, qi) => {
    const Q = { ...q, qi, items: [] };
    if (q.type === 'collect' || q.type === 'find' || q.type === 'visit') {
      const ns = q.cannon ? [p.cannonItem.n] : q.mesh === 'chest' && p.xMarks ? p.xMarks : q.high ? (p.sundaeB ? [p.sundaeB] : p.bounce.map(b => b.n)) : q.type === 'visit' ? free(p, q.need, 15, 75, 8) : free(p, q.need, q.far ? 90 : 18, q.far ? 176 : 160, 6);
      for (let i = 0; i < q.need; i++) { const n = ns[i % ns.length], hi = q.high ? (p.sundaeB ? 13 : 7 + (i % 3) * 2.5) : (q.mesh === 'bubble' ? 1.3 + (i % 3) * .9 : 0);
        Q.items.push({ n, h: q.cannon ? p.cannonItem.h : hi, got: false, col: q.rainbow ? i : null }); }
    }
    return Q;
  });
}
