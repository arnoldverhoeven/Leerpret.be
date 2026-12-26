'use strict';
/* One big ocean floor with ten places to discover. Everything sits on a gently rolling sea bed. */
const SUN = V.norm([.35, .9, .25]);
const WORLD_R = 520, SURF = 44;
const ZONES = [
  { id: 'cheese', name: 'Sunny Shallows', c: [0, 0], r: 50, h: 4, free: true, who: 'moo', ground: '#f0d79a' },
  { id: 'jelly', name: 'Kelp Forest', c: [190, -95], r: 55, h: -2, free: true, who: 'gloop', ground: '#8f9e62' },
  { id: 'fizz', name: 'Coral Castle', c: [-185, -110], r: 50, h: 0, free: true, who: 'fizz', ground: '#f2c49a' },
  { id: 'disco', name: 'Jelly Lagoon', c: [-300, 110], r: 55, h: -14, who: 'dave', ground: '#3a4a86' },
  { id: 'volcano', name: 'Volcano Vents', c: [300, 140], r: 58, h: -16, who: 'harry', ground: '#4c4048' },
  { id: 'icecream', name: 'Frosty Fjord', c: [40, -300], r: 55, h: 10, who: 'penny', ground: '#cddff0', slippy: true },
  { id: 'dino', name: 'Treasure Trench', c: [-40, 300], r: 58, h: -40, who: 'terry', ground: '#3e4660' },
  { id: 'pirate', name: 'Shipwreck Bay', c: [300, -240], r: 66, h: -6, who: 'squawk', ground: '#e0c890' },
  { id: 'toy', name: 'Lost City', c: [-290, -260], r: 72, h: -20, who: 'teddy', ground: '#8394a6' },
  { id: 'rainbow', name: 'Rainbow Reef', c: [180, 330], r: 76, h: -26, who: 'bubbles', ground: '#a492d6' }
];
const PL = ZONES; // the game code calls them places
const sstep = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const zoneW = (Z, x, z) => sstep(Z.r * 1.85, Z.r * .85, Math.hypot(x - Z.c[0], z - Z.c[1]));
function gh(x, z) {
  let w = 0, hs = 0, mw = 0;
  for (const Z of ZONES) { const k = zoneW(Z, x, z); if (k > 0) { w += k; hs += k * Z.h; if (k > mw) mw = k; } }
  const h0 = w > 0 ? lerp(-6, hs / w, mw) : -6;
  const dune = (Math.sin(x * .045 + Math.sin(z * .031) * 1.7) * Math.cos(z * .039) * 1.5 + Math.sin(x * .13 + z * .09) * .35) * (1 - .8 * mw);
  const d = Math.hypot(x, z), cliff = Math.pow(sstep(WORLD_R - 45, WORLD_R + 50, d), 2) * 80;
  return h0 + dune + cliff;
}
const gn = (x, z) => V.norm([gh(x - .5, z) - gh(x + .5, z), 1, gh(x, z - .5) - gh(x, z + .5)]);
const at = (x, z, off = 0) => [x, gh(x, z) + off, z];
const G0 = (x, z, off = 0, spin = 0, s = 1) => T(x, gh(x, z) + off, z, 0, spin, 0, s);
const seeded = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const zoneAt = (x, z, k = 1.15) => ZONES.find(Z => Math.hypot(x - Z.c[0], z - Z.c[1]) < Z.r * k) || null;

/* ---------- the sea bed ---------- */
const terrainM = (() => {
  const S = 4, N = Math.round(1160 / S), o = -580, v = [], idx = [];
  const sand = lin('#c9b283'), rock = lin('#6a6878'), zc = ZONES.map(Z => lin(Z.ground));
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const x = o + i * S, z = o + j * S, y = gh(x, z), n = gn(x, z);
    let c = sand.slice(), best = 0; ZONES.forEach((Z, k) => { const w = zoneW(Z, x, z); if (w > 0.001) { c = c.map((q, m) => lerp(q, zc[k][m], w)); } });
    const cl = sstep(WORLD_R - 30, WORLD_R + 30, Math.hypot(x, z)); c = c.map((q, m) => lerp(q, rock[m], cl));
    const nz = .9 + .2 * Math.sin(x * .31 + Math.sin(z * .27) * 2) * Math.sin(z * .23); c = c.map(q => q * nz);
    v.push(x, y, z, n[0], n[1], n[2], c[0], c[1], c[2], 8, 0, 0);
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  return E.mesh(v, idx);
})();

