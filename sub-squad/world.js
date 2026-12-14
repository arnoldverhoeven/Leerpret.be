'use strict';
/* Reef worlds: little round islands floating in the deep sea, big enough to walk around on. */
const SUN = V.norm([.45, .8, .4]);
const PL = [
  { id: 'cheese', name: 'Sunny Shallows', pos: [0, 0, 0], r: 42, free: true, who: 'moo', grav: .7, deep: 0 },
  { id: 'jelly', name: 'Kelp Forest', pos: [340, 60, -330], r: 46, free: true, who: 'gloop', grav: .9, deep: .15 },
  { id: 'fizz', name: 'Coral Castle', pos: [-350, 95, -270], r: 40, free: true, who: 'fizz', grav: .9, deep: .1 },
  { id: 'disco', name: 'Jelly Lagoon', pos: [-780, -40, -580], r: 50, free: false, who: 'dave', grav: .9, deep: .55 },
  { id: 'volcano', name: 'Volcano Vents', pos: [720, -60, -820], r: 52, free: false, who: 'harry', grav: 1, deep: .65 },
  { id: 'icecream', name: 'Frosty Fjord', pos: [60, 170, -1040], r: 48, free: false, who: 'penny', grav: .9, slippy: true, deep: .25 },
  { id: 'dino', name: 'Treasure Trench', pos: [-400, -140, -1220], r: 55, free: false, who: 'terry', grav: 1, deep: .9 },
  { id: 'pirate', name: 'Shipwreck Bay', pos: [560, 120, -1560], r: 64, free: false, who: 'squawk', grav: 1, deep: .35 },
  { id: 'toy', name: 'Lost City', pos: [-720, 60, -1820], r: 72, free: false, who: 'teddy', grav: .95, deep: .6 },
  { id: 'rainbow', name: 'Rainbow Reef', pos: [90, -80, -2250], r: 84, free: false, who: 'bubbles', grav: .8, deep: .75 }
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

/* ---------- missions: each reef has three or more, plus an air station and a secret sticker ---------- */
// types: collect (pick things up, then bring them back), find (one special thing), visit (talk to little ones),
//        tiles (step on numbers in the right order)
const QUESTS = {
  cheese: [
    { title: 'Shell collection', icon: '🐚', type: 'collect', mesh: 'shell', need: 8, text: n => `Find pretty shells for Puff (${n}/8)`,
      intro: 'I collect shells! Can you find 8 pretty shells for my collection?',
      ask() { const k = R_(2, 5); return { q: `You found 8 shells. Puff gives ${k} to his friend. How many are left?`, a: 8 - k, step: 1 }; } },
    { title: 'Clownfish school', icon: '🐠', type: 'visit', mesh: 'clown', need: 4, text: n => `Help the little clownfish count (${n}/4)`,
      intro: 'The little clownfish are learning to count. Swim over and help all 4!',
      ask() { const a = R_(2, 9), b = R_(1, 6); return { q: `Blub! I see ${a} fish and ${b} more swim by. How many fish is that?`, a: a + b, step: 1 }; } },
    { title: 'Where is Puffle?', icon: '🐡', type: 'find', mesh: 'calf', need: 1, far: true, text: () => 'Find Puffle, Puff\'s little brother',
      intro: 'Oh no! My little brother Puffle swam off to the other side of the reef. Can you find him?',
      ask() { const s = R_(1, 8), d = R_(2, 3); return { q: `Puffle swam off at ${s} o'clock. You found him ${d} hours later. What time was it?`, a: s + d, step: 1, fmt: v => v + ' o\'clock' }; } }
  ],
  jelly: [
    { title: 'Odd socks', icon: '🧦', type: 'collect', mesh: 'sock', need: 8, text: n => `Find Sir Socktopus' socks (${n}/8)`,
      intro: 'Eight legs, and all my socks are gone! Find all 8, there\'s a good chap.',
      ask() { const k = R_(2, 6); return { q: `Sir Socktopus has 8 legs. ${k} legs already wear a sock. How many legs still need one?`, a: 8 - k, step: 1 }; } },
    { title: 'Lost yarn', icon: '🧶', type: 'collect', mesh: 'yarn', need: 3, far: true, text: n => `Find the lost balls of yarn (${n}/3)`,
      intro: 'I knit my own socks, you know. But my 3 balls of yarn rolled away into the kelp!',
      ask() { const k = R_(2, 5); return { q: `Each ball of yarn makes ${k} socks. You found 3 balls. How many socks can he knit?`, a: 3 * k, step: k }; } },
    { title: 'Starfish bounce', icon: '⭐', type: 'collect', mesh: 'jstar', need: 5, high: true, text: n => `Bounce on the sponges to grab the starfish (${n}/5)`,
      intro: 'See the starfish floating up high? Bounce on my sponges to grab all 5!',
      ask() { return { q: 'A starfish has 5 arms. You found 5 starfish. How many arms is that?', a: 25, step: 5 }; } }
  ],
  fizz: [
    { title: 'Bubble trouble', icon: '🫧', type: 'collect', mesh: 'bubble', need: 10, text: n => `Pop the runaway bubbles (${n}/10). Jump to reach!`,
      intro: 'Snip snap! The bubble vents went wild! Pop 10 bubbles before they float away. Jump to reach them!',
      ask() { const k = R_(2, 6); return { q: `You popped 10 bubbles. ${k} of them were big. How many were small?`, a: 10 - k, step: 1 }; } },
    { title: 'The lost crown', icon: '👑', type: 'find', mesh: 'crown', need: 1, far: true, text: () => 'Find King Carl\'s spare crown',
      intro: 'A king without a crown? Unthinkable! I left my spare crown on the far side of the castle.',
      ask() { const d = R_(2, 5) * 10; return { q: `The crown was ${d} metres away. You swam there and back. How many metres did you swim?`, a: d * 2, step: 10, fmt: v => v + ' m' }; } },
    { title: 'Golden shells', icon: '✨', type: 'collect', mesh: 'goldshell', need: 3, high: true, text: n => `Ride the bubble vents up to the golden shells (${n}/3)`,
      intro: 'Swim into a bubble vent and it shoots you up! Grab the 3 golden shells floating up high.',
      ask() { const k = R_(2, 5); return { q: `Carl shares ${3 * k} gold coins fairly between 3 crabs. How many coins does each crab get?`, a: k, step: 1 }; } }
  ],
  disco: [
    { title: 'Dance by twos', icon: '🪼', type: 'tiles', seq: [2, 4, 6, 8, 10], decoy: [3, 5, 7, 9], text: n => `Dance on the glowing tiles: count by 2! (${n}/5)`,
      intro: 'Let\'s dance! Step on the glowing tiles counting by twos: 2, 4, 6... Wiggle!' },
    { title: 'Music shells', icon: '🐚', type: 'collect', mesh: 'conch', need: 6, text: n => `Find Jill's music shells (${n}/6)`,
      intro: 'Oh no, the music stopped! My 6 music shells drifted all over the lagoon.',
      ask() { return { q: 'Jill has 6 music shells. Each shell plays 2 songs. How many songs?', a: 12, step: 2 }; } },
    { title: 'Dance by fives', icon: '💃', type: 'tiles', seq: [5, 10, 15, 20, 25], decoy: [6, 12, 14, 21], text: n => `Dance on the tiles: count by 5! (${n}/5)`,
      intro: 'Now the big moves! Count by fives: 5, 10, 15...' }
  ],
  volcano: [
    { title: 'Turtle eggs', icon: '🥚', type: 'collect', mesh: 'egg', need: 3, far: true, text: n => `Find Grandpa Shelly's turtle eggs (${n}/3)`,
      intro: 'Ah... ah... CHOO! Oh dear, I sneezed and my 3 turtle eggs rolled away! Please find them.',
      ask() { return { q: 'Each egg hatches 2 baby turtles. You found 3 eggs. How many baby turtles?', a: 6, step: 2 }; } },
    { title: 'Warm pearls', icon: '🔮', type: 'collect', mesh: 'fire', need: 5, high: true, text: n => `Ride the warm vents up to the glowing pearls (${n}/5)`,
      intro: 'Swim into a warm vent to float up high and grab 5 glowing pearls!',
      ask() { const k = R_(1, 2); return { q: `You have 5 pearls. Grandpa sneezes and ${k} roll${k > 1 ? '' : 's'} away. How many are left?`, a: 5 - k, step: 1 }; } },
    { title: 'Turtle school', icon: '🐢', type: 'visit', mesh: 'babydragon', need: 3, text: n => `Help the baby turtles with their homework (${n}/3)`,
      intro: 'My grandchildren have math homework. Can you help all 3?',
      ask() { const t = R_(3, 9), a = R_(2, 6); return { q: `Blub! What is ${a} × ${t}?`, a: a * t, step: t }; } }
  ],
  icecream: [
    { title: 'Ice crystals', icon: '❄️', type: 'collect', mesh: 'scoop', need: 10, text: n => `Collect ice crystals for Nora's palace (${n}/10)`,
      intro: 'My ice palace needs 10 ice crystals! Slide around and collect them!',
      ask() { return { q: 'Nora builds 5 towers with 2 crystals each. How many crystals?', a: 10, step: 2 }; } },
    { title: 'Seal pups', icon: '🦭', type: 'visit', mesh: 'chick', need: 4, text: n => `Help the seal pups count snowflakes (${n}/4)`,
      intro: 'The seal pups are counting snowflakes. Help all 4 of them!',
      ask() { const a = R_(10, 40), b = R_(2, 9); return { q: `Arf! I counted ${a} snowflakes and ${b} more fell. How many now?`, a: a + b, step: 1 }; } },
    { title: 'The giant pearl', icon: '🫧', type: 'find', mesh: 'cherry', need: 1, high: true, far: true, text: () => 'Get the giant pearl from the top of the iceberg',
      intro: 'A giant pearl rolled to the top of the iceberg! Bounce on the snow cushions to get up there.',
      ask() { return { q: 'The iceberg has 3 layers. Each layer is 10 metres tall. How tall is the iceberg?', a: 30, step: 10, fmt: v => v + ' m' }; } }
  ],
  dino: [
    { title: 'Lost teeth', icon: '🦷', type: 'collect', mesh: 'bone', need: 5, text: n => `Find Norman's lost teeth (${n}/5)`,
      intro: 'Eek! I got scared of my own shadow and lost 5 teeth! Can you find them? Don\'t worry, sharks grow new ones.',
      ask() { return { q: 'Norman needs 9 teeth for his best smile. You found 5. How many more does he need?', a: 4, step: 1 }; } },
    { title: 'Seaweed snacks', icon: '🌿', type: 'collect', mesh: 'leaf', need: 8, text: n => `Collect seaweed snacks for the baby sharks (${n}/8)`,
      intro: 'The baby sharks are hungry! They only eat seaweed. Well, mostly. Collect 8 snacks.',
      ask() { return { q: '4 baby sharks each eat 2 seaweed snacks. How many snacks do they eat?', a: 8, step: 2 }; } },
    { title: 'The mermaid\'s purse', icon: '👛', type: 'find', mesh: 'purse', need: 1, far: true, text: () => 'Find the mermaid\'s purse (a shark egg!)',
      intro: 'Somewhere in the trench is a mermaid\'s purse. That\'s a shark egg! Find it before it hatches!',
      ask() { const s = R_(1, 9), d = R_(1, 3); return { q: `The egg hatches at ${s + d} o'clock. It is ${s} o'clock now. How many hours to wait?`, a: d, step: 1, fmt: v => v + (v === 1 ? ' hour' : ' hours') }; } }
  ],
  pirate: [
    { title: 'Pieces of eight', icon: '🪙', type: 'collect', mesh: 'coin', need: 12, text: n => `Collect gold coins for the Captain (${n}/12)`,
      intro: 'Squawk! My gold coins sank all over the sea floor! Find 12 of them! 12 of them!',
      ask() { const k = R_(4, 9); return { q: `Captain Squawk has 12 coins and finds ${k} more. How many coins now?`, a: 12 + k, step: 1 }; } },
    { title: 'X marks the spot', icon: '❌', type: 'collect', mesh: 'chest', need: 3, far: true, text: n => `Dig up the treasure chests at the red X marks (${n}/3)`,
      intro: 'Arrr! There are 3 treasure chests buried under the red X marks. Dig them up! Dig them up!',
      ask() { return { q: 'There are 15 gold bars in the chests. 3 pirates share them fairly. How many bars does each pirate get?', a: 5, step: 1 }; } },
    { title: 'Cannonball ride', icon: '💥', type: 'collect', mesh: 'gem', need: 1, cannon: true, text: () => 'Jump in the cannon and grab the ruby up high!',
      intro: 'See that old cannon? Hop in and BOOM! Grab the ruby floating up high! Up high!',
      ask() { const a = R_(3, 6) * 10, b = R_(1, 4) * 5; return { q: `The cannon shot you ${a} metres up. Then you swam ${b} metres higher. How high was that?`, a: a + b, step: 5, fmt: v => v + ' m' }; } },
    { title: 'Parrot school', icon: '🦜', type: 'visit', mesh: 'parrot', need: 3, text: n => `Help the little parrots with their sums (${n}/3)`,
      intro: 'My little parrots are learning to count. Help all 3! Help all 3!',
      ask() { const a = R_(12, 45), b = R_(10, 30); return { q: `Squawk! What is ${a} + ${b}? ${a} + ${b}?`, a: a + b, step: 1 }; } },
    { title: 'The secret map', icon: '🗺️', type: 'collect', mesh: 'map', need: 4, far: true, text: n => `Find the 4 pieces of the secret map (${n}/4)`,
      intro: 'The current tore my treasure map into 4 pieces! Find them all and the map is yours!',
      ask() { return { q: 'The map has 4 pieces. Each piece shows 2 islands. How many islands?', a: 8, step: 2 }; } }
  ],
  toy: [
    { title: 'Mosaic tiles', icon: '🧱', type: 'collect', mesh: 'block', need: 10, text: n => `Bring back the mosaic tiles for the city wall (${n}/10)`,
      intro: 'Ten-HUT! The city wall is missing 10 mosaic tiles. Bring them back, young diver!',
      ask() { const k = R_(2, 5); return { q: `The wall gets 10 tiles. ${k} fall off again. How many are still on the wall?`, a: 10 - k, step: 1 }; } },
    { title: 'Rubber ducks', icon: '🦆', type: 'collect', mesh: 'duck', need: 4, far: true, text: n => `Find the sunken rubber ducks (${n}/4)`,
      intro: 'Someone dropped 4 rubber ducks from a boat and they sank into the Lost City! Find them!',
      ask() { return { q: 'Each duck says QUACK 3 times. You found 4 ducks. How many quacks?', a: 12, step: 3 }; } },
    { title: 'All aboard!', icon: '🚋', type: 'ride', need: 1, text: () => 'Hop on the Bubble Express and ride all the way around the city!',
      intro: 'Toot toot! Jump on the Bubble Express and ride all the way around the Lost City!',
      ask() { return { q: 'The tram has 3 wagons. Each wagon has 4 seats. How many seats?', a: 12, step: 4 }; } },
    { title: 'Big bubbles', icon: '🫧', type: 'collect', mesh: 'balloon', need: 6, high: true, text: n => `Bounce on the springs and pop the big bubbles (${n}/6)`,
      intro: 'Big bubbles are stuck up high! Use the springs to bounce up and pop all 6!',
      ask() { const k = R_(1, 3); return { q: `There were 6 bubbles. You popped them all, but a vent blew ${k} new ones. How many bubbles now?`, a: k, step: 1 }; } },
    { title: 'Guard duty', icon: '🐴', type: 'visit', mesh: 'soldier', need: 4, text: n => `Help the seahorse guards count their steps (${n}/4)`,
      intro: 'My seahorse guards are practising their marching. Help all 4 count their steps!',
      ask() { const t = R_(2, 10), a = R_(2, 10); return { q: `Left, right! We march ${a} rows of ${t} steps. How many steps?`, a: a * t, step: t }; } }
  ],
  rainbow: [
    { title: 'Seven colours', icon: '💎', type: 'collect', mesh: 'gem', need: 7, rainbow: true, text: n => `Collect all 7 rainbow crystals (${n}/7)`,
      intro: 'My reef lost its colours! Find all 7 crystals: red, orange, yellow, green, blue, indigo and violet!',
      ask() { return { q: 'A rainbow has 7 colours. You see 3 rainbows. How many colours is that?', a: 21, step: 7 }; } },
    { title: 'Bubble rings', icon: '⭕', type: 'collect', mesh: 'ring', need: 6, high: true, text: n => `Bounce on the sponges and swim through the rings (${n}/6)`,
      intro: 'Bounce on my soft sponges and swim through all 6 golden bubble rings! Wheee!',
      ask() { return { q: 'You swam through 6 rings. Each ring gives 5 points. How many points?', a: 30, step: 5 }; } },
    { title: 'Lantern lights', icon: '✨', type: 'visit', mesh: 'bug', need: 4, text: n => `Help the lanternfish light up (${n}/4)`,
      intro: 'The lanternfish can\'t glow until they solve their sums! Help all 4!',
      ask() { const t = R_(3, 9), a = R_(3, 9); return { q: `Blink blink! ${a} × ${t} = ?`, a: a * t, step: t }; } },
    { title: 'Baby Bubbles', icon: '🐋', type: 'find', mesh: 'babywhale', need: 1, far: true, text: () => 'Find Baby Bubbles somewhere on Rainbow Reef',
      intro: 'My baby went exploring and hasn\'t come back! Can you find Baby Bubbles?',
      ask() { const s = R_(1, 6), d = R_(2, 4); return { q: `Baby Bubbles swam off at ${s} o'clock and you found her at ${s + d} o'clock. How many hours was she gone?`, a: d, step: 1, fmt: v => v + ' hours' }; } },
    { title: 'The Grand Reef Race', icon: '🏁', type: 'race', need: 10, time: 75, text: n => `Grab all 10 stars before the time runs out! (${n}/10)`,
      intro: 'Time for the Grand Reef Race! Grab 10 stars as fast as you can. Talk to me when you\'re ready!' }
  ]
};

/* ---------- building each reef ---------- */
const rocky = (b, n, r, s, col, sink = .3) => b.add(rockGeo(n[0] * 9), X(onS(n, r, s * (1 - sink) * .8), T(0, 0, 0, 0, 0, 0, s, s * .8, s)), col, 8);
// sea grass: a clump of thin blades that sway in the current (material 3 waves in the shader)
const GRASS = (b, n, r, R, col, h = 1.4) => { const m = onS(n, r, 0, R() * 6); for (let k = 0; k < 6; k++) { const a = k * 2.4, l = h * (.6 + R() * .7);
  b.add(G.capsule(.07, l, 5), X(m, T(Math.cos(a) * .25, l / 2, Math.sin(a) * .25, Math.sin(a) * .25, 0, Math.cos(a) * .25)), col, 3); } };
// tall kelp: a stack of stalks with leaves
const KELP = (b, n, r, h, R, col = '#4f9a2a') => { const m = onS(n, r, 0, R() * 6), segs = Math.round(h / 2);
  for (let k = 0; k < segs; k++) { const x = Math.sin(k * .9 + R()) * .35, z = Math.cos(k * .7) * .25; b.add(G.capsule(.16, 2.2, 6), X(m, T(x, 1.1 + k * 2.05, z, .06, 0, -.06)), col, 3);
    b.add(G.sphere(10, 6), X(m, T(x + .55, 1.6 + k * 2.05, z, 0, k, .7, .7, .08, .28)), '#6fbf3a', 3); b.add(G.sphere(10, 6), X(m, T(x - .55, 2.2 + k * 2.05, z, 0, -k, -.7, .7, .08, .28)), '#6fbf3a', 3); }
  b.add(G.sphere(10, 6), X(m, T(0, segs * 2.05 + .9, 0, 0, 0, 0, .3, .55, .3)), '#8fe06a', 3); };
// branching coral
const CORAL = (b, n, r, R, col, s = 1) => { const m = onS(n, r, 0, R() * 6);
  for (let k = 0; k < 5; k++) { const a = k * 1.26 + R(), t = .35 + R() * .3, l = (1 + R()) * s; b.add(G.capsule(.16 * s, l, 7), X(m, T(Math.cos(a) * Math.sin(t) * l / 2, Math.cos(t) * l / 2, Math.sin(a) * Math.sin(t) * l / 2, Math.sin(a) * t, 0, -Math.cos(a) * t)), col, 6);
    b.add(G.sphere(10, 6), X(m, T(Math.cos(a) * Math.sin(t) * l, Math.cos(t) * l, Math.sin(a) * Math.sin(t) * l, 0, 0, 0, .22 * s)), col, 6); } };
const brain = (b, n, r, s, col) => b.add(G.sphere(22, 14), X(onS(n, r, s * .45), T(0, 0, 0, 0, 0, 0, s, s * .8, s)), col, 8);
const CORALC = ['#ff6a8a', '#ff9a4a', '#b46bff', '#ffd21f', '#38d6ff', '#ff5fa8', '#4fdc6a'];

for (const p of PL) {
  const r = p.r; p.rr = seeded(p.r * 977 + p.pos[0]); p.used = [RES_N, PUMP_N, START_N, dirAt(0, 0)];
  p.solids = []; p.bounce = []; p.hot = []; p.anim = []; p.tiles = []; p.props = [];
  const prop = (mesh, m, o) => p.props.push({ mesh, m: X(T(...p.pos), m), o });
  const solid = (n, rad, h = 0) => p.solids.push({ c: wp(p, n, h), r: rad });
  const bouncer = (n, rad, pow, kind) => p.bounce.push({ n, c: wp(p, n), r: rad, pow, kind, t: 9 });
  p.mesh = mk(b => {
    // docking pad + air station
    b.add(G.cyl(3, 3.3, .5, 32), T(0, r + .02, 0), '#58628a', 5);
    b.add(G.torus(2.5, .12, 0, TAU, 32, 6), T(0, r + .28, 0, Math.PI / 2), '#ffd21f', 4);
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; b.add(G.sphere(10, 6), T(Math.cos(a) * 2.95, r + .3, Math.sin(a) * 2.95, 0, 0, 0, .13), '#38d6ff', 4); }
    prop(airM, onS(PUMP_N, r, 0, 2.2));
    solid(PUMP_N, 1.2);
    const R = p.rr;
    if (p.id === 'cheese') { // Sunny Shallows: golden sand, sea grass, starfish and little corals
      b.add(G.sphere(96, 60), T(0, 0, 0, 0, 0, 0, r), '#f0d79a', 8);
      for (const n of free(p, 60, 8, 178, 3)) { const s = 1.5 + R() * 3; b.add(G.disc(24), X(onS(n, r, .02), T(0, 0, 0, 0, R() * 6, 0, s * 1.3, 1, s * .7)), '#f8e6b4', 8); }
      for (const n of free(p, 40, 10, 176, 3)) GRASS(b, n, r, R, R() < .5 ? '#5aa83a' : '#7cc44a', 1.2 + R());
      for (let k = 0; k < 26; k++) { const n = dirAt(10 + R() * 166, R() * 360); b.add(starGeo(1, .38, .18), X(onS(n, r, .12, R() * 6), T(0, 0, 0, Math.PI / 2, 0, 0, .45 + R() * .3)), ['#ff7a3a', '#ff5fa8', '#b46bff', '#ffb02e'][k % 4], 6); }
      for (const n of free(p, 12, 18, 170, 8)) { const s = 1.4 + R() * 1.6; brain(b, n, r, s, ['#ff8a6a', '#ffb07a', '#e87aa8'][Math.floor(R() * 3)]); solid(n, s * .95); }
      for (const n of free(p, 14, 14, 172, 6)) { CORAL(b, n, r, R, CORALC[Math.floor(R() * 7)], 1 + R() * .5); solid(n, .9); }
      for (const n of free(p, 4, 30, 160, 14)) { prop(diveFlagM, onS(n, r, 0, R() * 6)); solid(n, .3); }
    } else if (p.id === 'jelly') { // Kelp Forest: tall swaying kelp, sponges to bounce on
      b.add(G.sphere(96, 60), T(0, 0, 0, 0, 0, 0, r), '#7a8a56', 8);
      for (const n of free(p, 30, 12, 172, 6)) { KELP(b, n, r, 8 + R() * 10, R, R() < .5 ? '#4f9a2a' : '#5aa83a'); solid(n, .7); }
      for (const n of free(p, 14, 14, 172, 6)) rocky(b, n, r, 1.2 + R() * 1.8, '#6a7a6a');
      for (const n of free(p, 46, 6, 176, 3)) GRASS(b, n, r, R, '#3f8a2a', 1 + R() * 1.2);
      for (let k = 0; k < 90; k++) { const n = dirAt(4 + R() * 174, R() * 360); b.add(G.sphere(8, 5), X(onS(n, r, .05), T(0, 0, 0, 0, 0, 0, .25 + R() * .3, .12, .25 + R() * .3)), ['#a89a7a', '#8a8a72', '#c8b896'][k % 3], 6); }
      for (const n of free(p, 7, 18, 165, 12)) { prop(spongeM, onS(n, r, 0)); bouncer(n, 2.3, 24, 'jelly'); }
    } else if (p.id === 'fizz') { // Coral Castle: pink coral towers, brain corals and bubble vents
      b.add(G.sphere(96, 60), T(0, 0, 0, 0, 0, 0, r), '#f6c89a', 8);
      for (const n of free(p, 7, 18, 165, 10)) { const m = onS(n, r, 0, R() * 6), h = 5 + Math.floor(R() * 4);
        for (let k = 0; k < h; k++) b.add(G.cyl(1.25, 1.2, 1.05, 16), X(m, T(0, .5 + k, 0)), k % 2 ? '#ff6a8a' : '#ffb0c0', 6);
        for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; b.add(G.rbox(.45, .5, .45, .08), X(m, T(Math.cos(a) * 1.1, h + .25, Math.sin(a) * 1.1)), '#ff6a8a', 6); }
        b.add(G.cyl(1.0, 0, 1.6, 16), X(m, T(0, h + 1.2, 0)), '#ffd21f', 5); b.add(G.rbox(.7, 1, .1, .2), X(m, T(0, .6, 1.2)), '#7a3a4a', 6); solid(n, 1.5); }
      for (const n of free(p, 12, 14, 170, 7)) { const s = 1.4 + R() * 1.4; brain(b, n, r, s, ['#ff9a6a', '#e87aa8', '#b46bff'][Math.floor(R() * 3)]); solid(n, s); }
      for (const n of free(p, 22, 14, 172, 5)) { CORAL(b, n, r, R, CORALC[Math.floor(R() * 7)], 1 + R() * .6); solid(n, .9); }
      for (const n of free(p, 30, 8, 176, 3)) GRASS(b, n, r, R, '#6ab04a', 1);
      for (const n of free(p, 6, 16, 165, 10)) { prop(geyserM, onS(n, r, 0)); bouncer(n, 1.6, 30, 'geyser'); }
      for (let k = 0; k < 22; k++) p.anim.push({ k: 'bub', n: dirAt(8 + R() * 170, R() * 360), ph: R() });
    } else if (p.id === 'disco') { // Jelly Lagoon: deep blue, glowing plankton, giant clams
      b.add(G.sphere(96, 60), T(0, 0, 0, 0, 0, 0, r), '#26346e', 8);
      const cols = ['#ff5fa8', '#38d6ff', '#ffd21f', '#b46bff', '#4fdc6a', '#8ff0ff'];
      for (let k = 0; k < 340; k++) { const n = dirAt(26 + R() * 152, R() * 360); b.add(G.sphere(8, 5), X(onS(n, r, .05), T(0, 0, 0, 0, 0, 0, .18 + R() * .15, .1, .18 + R() * .15)), cols[Math.floor(R() * 6)], 4); }
      for (const n of free(p, 6, 24, 165, 12)) { prop(clamM, onS(n, r, 0, R() * 6)); solid(n, 1.4); const m = V.norm(add(n, mul(V.norm(V.cross(n, [0, 1, 0])), .06))); bouncer(m, 1.4, 22, 'bass'); p.anim.push({ k: 'spk', n }); }
      for (const n of free(p, 14, 20, 170, 8)) { prop(anemoneM, onS(n, r, 0, R() * 6), { tint: [1, .8 + R() * .4, 1.2] }); solid(n, .8); }
      for (const n of free(p, 30, 10, 176, 4)) GRASS(b, n, r, R, '#3a7a8a', 1.3);
      const n0 = dirAt(19, 100), e1 = V.norm(V.cross(n0, [0, 1, 0])), e2 = V.cross(e1, n0);
      for (let i = 0; i < 9; i++) { const n = V.norm(add(mul(n0, r), add(mul(e1, (i % 3 - 1) * 3.8), mul(e2, (Math.floor(i / 3) - 1) * 3.8)))); p.used.push(n); p.tiles.push({ n, c: wp(p, n), v: 0, lit: 0 }); }
      p.ring = mk(b2 => { for (let k = 0; k < 64; k++) b2.add(G.sphere(10, 6), T(Math.cos(k / 64 * TAU) * r * 1.8, 0, Math.sin(k / 64 * TAU) * r * 1.8, 0, 0, 0, 1.1), cols[k % 6], 4); });
    } else if (p.id === 'volcano') { // Volcano Vents: dark rock, black smokers, warm vents and tube worms
      b.add(G.sphere(96, 60), T(0, 0, 0, 0, 0, 0, r), '#463a40', 8);
      for (const n of free(p, 9, 22, 170, 14)) { b.add(G.cyl(5, 1.5, 6, 22), onS(n, r, 2.6), '#2e2830', 8); b.add(G.disc(20), X(onS(n, r, 5.62), T(0, 0, 0, 0, 0, 0, 1.45)), '#ff6a1a', 4); solid(n, 4.2); p.anim.push({ k: 'smoke', n, ph: R() }); }
      for (const n of free(p, 16, 14, 172, 7)) { const s = 1.8 + R() * 1.6; b.add(G.disc(20), X(onS(n, r, .05), T(0, 0, 0, 0, 0, 0, s, 1, s * .75)), '#ff7a1f', 4); p.hot.push({ c: wp(p, n), r: s * .8 }); }
      for (const n of free(p, 10, 14, 172, 6)) rocky(b, n, r, 1 + R() * 1.4, '#3d2a30');
      for (const n of free(p, 12, 14, 172, 6)) { prop(tubeM, onS(n, r, 0, R() * 6)); solid(n, .9); }
      for (const n of free(p, 5, 16, 165, 11)) { prop(geyserM, onS(n, r, 0), { tint: [1.4, .6, .35] }); bouncer(n, 1.6, 32, 'lava'); }
      for (const n of free(p, 3, 25, 165, 14)) { prop(nestM, onS(n, r, 0)); p.anim.push({ k: 'nest', n }); }
    } else if (p.id === 'icecream') { // Frosty Fjord: snow, ice crystals and a big iceberg
      b.add(G.sphere(96, 60), T(0, 0, 0, 0, 0, 0, r), '#dcecfa', 6);
      const sc = ['#dff0ff', '#cfe6ff', '#ffffff', '#bfe0f8', '#e6f0ff'];
      for (const n of free(p, 14, 16, 170, 9)) { const s = 2 + R() * 2.5; b.add(G.sphere(22, 14), X(onS(n, r, s * .35), T(0, 0, 0, 0, 0, 0, s, s * .85, s)), sc[Math.floor(R() * 5)], 6); solid(n, s * .95); }
      for (let k = 0; k < 90; k++) { const n = dirAt(4 + R() * 174, R() * 360), h = .6 + R() * 1.4; b.add(G.cyl(.25, 0, h, 6), X(onS(n, r, h / 2 - .1, R() * 6), T(0, 0, 0, (R() - .5) * .5, 0, (R() - .5) * .5)), ['#bfe6ff', '#dff4ff', '#a8dcff'][k % 3], 5); }
      const top = dirAt(150, 30); p.used.push(top); p.sundae = top;
      b.add(G.cyl(6, 2, 7, 10), onS(top, r, 3.4), '#bfe0f8', 5);
      [[8.5, 3.4, '#d6ecff'], [12.5, 2.9, '#e6f4ff'], [15.5, 2.4, '#f4faff']].forEach(([h, sc2, c], i) => b.add(G.sphere(10, 6), X(onS(top, r, h, i), T(0, 0, 0, 0, 0, 0, sc2)), c, 5));
      p.solids.push({ c: wp(p, top, 4), r: 6.5 });
      for (const a of [0, 120, 240]) { const n = V.norm(add(top, mul(V.norm(V.cross(top, dirAt(90, a))), .17))); b.add(G.cyl(1.4, 1.4, 1.2, 20), onS(n, r, .6), '#ffffff', 6); bouncer(n, 1.5, 31, 'mallow'); p.sundaeB = p.sundaeB || n; }
      for (const n of free(p, 5, 16, 140, 12)) { b.add(G.cyl(1.4, 1.4, 1.2, 20), onS(n, r, .6), '#ffffff', 6); bouncer(n, 1.5, 22, 'mallow'); }
    } else if (p.id === 'dino') { // Treasure Trench: dark, deep, anchors and tube worms
      b.add(G.sphere(110, 70), T(0, 0, 0, 0, 0, 0, r), '#3e4660', 8);
      for (const n of free(p, 18, 14, 172, 7)) { prop(tubeM, onS(n, r, 0, R() * 6), { tint: [1, 1, 1.1] }); solid(n, .9); }
      for (const n of free(p, 10, 14, 172, 7)) { KELP(b, n, r, 6 + R() * 6, R, '#3a6a3a'); solid(n, .7); }
      for (const n of free(p, 14, 14, 172, 6)) rocky(b, n, r, 1.4 + R() * 2.2, '#2e3448');
      for (const n of free(p, 4, 25, 160, 18)) { prop(anchorM, onS(n, r, 0, R() * 6)); solid(n, 1.6); }
      for (const n of free(p, 12, 18, 170, 8)) { prop(anemoneM, onS(n, r, 0, R() * 6), { tint: [.6, 1.3, 1.2] }); solid(n, .8); }
      for (let k = 0; k < 160; k++) { const n = dirAt(4 + R() * 174, R() * 360); b.add(G.sphere(6, 4), X(onS(n, r, .05), T(0, 0, 0, 0, 0, 0, .15, .08, .15)), ['#8ff0ff', '#b8a8ff'][k % 2], 4); }
    } else if (p.id === 'pirate') { // Shipwreck Bay: sand, sea grass, old ships and Skull Rock
      b.add(G.sphere(110, 70), T(0, 0, 0, 0, 0, 0, r), '#e2cc96', 8);
      for (const n of free(p, 9, 20, 172, 16)) { const s2 = 7 + R() * 6; b.add(G.disc(28), X(onS(n, r, .03), T(0, 0, 0, 0, R() * 6, 0, s2, 1, s2 * .7)), '#7aa04a', 6); for (let k = 0; k < 4; k++) { const m = V.norm(add(n, mul(randDir(), s2 * .4 / r))); GRASS(b, m, r, R, '#5a9a3a', 1.6); } }
      for (const n of free(p, 26, 14, 174, 7)) { KELP(b, n, r, 5 + R() * 6, R); solid(n, .7); }
      for (const n of free(p, 2, 30, 150, 20)) { const m = onS(n, r, 0, R() * 6); b.add(G.rbox(4, 2.2, 10, .8), X(m, T(0, .8, 0, 0, 0, .35)), '#6a4a3a', 6); b.add(G.cyl(.25, .25, 8, 8), X(m, T(0, 4.5, 1, 0, 0, .35)), '#4a3a2a', 6); b.add(G.rbox(.1, 4, 3.5, .05), X(m, T(.6, 5.5, 1, 0, 0, .35)), '#c8c0a8', 6); solid(n, 4.5); }
      const skull = free(p, 1, 60, 100, 20)[0]; p.skull = skull; const sm = onS(skull, r, 4);
      b.add(G.sphere(28, 18), X(sm, T(0, 0, 0, 0, 0, 0, 6, 5.5, 5.5)), '#8a8a96', 8); for (const s2 of [-1, 1]) b.add(G.sphere(16, 10), X(sm, T(s2 * 2.2, 1, 4.6, 0, 0, 0, 1.4, 1.6, 1)), '#2a2440', 6); b.add(G.sphere(12, 8), X(sm, T(0, -1, 5.1, 0, 0, 0, .7, .6, .5)), '#2a2440', 6);
      p.solids.push({ c: wp(p, skull, 4), r: 6.2 });
    } else if (p.id === 'toy') { // Lost City: marble, columns, colourful mosaics and the Bubble Express
      for (let k = 0; k < 72; k++) p.used.push(dirAt(90, k * 5));
      b.add(G.sphere(110, 70), T(0, 0, 0, 0, 0, 0, r), '#a6b6c4', 8);
      const bc = ['#ff4a4a', '#ffd21f', '#4fdc6a', '#38b6ff', '#b46bff', '#ff9a2a'];
      for (const n of free(p, 14, 14, 172, 8)) { prop(columnM, onS(n, r, 0, R() * 6), R() < .4 ? { tint: [1.05, 1, .85] } : null); solid(n, 1.1); }
      for (const n of free(p, 10, 14, 172, 8)) { const s2 = 1.6 + R() * 1.6, h = 1 + Math.floor(R() * 3); for (let k = 0; k < h; k++) b.add(G.rbox(1, 1, 1, .12), X(onS(n, r, s2 * (k + .5), R() * .4), T(0, 0, 0, 0, 0, 0, s2)), bc[Math.floor(R() * 6)], 5); solid(n, s2 * .75); }
      b.add(G.torus(r + .05, .35, 0, TAU, 220, 6), T(0, 0, 0, Math.PI / 2), '#c9a24a', 5);
      for (let k = 0; k < 140; k++) { const n = dirAt(90, k / 140 * 360); b.add(G.rbox(.25, .1, 2.2, .03), basis(mul(n, r + .03), n, [0, 1, 0]), '#8a7a6a', 6); }
      for (const n of free(p, 6, 18, 165, 12)) { prop(springM, onS(n, r, 0)); bouncer(n, 1.3, 27, 'spring'); }
      for (const n of free(p, 5, 18, 165, 10)) { p.anim.push({ k: 'top', n, ph: R() * 6 }); solid(n, 1.4); }
      for (const n of free(p, 24, 8, 176, 4)) GRASS(b, n, r, R, '#5a9a5a', 1.2);
      for (const n of free(p, 10, 14, 172, 5)) b.add(G.cyl(.6, .6, .1, 16), onS(n, r, .05), bc[Math.floor(R() * 6)], 5);
      p.train = true;
    } else if (p.id === 'rainbow') { // Rainbow Reef: coral arches in every colour, sponges and glowing plankton
      b.add(G.sphere(120, 76), T(0, 0, 0, 0, 0, 0, r), '#c4b2ee', 8);
      const rc = ['#ff4a4a', '#ff9a2a', '#ffd21f', '#4fdc6a', '#38b6ff', '#5a5aff', '#b46bff'];
      for (const n of free(p, 13, 14, 170, 14)) { const m = onS(n, r, -1, R() * 6); rc.forEach((c, i) => b.add(G.torus(9 - i * .7, .35, 0, Math.PI, 40, 6), X(m, T(0, 0, 0, 0, 0, 0)), c, 6)); }
      for (const n of free(p, 34, 12, 172, 6)) { CORAL(b, n, r, R, rc[Math.floor(R() * 7)], 1.2 + R() * .6); solid(n, 1.1); }
      for (const n of free(p, 30, 8, 176, 4)) GRASS(b, n, r, R, '#4fdc9a', 1.4);
      for (let k = 0; k < 500; k++) { const n = dirAt(4 + R() * 174, R() * 360); b.add(G.sphere(6, 4), X(onS(n, r, .05), T(0, 0, 0, 0, 0, 0, .18, .08, .18)), rc[k % 7], 4); }
      for (const n of free(p, 12, 12, 170, 10)) { prop(spongeM, onS(n, r, -.2), { tint: [1.1, .8, 1.2] }); bouncer(n, 2, 26, 'cloud'); }
      for (let k = 0; k < 16; k++) p.anim.push({ k: 'float', n: dirAt(10 + R() * 160, R() * 360), ph: R() * 6, c: k % 7 });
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
