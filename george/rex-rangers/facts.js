'use strict';
/* Rex Rangers: what you can learn on Dino Islands: compass words, dinosaur facts, quiz questions, the missions and the jokes. */
/* ---------- compass words ---------- */
const DIR8 = ['NORTH', 'NORTH-EAST', 'EAST', 'SOUTH-EAST', 'SOUTH', 'SOUTH-WEST', 'WEST', 'NORTH-WEST'];
const DIRA = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
const DIRARROW = ['⬆️', '↗️', '➡️', '↘️', '⬇️', '↙️', '⬅️', '↖️'];
// angle on the map: 0 = north (-z), clockwise
const bearing = (from, to) => (Math.atan2(to[0] - from[0], -(to[2] - from[2])) + TAU) % TAU;
const dir8 = a => Math.round(a / (TAU / 8)) % 8;

/* ---------- dinosaur facts for the quizzes ----------
   len in metres, wt in tonnes, mya = million years ago */
const DINO = {
  camp: { em: '🏕️', dino: 'Professor Pip', animal: 'owlet', eats: 'mice and berries', era: 'today', len: 0.4 },
  fern: { em: '🌿', dino: 'Stegosaurus', animal: 'baby stego', eats: 'plants', era: 'Jurassic', len: 9, wt: 5, mya: 150, call: 'Stomp stomp!' },
  desert: { em: '🏜️', dino: 'Coelophysis', animal: 'little runner', eats: 'meat', era: 'Triassic', len: 3, wt: 0.03, mya: 215, call: 'Zoom zoom!' },
  eggbeach: { em: '🥚', dino: 'Maiasaura', animal: 'hatchling', eats: 'plants', era: 'Cretaceous', len: 9, wt: 3, mya: 77, call: 'Mama loves you!' },
  volcano: { em: '🌋', dino: 'T-Rex', animal: 'baby T-Rex', eats: 'meat', era: 'Cretaceous', len: 12, wt: 8, mya: 67, call: 'ROOOAR!' },
  canyon: { em: '🪶', dino: 'Velociraptor', animal: 'raptor chick', eats: 'meat', era: 'Cretaceous', len: 2, wt: 0.015, mya: 75, call: 'Skree-skree!' },
  lake: { em: '🦕', dino: 'Brachiosaurus', animal: 'baby long-neck', eats: 'plants', era: 'Jurassic', len: 22, wt: 40, mya: 150, call: 'Mmmmwoooo!' },
  plains: { em: '🌾', dino: 'Triceratops', animal: 'baby three-horn', eats: 'plants', era: 'Cretaceous', len: 9, wt: 9, mya: 67, call: 'Hrrumph!' },
  swamp: { em: '🐟', dino: 'Spinosaurus', animal: 'little spino', eats: 'fish', era: 'Cretaceous', len: 15, wt: 7, mya: 97, call: 'Splish splash!' },
  cliffs: { em: '🦅', dino: 'Pteranodon', animal: 'pterosaur chick', eats: 'fish', era: 'Cretaceous', len: 2, wt: 0.03, mya: 85, call: 'Kraa-kraa!' },
  bay: { em: '🐢', dino: 'Archelon', animal: 'baby turtle', eats: 'jellyfish', era: 'Cretaceous', len: 4, wt: 2, mya: 75, call: 'Bloop!' },
  rocks: { em: '🪨', dino: 'Ankylosaurus', animal: 'baby tank', eats: 'plants', era: 'Cretaceous', len: 7, wt: 6, mya: 67, call: 'Bonk bonk!' },
  honk: { em: '🎺', dino: 'Parasaurolophus', animal: 'little honker', eats: 'plants', era: 'Cretaceous', len: 10, wt: 3, mya: 75, call: 'HOOONK!' },
  ice: { em: '🦣', dino: 'Woolly Mammoth', animal: 'baby mammoth', eats: 'grass', era: 'Ice Age', len: 4, wt: 6, mya: 0.01, call: 'Pfrrrrooo!' }
};
const FACT = DINO; // older code calls the fact table FACT
const ZEM = Object.fromEntries(ZONES.map(Z => [Z.id, DINO[Z.id].em]));
const mc = (q, right, wrongs) => ({ q, opts: [right, ...shuffleA(wrongs).slice(0, 3)] });
const DINOZ = ZONES.filter(Z => Z.id !== 'camp');
const eatsQ = id => { const d = DINO[id]; return mc(`What did the ${d.dino} eat?`, d.eats, ['plants', 'meat', 'fish', 'pizza', 'ice cream', 'jellyfish'].filter(x => x !== d.eats)); };
const eraQ = id => { const d = DINO[id]; return mc(`When did the ${d.dino} live?`, d.era === 'Ice Age' ? 'in the Ice Age' : `in the ${d.era}`, ['in the Triassic', 'in the Jurassic', 'in the Cretaceous', 'in the Ice Age', 'last summer'].filter(x => !x.includes(d.era))); };
const lenQ = id => { const d = DINO[id]; return { q: `A ${d.dino} was about ${d.len} metres long. George is 1 metre tall. How many Georges in a row is that?`, a: d.len, step: d.len > 10 ? 2 : 1 }; };
const plantQ = id => { const d = DINO[id], meat = d.eats === 'meat' || d.eats === 'fish'; return mc(`Was the ${d.dino} a plant-eater or a meat-eater?`, meat ? 'a meat-eater' : 'a plant-eater', [meat ? 'a plant-eater' : 'a meat-eater', 'a rock-eater', 'a cloud-eater']); };
const GENERAL = [
  () => mc('What do we call a scientist who digs up fossils?', 'a paleontologist', ['a pirate', 'a chef', 'a pilot']),
  () => mc('Dinosaur babies came out of...', 'eggs', ['boxes', 'flowers', 'clouds']),
  () => mc('A fossil is...', 'bones or shells that turned into stone', ['a kind of cookie', 'a dinosaur toy', 'a rock that sings']),
  () => mc('Which time came FIRST?', 'the Triassic', ['the Jurassic', 'the Cretaceous', 'the Ice Age']),
  () => mc('Which time came LAST?', 'the Ice Age', ['the Triassic', 'the Jurassic', 'the Cretaceous']),
  () => mc('Did people live at the same time as T-Rex?', 'no, much later', ['yes, as neighbours', 'yes, as T-Rex riders', 'only on Sundays']),
  () => mc('Birds are the great-great-grandchildren of...', 'dinosaurs', ['fish', 'cows', 'turtles']),
  () => mc('Which one is NOT a dinosaur?', 'a pterosaur (a flying reptile)', ['a T-Rex', 'a Triceratops', 'a Stegosaurus']),
  () => mc('What was the biggest plant-eating group?', 'the long-necks (sauropods)', ['the raptors', 'the mammoths', 'the turtles'])
];
const dinoQ = id => id === 'camp' ? pick(GENERAL)() : pick([eatsQ, eraQ, plantQ, eatsQ])(id);
const geoQ = dinoQ; // older code calls it geoQ
const dirQ = () => mc('If you walk NORTH and turn around, which way do you face?', 'SOUTH', ['EAST', 'WEST', 'NORTH']);