const spotsIn = (Z, count, f0, f1, gap = 5) => {
  const R = Z.rr, out = []; let tries = 0;
  while (out.length < count && tries++ < 5000) {
    const a = R() * TAU, d = Z.r * (f0 + R() * (f1 - f0)), x = Z.c[0] + Math.cos(a) * d, z = Z.c[1] + Math.sin(a) * d;
    if (Z.used.some(u => Math.hypot(u[0] - x, u[1] - z) < gap)) continue;
    out.push([x, z]); Z.used.push([x, z]);
  }
  return out;
};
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
      ask() { const k = R_(1, 2); return { q: `You have 5 pearls. Grandpa sneezes and ${k > 1 ? `${k} roll away.` : '1 rolls away.'} How many are left?`, a: 5 - k, step: 1 }; } },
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

/* ---------- building each place ---------- */
const rocky = (b, x, z, s, col) => b.add(rockGeo(x * 9 + z), G0(x, z, s * .45, x, s), col, 8);
const GRASS = (b, x, z, R, col, h = 1.4) => { const m = G0(x, z, 0, R() * 6); for (let k = 0; k < 6; k++) { const a = k * 2.4, l = h * (.6 + R() * .7);
  b.add(G.capsule(.07, l, 5), X(m, T(Math.cos(a) * .25, l / 2, Math.sin(a) * .25, Math.sin(a) * .25, 0, Math.cos(a) * .25)), col, 3); } };
const KELP = (b, x, z, h, R, col = '#4f9a2a') => { const m = G0(x, z, 0, R() * 6), segs = Math.round(h / 2);
  for (let k = 0; k < segs; k++) { const xx = Math.sin(k * .9 + R()) * .35, zz = Math.cos(k * .7) * .25; b.add(G.capsule(.16, 2.2, 6), X(m, T(xx, 1.1 + k * 2.05, zz, .06, 0, -.06)), col, 3);
    b.add(G.sphere(10, 6), X(m, T(xx + .55, 1.6 + k * 2.05, zz, 0, k, .7, .7, .08, .28)), '#6fbf3a', 3); b.add(G.sphere(10, 6), X(m, T(xx - .55, 2.2 + k * 2.05, zz, 0, -k, -.7, .7, .08, .28)), '#6fbf3a', 3); }
  b.add(G.sphere(10, 6), X(m, T(0, segs * 2.05 + .9, 0, 0, 0, 0, .3, .55, .3)), '#8fe06a', 3); };
const CORAL = (b, x, z, R, col, s = 1) => { const m = G0(x, z, 0, R() * 6);
  for (let k = 0; k < 5; k++) { const a = k * 1.26 + R(), t = .35 + R() * .3, l = (1 + R()) * s; b.add(G.capsule(.16 * s, l, 7), X(m, T(Math.cos(a) * Math.sin(t) * l / 2, Math.cos(t) * l / 2, Math.sin(a) * Math.sin(t) * l / 2, Math.sin(a) * t, 0, -Math.cos(a) * t)), col, 6);
    b.add(G.sphere(10, 6), X(m, T(Math.cos(a) * Math.sin(t) * l, Math.cos(t) * l, Math.sin(a) * Math.sin(t) * l, 0, 0, 0, .22 * s)), col, 6); } };
const brain = (b, x, z, s, col) => b.add(G.sphere(22, 14), T(x, gh(x, z) + s * .3, z, 0, 0, 0, s, s * .8, s), col, 8);
const CORALC = ['#ff6a8a', '#ff9a4a', '#b46bff', '#ffd21f', '#38d6ff', '#ff5fa8', '#4fdc6a'];

