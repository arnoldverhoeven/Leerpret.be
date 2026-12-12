'use strict';
/* Wacky Isle: the animals, their facts, the gear, and the builder that turns them into 3D critters (and wacky mixes).
   A critter = body of animal A + head of animal B + gear (hat, face, neck, body, feet) + a colour. */

/* ---------- animals ----------
   eil: world index (see EILAND in world.js)
   gewicht, snel, groot: real proportions (only to compare, never shown with units)
   eten/thuis/kan: for the Fact Tree. fantasie: no quiz questions. oud: extinct (no habitat questions) */
const DIER = {
  // 0 Coconut Cove
  kroko: {eil:0, en:'Crocodile', nl:'Krokodil',  pre:'Kroko',  suf:'dillo',  kl:['#4f9a3e','#c9d77a','#2f6a28'], body:{k:'vier',len:1.05,w:.34,h:.42,ht:.26,poot:.17,staart:'lang',rug:1,nagel:1}, kop:{k:'kroko'}, gewicht:500, snel:35, groot:450, eten:'vlees', thuis:'rivier', kan:['zwem'],
    feit:{en:'A crocodile can stay under water for a very long time without breathing.', nl:'Een krokodil kan heel lang onder water blijven zonder adem te halen.'}},
  haai:  {eil:0, en:'Shark',     nl:'Haai',      pre:'Squa',   suf:'lino',   kl:['#6d8fb3','#f2f4f6','#47658a'], body:{k:'vis',len:1.1,w:.34,h:.55,kieuw:1}, kop:{k:'haai'}, gewicht:800, snel:50, groot:500, eten:'vis', thuis:'zee', kan:['zwem'],
    feit:{en:'Sharks grow new teeth their whole life.', nl:'Haaien krijgen hun hele leven nieuwe tanden.'}},
  kikker:{eil:0, en:'Frog',      nl:'Kikker',    pre:'Rano',   suf:'cchio',  kl:['#5ccb3a','#f3e36b','#2e8a23'], body:{k:'vier',len:.55,w:.4,h:.34,ht:.3,poot:.1,staart:'geen',vlek:1,vlekkl:'#3fa52a'}, kop:{k:'kikker'}, gewicht:.3, snel:8, groot:10, eten:'insect', thuis:'vijver', kan:['zwem','spring'],
    feit:{en:'A frog does not drink with its mouth: it soaks up water through its skin.', nl:'Een kikker drinkt niet met zijn mond, maar neemt water op door zijn huid.'}},
  flamingo:{eil:0,en:'Flamingo', nl:'Flamingo',  pre:'Flami',  suf:'ngetto', kl:['#ff8fb0','#ffc1d4','#e85d8a'], body:{k:'twee',w:.26,h:.5,ht:.27,poot:.62,dun:1,nek:.42,staart:'veer',vleugel:4}, kop:{k:'snavel',kl:'#2a2224',krom:1,lang:.22,klein:1}, gewicht:3, snel:55, groot:140, eten:'garnaal', thuis:'meer', kan:['vlieg','zwem'],
    feit:{en:'Flamingos are pink because of the tiny shrimp they eat.', nl:'Flamingo\'s zijn roze door de kleine garnaaltjes die ze eten.'}},
  schild:{eil:0, en:'Turtle',    nl:'Schildpad', pre:'Tarta',  suf:'rughino',kl:['#7b9a3c','#b9d77b','#4d6a24'], body:{k:'schild',len:.6,w:.5,h:.3}, kop:{k:'rond',klein:1}, gewicht:150, snel:1, groot:120, eten:'plant', thuis:'zee', kan:['zwem'],
    feit:{en:'Some turtles live to be more than 100 years old.', nl:'Sommige schildpadden worden meer dan 100 jaar oud.'}},
  aap:   {eil:0, en:'Monkey',    nl:'Aap',       pre:'Scimmi', suf:'otto',   kl:['#8a5a35','#f0c9a0','#5e3a20'], body:{k:'twee',w:.3,h:.62,ht:.32,poot:.28,armen:1,staart:'krul'}, kop:{k:'aap'}, gewicht:8, snel:35, groot:60, eten:'fruit', thuis:'jungle', kan:['klim'],
    feit:{en:'Some monkeys can hang from a branch with their tail.', nl:'Sommige apen kunnen met hun staart aan een tak hangen.'}},
  // 1 Mushroom Hollow
  vosrood:{eil:1,en:'Fox',       nl:'Vos',       pre:'Volpa',  suf:'rossa',  kl:['#f07a24','#fff4e6','#2a2428'], body:{k:'vier',len:.75,w:.26,h:.45,ht:.24,poot:.24,staart:'pluim',sok:1}, kop:{k:'vos'}, gewicht:6, snel:50, groot:90, eten:'muis', thuis:'bos', kan:['spring','zwem'],
    feit:{en:'A fox can hear a mouse squeak from very far away.', nl:'Een vos kan een muis van heel ver horen piepen.'}},
  uil:   {eil:1, en:'Owl',       nl:'Uil',       pre:'Guf',    suf:'etto',   kl:['#b98a5a','#f1e2c8','#6a4a2a'], body:{k:'twee',w:.36,h:.55,ht:.36,poot:.08,vleugel:3,buik:1}, kop:{k:'uil'}, gewicht:2, snel:65, groot:60, eten:'muis', thuis:'bos', kan:['vlieg'],
    feit:{en:'An owl can turn its head almost all the way around.', nl:'Een uil kan zijn kop bijna helemaal rond draaien.'}},
  egel:  {eil:1, en:'Hedgehog',  nl:'Egel',      pre:'Ricci',  suf:'olino',  kl:['#c99a6a','#f3dcc0','#5a3a24'], body:{k:'vier',len:.6,w:.36,h:.3,ht:.26,poot:.1,staart:'geen',stekel:1}, kop:{k:'egel'}, gewicht:1, snel:6, groot:25, eten:'insect', thuis:'tuin', kan:['zwem'],
    feit:{en:'A hedgehog has about 5,000 spikes and rolls into a ball when it is scared.', nl:'Een egel heeft zo\'n 5.000 stekels en rolt zich op als hij schrikt.'}},
  konijn:{eil:1, en:'Bunny',     nl:'Konijn',    pre:'Coni',   suf:'glietto',kl:['#f3efe9','#ffd1dc','#c9b9a8'], body:{k:'vier',len:.55,w:.34,h:.36,ht:.3,poot:.12,staart:'pompon'}, kop:{k:'konijn'}, gewicht:2, snel:55, groot:40, eten:'gras', thuis:'weide', kan:['spring','graaf'],
    feit:{en:'A bunny\'s teeth never stop growing, so it chews all day.', nl:'De tanden van een konijn groeien altijd door, dus het knabbelt de hele dag.'}},
  slak:  {eil:1, en:'Snail',     nl:'Slak',      pre:'Luma',   suf:'chino',  kl:['#b7d36a','#e8c07a','#a8642c'], body:{k:'slak',len:.7,w:.24,h:.5}, kop:{k:'slak'}, gewicht:.02, snel:.05, groot:5, eten:'blad', thuis:'tuin', kan:[],
    feit:{en:'A snail carries its house on its back and can sleep for months.', nl:'Een slak draagt zijn huisje op zijn rug en kan maanden slapen.'}},
  // 2 Bubblegum Bay
  axolotl:{eil:2,en:'Axolotl',   nl:'Axolotl',   pre:'Axo',    suf:'lottino',kl:['#ffaacb','#ffd7e6','#ff5c95'], body:{k:'vier',len:.8,w:.28,h:.3,ht:.2,poot:.12,staart:'vin'}, kop:{k:'axolotl'}, gewicht:.2, snel:2, groot:25, eten:'insect', thuis:'meer', kan:['zwem'],
    feit:{en:'An axolotl can grow back a lost leg.', nl:'Een axolotl kan een verloren poot terug laten groeien.'}},
  octo:  {eil:2, en:'Octopus',   nl:'Octopus',   pre:'Pol',    suf:'potto',  kl:['#a46be8','#d9bcff','#6c3ab8'], body:{k:'octo',w:.42,h:.5}, kop:{k:'octo'}, gewicht:15, snel:40, groot:90, eten:'schelp', thuis:'zee', kan:['zwem'],
    feit:{en:'An octopus has three hearts and blue blood.', nl:'Een octopus heeft drie harten en blauw bloed.'}},
  krab:  {eil:2, en:'Crab',      nl:'Krab',      pre:'Grancho',suf:'chio',   kl:['#ef4b3a','#ffb199','#b8251a'], body:{k:'krab',w:.48,h:.22}, kop:{k:'krab'}, gewicht:1, snel:15, groot:20, eten:'schelp', thuis:'strand', kan:['zwem','graaf'],
    feit:{en:'Most crabs walk sideways.', nl:'De meeste krabben lopen zijwaarts.'}},
  capy:  {eil:2, en:'Capybara',  nl:'Capibara',  pre:'Capy',   suf:'barone', kl:['#a87a4e','#c99c6c','#5e4026'], body:{k:'vier',len:.85,w:.4,h:.5,ht:.34,poot:.2,staart:'geen',dik:1}, kop:{k:'capy'}, gewicht:50, snel:35, groot:130, eten:'gras', thuis:'rivier', kan:['zwem'],
    feit:{en:'Capybaras are the biggest rodents in the world, and other animals love to sit on them.', nl:'Capibara\'s zijn de grootste knaagdieren ter wereld, en andere dieren zitten graag op hun rug.'}},
  eend:  {eil:2, en:'Duck',      nl:'Eend',      pre:'Ana',    suf:'trello', kl:['#fff3c2','#ffe066','#ff9a1f'], body:{k:'twee',w:.32,h:.5,ht:.32,poot:.1,vleugel:2,staart:'eend',oranjevoet:1}, kop:{k:'eend'}, gewicht:1, snel:80, groot:50, eten:'plant', thuis:'vijver', kan:['zwem','vlieg'],
    feit:{en:'Ducks have waterproof feathers.', nl:'Eenden hebben waterdichte veren.'}},
  // 3 Jungle Jamboree
  olifant:{eil:3,en:'Elephant',  nl:'Olifant',   pre:'Elefa',  suf:'ntone',  kl:['#9aa3ad','#c8ced5','#6d757f'], body:{k:'vier',len:.9,w:.5,h:.82,ht:.46,poot:.4,dik:1,staart:'kwast',nagel:1}, kop:{k:'olifant'}, gewicht:5000, snel:25, groot:600, eten:'plant', thuis:'savanne', kan:['zwem'],
    feit:{en:'An elephant uses its trunk to drink, to smell and to say hello.', nl:'Een olifant gebruikt zijn slurf om te drinken, te ruiken én om hallo te zeggen.'}},
  giraf: {eil:3, en:'Giraffe',   nl:'Giraf',     pre:'Gira',   suf:'ffina',  kl:['#f2c14e','#fff1c7','#9a5a1c'], body:{k:'vier',len:.7,w:.3,h:1.0,ht:.3,poot:.75,nek:.9,staart:'kwast',vlek:1,hoef:1,manen:1}, kop:{k:'giraf'}, gewicht:1200, snel:55, groot:550, eten:'blad', thuis:'savanne', kan:[],
    feit:{en:'The giraffe is the tallest animal in the world.', nl:'De giraf is het hoogste dier ter wereld.'}},
  tijger:{eil:3, en:'Tiger',     nl:'Tijger',    pre:'Tigr',   suf:'otto',   kl:['#f08a24','#fff4e6','#1d1512'], body:{k:'vier',len:.9,w:.34,h:.6,ht:.3,poot:.32,staart:'ring',streep:1}, kop:{k:'kat',streep:1}, gewicht:220, snel:60, groot:300, eten:'vlees', thuis:'jungle', kan:['zwem','klim'],
    feit:{en:'No two tigers have the same stripes.', nl:'Geen twee tijgers hebben dezelfde strepen.'}},
  papegaai:{eil:3,en:'Parrot',   nl:'Papegaai',  pre:'Pappa',  suf:'gallo',  kl:['#e8352b','#2f6fe0','#ffd21f'], body:{k:'twee',w:.26,h:.62,ht:.3,poot:.16,vleugel:1,staart:'veer'}, kop:{k:'snavel',kl:'#ffd21f',krom:1,lang:.16,kuif:1}, gewicht:1, snel:50, groot:40, eten:'fruit', thuis:'jungle', kan:['vlieg','klim'],
    feit:{en:'Some parrots can copy words they hear.', nl:'Sommige papegaaien kunnen woorden nazeggen.'}},
  panda: {eil:3, en:'Panda',     nl:'Panda',     pre:'Pando',  suf:'lino',   kl:['#f7f5f0','#1d1b1e','#1d1b1e'], body:{k:'vier',len:.72,w:.45,h:.6,ht:.4,poot:.28,dik:1,staart:'kort',panda:1,bamboe:1}, kop:{k:'beer',panda:1}, gewicht:110, snel:30, groot:160, eten:'bamboe', thuis:'bos', kan:['klim'],
    feit:{en:'A panda eats bamboo almost all day long.', nl:'Een panda eet bijna de hele dag bamboe.'}},
  luiaard:{eil:3,en:'Sloth',     nl:'Luiaard',   pre:'Bradi',  suf:'pino',   kl:['#a58a6a','#e4d3b8','#5b4632'], body:{k:'twee',w:.32,h:.6,ht:.34,poot:.2,armen:1,lang:1,klauw:1}, kop:{k:'luiaard'}, gewicht:5, snel:.3, groot:60, eten:'blad', thuis:'jungle', kan:['klim','zwem'],
    feit:{en:'A sloth can sleep up to 15 hours a day.', nl:'Een luiaard slaapt soms wel 15 uur per dag.'}},
  // 4 Frostbite Fjord
  pinguin:{eil:4,en:'Penguin',   nl:'Pinguïn',   pre:'Pingui', suf:'nello',  kl:['#23252d','#ffffff','#ff9a1f'], body:{k:'twee',w:.34,h:.62,ht:.4,poot:.08,vleugel:2,buik:1,oranjevoet:1}, kop:{k:'snavel',kl:'#ff9a1f',lang:.13,wang:'#ffd23f'}, gewicht:30, snel:10, groot:110, eten:'vis', thuis:'ijs', kan:['zwem'],
    feit:{en:'Penguins cannot fly, but they are super fast swimmers.', nl:'Pinguïns kunnen niet vliegen, maar ze zwemmen supersnel.'}},
  ijsbeer:{eil:4,en:'Polar bear',nl:'IJsbeer',   pre:'Orso',   suf:'polo',   kl:['#f4f1ea','#e4ded0','#26232a'], body:{k:'vier',len:.95,w:.46,h:.66,ht:.4,poot:.34,dik:1,staart:'kort',nagel:1}, kop:{k:'beer'}, gewicht:500, snel:40, groot:250, eten:'vis', thuis:'ijs', kan:['zwem'],
    feit:{en:'Under its white fur, a polar bear has black skin.', nl:'Onder zijn witte vacht heeft een ijsbeer een zwarte huid.'}},
  walrus:{eil:4, en:'Walrus',    nl:'Walrus',    pre:'Triche', suf:'cone',   kl:['#b07a5a','#d6a585','#7a4d34'], body:{k:'vis',len:1.0,w:.5,h:.5,dik:1}, kop:{k:'walrus'}, gewicht:1200, snel:30, groot:350, eten:'schelp', thuis:'ijs', kan:['zwem'],
    feit:{en:'A walrus uses its tusks to pull itself out of the water.', nl:'Een walrus gebruikt zijn slagtanden om zich uit het water te trekken.'}},
  vos:   {eil:4, en:'Arctic fox',nl:'Poolvos',   pre:'Volp',   suf:'ino',    kl:['#f5f3ef','#ffffff','#2a2428'], body:{k:'vier',len:.75,w:.26,h:.45,ht:.24,poot:.24,staart:'pluim'}, kop:{k:'vos'}, gewicht:4, snel:50, groot:70, eten:'muis', thuis:'ijs', kan:['zwem'],
    feit:{en:'The arctic fox is white in winter and brown in summer.', nl:'De poolvos is in de winter wit en in de zomer bruin.'}},
  zeehond:{eil:4,en:'Seal',      nl:'Zeehond',   pre:'Foch',   suf:'ino',    kl:['#8d95a0','#c9ced6','#5d6470'], body:{k:'vis',len:.95,w:.36,h:.44,vlek:1}, kop:{k:'zeehond'}, gewicht:100, snel:30, groot:170, eten:'vis', thuis:'zee', kan:['zwem'],
    feit:{en:'Seals can sleep under water.', nl:'Zeehonden kunnen onder water slapen.'}},
  yeti:  {eil:4, en:'Yeti',      nl:'Yeti',      pre:'Yetu',   suf:'ccione', kl:['#f2f5fb','#9fc6f0','#5b86c4'], body:{k:'twee',w:.42,h:.78,ht:.44,poot:.24,armen:1,vacht:1,klauw:1}, kop:{k:'yeti'}, gewicht:400, snel:20, groot:250, fantasie:1, eten:'fruit', thuis:'ijs', kan:[],
    feit:{en:'Nobody has ever really seen a yeti. Except you!', nl:'Niemand heeft ooit echt een yeti gezien. Behalve jij!'}},
  // 5 Sizzle Safari
  leeuw: {eil:5, en:'Lion',      nl:'Leeuw',     pre:'Leo',    suf:'nardo',  kl:['#e8b35a','#fff0d2','#a8561c'], body:{k:'vier',len:.9,w:.36,h:.62,ht:.32,poot:.34,staart:'kwast',nagel:1}, kop:{k:'leeuw'}, gewicht:190, snel:80, groot:250, eten:'vlees', thuis:'savanne', kan:['zwem'],
    feit:{en:'A lion\'s roar can be heard 8 kilometres away.', nl:'Je kan het brullen van een leeuw op 8 kilometer horen.'}},
  zebra: {eil:5, en:'Zebra',     nl:'Zebra',     pre:'Zebr',   suf:'etta',   kl:['#fbfbf6','#fbfbf6','#1d1b1e'], body:{k:'vier',len:.85,w:.3,h:.72,ht:.32,poot:.48,staart:'kwast',streep:1,hoef:1,manen:1}, kop:{k:'paard',streep:1}, gewicht:350, snel:65, groot:230, eten:'gras', thuis:'savanne', kan:['zwem'],
    feit:{en:'Every zebra has its own stripe pattern, like a fingerprint.', nl:'Elke zebra heeft zijn eigen strepen, zoals een vingerafdruk.'}},
  nijlpaard:{eil:5,en:'Hippo',   nl:'Nijlpaard', pre:'Ippo',   suf:'potamo', kl:['#9a8aa8','#e8b7c2','#5e5070'], body:{k:'vier',len:1.0,w:.52,h:.6,ht:.42,poot:.22,dik:1,staart:'kort',nagel:1}, kop:{k:'nijlpaard'}, gewicht:1500, snel:30, groot:400, eten:'gras', thuis:'rivier', kan:['zwem'],
    feit:{en:'Hippos spend most of the day in water to stay cool.', nl:'Nijlpaarden liggen het grootste deel van de dag in het water om koel te blijven.'}},
  neushoorn:{eil:5,en:'Rhino',   nl:'Neushoorn', pre:'Rino',   suf:'cerone', kl:['#9aa0a6','#c6cbd0','#6c7278'], body:{k:'vier',len:1.0,w:.48,h:.62,ht:.4,poot:.3,dik:1,staart:'kort',nagel:1,plooi:1}, kop:{k:'neushoorn'}, gewicht:2300, snel:50, groot:380, eten:'gras', thuis:'savanne', kan:[],
    feit:{en:'A rhino\'s horn is made of the same stuff as your fingernails.', nl:'De hoorn van een neushoorn is gemaakt van hetzelfde spul als jouw nagels.'}},
  stokstaart:{eil:5,en:'Meerkat',nl:'Stokstaartje',pre:'Suri', suf:'catino', kl:['#d6a868','#f3dcb3','#5a3a24'], body:{k:'twee',w:.22,h:.7,ht:.3,poot:.16,armen:1,staart:'dun'}, kop:{k:'stok'}, gewicht:1, snel:30, groot:30, eten:'insect', thuis:'woestijn', kan:['graaf'],
    feit:{en:'Meerkats take turns standing guard while the others eat.', nl:'Stokstaartjes houden om beurten de wacht terwijl de anderen eten.'}},
  // 6 Dino Volcano
  trex:  {eil:6, en:'T-rex',     nl:'T-rex',     pre:'Rexo',   suf:'sauro',  kl:['#5dbb63','#d9e88a','#2f7a3a'], body:{k:'twee',w:.42,h:.8,ht:.44,poot:.34,staart:'dino',armpjes:1,rug:1,dino:1}, kop:{k:'trex'}, gewicht:8000, snel:25, groot:1200, oud:1, eten:'vlees', thuis:'bos', kan:[],
    feit:{en:'The T-rex had teeth as big as bananas.', nl:'De T-rex had tanden zo groot als bananen.'}},
  tricera:{eil:6,en:'Triceratops',nl:'Triceratops',pre:'Trico', suf:'pone',   kl:['#4fa3d9','#bfe3f7','#2a6a9a'], body:{k:'vier',len:1.0,w:.46,h:.6,ht:.38,poot:.28,dik:1,staart:'lang',nagel:1}, kop:{k:'tricera'}, gewicht:9000, snel:30, groot:900, oud:1, eten:'plant', thuis:'bos', kan:[],
    feit:{en:'Triceratops had three horns and a big bony frill.', nl:'Triceratops had drie hoorns en een grote benen kraag.'}},
  ptero: {eil:6, en:'Pterodactyl',nl:'Pterodactylus',pre:'Ptero',suf:'dattilo',kl:['#e8803a','#ffd1a1','#a8481c'], body:{k:'twee',w:.26,h:.5,ht:.3,poot:.18,vleugel:5}, kop:{k:'ptero'}, gewicht:20, snel:70, groot:600, oud:1, eten:'vis', thuis:'zee', kan:['vlieg'],
    feit:{en:'Pterodactyls were flying reptiles, not dinosaurs.', nl:'Pterodactylussen waren vliegende reptielen, geen dinosaurussen.'}},
  draak: {eil:6, en:'Dragon',    nl:'Draak',     pre:'Drago',  suf:'nzino',  kl:['#d9342b','#ffcf5a','#8a1a14'], body:{k:'vier',len:.95,w:.38,h:.58,ht:.34,poot:.26,staart:'draak',rug:1,vleugel:5,nagel:1}, kop:{k:'draak'}, gewicht:3000, snel:90, groot:800, fantasie:1, eten:'vlees', thuis:'bos', kan:['vlieg'],
    feit:{en:'Dragons only exist in stories. And on Wacky Isle!', nl:'Draken bestaan alleen in verhalen. En op Wacky Isle!'}},
  // 7 Rainbow Cloud Kingdom
  eenhoorn:{eil:7,en:'Unicorn',  nl:'Eenhoorn',  pre:'Unicor', suf:'nella',  kl:['#ffffff','#ffd6f0','#b98cff'], body:{k:'vier',len:.85,w:.3,h:.72,ht:.32,poot:.48,staart:'regenboog',hoef:1,manen:2}, kop:{k:'paard',hoorn:1}, gewicht:450, snel:70, groot:230, fantasie:1, eten:'gras', thuis:'weide', kan:['spring'],
    feit:{en:'Unicorns are magical: their horn sparkles in the rain.', nl:'Eenhoorns zijn magisch: hun hoorn glinstert in de regen.'}},
  schaap:{eil:7, en:'Sheep',     nl:'Schaap',    pre:'Peco',   suf:'rella',  kl:['#fbf8f2','#3a3036','#3a3036'], body:{k:'vier',len:.7,w:.42,h:.5,ht:.38,poot:.22,staart:'kort',wol:1,hoef:1,donkerpoot:1}, kop:{k:'schaap'}, gewicht:70, snel:40, groot:120, eten:'gras', thuis:'boerderij', kan:['spring'],
    feit:{en:'A sheep\'s wool keeps growing until it gets a haircut.', nl:'De wol van een schaap blijft groeien tot het geschoren wordt.'}},
  bij:   {eil:7, en:'Bee',       nl:'Bij',       pre:'Ape',    suf:'zzina',  kl:['#ffcf2a','#1d1b1e','#1d1b1e'], body:{k:'twee',w:.3,h:.48,ht:.3,poot:.08,streep:1,vleugel:6,angel:1}, kop:{k:'bij'}, gewicht:.0001, snel:25, groot:2, eten:'nectar', thuis:'tuin', kan:['vlieg'],
    feit:{en:'Bees dance to tell each other where the best flowers are.', nl:'Bijen dansen om elkaar te vertellen waar de beste bloemen staan.'}},
  varken:{eil:7, en:'Pig',       nl:'Varken',    pre:'Porcel', suf:'lino',   kl:['#ffb3c4','#ffd7df','#e87a96'], body:{k:'vier',len:.75,w:.38,h:.46,ht:.34,poot:.16,staart:'krul',hoef:1,vleugel:7}, kop:{k:'varken'}, gewicht:100, snel:17, groot:120, eten:'plant', thuis:'boerderij', kan:['zwem'],
    feit:{en:'Pigs are very smart, and they love to roll in mud to cool down.', nl:'Varkens zijn heel slim en rollen graag in de modder om af te koelen.'}}
};
const DIEREN = Object.keys(DIER);