/* ---------- missions ---------- */
// types: collect (find n items), find (one far-away thing), visit (talk to n little friends), compass (walk in a given direction to find it), ride, race
const QUESTS = {
  camp: [
    { title: 'Fossil spill', icon: '🦴', type: 'collect', mesh: 'bone', need: 6, text: n => `Find the fossil bones (${n}/6)`,
      intro: 'Hoo-hoo! My truck hit a bump and 6 fossil bones bounced out! Can you find them all, Ranger?',
      ask() { const k = R_(2, 5); return { q: `A skeleton needs ${6 + k} bones. You found 6. How many are still missing?`, a: k, step: 1 }; } },
    { title: 'Ranger school', icon: '🦉', type: 'visit', need: 3, text: n => `Teach the owlets (${n}/3)`,
      intro: 'My owlets are learning to be Rex Rangers too! Go and help all 3 with their homework.',
      ask() { return pick(GENERAL)(); } },
    { title: 'The runaway map', icon: '🗺️', type: 'compass', mesh: 'map', need: 1, dir: 1, far: true, text: () => 'Pip\'s map blew to the NORTH-EAST',
      intro: 'WHOOSH! The wind took my treasure map to the NORTH-EAST. That\'s between north and east. Use your compass 🧭!',
      ask() { return mc('NORTH-EAST is between...', 'north and east', ['south and west', 'north and west', 'south and east']); } }
  ],
  fern: [
    { title: 'Fern buffet', icon: '🌿', type: 'collect', mesh: 'fern', need: 8, text: n => `Find juicy fern leaves (${n}/8)`,
      intro: 'Stomp stomp! I\'m SO hungry. Can you find 8 juicy fern leaves for my breakfast?',
      ask() { const k = R_(3, 8); return { q: `Steggy eats 8 ferns for breakfast and ${k} for lunch. How many ferns is that?`, a: 8 + k, step: 1 }; } },
    { title: 'Little stegos', icon: '🦕', type: 'visit', need: 4, text: n => `Help the baby stegos (${n}/4)`,
      intro: 'My little ones are learning about dinosaurs. Can you help all 4 of them?',
      ask() { return pick([() => eatsQ('fern'), () => eraQ('fern'), () => mc('A Stegosaurus has big plates on its...', 'back', ['nose', 'feet', 'ears']), () => mc('The spikes on a Stegosaurus tail are called a...', 'thagomizer', ['toothbrush', 'thingamajig', 'tail-hat'])])(); } },
    { title: 'The lost plate', icon: '🔶', type: 'compass', mesh: 'plate', need: 1, dir: 6, far: true, text: () => 'Steggy\'s back plate rolled WEST',
      intro: 'Oh no! I sneezed and one of my back plates rolled away to the WEST! Use your compass 🧭!',
      ask() { const k = R_(14, 19); return { q: `Steggy has ${k} plates. One fell off. How many are still on her back?`, a: k - 1, step: 1 }; } }
  ],
  desert: [
    { title: 'Dust dash', icon: '🏁', type: 'race', need: 10, time: 75, text: n => `Grab the stars! (${n}/10)`,
      intro: 'Zoom zoom! I\'m the fastest dino in the desert! Can you grab 10 stars before the sand timer runs out?',
      ask() { return mc('The Triassic was...', 'the first time of the dinosaurs', ['the last time of the dinosaurs', 'a kind of sandwich', 'last week']); } },
    { title: 'Mystery tracks', icon: '🐾', type: 'collect', mesh: 'track', need: 6, text: n => `Find the dino footprints (${n}/6)`,
      intro: 'Somebody walked through my desert! Find 6 footprints and we\'ll find out who it was.',
      ask() { const k = R_(2, 5); return { q: `A dino takes ${k} big steps and leaves 2 footprints each step. How many footprints?`, a: k * 2, step: 2 }; } },
    { title: 'Speedy babies', icon: '💨', type: 'visit', need: 3, text: n => `Catch up with the little runners (${n}/3)`,
      intro: 'My babies are just as fast as me! Catch all 3 and answer their questions.',
      ask() { return pick([() => eraQ('desert'), () => plantQ('desert'), () => mc('Coelophysis was small and very...', 'fast', ['slow', 'sleepy', 'square'])])(); } }
  ],
  eggbeach: [
    { title: 'Egg-cellent rescue', icon: '🥚', type: 'collect', mesh: 'egg', need: 8, text: n => `Find the rolling eggs (${n}/8)`,
      intro: 'Help! A big wave rolled my 8 eggs out of the nest! Please bring them back before they hatch!',
      ask() { const k = R_(2, 5); return { q: `There are ${k} nests with 3 eggs in each nest. How many eggs?`, a: k * 3, step: 3 }; } },
    { title: 'Hatch day', icon: '🐣', type: 'visit', need: 4, text: n => `Say hello to the hatchlings (${n}/4)`,
      intro: 'My babies just hatched! They have SO many questions. Can you help them?',
      ask() { return pick([() => mc('Maiasaura means...', 'good mother lizard', ['big tooth lizard', 'egg thief', 'beach dancer']), () => eatsQ('eggbeach'), () => mc('Maiasaura made nests out of...', 'mud and plants', ['ice', 'pizza boxes', 'gold'])])(); } },
    { title: 'Shell sharing', icon: '🐚', type: 'collect', mesh: 'shell', need: 6, far: true, text: n => `Find shiny ammonite shells (${n}/6)`,
      intro: 'My babies want to play with ammonite shells. Find 6 on the far side of the beach!',
      ask() { const k = pick([2, 3]); return { q: `6 shells are shared fairly between ${k} babies. How many shells does each baby get?`, a: 6 / k, step: 1 }; } }
  ],
  volcano: [
    { title: 'Tiny arms, big problem', icon: '🍪', type: 'collect', mesh: 'cookie', need: 6, text: n => `Pick up Rexy's cookies (${n}/6)`,
      intro: 'ROOOAR! ...I mean, hello. I dropped my 6 cookies and my arms are too short to pick them up. Can you help?',
      ask() { return { q: 'A T-Rex has 2 fingers on each hand. How many fingers on 2 hands?', a: 4, step: 1 }; } },
    { title: 'Lava run', icon: '🌋', type: 'race', need: 10, time: 70, text: n => `Grab the stars before it erupts! (${n}/10)`,
      intro: 'The volcano is grumbling! Grab 10 stars before the next big BOOM! Ready?',
      ask() { return lenQ('volcano'); } },
    { title: 'Baby rexes', icon: '🦖', type: 'visit', need: 4, text: n => `Help the baby T-Rexes (${n}/4)`,
      intro: 'My babies want to be as smart as you. Can you help all 4?',
      ask() { return pick([() => mc('A T-Rex tooth was as big as a...', 'banana', ['grain of rice', 'school bus', 'pencil tip']), () => eraQ('volcano'), () => plantQ('volcano'), () => mc('Tyrannosaurus rex means...', 'king of the tyrant lizards', ['little cute lizard', 'banana eater', 'happy tooth'])])(); } }
  ],
  canyon: [
    { title: 'Raptor race', icon: '🏁', type: 'race', need: 10, time: 60, text: n => `Beat Rapto! (${n}/10)`,
      intro: 'Skree! Think you\'re faster than a raptor? Grab 10 stars in one minute!',
      ask() { return mc('Velociraptor was about as big as a...', 'turkey', ['house', 'mouse', 'whale']); } },
    { title: 'Fabulous feathers', icon: '🪶', type: 'collect', mesh: 'feather', need: 6, text: n => `Find Rapto's feathers (${n}/6)`,
      intro: 'Raptors had FEATHERS, did you know? I lost 6 of my best ones doing a cartwheel. Find them!',
      ask() { const k = R_(3, 6); return { q: `${k} raptors each lose 2 feathers. How many feathers is that?`, a: k * 2, step: 2 }; } },
    { title: 'The shiny claw', icon: '✨', type: 'compass', mesh: 'claw', need: 1, dir: 4, far: true, text: () => 'Rapto\'s golden claw is SOUTH',
      intro: 'My golden toe-claw trophy fell into the canyon to the SOUTH! Use your compass 🧭 to find it!',
      ask() { return mc('If the sun rises in the EAST, where does it go down?', 'WEST', ['NORTH', 'SOUTH', 'EAST']); } }
  ],
  lake: [
    { title: 'Long neck ride', icon: '🦕', type: 'ride', need: 1, text: () => 'Ride on Bruno\'s back all around the lake!',
      intro: 'Mmmwooo! My big brother Bruno gives the BEST rides. Climb on his back and go all the way around the lake!',
      ask() { return mc('A Brachiosaurus was as tall as...', 'a 4-storey building', ['a chair', 'a dog', 'a lamp post']); } },
    { title: 'Treetop snacks', icon: '🍃', type: 'collect', mesh: 'leaf', need: 8, text: n => `Find treetop leaves (${n}/8)`,
      intro: 'I eat leaves ALL day long. Can you find 8 extra big ones for me?',
      ask() { const k = R_(2, 5); return { q: `Bella eats 5 baskets of leaves every hour. How many baskets in ${k} hours?`, a: k * 5, step: 5 }; } },
    { title: 'Little long-necks', icon: '🦒', type: 'visit', need: 3, text: n => `Help the baby long-necks (${n}/3)`,
      intro: 'My babies have long necks and long questions! Go help them.',
      ask() { return pick([() => eatsQ('lake'), () => eraQ('lake'), () => lenQ('lake')])(); } }
  ],
  plains: [
    { title: 'Flower crowns', icon: '🌼', type: 'collect', mesh: 'flower', need: 8, text: n => `Pick flowers for Trixie (${n}/8)`,
      intro: 'Hrrumph! I want to make a flower crown for my big frill. Can you pick 8 flowers?',
      ask() { const k = R_(2, 5); return { q: `Every Triceratops has 3 horns. How many horns do ${k} Triceratops have?`, a: k * 3, step: 3 }; } },
    { title: 'Horn school', icon: '🦏', type: 'visit', need: 4, text: n => `Help the baby three-horns (${n}/4)`,
      intro: 'My babies are learning about their horns. Help all 4 of them!',
      ask() { return pick([() => mc('"Tri" in Triceratops means...', 'three', ['two', 'ten', 'tree']), () => eatsQ('plains'), () => eraQ('plains'), () => mc('The big shield on a Triceratops head is called a...', 'frill', ['hat', 'wing', 'fin'])])(); } },
    { title: 'Ring toss', icon: '⭕', type: 'compass', mesh: 'ring', need: 1, dir: 2, far: true, text: () => 'Trixie\'s ring rolled EAST',
      intro: 'I was playing ring toss with my horns and the ring rolled away to the EAST! Use your compass 🧭!',
      ask() { return mc('EAST is the opposite of...', 'WEST', ['NORTH', 'SOUTH', 'EAST']); } }
  ],
  swamp: [
    { title: 'Fishing trip', icon: '🐟', type: 'collect', mesh: 'fish', need: 8, text: n => `Catch fish for Spike (${n}/8)`,
      intro: 'Splish splash! The fish jumped out of my bucket. Can you find 8 fish for my dinner?',
      ask() { const k = R_(2, 5); return { q: `Spike catches 4 fish every hour. How many fish in ${k} hours?`, a: k * 4, step: 4 }; } },
    { title: 'Swim school', icon: '🏊', type: 'visit', need: 3, text: n => `Help the little spinos (${n}/3)`,
      intro: 'My babies are learning to swim AND to think. Help all 3!',
      ask() { return pick([() => eatsQ('swamp'), () => mc('Spinosaurus had a big sail on its...', 'back', ['nose', 'tail tip', 'belly']), () => lenQ('swamp')])(); } },
    { title: 'The lost fishing rod', icon: '🎣', type: 'find', mesh: 'rod', need: 1, far: true, text: () => 'Find Spike\'s fishing rod at the old tree',
      intro: 'I left my lucky fishing rod at the giant old tree. Can you get it for me?',
      ask() { return mc('Spinosaurus was really good at...', 'swimming and fishing', ['flying', 'knitting', 'skiing']); } }
  ],
  cliffs: [
    { title: 'Sun hats', icon: '👒', type: 'collect', mesh: 'hat', need: 6, text: n => `Find Petra's sun hats (${n}/6)`,
      intro: 'Kraa! The wind blew my 6 sun hats off the cliffs! Can you find them?',
      ask() { const k = R_(3, 9); return { q: `Petra has ${k + 6} hats. The wind blows ${k} away. How many are left?`, a: 6, step: 1 }; } },
    { title: 'Cliff dash', icon: '🏁', type: 'race', need: 10, time: 80, text: n => `Grab the stars! (${n}/10)`,
      intro: 'I fly, you run! Grab 10 stars on the peaks before the time runs out!',
      ask() { return mc('Pteranodons flew with wings made of...', 'skin', ['feathers', 'paper', 'leaves']); } },
    { title: 'Chirpy chicks', icon: '🐥', type: 'visit', need: 3, text: n => `Help the pterosaur chicks (${n}/3)`,
      intro: 'My chicks want to learn before their first flight. Help all 3!',
      ask() { return pick([() => mc('Was a Pteranodon a dinosaur?', 'no, a flying reptile', ['yes, a swimming dinosaur', 'no, a bird', 'no, a plane']), () => eatsQ('cliffs'), () => eraQ('cliffs')])(); } }
  ],
  bay: [
    { title: 'Ammonite hunt', icon: '🐚', type: 'collect', mesh: 'shell', need: 8, text: n => `Find ammonite shells (${n}/8)`,
      intro: 'Bloop! I collect ammonite shells. A storm scattered 8 of them. Can you find them?',
      ask() { const k = R_(10, 20); return { q: `Shelly has ${k} shells and finds 8 more. How many shells now?`, a: k + 8, step: 1 }; } },
    { title: 'Turtle tots', icon: '🐢', type: 'visit', need: 4, text: n => `Help the baby turtles (${n}/4)`,
      intro: 'My babies are off to the sea soon. Can you teach them something first?',
      ask() { return pick([() => mc('Archelon was a giant sea...', 'turtle', ['cat', 'tree', 'shark']), () => mc('Mosasaurus lived in the...', 'sea', ['desert', 'sky', 'volcano']), () => eatsQ('bay'), () => lenQ('bay')])(); } },
    { title: 'Message in a bottle', icon: '🍾', type: 'compass', mesh: 'bottle', need: 1, dir: 6, far: true, text: () => 'A bottle washed up in the WEST',
      intro: 'A bottle with a message washed up somewhere to the WEST! Use your compass 🧭 and bring it to me!',
      ask() { return mc('If you face NORTH, WEST is on your...', 'left', ['right', 'back', 'nose']); } }
  ],
  rocks: [
    { title: 'Crystal smash', icon: '💎', type: 'collect', mesh: 'crystal', need: 6, text: n => `Find the crystals (${n}/6)`,
      intro: 'BONK! I smashed a rock with my tail club and 6 crystals flew out! Can you collect them?',
      ask() { const k = R_(2, 5); return { q: `Tank smashes ${k} rocks. Each rock breaks into 3 pieces. How many pieces?`, a: k * 3, step: 3 }; } },
    { title: 'The drum', icon: '🥁', type: 'find', mesh: 'drum', need: 1, far: true, text: () => 'Get Tank\'s drum at the giant boulder',
      intro: 'I play the drums with my tail! I left my drum at the giant boulder. Can you get it?',
      ask() { return mc('Ankylosaurus had a big club on its...', 'tail', ['head', 'nose', 'foot']); } },
    { title: 'Tiny tanks', icon: '🛡️', type: 'visit', need: 3, text: n => `Help the baby tanks (${n}/3)`,
      intro: 'My babies are covered in armour, but they still need your help!',
      ask() { return pick([() => eatsQ('rocks'), () => eraQ('rocks'), () => mc('Why did Ankylosaurus have armour?', 'to stay safe from T-Rex', ['to look pretty', 'to swim faster', 'to stay warm'])])(); } }
  ],
  honk: [
    { title: 'Lost notes', icon: '🎵', type: 'collect', mesh: 'note', need: 8, text: n => `Find the music notes (${n}/8)`,
      intro: 'HOOONK! My song notes flew out of my crest! Find all 8 so I can sing again!',
      ask() { const s = pick([2, 5, 10]), a = R_(1, 4) * s; return { q: `Count on: ${a}, ${a + s}, ${a + s * 2}, ... What comes next?`, a: a + s * 3, step: s }; } },
    { title: 'The choir', icon: '🎶', type: 'visit', need: 4, text: n => `Help the little honkers (${n}/4)`,
      intro: 'My choir needs help with their homework before the big concert!',
      ask() { return pick([() => mc('Parasaurolophus used its crest to...', 'honk loudly', ['drink water', 'catch fish', 'dig holes']), () => eatsQ('honk'), () => eraQ('honk')])(); } },
    { title: 'Conga race', icon: '🏁', type: 'race', need: 10, time: 75, text: n => `Grab the stars! (${n}/10)`,
      intro: 'Let\'s dance! Grab 10 stars before the song ends!',
      ask() { return { q: 'A song has 4 beats in every bar. How many beats in 5 bars?', a: 20, step: 4 }; } }
  ],
  ice: [
    { title: 'Snowball fight', icon: '❄️', type: 'collect', mesh: 'snowball', need: 6, text: n => `Find snowballs (${n}/6)`,
      intro: 'Pfrrrooo! Let\'s have a snowball fight! First find 6 snowballs!',
      ask() { const k = R_(7, 12); return { q: `Woolly has ${k} snowballs and throws 6. How many are left?`, a: k - 6, step: 1 }; } },
    { title: 'Woolly babies', icon: '🦣', type: 'visit', need: 3, text: n => `Help the baby mammoths (${n}/3)`,
      intro: 'My babies want to know about the Ice Age. Can you help them?',
      ask() { return pick([() => mc('Did mammoths live with the dinosaurs?', 'no, much later', ['yes, as best friends', 'yes, in the sea', 'only in summer']), () => mc('Mammoths stayed warm with...', 'long thick hair', ['umbrellas', 'sunglasses', 'feathers']), () => eatsQ('ice')])(); } },
    { title: 'Frosty earmuffs', icon: '🎧', type: 'compass', mesh: 'earmuffs', need: 1, dir: 0, far: true, text: () => 'Woolly\'s earmuffs are NORTH',
      intro: 'Brrr! My earmuffs blew away to the NORTH. Use your compass 🧭 to find them!',
      ask() { return mc('On a map, NORTH is usually...', 'at the top', ['at the bottom', 'on the left', 'on the right']); } }
  ]
};