for (const Z of ZONES) {
  const [cx, cz] = Z.c, r = Z.r, R = Z.rr = seeded(r * 977 + cx * 13 + cz);
  const toC = V.norm([-cx || 1, 0, -cz || .5]); // the side that faces the middle of the ocean
  Z.home = [cx + toC[0] * r * .12, cz + toC[2] * r * .12];
  Z.dock = [cx + toC[0] * r * .55 - toC[2] * 6, cz + toC[2] * r * .55 + toC[0] * 6];
  Z.air = [cx + toC[0] * r * .45 + toC[2] * 7, cz + toC[2] * r * .45 - toC[0] * 7];
  Z.used = [Z.home, Z.dock, Z.air];
  Z.solids = []; Z.bounce = []; Z.hot = []; Z.anim = []; Z.tiles = []; Z.props = [];
  const prop = (mesh, m, o) => Z.props.push({ mesh, m, o });
  const solid = (x, z, rad, off = 0) => Z.solids.push({ c: at(x, z, off), r: rad });
  const bouncer = (x, z, rad, pow, kind) => Z.bounce.push({ x, z, c: at(x, z), r: rad, pow, kind, t: 9 });
  const sp = (n, f0 = .15, f1 = 1, gap = 5) => spotsIn(Z, n, f0, f1, gap);
  Z.mesh = mk(b => {
    // a docking ring for the submarine and an air station
    const [dx, dz] = Z.dock; b.add(G.cyl(4, 4.3, .5, 32), G0(dx, dz, .02), '#58628a', 5); b.add(G.torus(3.3, .14, 0, TAU, 32, 6), X(G0(dx, dz, .28), T(0, 0, 0, Math.PI / 2)), '#ffd21f', 4);
    for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; b.add(G.sphere(10, 6), X(G0(dx, dz, .3), T(Math.cos(a) * 3.9, 0, Math.sin(a) * 3.9, 0, 0, 0, .14)), '#38d6ff', 4); }
    prop(airM, G0(Z.air[0], Z.air[1], 0, Math.atan2(toC[0], toC[2]))); solid(Z.air[0], Z.air[1], 1.3);
    if (Z.id === 'cheese') {
      for (const [x, z] of sp(50, .05, 1.3, 3)) { const s = 1.5 + R() * 3; b.add(G.disc(24), X(G0(x, z, .05, R() * 6), T(0, 0, 0, 0, 0, 0, s * 1.3, 1, s * .7)), '#f8e6b4', 8); }
      for (const [x, z] of sp(46, .05, 1.4, 3)) GRASS(b, x, z, R, R() < .5 ? '#5aa83a' : '#7cc44a', 1.2 + R());
      for (let k = 0; k < 30; k++) { const a = R() * TAU, d = r * 1.3 * Math.sqrt(R()), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; b.add(starGeo(1, .38, .18), X(G0(x, z, .12, R() * 6), T(0, 0, 0, Math.PI / 2, 0, 0, .45 + R() * .3)), ['#ff7a3a', '#ff5fa8', '#b46bff', '#ffb02e'][k % 4], 6); }
      for (const [x, z] of sp(12, .3, 1.2, 8)) { const s = 1.4 + R() * 1.6; brain(b, x, z, s, ['#ff8a6a', '#ffb07a', '#e87aa8'][Math.floor(R() * 3)]); solid(x, z, s * .95); }
      for (const [x, z] of sp(16, .25, 1.25, 6)) { CORAL(b, x, z, R, CORALC[Math.floor(R() * 7)], 1 + R() * .5); solid(x, z, .9); }
      for (const [x, z] of sp(4, .4, .9, 14)) { prop(diveFlagM, G0(x, z, 0, R() * 6)); solid(x, z, .3); }
    } else if (Z.id === 'jelly') {
      for (const [x, z] of sp(34, .2, 1.3, 6)) { KELP(b, x, z, 8 + R() * 12, R, R() < .5 ? '#4f9a2a' : '#5aa83a'); solid(x, z, .7); }
      for (const [x, z] of sp(14, .2, 1.3, 6)) rocky(b, x, z, 1.2 + R() * 1.8, '#6a7a6a');
      for (const [x, z] of sp(46, .05, 1.4, 3)) GRASS(b, x, z, R, '#3f8a2a', 1 + R() * 1.2);
      for (const [x, z] of sp(7, .3, .9, 12)) { prop(spongeM, G0(x, z)); bouncer(x, z, 2.3, 24, 'jelly'); }
    } else if (Z.id === 'fizz') {
      for (const [x, z] of sp(7, .35, .95, 12)) { const m = G0(x, z, 0, R() * 6), h = 5 + Math.floor(R() * 4);
        for (let k = 0; k < h; k++) b.add(G.cyl(1.25, 1.2, 1.05, 16), X(m, T(0, .5 + k, 0)), k % 2 ? '#ff6a8a' : '#ffb0c0', 6);
        for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; b.add(G.rbox(.45, .5, .45, .08), X(m, T(Math.cos(a) * 1.1, h + .25, Math.sin(a) * 1.1)), '#ff6a8a', 6); }
        b.add(G.cyl(1.0, 0, 1.6, 16), X(m, T(0, h + 1.2, 0)), '#ffd21f', 5); b.add(G.rbox(.7, 1, .1, .2), X(m, T(0, .6, 1.2)), '#7a3a4a', 6); solid(x, z, 1.5); }
      for (const [x, z] of sp(12, .2, 1.2, 7)) { const s = 1.4 + R() * 1.4; brain(b, x, z, s, ['#ff9a6a', '#e87aa8', '#b46bff'][Math.floor(R() * 3)]); solid(x, z, s); }
      for (const [x, z] of sp(24, .15, 1.3, 5)) { CORAL(b, x, z, R, CORALC[Math.floor(R() * 7)], 1 + R() * .6); solid(x, z, .9); }
      for (const [x, z] of sp(30, .05, 1.4, 3)) GRASS(b, x, z, R, '#6ab04a', 1);
      for (const [x, z] of sp(6, .3, .95, 10)) { prop(geyserM, G0(x, z)); bouncer(x, z, 1.6, 30, 'geyser'); }
      for (let k = 0; k < 22; k++) { const a = R() * TAU, d = r * Math.sqrt(R()); Z.anim.push({ k: 'bub', x: cx + Math.cos(a) * d, z: cz + Math.sin(a) * d, ph: R() }); }
    } else if (Z.id === 'disco') {
      const cols = ['#ff5fa8', '#38d6ff', '#ffd21f', '#b46bff', '#4fdc6a', '#8ff0ff'];
      for (let k = 0; k < 360; k++) { const a = R() * TAU, d = r * 1.3 * Math.sqrt(R()), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; b.add(G.sphere(8, 5), X(G0(x, z, .05), T(0, 0, 0, 0, 0, 0, .18 + R() * .15, .1, .18 + R() * .15)), cols[Math.floor(R() * 6)], 4); }
      for (const [x, z] of sp(6, .4, .95, 12)) { prop(clamM, G0(x, z, 0, R() * 6)); solid(x, z, 1.4); bouncer(x + 1.5, z, 1.4, 22, 'bass'); Z.anim.push({ k: 'spk', x, z }); }
      for (const [x, z] of sp(14, .3, 1.2, 8)) { prop(anemoneM, G0(x, z, 0, R() * 6), { tint: [1, .8 + R() * .4, 1.2] }); solid(x, z, .8); }
      for (const [x, z] of sp(30, .1, 1.35, 4)) GRASS(b, x, z, R, '#3a7a8a', 1.3);
      const tx = cx + (Z.home[0] - cx) * -1.6, tz = cz + (Z.home[1] - cz) * -1.6;
      for (let i = 0; i < 9; i++) { const x = tx + (i % 3 - 1) * 3.8, z = tz + (Math.floor(i / 3) - 1) * 3.8; Z.used.push([x, z]); Z.tiles.push({ x, z, c: at(x, z), v: 0, lit: 0 }); }
    } else if (Z.id === 'volcano') {
      for (const [x, z] of sp(8, .4, 1.25, 14)) { b.add(G.cyl(5, 1.5, 6, 22), G0(x, z, 2.6), '#2e2830', 8); b.add(G.disc(20), X(G0(x, z, 5.62), T(0, 0, 0, 0, 0, 0, 1.45)), '#ff6a1a', 4); solid(x, z, 4.2); Z.anim.push({ k: 'smoke', x, z, ph: R() }); }
      for (const [x, z] of sp(14, .2, 1.1, 7)) { const s = 1.8 + R() * 1.6; b.add(G.disc(20), X(G0(x, z, .06), T(0, 0, 0, 0, 0, 0, s, 1, s * .75)), '#ff7a1f', 4); Z.hot.push({ c: at(x, z), r: s * .8 }); }
      for (const [x, z] of sp(12, .2, 1.3, 6)) rocky(b, x, z, 1 + R() * 1.4, '#3d2a30');
      for (const [x, z] of sp(12, .2, 1.2, 6)) { prop(tubeM, G0(x, z, 0, R() * 6)); solid(x, z, .9); }
      for (const [x, z] of sp(5, .3, .9, 11)) { prop(geyserM, G0(x, z), { tint: [1.4, .6, .35] }); bouncer(x, z, 1.6, 32, 'lava'); }
      for (const [x, z] of sp(3, .35, .9, 14)) { prop(nestM, G0(x, z)); Z.anim.push({ k: 'nest', x, z }); }
    } else if (Z.id === 'icecream') {
      const sc = ['#dff0ff', '#cfe6ff', '#ffffff', '#bfe0f8', '#e6f0ff'];
      for (const [x, z] of sp(14, .3, 1.2, 9)) { const s = 2 + R() * 2.5; b.add(G.sphere(22, 14), T(x, gh(x, z) + s * .35, z, 0, 0, 0, s, s * .85, s), sc[Math.floor(R() * 5)], 6); solid(x, z, s * .95); }
      for (let k = 0; k < 110; k++) { const a = R() * TAU, d = r * 1.3 * Math.sqrt(R()), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d, h = .6 + R() * 1.4; b.add(G.cyl(.25, 0, h, 6), X(G0(x, z, h / 2 - .1, R() * 6), T(0, 0, 0, (R() - .5) * .5, 0, (R() - .5) * .5)), ['#bfe6ff', '#dff4ff', '#a8dcff'][k % 3], 5); }
      const [ix, iz] = sp(1, .75, .85, 10)[0]; Z.berg = [ix, iz];
      b.add(G.cyl(6, 2, 7, 10), G0(ix, iz, 3.4), '#bfe0f8', 5);
      [[8.5, 3.4, '#d6ecff'], [12.5, 2.9, '#e6f4ff'], [15.5, 2.4, '#f4faff']].forEach(([h, s2, c], i) => b.add(G.sphere(10, 6), G0(ix, iz, h, i, s2), c, 5));
      Z.solids.push({ c: at(ix, iz, 4), r: 6.5 });
      for (const a of [0, 2.1, 4.2]) { const x = ix + Math.cos(a) * 9, z = iz + Math.sin(a) * 9; b.add(G.cyl(1.4, 1.4, 1.2, 20), G0(x, z, .6), '#ffffff', 6); bouncer(x, z, 1.5, 31, 'mallow'); Z.bergB = Z.bergB || [x, z]; Z.used.push([x, z]); }
      for (const [x, z] of sp(5, .3, .8, 12)) { b.add(G.cyl(1.4, 1.4, 1.2, 20), G0(x, z, .6), '#ffffff', 6); bouncer(x, z, 1.5, 22, 'mallow'); }
    } else if (Z.id === 'dino') {
      for (const [x, z] of sp(18, .2, 1.2, 7)) { prop(tubeM, G0(x, z, 0, R() * 6)); solid(x, z, .9); }
      for (const [x, z] of sp(10, .3, 1.3, 7)) { KELP(b, x, z, 6 + R() * 6, R, '#3a6a3a'); solid(x, z, .7); }
      for (const [x, z] of sp(16, .2, 1.4, 6)) rocky(b, x, z, 1.4 + R() * 2.4, '#2e3448');
      for (const [x, z] of sp(4, .4, .9, 16)) { prop(anchorM, G0(x, z, 0, R() * 6)); solid(x, z, 1.6); }
      for (const [x, z] of sp(14, .2, 1.2, 7)) { prop(anemoneM, G0(x, z, 0, R() * 6), { tint: [.6, 1.3, 1.2] }); solid(x, z, .8); }
      for (let k = 0; k < 180; k++) { const a = R() * TAU, d = r * 1.3 * Math.sqrt(R()), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; b.add(G.sphere(6, 4), X(G0(x, z, .05), T(0, 0, 0, 0, 0, 0, .15, .08, .15)), ['#8ff0ff', '#b8a8ff'][k % 2], 4); }
    } else if (Z.id === 'pirate') {
      for (const [x, z] of sp(9, .2, 1.2, 16)) { const s2 = 7 + R() * 6; b.add(G.disc(28), X(G0(x, z, .04, R() * 6), T(0, 0, 0, 0, 0, 0, s2, 1, s2 * .7)), '#7aa04a', 6); for (let k = 0; k < 4; k++) GRASS(b, x + (R() - .5) * s2, z + (R() - .5) * s2 * .6, R, '#5a9a3a', 1.6); }
      for (const [x, z] of sp(26, .2, 1.3, 7)) { KELP(b, x, z, 5 + R() * 6, R); solid(x, z, .7); }
      for (const [x, z] of sp(2, .4, .8, 22)) { const m = G0(x, z, 0, R() * 6); b.add(G.rbox(4, 2.2, 10, .8), X(m, T(0, .8, 0, 0, 0, .35)), '#6a4a3a', 6); b.add(G.cyl(.25, .25, 8, 8), X(m, T(0, 4.5, 1, 0, 0, .35)), '#4a3a2a', 6); b.add(G.rbox(.1, 4, 3.5, .05), X(m, T(.6, 5.5, 1, 0, 0, .35)), '#c8c0a8', 6); solid(x, z, 4.5); }
      const [sx, sz] = sp(1, .6, .8, 20)[0]; Z.skull = [sx, sz]; const sm = G0(sx, sz, 4);
      b.add(G.sphere(28, 18), X(sm, T(0, 0, 0, 0, 0, 0, 6, 5.5, 5.5)), '#8a8a96', 8); for (const s2 of [-1, 1]) b.add(G.sphere(16, 10), X(sm, T(s2 * 2.2, 1, 4.6, 0, 0, 0, 1.4, 1.6, 1)), '#2a2440', 6); b.add(G.sphere(12, 8), X(sm, T(0, -1, 5.1, 0, 0, 0, .7, .6, .5)), '#2a2440', 6);
      Z.solids.push({ c: at(sx, sz, 4), r: 6.2 });
    } else if (Z.id === 'toy') {
      const TR = Z.trainR = r * .82; for (let k = 0; k < 90; k++) { const a = k / 90 * TAU; Z.used.push([cx + Math.cos(a) * TR, cz + Math.sin(a) * TR]); }
      const bc = ['#ff4a4a', '#ffd21f', '#4fdc6a', '#38b6ff', '#b46bff', '#ff9a2a'];
      for (const [x, z] of sp(16, .2, 1.25, 8)) { prop(columnM, G0(x, z, 0, R() * 6), R() < .4 ? { tint: [1.05, 1, .85] } : null); solid(x, z, 1.1); }
      for (const [x, z] of sp(10, .2, 1.2, 8)) { const s2 = 1.6 + R() * 1.6, h = 1 + Math.floor(R() * 3); for (let k = 0; k < h; k++) b.add(G.rbox(1, 1, 1, .12), X(G0(x, z, s2 * (k + .5), R() * .4), T(0, 0, 0, 0, 0, 0, s2)), bc[Math.floor(R() * 6)], 5); solid(x, z, s2 * .75); }
      for (let k = 0; k < 160; k++) { const a = k / 160 * TAU, x = cx + Math.cos(a) * TR, z = cz + Math.sin(a) * TR; b.add(G.rbox(2.2, .1, .3, .03), G0(x, z, .05, -a), '#8a7a6a', 6);
        for (const s of [-1, 1]) b.add(G.rbox(.12, .12, 1.6, .03), G0(cx + Math.cos(a) * (TR + s * .7), cz + Math.sin(a) * (TR + s * .7), .12, -a), '#c9a24a', 5); }
      for (const [x, z] of sp(6, .2, .7, 12)) { prop(springM, G0(x, z)); bouncer(x, z, 1.3, 27, 'spring'); }
      for (const [x, z] of sp(5, .2, .7, 10)) { Z.anim.push({ k: 'top', x, z, ph: R() * 6 }); solid(x, z, 1.4); }
      for (const [x, z] of sp(24, .05, 1.35, 4)) GRASS(b, x, z, R, '#5a9a5a', 1.2);
      Z.train = true;
    } else if (Z.id === 'rainbow') {
      const rc = ['#ff4a4a', '#ff9a2a', '#ffd21f', '#4fdc6a', '#38b6ff', '#5a5aff', '#b46bff'];
      for (const [x, z] of sp(13, .3, 1.2, 14)) { const m = G0(x, z, -1, R() * 6); rc.forEach((c, i) => b.add(G.torus(9 - i * .7, .35, 0, Math.PI, 40, 6), m, c, 6)); }
      for (const [x, z] of sp(34, .15, 1.3, 6)) { CORAL(b, x, z, R, rc[Math.floor(R() * 7)], 1.2 + R() * .6); solid(x, z, 1.1); }
      for (const [x, z] of sp(30, .05, 1.4, 4)) GRASS(b, x, z, R, '#4fdc9a', 1.4);
      for (let k = 0; k < 500; k++) { const a = R() * TAU, d = r * 1.3 * Math.sqrt(R()), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; b.add(G.sphere(6, 4), X(G0(x, z, .05), T(0, 0, 0, 0, 0, 0, .18, .08, .18)), rc[k % 7], 4); }
      for (const [x, z] of sp(12, .2, .95, 10)) { prop(spongeM, G0(x, z, -.2), { tint: [1.1, .8, 1.2] }); bouncer(x, z, 2, 26, 'cloud'); }
      for (let k = 0; k < 16; k++) { const a = R() * TAU, d = r * Math.sqrt(R()); Z.anim.push({ k: 'float', x: cx + Math.cos(a) * d, z: cz + Math.sin(a) * d, ph: R() * 6, c: k % 7 }); }
    }
  });
  if (Z.id === 'pirate') { // an old cannon that shoots you towards Skull Rock
    const [kx, kz] = sp(1, .3, .5, 12)[0], to = V.norm([Z.skull[0] - kx, 0, Z.skull[1] - kz]);
    prop(cannonM, X(T(...at(kx, kz)), basis([0, 0, 0], [0, 1, 0], to)));
    Z.bounce.push({ x: kx, z: kz, c: at(kx, kz), r: 1.6, pow: 25, kind: 'cannon', dir: to, t: 9 });
    Z.cannonItem = { x: kx + to[0] * 17, z: kz + to[2] * 17, h: 12 };
    Z.xMarks = sp(3, .7, 1.05, 14); for (const [x, z] of Z.xMarks) prop(xM, G0(x, z, .05));
  }
  Z.homePos = at(Z.home[0], Z.home[1]); Z.airPos = at(Z.air[0], Z.air[1]); Z.dockPos = at(Z.dock[0], Z.dock[1], .3);
  Z.secret = sp(1, .85, 1.15, 6)[0];
  Z.quests = (QUESTS[Z.id] || []).map((q, qi) => {
    const Q = { ...q, qi, items: [] };
    if (q.type === 'collect' || q.type === 'find' || q.type === 'visit') {
      const ns = q.cannon ? [[Z.cannonItem.x, Z.cannonItem.z]] : q.mesh === 'chest' && Z.xMarks ? Z.xMarks : q.high ? (Z.bergB ? [Z.bergB] : Z.bounce.map(b => [b.x, b.z])) : q.type === 'visit' ? sp(q.need, .2, .65, 8) : sp(q.need, q.far ? .75 : .2, q.far ? 1.1 : .95, 6);
      for (let i = 0; i < q.need; i++) { const [x, z] = ns[i % ns.length], hi = q.cannon ? Z.cannonItem.h : q.high ? (Z.bergB ? 13 : 7 + (i % 3) * 2.5) : (q.mesh === 'bubble' ? 1.3 + (i % 3) * .9 : 0);
        Q.items.push({ x, z, h: hi, pos: at(x, z, hi), got: false, col: q.rainbow ? i : null }); }
    }
    return Q;
  });
}