/* ---------- gear: five slots, each with a fake-Italian word for the name ---------- */
const GEAR = {
  h: { top:{en:'Top hat',nl:'Hoge hoed',w:'Cappellone',p:30,n:6}, feest:{en:'Party hat',nl:'Feesthoedje',w:'Festino',p:12}, cowboy:{en:'Cowboy hat',nl:'Cowboyhoed',w:'Cowboyo',p:25,n:4},
    muts:{en:'Beanie',nl:'Muts',w:'Berrettino',p:15}, chef:{en:'Chef hat',nl:'Koksmuts',w:'Cuochino',p:20,n:6}, piraat:{en:'Pirate hat',nl:'Piratenhoed',w:'Piratello',p:35,n:10},
    propeller:{en:'Propeller cap',nl:'Propellerpet',w:'Elicottero',p:28,n:8}, viking:{en:'Viking helmet',nl:'Vikinghelm',w:'Vikingone',p:40,n:14}, bloem:{en:'Flower crown',nl:'Bloemenkrans',w:'Fiorello',p:18},
    kroon:{en:'Crown',nl:'Kroon',w:'Coronato',p:60,n:18}, koptel:{en:'Headphones',nl:'Koptelefoon',w:'Cuffietto',p:32,n:8}, banaan:{en:'Banana',nl:'Banaan',w:'Bananini',p:10},
    ijsje:{en:'Ice cream',nl:'IJsje',w:'Gelatino',p:14}, ananas:{en:'Pineapple',nl:'Ananas',w:'Ananassa',p:16}, croissant:{en:'Croissant',nl:'Croissant',w:'Croissantino',p:12} },
  f: { bril:{en:'Sunglasses',nl:'Zonnebril',w:'Occhialoni',p:20}, hart:{en:'Heart glasses',nl:'Hartjesbril',w:'Cuoricino',p:24,n:5}, nerd:{en:'Nerd glasses',nl:'Nerdbril',w:'Occhialino',p:16},
    monocle:{en:'Monocle',nl:'Monocle',w:'Monoclo',p:30,n:10}, snor:{en:'Moustache',nl:'Snor',w:'Baffone',p:14} },
  n: { strik:{en:'Bow tie',nl:'Strikje',w:'Farfallino',p:12}, sjaal:{en:'Scarf',nl:'Sjaal',w:'Sciarpetta',p:16}, medaille:{en:'Gold medal',nl:'Gouden medaille',w:'Medaglione',p:45,n:16}, lei:{en:'Flower lei',nl:'Bloemenketting',w:'Hawaiano',p:18} },
  l: { donut:{en:'Donut float',nl:'Donutband',w:'Donutto',p:22,n:3}, cape:{en:'Hero cape',nl:'Heldencape',w:'Supereroe',p:38,n:12}, rugzak:{en:'Backpack',nl:'Rugzak',w:'Zainetto',p:20,n:5} },
  v: { sneakers:{en:'Sneakers',nl:'Sneakers',w:'Sneakerini',p:26,n:3} }
};
const SLOTS = ['h','f','n','l','v'];
const SLOTNAAM = {h:{en:'Hat',nl:'Hoed'},f:{en:'Face',nl:'Gezicht'},n:{en:'Neck',nl:'Nek'},l:{en:'Body',nl:'Lijf'},v:{en:'Feet',nl:'Voeten'}};
const ALLEGEAR = SLOTS.flatMap(s=>Object.keys(GEAR[s]).map(k=>[s,k]));
const KLEUR = [null,'#ff6fb5','#59c8ff','#b98cff','#ffd23f','#5ee07a','#ff7a3d']; // 0 = natural colour