/* ---------- every dinosaur friend has a few jokes (told when their missions are done) ---------- */
const JOKES = {
  camp: [['What do you call a dinosaur that is sleeping?', 'A dino-SNORE! Hoo-hoo!'], ['Why can\'t you hear a pterodactyl go to the bathroom?', 'Because the P is silent! Hoo!']],
  fern: [['What do you call a Stegosaurus with a cold?', 'A Steg-o-SNEEZE-us! ACHOO!'], ['Why did the Stegosaurus eat so many ferns?', 'Because she was a leaf-y eater!']],
  desert: [['What do you call a dinosaur that runs really fast?', 'A Dino-ZOOM! Zoom zoom!'], ['Why don\'t dinosaurs ever get lost in the desert?', 'They always follow their TRACKS!']],
  eggbeach: [['What did the baby dinosaur say when it hatched?', 'I\'m EGG-cited to meet you!'], ['Why did the egg go to school?', 'To get EGG-ucated!']],
  volcano: [['Why can\'t a T-Rex clap?', 'Because they\'re all extinct! ...and my arms are too short. ROAR!'], ['What does a T-Rex eat for breakfast?', 'Anything it wants! ...But I prefer cookies.']],
  canyon: [['What do you call a raptor that does cartwheels?', 'A show-off! That\'s me! Skree!'], ['Why are raptors good at parties?', 'They bring the FEATHER boas!']],
  lake: [['Why do long-necks have such long necks?', 'Because their feet smell! Mmmwoooo!'], ['How do you know a Brachiosaurus is under your bed?', 'Your nose is touching the ceiling!']],
  plains: [['What do you call a Triceratops that is sitting on you?', 'Squashed! Hrrumph, sorry!'], ['Why did Trixie go to the hairdresser?', 'To fix her FRILL-do!']],
  swamp: [['What does a Spinosaurus eat with fish?', 'Chips, of course! Splish splash!'], ['Why don\'t fish play tennis?', 'They\'re afraid of the NET!']],
  cliffs: [['Why did Petra take an umbrella to the cliffs?', 'Because of the RAIN-odons! Kraa!'], ['What do you call a pterosaur that loves maths?', 'A PTER-a-SUM!']],
  bay: [['What do turtles wear to a party?', 'Shell-suits! Bloop!'], ['Why was the turtle so slow at the race?', 'She stopped for a nap! Zzz...']],
  rocks: [['What music do dinosaurs like best?', 'ROCK music! BONK BONK!'], ['Why did Tank sit on a rock?', 'To be a little boulder!']],
  honk: [['What do you call a dinosaur with a trumpet?', 'A HONK-osaurus! HOOONK!'], ['Why did the music note need a ladder?', 'To reach the HIGH notes!']],
  ice: [['What do mammoths use to keep their ears warm?', 'Ear-MAMMOTH-s! Pfrrrooo!'], ['Why do mammoths have fur coats?', 'Because they\'d look silly in jackets!']]
};