/* ---------- things out in the open water ---------- */
const RW = seeded(777);
const inZone = (x, z, k = 1.35) => ZONES.some(Z => Math.hypot(x - Z.c[0], z - Z.c[1]) < Z.r * k);
const openSpot = (minD = 60, maxD = WORLD_R - 70) => { for (let t = 0; t < 500; t++) { const a = RW() * TAU, d = minD + RW() * (maxD - minD), x = Math.cos(a) * d, z = Math.sin(a) * d; if (!inZone(x, z)) return [x, z]; } return [0, 120]; };
const bez = (a, c, b, u) => mix3(mix3(a, c, u), mix3(c, b, u), u);
const STARS = [], SHEEP = [], ROCKS = [], CHESTS = [], RINGS = [], SCHOOLS = [];
ZONES.slice(1).forEach((Z, k) => { // star trails from the Shallows to every place
  const a = [0, 0, 0], b = [Z.c[0], 0, Z.c[1]], mid = mix3(a, b, .5), side = V.norm(V.cross(V.sub(b, a), [0, 1, 0])), c = add(mid, mul(side, (k % 2 ? -1 : 1) * 40));
  for (let i = 4; i <= 15; i++) { const q = bez(a, c, b, i / 19); STARS.push({ p: at(q[0], q[2], 2.6 + Math.sin(i * .8) * .8), got: 0 }); }
});
const AIRS = []; // air stations along the star trails, so divers can walk anywhere and still fill up
ZONES.slice(1).forEach((Z, k) => {
  const a = [0, 0, 0], b = [Z.c[0], 0, Z.c[1]], mid = mix3(a, b, .5), side = V.norm(V.cross(V.sub(b, a), [0, 1, 0])), c = add(mid, mul(side, (k % 2 ? -1 : 1) * 40));
  for (const u of Math.hypot(...Z.c) > 330 ? [.36, .7] : [.55]) { const q = add(bez(a, c, b, u), mul(side, 7)); if (inZone(q[0], q[2], 1.25)) continue;
    const near = ZONES.reduce((m, Y) => Math.hypot(Y.c[0] - q[0], Y.c[1] - q[2]) < Math.hypot(m.c[0] - q[0], m.c[1] - q[2]) ? Y : m, ZONES[0]);
    AIRS.push({ x: q[0], z: q[2], pos: at(q[0], q[2]), m: G0(q[0], q[2], 0, Math.atan2(-q[0], -q[2])), Z: near }); }
});
for (let k = 0; k < 15; k++) { const [x, z] = openSpot(); SHEEP.push({ id: k, p: at(x, z, 6 + RW() * 14), ph: RW() * TAU }); }
for (let k = 0; k < 44; k++) { const [x, z] = openSpot(); ROCKS.push({ p: at(x, z, 8 + RW() * 22), s: 1.6 + RW() * 2.2, m: jellyM, c: k % 4, ax: [RW() * TAU, RW() * TAU], sp: (RW() - .5) * .8 }); }
for (let k = 0; k < 10; k++) { const [x, z] = openSpot(90); CHESTS.push({ id: k, x, z, p: at(x, z), yaw: RW() * 6 }); }
for (let k = 0; k < 16; k++) { const [x, z] = openSpot(70); RINGS.push({ p: at(x, z, 7 + RW() * 18), yaw: RW() * TAU, t: 0 }); }
for (let k = 0; k < 7; k++) { const [x, z] = openSpot(40); SCHOOLS.push({ c: at(x, z, 4 + RW() * 8), home: [x, z], v: [0, 0, 0], ph: RW() * 9, col: k % 4, fish: Array.from({ length: 10 }, () => ({ o: [(RW() - .5) * 6, (RW() - .5) * 3, (RW() - .5) * 6], ph: RW() * 9 })) }); }
const edgeM = mk(b => { for (let k = 0; k < 70; k++) { const a = k / 70 * TAU + RW() * .05, d = WORLD_R - 20 + RW() * 30, x = Math.cos(a) * d, z = Math.sin(a) * d, s = 6 + RW() * 9; b.add(rockGeo(k), T(x, gh(x, z) + s * .3, z, 0, RW() * 6, 0, s, s * 1.4, s), ['#5a5a6a', '#6a6070', '#4e5866'][k % 3], 8); } });
const fishM = mk(b => { sph(b, 0, 0, 0, .3, '#ffffff', 6, .22, .45); fin(b, 0, 0, -.5, .03, .18, .14, 0, '#ffffff'); for (const s of [-1, 1]) { sph(b, s * .12, .06, .28, .06, '#ffffff', 5); sph(b, s * .14, .06, .31, .03, '#151530', 5); } });