/* a critter: {id, a: body, b: head, c: colour, g:{h,f,n,l,v}} — older saves used w.s (one snack) */
function normWezen(w){
  if(!w||!DIER[w.a]||!DIER[w.b])return null; const g={};
  const oud={banaan:'h',ijsje:'h',ananas:'h',croissant:'h',kroon:'h',bril:'f',donut:'l',sneakers:'v'};
  if(w.s&&oud[w.s])g[oud[w.s]]=w.s;
  if(w.g&&typeof w.g==='object') for(const s of SLOTS) if(GEAR[s][w.g[s]]) g[s]=w.g[s];
  return {id:w.id|0,a:w.a,b:w.b,c:KLEUR[w.c]!==undefined?w.c|0:0,g};
}
const gearAantal = w => SLOTS.filter(s=>w.g&&w.g[s]).length;
const wezenSleutel = w => `${w.a}.${w.b}.${w.c}.${SLOTS.map(s=>w.g&&w.g[s]||'').join('.')}`;
function wezenNaam(w){
  const A=DIER[w.a], B=DIER[w.b], n = w.a===w.b ? B.pre+B.suf : B.pre+A.suf;
  const eerste = SLOTS.map(s=>w.g&&w.g[s]&&GEAR[s][w.g[s]].w).find(Boolean);
  return n + (eerste ? ' '+eerste : '');
}
// rarity: 0 common, 1 rare, 2 epic, 3 legendary
const zeldzaam = w => Math.max(0,Math.min(3, (w.a!==w.b?1:0) + Math.min(2,gearAantal(w)) + (w.c>0?1:0) + (DIER[w.a].eil>=3||DIER[w.b].eil>=3?1:0) - (gearAantal(w)>=2&&w.a===w.b&&!w.c?1:0)));
const ZELD = [{nl:'Gewoon',en:'Common',kl:'#8a93a6'},{nl:'Zeldzaam',en:'Rare',kl:'#2f9a45'},{nl:'Episch',en:'Epic',kl:'#7a4fd0'},{nl:'Legendarisch',en:'Legendary',kl:'#e6a100'}];
const inkomen = w => [1,2,4,8][zeldzaam(w)] + Math.floor(Math.max(DIER[w.a].eil,DIER[w.b].eil)/2);

/* ---------- 3D builder ---------- */
const cSPH = G.sphere(30,20), cSPHs = G.sphere(16,10);
const kegel = (r,h,seg=12) => G.lathe([[r,0],[r*.98,.02],[0,h]],seg);
const mix = (a,b,t) => { const x=lin(a),y=lin(b); return x.map((v,i)=>v*(1-t)+y[i]*t); };
const kleurVan = (hex,w,ii=0) => (w.c>0 && ii===0) ? mix(hex,KLEUR[w.c],.55) : lin(hex);
const WIT='#ffffff', NAGEL='#fff6e6';
const REGENBOOG=['#ff5a5a','#ff9a3a','#ffd23f','#5ee07a','#59c8ff','#b98cff'];
function buis(b, punten, r0, r1, kl, mat=M4.id(), aux=0){ for(let i=0;i<punten.length;i++){ const t=i/(punten.length-1), r=r0+(r1-r0)*t, p=punten[i]; b.add(cSPHs,M4.mul(mat,T(p[0],p[1],p[2],0,0,0,r)),kl,aux); } }

// body: returns {nek, voet[], poot, top, hy, r, rug}
function bouwLijf(b, A, w, mat, X={}) {
  const p=A.body, K=A.kl, c0=kleurVan(K[0],w), c1=kleurVan(K[1],w,1), c2=lin(K[2]);
  let doel=null; const add=(g,m,c,aux=0)=>(doel||b).add(g,M4.mul(mat,m),c,aux);
  const out={voet:[],poot:p.poot||.15,dun:p.dun?1:0,dik:p.dik?1:0,top:0};
  const vleugels=(y,z,s,soort)=>{
    for(const k of[-1,1]){ doel=k<0?X.vL:X.vR;
      if(soort===5) add(G.sheet((u,v)=>[k*(.05+u*.75*s),.15*Math.sin(u*2.5)*s+v*.45*s*(1-u*.55),-v*.35*s-u*.12],12,6,.02),T(0,y,z,0,0,k*.35),c2);
      if(soort===6) add(cSPH,T(k*.22*s,y+.18,z-.05,0,k*.4,k*.6,.32*s,.05,.18*s),lin('#dff6ff'),4);
      if(soort===7) add(G.sheet((u,v)=>[k*(.05+u*.4*s),.05*Math.sin(u*3)+v*.25*s*(1-u*.4),-v*.12],10,4,.02),T(0,y,z,0,0,k*.5),WIT,5);
    } doel=null; out.vP=[.05,y,z];
  };
  if(p.k==='vier'){
    const y=p.poot+p.ht*.8, L=p.len/2;
    add(cSPH,T(0,y,0,0,0,0,p.w,p.ht,L),c0);
    if(p.panda){ add(cSPH,T(0,y+.02,-L*.05,0,0,0,p.w*1.02,p.ht*.7,L*.42),lin('#1d1b1e')); }
    else if(!p.wol) add(cSPH,T(0,y-p.ht*.35,L*.1,0,0,0,p.w*.8,p.ht*.6,L*.75),c1);
    if(p.rug&&p.staart==='lang') for(let i=0;i<5;i++) add(G.torus(1,.012,Math.PI*1.2,Math.PI*1.8,10,3),T(0,y-p.ht*.35,-L*.4+i*L*.22,0,0,0,p.w*.8,p.ht*.6,.4),mix(K[1],'#6a7a2a',.4));
    if(p.wol) for(let i=0;i<26;i++){ const a=i*2.39, u=(i%9)/9*2-1, rr=Math.sqrt(1-Math.min(.9,u*u)); add(cSPH,T(Math.cos(a)*p.w*.85*rr,y+Math.abs(Math.sin(a))*p.ht*.75*rr+.02,u*L*.85,0,0,0,.17,.15,.17),c0); }
    if(p.streep) for(let i=0;i<4;i++){ const z=-L*.55+i*L*.36; for(const sd of[-1,1]) add(G.torus(1,.035,sd>0?-.1:Math.PI*.55,sd>0?Math.PI*.45:Math.PI*1.1,10,5),T(0,y,z,0,0,0,p.w*1.02,p.ht*1.03,.6),c2); }
    if(p.vlek) for(let i=0;i<16;i++){ const a=(i*2.39)%(Math.PI), u=((i*.618)%1)*2-1, sx=Math.cos(a), sy=Math.sin(a); add(cSPHs,T(sx*p.w*.97,y+sy*p.ht*.97,u*L*.8,0,0,-(a-Math.PI/2),.075,.02,.08),p.vlekkl?lin(p.vlekkl):c2); }
    if(p.plooi) for(const z of[-L*.35,L*.25]) add(G.torus(1,.025,Math.PI*.05,Math.PI*.95,14,5),T(0,y,z,0,0,0,p.w*1.01,p.ht*1.02,.5),mix(K[0],'#000000',.2));
    if(p.stekel) for(let i=0;i<46;i++){ const a=(i*2.39)%(Math.PI*.95)+.05, u=((i*.618)%1)*1.7-.95, sx=Math.cos(a), sy=Math.sin(a); add(kegel(.045,.17,6),M4.mul(T(sx*p.w*.9,y+sy*p.ht*.9,u*L*.85),T(0,0,0,-.5,0,-(a-Math.PI/2))),i%3?c2:mix(K[2],'#ffffff',.35)); }
    if(p.rug){ for(let i=0;i<6;i++){ const z=-L*.8+i*L*.33; add(kegel(.06,.12,4),T(0,y+p.ht*.95,z,-.3),c2); } if(A===DIER.kroko) for(let i=0;i<14;i++){ const a=Math.PI*(.3+(i%4)*.13), z=-L*.75+Math.floor(i/4)*L*.42+(i%2)*.06; for(const sd of[-1,1]) add(cSPHs,T(sd*Math.cos(a)*p.w*.98,y+Math.sin(a)*p.ht*.98,z,0,0,0,.05,.025,.06),mix(K[0],'#1a3a10',.35)); } }
    if(p.bamboe){ add(G.cyl(.03,.03,.7,8),T(p.w*.7,y+.05,L*.55,.9,0,-.3),lin('#7cc04a')); add(G.sheet((u,v)=>[u*.18,v*.05,Math.sin(u*3)*.03],6,2,.01),T(p.w*.75,y+.3,L*.75,0,.5,.3),lin('#4fae43')); }
    for(const sx of[-1,1])for(const sz of[-1,1]) out.voet.push([sx*p.w*.6,0,sz*L*.62]);
    let nek=[0,y+p.ht*.55,L*.92];
    if(p.nek){ for(let i=0;i<7;i++){ const t=i/6; add(G.capsule(p.w*.42*(1-t*.3),.12,10),T(0,y+p.ht*.5+t*p.nek,L*.8+t*.12),c0); if(p.vlek&&i%2) add(cSPHs,T(p.w*.3,y+p.ht*.5+t*p.nek,L*.85+t*.12,0,0,0,.05,.07,.05),c2); } nek=[0,y+p.ht*.5+p.nek+.08,L*.8+.18]; }
    if(p.manen){ const top=p.nek?p.nek:.15; for(let i=0;i<7;i++){ const t=i/6; add(cSPH,T(0,y+p.ht*.75+t*top,L*.6+t*(p.nek?.1:.3)-(p.nek?0:.1),0,0,0,.05,.09,.07),p.manen===2?lin(REGENBOOG[i%6]):c2); } }
    doel=X.st; out.stP=[0,y,-L*.9];
    if(p.staart==='lang') for(let i=0;i<6;i++){ const t=i/5; add(cSPHs,T(0,y-t*p.ht*.4,-L-t*.45,0,0,0,(.14-t*.1)*(p.w/.34),(.1-t*.07)*(p.w/.34),.14),c0); }
    if(p.staart==='kort') add(cSPHs,T(0,y+p.ht*.2,-L*.98,0,0,0,.08,.08,.06),c0);
    if(p.staart==='kwast'){ add(G.capsule(.025,.4,6),T(0,y-.05,-L-.05,-.6),c0); add(cSPHs,T(0,y-.25,-L-.18,0,0,0,.06,.1,.06),c2); }
    if(p.staart==='ring') for(let i=0;i<8;i++){ const t=i/7; add(cSPHs,T(0,y+t*.25,-L-.05-t*.4,0,0,0,.065,.065,.07),i%2?c2:c0); }
    if(p.staart==='pluim') for(let i=0;i<5;i++){ const t=i/4; add(cSPH,T(0,y+.05+t*.18,-L-.1-t*.28,0,0,0,.14-t*.04,.13-t*.03,.18),i===4?lin(WIT):c0); }
    if(p.staart==='pompon') add(cSPH,T(0,y+.06,-L*.95,0,0,0,.12),lin(WIT));
    if(p.staart==='vin'){ for(let i=0;i<5;i++){ const t=i/4; add(cSPHs,T(0,y-.02,-L-t*.4,0,0,0,.09-t*.05,.08-t*.04,.1),c0); } add(G.sheet((u,v)=>[0,(v-.5)*.28*(1-u*.6),-u*.55],8,4,.02),T(0,y,-L+.05),c1); }
    if(p.staart==='krul') add(G.torus(.09,.025,0,Math.PI*1.6,14,6),T(0,y+.08,-L-.05,0,Math.PI/2),c0);
    if(p.staart==='draak'){ for(let i=0;i<8;i++){ const t=i/7; add(cSPHs,T(0,y-.05+Math.sin(t*3)*.1,-L-t*.75,0,0,0,.13-t*.09,.11-t*.08,.13),c0); if(i%2)add(kegel(.04,.09,4),T(0,y+.05+Math.sin(t*3)*.1-t*.04,-L-t*.75,-.3),c2); } add(G.lathe([[.1,0],[0,.18]],4),T(0,y-.05,-L-.85,-Math.PI/2,0,0,1,1,.4),c2); }
    if(p.staart==='regenboog') for(let i=0;i<6;i++) add(G.capsule(.03,.45,6),T((i-2.5)*.025,y-.05,-L-.08,-.5-i*.06,0,(i-2.5)*.1),lin(REGENBOOG[i]));
    doel=null;
    if(p.vleugel) vleugels(y+p.ht*.6,-.05,1,p.vleugel);
    out.nek=nek; out.top=y+p.ht; out.hy=y; out.r=Math.max(p.w,L*.8); out.rug=[0,y+p.ht,-.05];
  } else if(p.k==='twee'){
    const y=p.poot+p.h*.45;
    add(cSPH,T(0,y,0,0,0,0,p.w,p.h*.5,p.w*.92),c0);
    if(p.buik) add(cSPH,T(0,y-.02,p.w*.18,0,0,0,p.w*.82,p.h*.43,p.w*.8),c1);
    else if(!p.streep) add(cSPH,T(0,y-.04,p.w*.25,0,0,0,p.w*.7,p.h*.35,p.w*.7),c1);
    if(p.vacht) for(let i=0;i<18;i++){ const a=i*2.39, u=(i%6)/6*2-1; add(cSPHs,T(Math.cos(a)*p.w*.85,y+u*p.h*.4,Math.sin(a)*p.w*.8,0,a,0,.1,.12,.06),c0); }
    if(p.streep) for(let i=0;i<3;i++){ const yy=-p.h*.25+i*p.h*.2; add(G.torus(1,.06,0,Math.PI*2,20,6),T(0,y+yy,0,Math.PI/2,0,0,p.w*.98*Math.sqrt(1-Math.pow(yy/(p.h*.5),2)),p.w*.9,1),c2); }
    if(p.vleugel===1) for(const s of[-1,1]){ doel=s<0?X.vL:X.vR; add(cSPH,T(s*p.w*.92,y+.02,-.02,.2,0,s*.25,.08,p.h*.36,.2),lin(A.kl[1])); add(cSPH,T(s*p.w*.95,y-.08,-.06,.3,0,s*.25,.07,p.h*.26,.16),lin(A.kl[2])); add(cSPH,T(s*p.w*.9,y+.1,0,.15,0,s*.25,.075,p.h*.14,.16),lin('#3fa34d')); }
    if(p.vleugel===2) for(const s of[-1,1]){ doel=s<0?X.vL:X.vR; add(cSPH,T(s*p.w*.95,y-.02,0,0,0,s*.3,.06,p.h*.38,.16),c0); }
    if(p.vleugel===3){ for(const s of[-1,1]){ doel=s<0?X.vL:X.vR; add(cSPH,T(s*p.w*.9,y,-.05,.1,0,s*.15,.1,p.h*.4,.24),lin(A.kl[2])); } doel=null; for(let i=0;i<3;i++)for(let j=-1;j<=1;j++) add(G.torus(.035,.01,Math.PI*1.15,Math.PI*1.85,6,3),T(j*.09+(i%2)*.045,y+.06-i*.09,p.w*.88,.1),lin(A.kl[2])); }
    if(p.vleugel===4) for(const s of[-1,1]){ doel=s<0?X.vL:X.vR; add(cSPH,T(s*p.w*.85,y+.02,-.05,.3,0,s*.2,.07,p.h*.38,.2),lin(A.kl[2])); }
    doel=null; if(p.vleugel&&p.vleugel<5) out.vP=[p.w*.8,y+p.h*.3,0];
    if(p.vleugel>=5) vleugels(y+p.h*.2,-.08,p.vleugel===5?1.1:.9,p.vleugel);
    if(p.armen) for(const s of[-1,1]){ add(G.capsule(.07,p.lang?.48:.34,8),T(s*(p.w+.04),y-.05,.05,.35,0,s*.35),c0); if(p.klauw) for(let k=-1;k<=1;k++) add(kegel(.018,.07,5),T(s*(p.w+.14)+k*.025,y-.26-(p.lang?.08:0),.16,1.8,0,0),lin(NAGEL)); }
    if(p.armpjes) for(const s of[-1,1]) add(G.capsule(.04,.14,6),T(s*p.w*.7,y+p.h*.15,p.w*.75,1.2,0,s*.3),c0);
    if(p.rug) for(let i=0;i<5;i++) add(kegel(.06,.13,4),T(0,y+p.h*.42-i*.1,-p.w*.75-i*.02,-1.1),c2);
    if(p.angel) add(kegel(.04,.14,6),T(0,y-p.h*.25,-p.w*.85,-2.3),c2);
    doel=X.st; out.stP=[0,y-.05,-p.w*.8];
    if(p.staart==='krul') add(G.torus(.14,.035,0,Math.PI*1.5,14,6),T(0,y-.05,-p.w-.12,0,Math.PI/2),c0);
    if(p.staart==='veer') for(let i=-1;i<=1;i++) add(G.capsule(.04,.36,6),T(i*.05,y-p.h*.35,-p.w*.8,-.9,0,i*.25),lin(A.kl[i===0?1:2]));
    if(p.staart==='eend') add(kegel(.08,.14,8),T(0,y+.02,-p.w*.85,-1.9),c0);
    if(p.staart==='dun') add(G.capsule(.03,.4,6),T(0,y-p.h*.3,-p.w-.05,-.9),c0);
    if(p.staart==='dino') for(let i=0;i<7;i++){ const t=i/6; add(cSPHs,T(0,y-p.h*.2+t*.05,-p.w*.6-t*.75,0,0,0,.2-t*.15,.17-t*.13,.2),c0); }
    doel=null;
    for(const s of[-1,1]) out.voet.push([s*p.w*.42,0,.02]);
    out.nek=[0,y+p.h*.42,p.w*.12+(p.nek?.05:0)];
    if(p.dino) out.nek=[0,y+p.h*.38,p.w*.45];
    if(p.nek){ for(let i=0;i<6;i++){ const t=i/5; add(G.capsule(.055,.12,8),T(0,y+p.h*.4+t*p.nek,.05+Math.sin(t*3)*.12),c0); } out.nek=[0,y+p.h*.4+p.nek+.05,.12]; }
    out.top=y+p.h*.5; out.hy=y; out.r=p.w; out.rug=[0,y+p.h*.35,-p.w*.8];
  } else if(p.k==='vis'){
    const y=.18+p.h*.5, L=p.len/2;
    add(G.lathe([[0,-L],[p.w*.35,-L*.85],[p.w*.8,-L*.3],[p.w,.1*L],[p.w*.75,L*.75],[0,L]],28),M4.mul(T(0,y,0),T(0,0,0,Math.PI/2,0,0,1,1,(p.h*.5)/p.w)),c0);
    add(cSPH,T(0,y-p.h*.22,L*.05,0,0,0,p.w*.78,p.h*.3,L*.75),c1);
    if(A===DIER.haai){ add(G.lathe([[.22,0],[.0,.36]],3),T(0,y+p.h*.35,-L*.05,-.35,0,0,1,1,.25),c0); add(G.lathe([[.2,0],[0,.32]],3),T(0,y+.08,-L-.1,-1.2,0,0,1,1,.25),c0); add(G.lathe([[.16,0],[0,.24]],3),T(0,y-.05,-L-.05,-2.2,0,0,1,1,.25),c0); }
    else { for(const s of[-1,1]) add(cSPH,T(s*.15,y-.05,-L-.05,0,s*.6,0,.16,.05,.12),c0); }
    if(p.kieuw) for(const s of[-1,1]) for(let i=0;i<3;i++) add(G.capsule(.012,.12,4),T(s*p.w*.92,y+.02,L*.35-i*.07),c2);
    if(p.vlek) for(let i=0;i<10;i++){ const a=i*2.39; add(cSPHs,T(Math.cos(a)*p.w*.85,y+Math.abs(Math.sin(a))*p.h*.4,(i/10-.5)*L*1.4,0,0,0,.05,.02,.05),c2); }
    for(const s of[-1,1])for(const sz of[-1,1]) out.voet.push([s*p.w*.55,0,sz*L*.45]);
    out.poot=.18; out.nek=[0,y+p.h*.1,L*.8]; out.top=y+p.h*.5; out.hy=y; out.r=L; out.rug=[0,y+p.h*.5,-.1];
  } else if(p.k==='schild'){
    const y=.22, L=p.len/2;
    add(G.lathe([[0,0],[p.w*.98,0],[p.w,.05],[p.w*.85,p.h*.6],[p.w*.45,p.h*.95],[0,p.h]],20),T(0,y,0,0,0,0,1,1,L/p.w*1.1),c0);
    for(let i=0;i<7;i++){ const a=i/7*Math.PI*2; add(cSPH,T(Math.cos(a)*p.w*.55,y+p.h*.55,Math.sin(a)*L*.6,0,0,0,.14,.05,.14),c2); }
    add(cSPH,T(0,y+p.h*.95,0,0,0,0,.18,.06,.18),c2);
    add(G.cyl(p.w*.98,p.w*.98,.06,20),T(0,y+.01,0,0,0,0,1,1,L/p.w*1.1),c1); for(let i=0;i<14;i++){ const a=i/14*Math.PI*2; add(cSPHs,T(Math.cos(a)*p.w*.97,y+.07,Math.sin(a)*L*1.07,0,-a,0,.07,.05,.06),mix(K[0],'#ffffff',.15)); }
    add(kegel(.05,.12,6),T(0,y+.04,-L*1.1,-Math.PI/2),lin(A.kl[1]));
    for(const sx of[-1,1])for(const sz of[-1,1]) out.voet.push([sx*p.w*.65,0,sz*L*.65]);
    out.poot=.22; out.nek=[0,y+.1,L*1.05]; out.top=y+p.h; out.hy=y; out.r=Math.max(p.w,L); out.rug=[0,y+p.h,0];
  } else if(p.k==='slak'){
    const y=.12, L=p.len/2;
    add(cSPH,T(0,y,0,0,0,0,p.w,.12,L),c0);
    add(cSPH,T(0,y+.08,L*.75,0,0,0,p.w*.8,.16,.2),c0);
    for(let i=0;i<22;i++){ const t=i/21, a=t*Math.PI*3.2, r=.32*(1-t*.75); add(cSPH,T(0,y+.36+Math.sin(a)*r*.95,-.05+Math.cos(a)*r*.95,0,0,0,.2*(1-t*.6),.13*(1-t*.6)+.02,.13*(1-t*.6)+.02),i%3===0?c2:c1); }
    out.poot=0; out.nek=[0,y+.12,L*.8]; out.top=y+.7; out.hy=y+.25; out.r=L; out.rug=[0,y+.7,0]; out.geenPoot=1;
  } else if(p.k==='krab'){
    const y=.3;
    add(cSPH,T(0,y,0,0,0,0,p.w,p.h*.6,p.w*.72),c0); add(cSPH,T(0,y-.06,.05,0,0,0,p.w*.85,p.h*.35,p.w*.6),c1);
    for(const s of[-1,1]){ add(G.capsule(.05,.2,6),T(s*(p.w+.05),y+.02,p.w*.4,0,s*.6,s*1.0),c0); add(cSPH,T(s*(p.w+.16),y+.1,p.w*.75,0,0,0,.13,.1,.12),c0); add(kegel(.05,.12,6),T(s*(p.w+.12),y+.12,p.w*.85,Math.PI/2,0,0),c2);
      for(let i=0;i<3;i++) add(G.capsule(.025,.24,5),T(s*(p.w*.9),y-.08,-.12+i*.12,0,0,s*.9),c0); }
    out.poot=0; out.nek=[0,y+p.h*.45,p.w*.35]; out.top=y+p.h*.6; out.hy=y; out.r=p.w; out.rug=[0,y+p.h*.6,0]; out.geenPoot=1;
  } else if(p.k==='octo'){
    const y=.28;
    for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; buis(b,[0,1,2,3,4].map(k=>[Math.cos(a)*(.18+k*.08),y-.1-k*.04+Math.max(0,k-2)*.06,Math.sin(a)*(.18+k*.08)]),.07,.03,c0,mat); }
    add(cSPH,T(0,y,0,0,0,0,p.w*.85,.18,p.w*.85),c0);
    out.poot=0; out.nek=[0,y+.1,0]; out.top=y+.2; out.hy=y; out.r=p.w; out.rug=[0,y+.2,-.1]; out.geenPoot=1;
  }
  return out;
}
// leg (pivot at the top), with sneakers or paws/hooves
function bouwPoot(b, A, w, lengte, sneak, dun) {
  const p=A.body, c=(p.panda||p.donkerpoot||p.oranjevoet)?lin(A.kl[2]):kleurVan(A.kl[0],w), r=dun?.03:Math.min(.09,.05+lengte*.08);
  const kl=dun?lin(A.kl[2]):c;
  if(p.oranjevoet) b.add(cSPHs,T(0,-lengte+.03,.06,0,0,0,.09,.04,.13),kl);
  else b.add(G.capsule(r,Math.max(.01,lengte-r*2),8),T(0,-lengte/2,0),p.sok?lin(A.kl[2]):kl);
  if(p.streep&&!dun) for(let i=0;i<2;i++) b.add(G.torus(r*1.02,r*.25,0,Math.PI*2,12,4),T(0,-lengte*(.35+i*.25),0,Math.PI/2,0,0,1,1,.6),lin(A.kl[2]));
  if(sneak){ b.add(G.rbox(.16,.1,.24,.05,2),T(0,-lengte+.03,.04),lin(['#e5392f','#2f6fe0','#ffd21f','#3fa34d'][w.c%4])); b.add(G.rbox(.17,.035,.25,.015,1),T(0,-lengte-.005,.04),'#ffffff'); b.add(G.rbox(.1,.02,.06,.01,1),T(0,-lengte+.085,.1),'#ffffff'); return; }
  if(p.hoef) b.add(G.cyl(r*1.05,r*1.15,.07,10),T(0,-lengte+.03,0),lin('#3a3036'));
  else if(!p.oranjevoet){ b.add(cSPHs,T(0,-lengte+.02,.03,0,0,0,r*1.25,.04,r*1.6),kl); if(!p.nagel&&!dun) for(let k=-1;k<=1;k++) b.add(cSPHs,T(k*r*.6,-lengte+.03,.03+r*1.3,0,0,0,r*.42,r*.35,r*.42),A===DIER.kikker?lin('#ffd84a'):kl); if(p.nagel) for(let k=-1;k<=1;k++) b.add(cSPHs,T(k*r*.55,-lengte+.02,.03+r*1.35,0,0,0,r*.3,.025,r*.25),lin(NAGEL),5); }
}
// head: pivot = neck. Returns {oog, top, mond}
function bouwKop(b, A, w, s=1, ogen=b, X={}) {
  const p=A.kop, K=A.kl, c0=kleurVan(K[0],w), c1=kleurVan(K[1],w,1), c2=lin(K[2]);
  let doel=null; const add=(g,m,c,aux=0)=>(doel||b).add(g,M4.mul(T(0,0,0,0,0,0,s),m),c,aux);
  const oa=(g,m,c,aux=0)=>ogen.add(g,M4.mul(T(0,0,0,0,0,0,s),m),c,aux);
  const blos = !['haai','kroko','trex','draak','krab'].includes(p.k);
  const wenk = !['uil','haai','krab','slak','octo','snavel','eend','ptero','schaap','bij'].includes(p.k), wenkKl = mix(K[0],'#1a1018',.6);
  const wimper = ['giraf','konijn','paard','varken','schaap','olifant'].includes(p.k)||(p.k==='snavel'&&p.klein);
  const neus=(x,y,z,r,kl='#1d1512')=>{ add(cSPHs,T(x,y,z,0,0,0,r,r*.75,r*.7),kl,5); add(cSPHs,T(x+r*.3,y+r*.35,z+r*.55,0,0,0,r*.28,r*.2,r*.15),'#ffffff',4); };
  const wangpluis=(x,y,z,kl)=>{ for(const k2 of[-1,1]) for(let i=0;i<2;i++) add(kegel(.035,.09,6),T(k2*(x+.02),y-i*.05,z,0,0,-k2*(1.9+i*.3)),kl); };
  const oog=(x,y,z,r=.07,slaap=0)=>{ r*=1.32; for(const k of[-1,1]){ const X=k*x;
      oa(cSPHs,T(X,y,z,0,0,0,r,r*1.08,r*.78),WIT,5);
      oa(cSPHs,T(X+k*r*.04,y-r*.06,z+r*.5,0,0,0,r*.68,r*.76,r*.42),'#3a2618',5);
      oa(cSPHs,T(X+k*r*.04,y-r*.06,z+r*.66,0,0,0,r*.44,r*.5,r*.32),'#0d0a10',5);
      oa(cSPHs,T(X+r*.24,y+r*.26,z+r*.86,0,0,0,r*.22,r*.24,r*.12),WIT,4);
      oa(cSPHs,T(X-r*.2,y-r*.3,z+r*.8,0,0,0,r*.1,r*.1,r*.08),WIT,4);
      if(slaap) add(cSPHs,T(X,y+r*.32,z+r*.08,-.35,0,0,r*1.06,r*.7,r*.85),c0);
      if(wenk) add(G.capsule(r*.13,r*.75,6),T(X+k*r*.05,y+r*1.28,z+r*.35,0,0,Math.PI/2+k*.22),wenkKl,6);
      if(wimper) for(let i=-1;i<=1;i++) add(G.capsule(r*.06,r*.38,4),T(X+k*r*(.55+i*.22)+i*r*.05,y+r*.95,z+r*.42,-.35,0,k*(.55+i*.35)),'#1d1512');
      if(blos) add(cSPHs,T(X*1.08+k*r*.35,y-r*1.25,z+r*.15,0,k*.5,0,r*.55,r*.32,r*.18),'#ff8fa3',6); } };
  const steeloog=(x,y,z,h=.14)=>{ for(const k of[-1,1]) add(G.capsule(.025,h,6),T(k*x,y+h/2,z),c0); oog(x,y+h+.04,z+.02,.06); };
  const glimlach=(y,z,r=.06,kl='#3a2216')=>add(G.torus(r,.012,Math.PI*1.15,Math.PI*1.85,12,5),T(0,y,z,.2),kl);
  let o={oog:[.12,.2,.2],top:[0,.42,0],mond:[0,.05,.25]};
  const k=p.k;
  if(k==='kroko'){
    add(cSPH,T(0,.1,.08,0,0,0,.22,.15,.22),c0); add(G.rbox(.3,.12,.46,.06,2),T(0,.04,.36),c0); add(G.rbox(.28,.06,.44,.03,2),T(0,-.04,.35),c1);
    for(let i=0;i<6;i++)for(const k2 of[-1,1]) add(kegel(.02,.06,6),T(k2*.13,-.01,.2+i*.065,Math.PI),WIT,5);
    add(kegel(.025,.08,6),T(.11,.08,.5),WIT,5);
    for(const k2 of[-1,1]) add(cSPHs,T(k2*.1,.2,.12,0,0,0,.08,.07,.08),c0); oog(.1,.24,.15,.065);
    for(const k2 of[-1,1]){ add(cSPHs,T(k2*.06,.11,.58,0,0,0,.035,.025,.03),c0); add(cSPHs,T(k2*.06,.12,.6,0,0,0,.015),c2); }
    o={oog:[.1,.24,.2],top:[0,.3,.08],mond:[0,0,.5]};
  } else if(k==='haai'){
    add(G.lathe([[0,-.05],[.2,.02],[.22,.2],[.14,.42],[0,.52]],28),T(0,.08,0,Math.PI/2,0,0,1,1,.9),c0); add(cSPH,T(0,.0,.18,0,0,0,.18,.08,.28),c1);
    add(G.torus(.13,.02,Math.PI*1.1,Math.PI*1.9,12,5),T(0,.05,.34,.4),'#5a2230'); for(let i=0;i<7;i++){const a=Math.PI*(1.15+i*.1); add(kegel(.018,.05,5),T(Math.cos(a)*.12,.06+Math.sin(a)*.12+.02,.36,Math.PI),WIT,5);}
    oog(.15,.16,.24,.055); o={oog:[.15,.16,.26],top:[0,.28,.1],mond:[0,.02,.4]};
  } else if(k==='kikker'){
    add(cSPH,T(0,.08,.08,0,0,0,.3,.16,.24),c0); add(cSPH,T(0,.02,.14,0,0,0,.26,.08,.2),c1);
    for(const k2 of[-1,1]) add(cSPH,T(k2*.15,.24,.12,0,0,0,.1,.1,.1),c0); oog(.15,.26,.16,.085);
    add(G.torus(.16,.016,Math.PI*1.1,Math.PI*1.9,16,5),T(0,.13,.28,.15),'#2a1a1a'); add(cSPHs,T(0,.04,.3,0,0,0,.05,.012,.04),'#ff7a9a');
    o={oog:[.15,.26,.24],top:[0,.33,.1],mond:[0,.07,.3]};
  } else if(k==='snavel'){
    const kl=p.klein?.17:.24; add(cSPH,T(0,.12,0,0,0,0,kl,kl*1.02,kl),c0);
    if(A.body.buik) add(cSPH,T(0,.08,.05,0,0,0,kl*.8,kl*.75,kl*.8),c1);
    if(p.wang) for(const k2 of[-1,1]) add(cSPHs,T(k2*kl*.7,.2,kl*.3,0,0,0,.06,.05,.04),lin(p.wang));
    const L=p.lang; if(p.krom){ add(G.torus(L*.7,.045,-.2,1.5,12,6),T(0,.1,kl*.8,0,Math.PI/2,Math.PI),lin(p.kl)); add(cSPHs,T(0,.1-L*.6,kl*.8+L*.25,0,0,0,.05),p.klein?lin('#2a2224'):lin(p.kl)); }
    else add(kegel(.07,L,10),T(0,.08,kl*.85,Math.PI/2),lin(p.kl));
    if(p.kuif) for(let i=0;i<4;i++) add(G.capsule(.03,.18,6),T((i-1.5)*.04,.12+kl+.05,-.04-i*.01,-.5-i*.15,0,(i-1.5)*.2),lin(REGENBOOG[(i*2)%6]));
    oog(kl*.55,.17,kl*.72,.05); o={oog:[kl*.55,.17,kl*.78],top:[0,.12+kl+(p.kuif?.1:0),0],mond:[0,.08,kl*.9]};
  } else if(k==='rond'){
    add(cSPH,T(0,.1,.05,0,0,0,.16,.15,.18),c1); glimlach(.07,.215,.05); oog(.09,.15,.13,.05); o={oog:[.09,.15,.17],top:[0,.25,.05],mond:[0,.07,.21]};
  } else if(k==='aap'){
    add(cSPH,T(0,.18,0,0,0,0,.24,.23,.22),c0); add(cSPH,T(0,.14,.12,0,0,0,.18,.16,.13),c1); add(cSPH,T(0,.06,.2,0,0,0,.13,.08,.08),c1);
    for(const k2 of[-1,1]){ add(cSPH,T(k2*.25,.2,-.02,0,0,0,.09,.1,.04),c0); add(cSPH,T(k2*.25,.2,0,0,0,0,.06,.07,.03),c1); }
    for(let i=0;i<3;i++) add(G.capsule(.025,.1,6),T((i-1)*.04,.41,.02,0,0,(i-1)*.4),c0);
    oog(.08,.21,.2,.05); add(cSPHs,T(0,.07,.265,0,0,0,.055,.035,.02),'#5a1a1a'); add(cSPHs,T(0,.055,.272,0,0,0,.035,.018,.012),'#ff7a8a'); o={oog:[.08,.21,.24],top:[0,.43,0],mond:[0,.07,.27]};
  } else if(k==='olifant'){
    add(cSPH,T(0,.22,.05,0,0,0,.32,.3,.3),c0);
    for(const k2 of[-1,1]){ doel=k2<0?X.oL:X.oR; add(cSPH,T(k2*.36,.2,-.06,0,k2*.3,0,.06,.3,.26),c0); add(cSPH,T(k2*.37,.2,-.04,0,k2*.3,0,.04,.22,.19),lin('#e8b7c2')); } doel=null; X.oorP=[.3*s,.2*s,-.06*s]; X.oorS='flap';
    for(let i=0;i<7;i++){ const t=i/6; add(G.capsule(.075-.03*t,.09,8),T(0,.15-t*.42,.32+Math.sin(t*1.5)*.12,.2+t*.6),c0); }
    for(const k2 of[-1,1]) add(kegel(.035,.22,8),T(k2*.12,.05,.3,1.9,0,0),lin(NAGEL),5);
    oog(.17,.28,.27,.055); o={oog:[.17,.28,.32],top:[0,.52,.05],mond:[0,-.02,.3]};
  } else if(k==='giraf'){
    add(cSPH,T(0,.12,.05,0,0,0,.15,.15,.2),c0); add(cSPH,T(0,.07,.2,0,0,0,.09,.075,.08),lin('#e9c98a'));
    for(const k2 of[-1,1]){ add(G.capsule(.025,.12,6),T(k2*.07,.33,0),c2); add(cSPHs,T(k2*.07,.4,0,0,0,0,.04),c2); add(cSPH,T(k2*.17,.22,-.04,0,0,k2*1.1,.04,.09,.025),c0); add(cSPHs,T(k2*.03,.08,.28,0,0,0,.015),c2); }
    oog(.1,.18,.14,.05); o={oog:[.1,.18,.18],top:[0,.44,0],mond:[0,.04,.27]};
  } else if(k==='kat'||k==='vos'||k==='beer'||k==='leeuw'||k==='stok'){
    const vos=k==='vos', beer=k==='beer', lw=k==='leeuw', st=k==='stok', r=beer?.26:lw?.25:st?.19:.23;
    if(lw) for(let i=0;i<14;i++){ const a=i/14*Math.PI*2; add(cSPH,T(Math.cos(a)*r*1.05,.18+Math.sin(a)*r*1.05,-.06,0,0,a,.13,.11,.1),c2); }
    add(cSPH,T(0,.18,0,0,0,0,r,r*.95,r*.95),c0);
    if(vos||st){ add(kegel(st?.09:.12,st?.18:.24,12),T(0,.13,.14,Math.PI/2),c0); add(cSPH,T(0,.1,.1,0,0,0,.14,.08,.14),c1); neus(0,.13,st?.33:.39,.04); }
    else { add(cSPH,T(0,.1,r*.75,0,0,0,r*.55,r*.38,r*.4),p.panda?lin('#f7f5f0'):c1); neus(0,.16,r*1.08,.05); glimlach(.06,r*1.07,.04); add(G.capsule(.008,.05,4),T(0,.11,r*1.07),'#3a2216'); }
    for(const k2 of[-1,1]){ doel=k2<0?X.oL:X.oR; if(vos||k==='kat'){ add(G.lathe([[.08,0],[0,.16]],8),T(k2*.14,.36,-.02,0,0,-k2*.3,1,1,.5),c0); add(G.lathe([[.05,0],[0,.1]],8),T(k2*.14,.37,-.005,0,0,-k2*.3,1,1,.3),lin('#ffd1dc')); }
      else add(cSPH,T(k2*(st?.15:.18),st?.3:.38,-.02,0,0,0,.08,.08,.04),p.panda?lin('#1d1b1e'):c0); } doel=null; X.oorP=[.15*s,.33*s,-.02*s]; X.oorS='tril';
    if(p.panda) for(const k2 of[-1,1]) add(cSPH,T(k2*.1,.22,r*.82,0,0,k2*.5,.08,.1,.04),'#1d1b1e');
    if(st) for(const k2 of[-1,1]) add(cSPH,T(k2*.08,.22,r*.8,0,0,0,.06,.06,.03),c2);
    if(p.streep){ for(const k2 of[-1,1]) for(let i=0;i<2;i++) add(G.rbox(.03,.12,.04,.01,1),T(k2*(.2-i*.04),.24,.08+i*.02,0,0,k2*.4),c2); for(let i=0;i<3;i++) add(G.rbox(.025,.1,.03,.01,1),T((i-1)*.06,.38,.08,-.3,0,(i-1)*.2),c2); }
    if(k==='kat'||vos||lw) wangpluis(r*.78,.12,r*.35,vos?lin(K[1]):c0);
    if(k==='kat'||lw) for(const k2 of[-1,1]) for(let i=0;i<3;i++) add(G.capsule(.005,.14,4),T(k2*.13,.12+(i-1)*.025,r*.95,0,k2*.4,Math.PI/2+k2*(i-1)*.12),WIT);
    oog(vos?.08:st?.07:.09,.23,r*.85,st?.05:.055); o={oog:[vos?.08:.09,.23,r*.9],top:[0,.18+r,0],mond:[0,.08,r*1.05]};
  } else if(k==='luiaard'){
    add(cSPH,T(0,.16,0,0,0,0,.22,.2,.2),c0); add(cSPH,T(0,.14,.1,0,0,0,.17,.14,.12),c1);
    for(const k2 of[-1,1]) add(cSPH,T(k2*.08,.18,.2,0,0,k2*.6,.08,.04,.02),c2);
    oog(.08,.18,.2,.045,1); add(cSPHs,T(0,.11,.23,0,0,0,.035,.025,.02),'#1d1512'); glimlach(.08,.22,.05); o={oog:[.08,.18,.24],top:[0,.36,0],mond:[0,.07,.22]};
  } else if(k==='uil'){
    add(cSPH,T(0,.18,0,0,0,0,.3,.26,.26),c0); add(cSPH,T(0,.18,.1,0,0,0,.26,.2,.18),c1);
    for(const k2 of[-1,1]){ add(G.lathe([[.06,0],[0,.14]],6),T(k2*.2,.4,0,0,0,-k2*.35),lin(A.kl[2])); add(cSPHs,T(k2*.11,.21,.22,0,0,0,.1,.1,.03),WIT,5); add(cSPHs,T(k2*.11,.21,.25,0,0,0,.07,.07,.03),'#f2b31f',5); add(cSPHs,T(k2*.11,.21,.27,0,0,0,.045,.045,.03),'#16121a',5); add(cSPHs,T(k2*.11+.02,.23,.29,0,0,0,.015),WIT,4); }
    add(kegel(.04,.09,6),T(0,.12,.26,Math.PI/2+.4),'#e09a1f'); o={oog:[.11,.21,.28],top:[0,.44,0],mond:[0,.1,.3]};
  } else if(k==='walrus'||k==='zeehond'){
    const wl=k==='walrus'; add(cSPH,T(0,.15,0,0,0,0,.25,.22,.24),c0); add(cSPH,T(0,.09,.17,0,0,0,.17,.11,.1),c1);
    for(const k2 of[-1,1]){ for(let i=0;i<3;i++) add(G.capsule(.006,.16,4),T(k2*.16,.08+i*.025,.24,0,k2*.6,Math.PI/2+k2*(i-1)*.15),'#efe6da'); if(wl) add(kegel(.035,.3,8),T(k2*.07,.02,.22,Math.PI+.25),lin(NAGEL),5); }
    add(cSPHs,T(0,.13,.27,0,0,0,.05,.035,.03),'#1d1512'); oog(.1,.22,.18,wl?.045:.07); o={oog:[.1,.22,.23],top:[0,.37,0],mond:[0,.05,.25]};
  } else if(k==='egel'){
    add(cSPH,T(0,.12,0,0,0,0,.2,.18,.2),c1); add(kegel(.11,.2,12),T(0,.09,.12,Math.PI/2),c1); add(cSPHs,T(0,.09,.33,0,0,0,.04),'#1d1512');
    for(let i=0;i<14;i++){ const a=(i*2.39)%(Math.PI*.9)+.1, u=(i%5)/5; add(kegel(.035,.13,6),T(Math.cos(a)*.17,.12+Math.sin(a)*.15,-.06-u*.08,-1.1,0,-(a-Math.PI/2)*.8),c2); }
    for(const k2 of[-1,1]) add(cSPH,T(k2*.13,.26,.02,0,0,0,.05,.05,.03),c1);
    oog(.08,.17,.16,.045); glimlach(.06,.22,.04); o={oog:[.08,.17,.2],top:[0,.32,-.04],mond:[0,.05,.25]};
  } else if(k==='konijn'){
    add(cSPH,T(0,.16,0,0,0,0,.22,.2,.2),c0); add(cSPH,T(0,.1,.12,0,0,0,.14,.1,.1),lin(WIT));
    for(const k2 of[-1,1]){ doel=k2<0?X.oL:X.oR; add(cSPH,T(k2*.09,.48,-.02,-.1,0,k2*.15,.06,.24,.035),c0); add(cSPH,T(k2*.09,.48,0,-.1,0,k2*.15,.035,.19,.02),lin(K[1])); } doel=null; X.oorP=[.09*s,.3*s,-.02*s]; X.oorS='hang';
    neus(0,.14,.21,.035,lin('#ff7a9a')); for(const k2 of[-1,1]) for(let i=0;i<2;i++) add(G.capsule(.005,.13,4),T(k2*.1,.12+i*.03,.19,0,k2*.3,Math.PI/2+k2*(i-.5)*.25),'#ffffff'); add(G.rbox(.06,.05,.015,.008,1),T(0,.04,.205),WIT,5);
    oog(.09,.2,.15,.05); o={oog:[.09,.2,.19],top:[0,.36,-.02],mond:[0,.07,.21]};
  } else if(k==='slak'){
    add(cSPH,T(0,.08,0,0,0,0,.16,.14,.16),c0); steeloog(.07,.12,.06,.16); glimlach(.05,.15,.05,'#3a5a16');
    for(const k2 of[-1,1]) add(G.capsule(.015,.08,4),T(k2*.05,.15,.14,.8,0,k2*.2),c0);
    o={oog:[.07,.32,.12],top:[0,.42,0],mond:[0,.05,.16]};
  } else if(k==='axolotl'){
    add(cSPH,T(0,.12,.04,0,0,0,.26,.17,.2),c0); add(cSPH,T(0,.06,.12,0,0,0,.22,.09,.14),c1);
    for(const k2 of[-1,1]) for(let i=0;i<3;i++){ const a=(i-1)*.55; add(G.capsule(.03,.16,6),T(k2*(.24+Math.cos(a)*.06),.16+Math.sin(a)*.1,-.04,0,0,k2*(1.2-a)),lin(K[2])); for(let j=0;j<3;j++) add(cSPHs,T(k2*(.27+j*.04+Math.cos(a)*.08),.16+Math.sin(a)*.1,-.04,0,0,0,.025),lin(K[2])); }
    glimlach(.07,.24,.09,'#c23a6a'); oog(.13,.18,.17,.04); o={oog:[.13,.18,.2],top:[0,.3,0],mond:[0,.06,.24]};
  } else if(k==='octo'){
    add(cSPH,T(0,.2,-.03,0,0,0,.26,.3,.26),c0); for(let i=0;i<8;i++){ const a=i*2.1; add(cSPHs,T(Math.cos(a)*.2,.25+Math.sin(i*1.3)*.15,Math.sin(a)*.14-.03,0,0,0,.035,.035,.02),c1); }
    oog(.1,.16,.18,.06); glimlach(.05,.24,.04); o={oog:[.1,.16,.22],top:[0,.5,-.03],mond:[0,.05,.24]};
  } else if(k==='krab'){
    add(cSPH,T(0,.04,.02,0,0,0,.14,.08,.1),c0); steeloog(.07,.05,.04,.1); glimlach(.02,.12,.04,'#5a1010');
    o={oog:[.07,.19,.1],top:[0,.28,0],mond:[0,.02,.12]};
  } else if(k==='capy'){
    add(G.rbox(.36,.3,.42,.14,3),T(0,.16,.06),c0); add(G.rbox(.24,.16,.12,.07,2),T(0,.11,.25),c1);
    for(const k2 of[-1,1]){ add(cSPH,T(k2*.16,.32,-.04,0,0,0,.05,.05,.03),c0); add(cSPHs,T(k2*.05,.14,.31,0,0,0,.025,.015,.015),'#2a1a12'); }
    oog(.12,.22,.22,.045,1); add(G.rbox(.12,.012,.01,.005,1),T(0,.06,.315),'#3a2216');
    add(cSPH,T(.02,.37,0,0,0,0,.09,.075,.09),lin('#ff9a1f')); add(G.sheet((u,v)=>[u*.1,0,v*.04*Math.sin(u*3)],5,2,.01),T(.03,.44,0,0,.4,.2),lin('#4fae43'));
    o={oog:[.12,.22,.26],top:[0,.45,0],mond:[0,.06,.32]};
  } else if(k==='eend'){
    add(cSPH,T(0,.15,0,0,0,0,.2,.19,.19),c0); add(G.rbox(.2,.05,.2,.025,2),T(0,.09,.22),lin(K[2])); add(G.rbox(.18,.035,.17,.017,2),T(0,.05,.21),mix(K[2],'#a84000',.3));
    add(G.capsule(.02,.08,5),T(0,.36,0,-.4),c0); oog(.09,.2,.13,.05); o={oog:[.09,.2,.17],top:[0,.36,0],mond:[0,.07,.3]};
  } else if(k==='yeti'){
    for(let i=0;i<12;i++){ const a=i/12*Math.PI*2; add(cSPH,T(Math.cos(a)*.22,.22+Math.sin(a)*.22,-.04,0,0,a,.12,.1,.12),c0); }
    add(cSPH,T(0,.22,0,0,0,0,.28,.28,.25),c0); add(cSPH,T(0,.18,.12,0,0,0,.2,.18,.14),c1);
    for(const k2 of[-1,1]) add(G.torus(.09,.03,0,Math.PI*.6,8,5),T(k2*.2,.42,0,0,k2>0?0:Math.PI,0),lin('#e8e2d0'));
    add(G.torus(.08,.015,Math.PI*1.1,Math.PI*1.9,12,5),T(0,.08,.27,.25),'#2a3a6a'); for(const k2 of[-1,1]) add(kegel(.02,.05,5),T(k2*.04,.035,.27,Math.PI),WIT,5);
    oog(.08,.22,.24,.05); o={oog:[.08,.22,.28],top:[0,.52,0],mond:[0,.07,.28]};
  } else if(k==='paard'){
    add(cSPH,T(0,.2,0,0,0,0,.17,.19,.2),c0); add(cSPH,T(0,.08,.2,.3,0,0,.12,.15,.17),c0); add(cSPH,T(0,.02,.3,.3,0,0,.11,.09,.09),p.streep?lin('#1d1b1e'):c1);
    for(const k2 of[-1,1]){ add(G.lathe([[.05,0],[0,.13]],8),T(k2*.1,.38,-.04,0,0,-k2*.25,1,1,.5),c0); add(cSPHs,T(k2*.04,.02,.38,0,0,0,.02),'#2a1a1a'); }
    if(p.streep) for(let i=0;i<4;i++) add(G.torus(1,.02,Math.PI*.1,Math.PI*.9,12,5),T(0,.24-i*.06,.04+i*.06,.3,0,0,.18,.19,.4),lin('#1d1b1e'));
    if(p.hoorn){ add(kegel(.05,.3,10),T(0,.38,.08,.35),'#ffd23f',5); for(let i=0;i<4;i++) add(G.torus(.04-i*.008,.008,0,Math.PI*2,10,4),T(0,.42+i*.06,.1+i*.02,Math.PI/2+.35),'#fff2a8',5); }
    for(let i=0;i<5;i++) add(cSPH,T(0,.34-i*.02,-.1-i*.04,0,0,0,.04,.08,.06),p.hoorn?lin(REGENBOOG[i]):lin('#1d1b1e'));
    oog(.12,.24,.12,.05); o={oog:[.12,.24,.16],top:[0,.39,-.04],mond:[0,.0,.35]};
  } else if(k==='nijlpaard'){
    add(cSPH,T(0,.2,0,0,0,0,.27,.24,.24),c0); add(cSPH,T(0,.1,.2,0,0,0,.3,.17,.17),c0); add(cSPH,T(0,.05,.25,0,0,0,.26,.1,.13),c1);
    for(const k2 of[-1,1]){ add(cSPHs,T(k2*.08,.2,.34,0,0,0,.03,.025,.02),'#3a2a3a'); add(cSPH,T(k2*.18,.42,-.04,0,0,0,.05,.05,.03),c0); add(G.rbox(.04,.06,.03,.01,1),T(k2*.06,.0,.36),WIT,5); }
    oog(.14,.36,.08,.05); o={oog:[.14,.36,.12],top:[0,.46,-.04],mond:[0,.02,.36]};
  } else if(k==='neushoorn'){
    add(cSPH,T(0,.15,.02,0,0,0,.22,.2,.26),c0); add(cSPH,T(0,.08,.22,0,0,0,.17,.13,.16),c0);
    add(kegel(.07,.26,10),T(0,.17,.3,.35),lin(NAGEL),5); add(kegel(.045,.13,8),T(0,.24,.16,.2),lin(NAGEL),5);
    for(const k2 of[-1,1]){ add(G.lathe([[.05,0],[0,.12]],8),T(k2*.15,.34,-.08,0,0,-k2*.35,1,1,.5),c0); add(cSPHs,T(k2*.05,.07,.37,0,0,0,.018),'#2a2a2a'); }
    oog(.15,.2,.14,.04); o={oog:[.15,.2,.18],top:[0,.36,-.04],mond:[0,.02,.34]};
  } else if(k==='trex'){
    add(cSPH,T(0,.18,.1,0,0,0,.24,.21,.3),c0); add(G.rbox(.34,.12,.3,.06,2),T(0,.02,.28),c1);
    for(let i=0;i<5;i++)for(const k2 of[-1,1]) add(kegel(.022,.07,6),T(k2*.14,.09,.17+i*.07,Math.PI),WIT,5);
    for(const k2 of[-1,1]){ add(cSPHs,T(k2*.05,.22,.42,0,0,0,.02),'#1d2a1d'); add(G.rbox(.1,.025,.05,.01,1),T(k2*.14,.36,.18,0,0,k2*.3),c2); }
    oog(.14,.28,.16,.05); o={oog:[.14,.28,.21],top:[0,.38,.05],mond:[0,.06,.42]};
  } else if(k==='tricera'){
    add(cSPH,T(0,.15,.1,0,0,0,.2,.18,.25),c0); add(kegel(.08,.12,8),T(0,.08,.33,Math.PI/2+.2),c1);
    add(G.lathe([[0,0],[.38,.02],[.4,.06],[0,.07]],20),T(0,.25,-.06,-1.1),c1); for(let i=0;i<9;i++){ const a=i/8*Math.PI; add(cSPHs,T(Math.cos(a)*.38,.25+Math.sin(a)*.33,-.08-Math.sin(a)*.05,0,0,0,.035),c2); }
    for(const k2 of[-1,1]) add(kegel(.04,.26,8),T(k2*.1,.3,.12,.9),lin(NAGEL),5); add(kegel(.035,.12,8),T(0,.18,.28,.6),lin(NAGEL),5);
    oog(.12,.22,.17,.045); o={oog:[.12,.22,.21],top:[0,.33,.1],mond:[0,.06,.36]};
  } else if(k==='ptero'){
    add(cSPH,T(0,.15,.02,0,0,0,.15,.14,.18),c0); add(kegel(.08,.4,10),T(0,.12,.15,Math.PI/2),lin('#ffd1a1')); add(G.lathe([[.08,0],[0,.32]],3),T(0,.2,-.05,-2.1,0,0,1,1,.25),c2);
    oog(.09,.2,.12,.045); o={oog:[.09,.2,.16],top:[0,.29,0],mond:[0,.1,.4]};
  } else if(k==='draak'){
    add(cSPH,T(0,.18,.04,0,0,0,.23,.2,.25),c0); add(G.rbox(.26,.16,.28,.08,2),T(0,.1,.28),c0); add(G.rbox(.24,.06,.26,.03,2),T(0,.02,.28),c1);
    for(const k2 of[-1,1]){ add(G.lathe([[.05,0],[0,.24]],8),T(k2*.12,.32,-.08,-.9,0,-k2*.3),lin('#ffcf5a')); add(cSPHs,T(k2*.06,.14,.43,0,0,0,.025),'#3a0a0a'); add(kegel(.02,.05,5),T(k2*.1,0,.4,Math.PI),WIT,5); add(G.lathe([[.06,0],[0,.15]],6),T(k2*.25,.2,-.02,0,0,-k2*1.3,1,1,.3),c2); }
    for(let i=0;i<3;i++) add(kegel(.035,.08,4),T(0,.38-i*.02,-.06-i*.08,-.6),c2);
    oog(.12,.25,.17,.05); o={oog:[.12,.25,.22],top:[0,.42,-.02],mond:[0,.05,.42]};
  } else if(k==='schaap'){
    for(let i=0;i<10;i++){ const a=i/10*Math.PI*2; add(cSPH,T(Math.cos(a)*.18,.27+Math.sin(a)*.08,-.02+Math.sin(a)*.08,0,0,0,.1),lin(K[0])); } add(cSPH,T(0,.33,-.02,0,0,0,.14),lin(K[0]));
    add(cSPH,T(0,.14,.08,0,0,0,.15,.17,.17),c2); for(const k2 of[-1,1]) add(cSPH,T(k2*.18,.18,0,0,0,k2*.6,.04,.1,.03),c2);
    oog(.07,.2,.21,.045); glimlach(.06,.24,.04,'#ffd1dc'); o={oog:[.07,.2,.25],top:[0,.45,-.02],mond:[0,.06,.24]};
  } else if(k==='bij'){
    add(cSPH,T(0,.15,0,0,0,0,.2,.19,.19),lin('#1d1b1e')); add(cSPH,T(0,.13,.08,0,0,0,.16,.14,.12),c0);
    for(const k2 of[-1,1]){ add(G.capsule(.012,.2,4),T(k2*.06,.38,.02,-.3,0,-k2*.35),lin('#1d1b1e')); add(cSPHs,T(k2*.1,.47,.06,0,0,0,.035),lin('#1d1b1e')); }
    oog(.08,.18,.16,.05); glimlach(.07,.2,.04); o={oog:[.08,.18,.2],top:[0,.34,0],mond:[0,.07,.2]};
  } else if(k==='varken'){
    add(cSPH,T(0,.16,0,0,0,0,.24,.22,.22),c0); add(G.cyl(.09,.09,.08,16),T(0,.12,.22,Math.PI/2),c1); for(const k2 of[-1,1]) add(cSPHs,T(k2*.035,.12,.265,0,0,0,.02,.025,.01),'#c2506e');
    for(const k2 of[-1,1]){ doel=k2<0?X.oL:X.oR; add(G.lathe([[.07,0],[0,.14]],6),T(k2*.16,.35,0,.5,0,-k2*.5,1,1,.4),c0); } doel=null; X.oorP=[.16*s,.35*s,0]; X.oorS='flap';
    oog(.1,.22,.17,.05); glimlach(.05,.21,.05,'#c2506e'); o={oog:[.1,.22,.21],top:[0,.38,0],mond:[0,.05,.22]};
  }
  // gear on the head and face
  const top=o.top, H=w.g&&w.g.h, F=w.g&&w.g.f;
  if(H==='banaan') for(let i=0;i<7;i++){ const t=i/6, a=-1+t*2; add(G.capsule(.045-Math.abs(a)*.012,.05,8),T(Math.sin(a)*.17,top[1]+.02+Math.cos(a)*.04,top[2],0,0,-a),i===0||i===6?'#6a4a1c':'#ffd93a'); }
  if(H==='kroon'){ add(G.cyl(.13,.14,.08,16),T(0,top[1]+.03,top[2]),'#ffc21f',5); for(let i=0;i<6;i++){const a=i/6*Math.PI*2; add(kegel(.035,.08,6),T(Math.cos(a)*.125,top[1]+.07,top[2]+Math.sin(a)*.125),'#ffc21f',5); add(cSPHs,T(Math.cos(a)*.14,top[1]+.03,top[2]+Math.sin(a)*.14,0,0,0,.02),'#e5392f',5);} }
  if(H==='ijsje'){ add(kegel(.07,.24,10),T(0,top[1]+.16,top[2],Math.PI),'#e6a95a'); add(cSPH,T(0,top[1]+.22,top[2],0,0,0,.1),'#ff9ec7'); add(cSPHs,T(0,top[1]+.33,top[2],0,0,0,.035),'#e5392f'); }
  if(H==='ananas'){ add(cSPH,T(0,top[1]+.1,top[2],0,0,0,.1,.13,.1),'#f5b82a'); for(let i=0;i<6;i++){const a=i/6*Math.PI*2; add(G.lathe([[.035,0],[0,.18]],4),T(Math.cos(a)*.03,top[1]+.2,top[2]+Math.sin(a)*.03,Math.sin(a)*.45,0,-Math.cos(a)*.45),'#3fa34d');} }
  if(H==='croissant') add(G.torus(.12,.055,.2,Math.PI*1.5,14,8),T(0,top[1]+.04,top[2],Math.PI/2,0,0,1,1,1.2),'#e09a3a');
  if(H==='top'){ add(G.cyl(.2,.2,.025,20),T(0,top[1]+.01,top[2]),'#1d1b24'); add(G.cyl(.12,.13,.24,18),T(0,top[1]+.14,top[2]),'#1d1b24'); add(G.cyl(.132,.132,.05,18),T(0,top[1]+.05,top[2]),'#e5392f'); }
  if(H==='feest'){ add(kegel(.11,.3,14),T(0,top[1]-.01,top[2],-.15,0,.1),'#59c8ff'); for(let i=0;i<4;i++) add(G.torus(.09-i*.022,.012,0,Math.PI*2,12,4),T(0,top[1]+.04+i*.065,top[2]-.006*i,Math.PI/2-.15,0,.1),['#ffd23f','#ff6fb5','#5ee07a','#ffd23f'][i]); add(cSPHs,T(.03,top[1]+.3,top[2]-.04,0,0,0,.04),'#ff6fb5'); }
  if(H==='cowboy'){ add(G.lathe([[.28,0],[.27,.02],[.14,.03],[.12,.16],[.06,.2],[0,.19]],20),T(0,top[1],top[2],0,0,0,1,1,.85),'#a8642c'); add(G.torus(.13,.018,0,Math.PI*2,16,5),T(0,top[1]+.05,top[2],Math.PI/2),'#5a2a14'); }
  if(H==='muts'){ add(G.lathe([[.17,0],[.18,.04],[.16,.13],[.09,.2],[0,.22]],18),T(0,top[1]-.04,top[2]),'#e5392f'); add(G.cyl(.18,.18,.06,18),T(0,top[1]-.02,top[2]),'#fffaf0'); add(cSPH,T(0,top[1]+.2,top[2],0,0,0,.06),'#fffaf0'); }
  if(H==='chef'){ add(G.cyl(.13,.13,.12,16),T(0,top[1]+.05,top[2]),WIT); for(let i=0;i<5;i++){const a=i/5*Math.PI*2; add(cSPH,T(Math.cos(a)*.08,top[1]+.18,top[2]+Math.sin(a)*.08,0,0,0,.09),WIT);} add(cSPH,T(0,top[1]+.22,top[2],0,0,0,.1),WIT); }
  if(H==='piraat'){ add(G.sheet((u,v)=>{const a=(u-.5)*Math.PI*1.1;return[Math.sin(a)*.26,v*.2-Math.cos(a*1.2)*.05*v,Math.cos(a)*.12];},14,4,.03),T(0,top[1]-.02,top[2]),'#1d1b24'); add(G.cyl(.15,.16,.1,16),T(0,top[1]+.02,top[2]),'#1d1b24'); add(cSPHs,T(0,top[1]+.1,top[2]+.15,0,0,0,.04,.04,.01),WIT,5); }
  if(H==='propeller'){ add(cSPH,T(0,top[1],top[2],0,0,0,.17,.1,.17),'#2f6fe0'); for(let i=0;i<4;i++) add(cSPH,T(0,top[1]+.002,top[2],0,i*Math.PI/2,0,.175,.103,.175),['#e5392f','#ffd21f','#3fa34d','#2f6fe0'][i]); add(G.cyl(.012,.012,.08,6),T(0,top[1]+.12,top[2]),'#888888'); for(const k2 of[0,1]) add(G.rbox(.22,.008,.04,.004,1),T(0,top[1]+.16,top[2],0,k2*Math.PI/2),'#ffd21f'); }
  if(H==='viking'){ add(cSPH,T(0,top[1]-.02,top[2],0,0,0,.2,.14,.2),'#a9b2bc',5); add(G.cyl(.2,.2,.04,18),T(0,top[1]-.03,top[2]),'#7a5230'); for(const k2 of[-1,1]) add(G.torus(.12,.035,0,Math.PI*.55,10,6),T(k2*.17,top[1]+.02,top[2],0,k2>0?0:Math.PI,.2),lin(NAGEL)); }
  if(H==='bloem') for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; add(cSPH,T(Math.cos(a)*.15,top[1]+.02,top[2]+Math.sin(a)*.15,0,0,0,.05,.03,.05),['#ff6fb5','#ffd23f','#ffffff','#b98cff'][i%4],5); add(cSPHs,T(Math.cos(a)*.15,top[1]+.045,top[2]+Math.sin(a)*.15,0,0,0,.02),'#ff9a1f',5); }
  if(H==='koptel'){ add(G.torus(.2,.025,Math.PI*.05,Math.PI*.95,14,6),T(0,top[1]-.12,top[2]),'#1d1b24'); for(const k2 of[-1,1]) add(G.cyl(.08,.08,.06,14),T(k2*.2,top[1]-.18,top[2],0,0,Math.PI/2),'#ff4f7a',5); }
  const [ex,ey,ez]=o.oog;
  if(F==='bril'){ for(const k2 of[-1,1]) add(G.cyl(.075,.075,.025,14),T(k2*ex,ey,ez+.03,Math.PI/2),'#16121a',5); add(G.rbox(ex*2,.025,.025,.01,1),T(0,ey+.02,ez+.03),'#16121a'); }
  if(F==='hart'){ for(const k2 of[-1,1]){ add(cSPHs,T(k2*ex-.025,ey+.02,ez+.04,0,0,0,.045,.045,.015),'#ff3d7a',5); add(cSPHs,T(k2*ex+.025,ey+.02,ez+.04,0,0,0,.045,.045,.015),'#ff3d7a',5); add(G.lathe([[.065,0],[0,-.07]],8),T(k2*ex,ey+.01,ez+.04,0,0,0,1,1,.25),'#ff3d7a',5); } add(G.rbox(ex*2,.02,.02,.008,1),T(0,ey+.03,ez+.04),'#ff3d7a'); }
  if(F==='nerd'){ for(const k2 of[-1,1]) add(G.torus(.07,.014,0,Math.PI*2,14,5),T(k2*ex,ey,ez+.05),'#1d1b24'); add(G.rbox(ex*.8,.015,.015,.006,1),T(0,ey+.01,ez+.05),'#1d1b24'); }
  if(F==='monocle'){ add(G.torus(.075,.012,0,Math.PI*2,14,5),T(ex,ey,ez+.05),'#ffc21f',5); add(G.cyl(.07,.07,.005,14),T(ex,ey,ez+.05,Math.PI/2),'#cfefff',4); add(G.capsule(.004,.2,3),T(ex+.06,ey-.13,ez+.04),'#ffc21f'); }
  if(F==='snor'){ const [mx,my,mz]=o.mond; for(const k2 of[-1,1]) add(G.torus(.06,.022,Math.PI*1.05,Math.PI*1.8,10,5),T(mx+k2*.055,my+.05,mz+.01,0,0,k2>0?0:Math.PI),'#3a2216'); }
  return o;
}
// all together: meshes for body, head, eyes and one leg
function bouwWezen(w) {
  const A=DIER[w.a], B=DIER[w.b], lijf=new Build(), kop=new Build(), poot=new Build(), ogen=new Build();
  const X={st:new Build(),vL:new Build(),vR:new Build(),oL:new Build(),oR:new Build()};
  const L=bouwLijf(lijf, A, w, M4.id(), X), g=w.g||{};
  const nr=Math.max(.13,(L.r||.4)*.42);
  if(g.l==='donut'){ const r=(L.r||.4)*1.05; lijf.add(G.torus(r,.09,0,Math.PI*2,24,10),T(0,L.hy,0,Math.PI/2),'#f2a65a'); lijf.add(G.torus(r,.075,0,Math.PI*2,24,10),T(0,L.hy+.04,0,Math.PI/2,0,0,1,1,.8),'#ff7fb8'); for(let i=0;i<10;i++){const a=i/10*Math.PI*2; lijf.add(G.rbox(.05,.012,.015,.005,1),T(Math.cos(a)*r,L.hy+.1,Math.sin(a)*r,0,a*1.7),REGENBOOG[i%6]);} }
  if(g.l==='cape') lijf.add(G.sheet((u,v)=>{const a=(u-.5)*1.6;return[Math.sin(a)*(.15+v*.35),-v*(L.nek[1]-.1)*.9,-Math.cos(a)*(.1+v*.25)-v*.05];},10,8,.02),T(L.nek[0],L.nek[1]-.02,L.nek[2]-.12),'#e5392f');
  if(g.l==='rugzak'){ const [rx,ry,rz]=L.rug; lijf.add(G.rbox(.3,.32,.18,.08,2),T(rx,ry-.05,rz-.12,.15),'#2f9a45'); lijf.add(G.rbox(.22,.12,.06,.04,2),T(rx,ry-.12,rz-.23,.15),'#3fb85a'); }
  const [nx,ny,nz]=L.nek;
  if(g.n==='strik'){ for(const k2 of[-1,1]) lijf.add(G.lathe([[0,0],[.07,.09],[0,.1]],8),T(nx+k2*.01,ny-.03,nz+nr*.9,0,0,k2*Math.PI/2),'#e5392f'); lijf.add(cSPHs,T(nx,ny-.03,nz+nr*.95,0,0,0,.035),'#b8251a'); }
  if(g.n==='sjaal'){ lijf.add(G.torus(nr*1.05,.05,0,Math.PI*2,20,8),T(nx,ny-.05,nz-.02,Math.PI/2),'#2f9ac9'); lijf.add(G.rbox(.08,.24,.04,.02,1),T(nx+.08,ny-.17,nz+nr*.9,.1,0,.15),'#2f9ac9'); for(let i=0;i<3;i++) lijf.add(G.rbox(.085,.03,.045,.01,1),T(nx+.095,ny-.12-i*.06,nz+nr*.92,.1,0,.15),'#ffffff'); }
  if(g.n==='medaille'){ lijf.add(G.torus(nr*.9,.015,Math.PI*1.1,Math.PI*1.9,16,5),T(nx,ny,nz+.02,-.5),'#e5392f'); lijf.add(G.cyl(.07,.07,.02,16),T(nx,ny-nr*.9-.02,nz+nr*.75,Math.PI/2-.3),'#ffc21f',5); }
  if(g.n==='lei') for(let i=0;i<14;i++){ const a=i/14*Math.PI*2; lijf.add(cSPH,T(nx+Math.cos(a)*nr*1.05,ny-.06+Math.sin(a)*.03,nz-.02+Math.sin(a)*nr*1.05,0,0,0,.045,.03,.045),['#ff6fb5','#ffd23f','#ff7a3d','#ffffff'][i%4],5); }
  const ks = (A.body.k==='twee' ? .95 : (A.body.dik?1.2:1.05)) * 1.3 * (['krab','slak','octo'].includes(A.body.k)?.85:1);
  const K=bouwKop(kop, B, w, ks, ogen, X);
  if(!L.geenPoot) bouwPoot(poot, A, w, L.poot, g.v==='sneakers', L.dun);
  const hoogte = Math.max(L.top, L.nek[1]+K.top[1]*ks);
  const m_=b=>b.v.length?b.mesh():null;
  const dl={st:m_(X.st),vL:m_(X.vL),vR:m_(X.vR),oL:m_(X.oL),oR:m_(X.oR)};
  return {lijf:lijf.mesh(), kop:kop.mesh(), poot:poot.mesh(), ogen:ogen.mesh(), dl, oorP:X.oorP, oorS:X.oorS, oogY:K.oog[1]*ks, L, hoogte, vlieg:!!A.body.vleugel, vrij(){for(const k of['lijf','kop','poot','ogen'])this[k].free(); for(const k in this.dl)this.dl[k]&&this.dl[k].free();}};
}
const WCACHE = new Map();
function wezenMesh(w){ const k=wezenSleutel(w); let m=WCACHE.get(k); if(!m){ m=bouwWezen(w); WCACHE.set(k,m); if(WCACHE.size>140){ const [k0,m0]=WCACHE.entries().next().value; m0.vrij(); WCACHE.delete(k0); } } return m; }
// draw with animation: o = {x,z,ry,t,loop,s,juich,id,aura}
const AURA = {}; const LIJNKL = lin('#1a1230');
// rotate around a pivot point
const om=(m,px,py,pz,rx,ry,rz)=>M4.mul(M4.mul(m,T(px,py,pz,rx,ry,rz)),T(-px,-py,-pz));
// o.actie: 'dans' | 'tol' | 'hop' | 'slaap' | 'blij' ; o.at: time in the action
function tekenWezen(w, o) {
  const m=wezenMesh(w), L=m.L, S=(o.s||1)*schaalVan(w), t=o.t||0, lp=o.loop?1:0, nr=(o.id||0)*1.618, ac=o.actie, at=o.at||0;
  const sp=Math.sin(t*9), hopV=lp?Math.abs(sp)*.07:0, juich=(o.juich||ac==='blij')?Math.abs(Math.sin(t*7)):0;
  let adem=Math.sin(t*2.4+nr)*.02, sq=1+adem+(lp?Math.cos(t*18)*.035:0)-((o.juich||ac==='blij')?(1-juich)*.12:0);
  let y=(o.y||0)+hopV+juich*.45, wieg=lp?sp*.08:Math.sin(t*1.3+nr)*.025, ry=o.ry||0, kant=0, voor=0;
  if(ac==='dans'){ wieg=Math.sin(at*10)*.22; y+=Math.abs(Math.sin(at*10))*.12; ry+=Math.sin(at*5)*.5; }
  if(ac==='tol'){ const k=Math.min(1,at/1.2); ry+=k*k*(3-2*k)*Math.PI*2; y+=Math.sin(k*Math.PI)*.35; }
  if(ac==='hop'){ const h=Math.abs(Math.sin(at*6)); y+=h*.5; sq=1+(h<.15?-.18:.08); }
  if(ac==='slaap'){ const k=Math.min(1,at*1.5); sq=1-.12*k+Math.sin(t*1.5)*.025*k; voor=.12*k; }
  const root=T(o.x,y,o.z,voor,ry,wieg,S,S*sq,S*(2-sq)), opt=o.lijn===false?o.opt:{...(o.opt||{}),lijn:.016/S*(o.dik||1),lijnKl:LIJNKL};
  if(o.aura!==false){ const z=zeldzaam(w); if(z>=2) tekenAura(w,o,z,S,t); }
  E.draw(m.lijf,root,opt);
  if(!L.geenPoot) L.voet.forEach(([x,,z],i)=>{ const fase=((i+(i>1?1:0))%2?Math.PI:0); let sw=lp?Math.sin(t*9+fase)*.65:0; if(ac==='dans')sw=Math.sin(at*10+fase)*.35; if(ac==='slaap')sw=(z>0?-.6:.5)*Math.min(1,at*1.5); E.draw(m.poot,M4.mul(root,T(x,L.poot,z,sw)),opt); });
  // tail: wags fast when happy, slow when idle, lies still when asleep
  const blij=o.juich||ac==='blij'||ac==='dans'||ac==='hop';
  if(m.dl.st&&L.stP){ const [px,py,pz]=L.stP, kw=ac==='slaap'?0:blij?Math.sin(t*16)*.55:lp?Math.sin(t*9)*.25:Math.sin(t*2.2+nr)*.18; E.draw(m.dl.st,om(root,px,py,pz,ac==='slaap'?-.2:Math.sin(t*1.7+nr)*.06,kw,0),opt); }
  // wings: flap when walking or happy, a lazy flap now and then
  if(m.dl.vL&&L.vP){ const [vx,vy,vz]=L.vP, f=ac==='slaap'?0:(blij?Math.sin(t*22)*.6:lp?Math.sin(t*14)*.35:Math.max(0,Math.sin(t*1.1+nr))**8*.5*Math.sin(t*20));
    E.draw(m.dl.vL,om(root,-vx,vy,vz,0,0,f),opt); E.draw(m.dl.vR,om(root,vx,vy,vz,0,0,-f),opt); }
  const kijk=o.kijk??(Math.sin(t*.7+nr)*.35+Math.sin(t*1.9+nr*2)*.12), kn=ac==='slaap'?.35:lp?sp*.06:ac==='dans'?Math.sin(at*10)*.15:Math.sin(t*1.1+nr)*.07-(o.juich?.15:0);
  const kop=M4.mul(root,T(L.nek[0],L.nek[1],L.nek[2],kn,kijk,(ac==='dans'?Math.sin(at*5)*.25:Math.sin(t*.9+nr)*.06)));
  E.draw(m.kop,kop,opt);
  // ears: elephants flap, bunnies flop, cats twitch
  if(m.dl.oL&&m.oorP){ const [ex,ey,ez]=m.oorP, s_=m.oorS; let a=0, b=0;
    if(s_==='flap'){ a=Math.sin(t*(blij?9:3)+nr)*(blij?.5:.2); }
    if(s_==='hang'){ b=.1+Math.sin(t*(blij?8:1.6)+nr)*(blij?.35:.12)+(ac==='slaap'?.9:0); }
    if(s_==='tril'){ const tr=((t+nr)%3.1)<.25; a=tr?Math.sin(t*60)*.25:0; b=blij?Math.sin(t*10)*.15:0; }
    E.draw(m.dl.oL,om(kop,-ex,ey,ez,b,-a,0),opt); E.draw(m.dl.oR,om(kop,ex,ey,ez,b,a,0),opt); }
  const kp=ac==='slaap'||((t+nr*3)%4.2)<.13, oy=m.oogY;
  E.draw(m.ogen, kp?M4.mul(M4.mul(kop,T(0,oy,0,0,0,0,1,.12,1)),T(0,-oy,0)):kop, o.opt);
}
function tekenAura(w,o,z,S,t){
  if(!AURA.ring){ AURA.ring=[0,0,new Build().add(G.disc(28),M4.id(),'#b98cff',4).mesh(), new Build().add(G.disc(28),M4.id(),'#ffd23f',4).mesh()]; AURA.vonk=new Build().add(G.sphere(6,4),M4.id(),'#fff6c0',4).mesh(); }
  const r=(wezenMesh(w).L.r||.5)*1.3*S+.2, p=.85+Math.sin(t*3)*.15;
  E.draw(AURA.ring[z],T(o.x,.27,o.z,0,0,0,r*p,1,r*p),{alpha:.35,noShadow:true});
  const n=z===3?6:3; for(let i=0;i<n;i++){ const a=t*1.4+i/n*6.283, h=((t*.6+i/n)%1); E.draw(AURA.vonk,T(o.x+Math.cos(a)*r*.8,.4+h*1.6*S,o.z+Math.sin(a)*r*.8,0,0,0,.06*(1-h)+.02),{noShadow:true,alpha:1-h}); }
}
const schaalVan = w => { const g=DIER[w.a].gewicht; return .85+Math.min(.45,Math.log10(Math.max(1,g))*.12); };
