'use strict';
{
const $ = id => document.getElementById(id);
const cv = $('c'), R = Math.random, kies = a => a[Math.floor(R()*a.length)], klem=(v,a,b)=>Math.max(a,Math.min(b,v));
const lees = (k,d) => { try { const v=JSON.parse(localStorage.getItem(k)); return v??d; } catch { return d; } };
const schrijf = (k,v) => { try { localStorage.setItem(k,JSON.stringify(v)); } catch {} };
const esc = s => String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const schud = a => { a=a.slice(); for(let i=a.length;i-->1;){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
const IN_APP = !!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());

/* ---------- talen ---------- */
let TAAL = window.LP_LANG ? (window.LP_LANG==='nl'?'nl':'en') : lees('wacky-taal', /^nl/i.test(navigator.language||'')?'nl':'en');
const TXT = {
 nl:{ speel:'Spelen', samen:'Samen spelen', kleed:'Mijn look', taal:'🌐 Taal', geluidAan:'Geluid aan', geluidUit:'Geluid uit', menu:'Menu',
  schelpjes:'schelpjes', wezens:'beestjes', wezen1:'beestje',
  ei:'Eierkraam', fusie:'Mengmachine', boom:'Weetjesboom', weeg:'Weegschaal', klok:'Klokkentoren', boot:'Boot', boek:'Verzamelboek', kast:'Kledingkraam', open:'Open: {n}', volle:'Volledige versie', cadeau:'Cadeau geven', cadeauUit:'Geef een van je beestjes aan een vriend. Hij verhuist naar hun eiland.', cadeauNaar:'Aan wie?', cadeauWeg:'Je gaf het aan {n}!', cadeauKrijg:'Een cadeau van {n}!', cadeauGeenVriend:'Er is nog geen vriend op het eiland.', nieuweWereld:'{e} is open! Neem de boot.', nogNodig:'Ontdek nog {n} dieren', groot:'Grote wereld',
  kastTitel:'Kledingkraam', kastUit:'Kies een beestje en koop iets leuks om aan te trekken!', kastKies:'Voor wie?', kastAan:'Aan!', kastWeg:'Uittrekken', kastGeen:'Je hebt nog geen beestjes. Koop eerst een ei!', vrKast:'Je hebt {s} schelpjes. De {i} kost {p}. Hoeveel schelpjes hou je over?', kastNodig:'Je hebt {s} schelpjes, maar de {i} kost {p}. Hoeveel heb je nog nodig?', kastKlaar:'Staat goed!', eiOpen:'Ei openen!',
  welkom:'Welkom in Coconut Cove!', eersteEi:'Je eerste ei komt bijna uit. Loop naar de eierkraam!', terug:'Welkom terug! Je beestjes raapten {n} schelpjes.',
  eiTitel:'Eierkraam', eiUitleg:'Koop een ei. Na een tijdje komt er een gek beestje uit!', eiGewoon:'Verrassingsei', eiGoud:'Gouden ei', eiGoudUit:'Meer kans op snacks en kleuren', eiVol:'Je broedmachine zit vol. Wacht tot een ei uitkomt.',
  eiBroed:'In de broedmachine', eiKlaar:'Klaar!', eiKlokUit:'komt uit om {t}',
  vrOver:'Je hebt {s} schelpjes. Het ei kost {p}. Hoeveel schelpjes hou je over?', vrNodig:'Je hebt {s} schelpjes. Het ei kost {p}. Hoeveel schelpjes heb je nog nodig?', vrMaal:'Je koopt {n} eieren van {p} schelpjes. Hoeveel betaal je samen?',
  nodigGoed:'Juist! Raap nog wat schelpjes bij je beestjes.', gekocht:'Gekocht! Je ei ligt in de broedmachine.', tipTel:'Tip: tel terug vanaf {s}.', bijna:'Bijna! Probeer nog eens.',
  nieuw:'Nieuw beestje!', zeld:'Zeldzaamheid', verdient:'Geeft {n} schelpje(s) per keer', naarEiland:'Hij loopt nu over je eiland.',
  fusieTitel:'Mengmachine', fusieUitleg:'Kies een lijf en een kop. De machine maakt er één gek nieuw beestje van!', lijf:'Lijf', kop:'Kop', meng:'Mengen voor {p}', weinig:'Je hebt minstens 2 beestjes nodig. Koop eieren in de eierkraam!', teWeinig:'Je hebt {p} schelpjes nodig.', kiesLijf:'Tik op het beestje voor het lijf', kiesKop:'Tik nu op het beestje voor de kop', mengGelukt:'Gemengd!', allebeiWeg:'De twee beestjes worden samen één nieuw beestje.',
  boomTitel:'Weetjesboom', weegTitel:'Weegschaal', klokTitel:'Klokkentoren', vraag:'Vraag {i} van {n}', klaar:'Klaar!', ronde:'Je had er {g} van de {n} juist en verdient {s} schelpjes!', nogEens:'Nog een ronde', sluit:'Sluiten', verder:'Verder',
  wEet:'Wat eet een {d}?', wThuis:'Waar woont een {d}?', wKan:'Kan een {d} {k}?', ja:'Ja', nee:'Nee',
  vZwaar:'Wie is het zwaarst?', vLicht:'Wie is het lichtst?', vSnel:'Wie is het snelst?', vTraag:'Wie is het traagst?', vGroot:'Wie is het grootst?', vKlein:'Wie is het kleinst?',
  volgZwaar:'Van zwaar naar licht', volgSnel:'Van snel naar traag', volgGroot:'Van groot naar klein',
  kLees:'Hoe laat is het?', kToren:'Kijk naar de klokkentoren. Hoe laat is het daar?', kLater:'Het is {t}. Je ei komt uit over {m}. Hoe laat is dat?', kMin:'{n} minuten', kUur:'1 uur', kUren:'{n} uur', kHalf:'een half uur', kKwart:'een kwartier',
  boekTitel:'Verzamelboek', tDieren:'Dieren', tZoo:'Mijn beestjes', gevonden:'{n} van {m} dieren gevonden', mixen:'{n} gekke mengsels ontdekt', geenZoo:'Nog geen beestjes. Koop een ei!', perKeer:'{n} per keer',
  bootTitel:'Met de boot naar…', hier:'Je bent hier', varen:'Varen!', slot:'Ontgrendel', aankomst:'Welkom op {e}!',
  betaalTitel:'Ontdek alle werelden!', betaalUit:'De eerste 3 werelden zijn gratis. Ontgrendel 5 grote werelden met 25 nieuwe dieren, eenmalig betalen. Samen spelen blijft altijd gratis.', koop:'Ontgrendel voor {p}', herstel:'Aankoop herstellen', code:'Ik heb een code', codeTyp:'Typ je code', codeFout:'Die code klopt niet.', bezig:'Even geduld…', mislukt:'Kopen lukte niet. Probeer het later opnieuw.', geenAankoop:'Geen eerdere aankoop gevonden.', kanNiet:'Kopen kan hier niet.', ok:'Verder', annuleer:'Annuleren', ontgrendeld:'Alle werelden zijn open!',
  vol:'Je eiland is vol! Meng beestjes om plaats te maken.',
  klHaar:'Haar', klHaarKl:'Haarkleur', klHuid:'Huid', klTrui:'Trui', klKlaar:'Klaar',
  spNaam:'Kies je spelersnaam', spNaamUit:'Zo zien je vrienden jou. Elke naam bestaat maar één keer.', spNeem:'Deze wil ik', spAnder:'Andere naam', spBezet:'Die naam is al bezet. Kies een andere.', spGeenNet:'Geen verbinding. Samen spelen werkt alleen met internet.',
  spMenu:'Samen spelen', spMenuUit:'Speel samen met vrienden op hun gsm, tablet of computer. Jullie lopen samen rond op één eiland, rapen schelpjes en zwaaien naar elkaar.', spNieuw:'Mijn eiland openen', spMee:'Naar een vriend', spCode:'Typ de code van je vriend', spMeedoen:'Meedoen', spTerug:'Terug', spVerbind:'Verbinden…', spCodeGeef:'Geef deze code aan je vrienden', spSpelen:'Op het eiland: {n}', spStart:'Naar het eiland!', spStop:'Stoppen', spGeen:'Geen eiland gevonden met code {c}.', spVol:'Dit eiland is al vol (4 spelers).', spWeg:'{n} is weg.', spErbij:'{n} is er!', spGastEi:'Je ei wacht thuis op je eigen eiland.', spGastMix:'Mengen kan alleen op je eigen eiland.', spHost:'Gastheer', spHernoem:'Andere naam kiezen', spEen:'Een code heeft 4 letters.', spFout:'Verbinden lukt niet. Is er internet?', spEindeHost:'Het eiland van je vriend is gesloten.' },
 en:{ speel:'Play', samen:'Play together', kleed:'My look', taal:'🌐 Language', geluidAan:'Sound on', geluidUit:'Sound off', menu:'Menu',
  schelpjes:'shells', wezens:'critters', wezen1:'critter',
  ei:'Egg Shop', fusie:'Mix Machine', boom:'Fact Tree', weeg:'Scale', klok:'Clock Tower', boot:'Boat', boek:'Collection Book', kast:'Dress-Up Shop', open:'Open: {n}', volle:'Full version', cadeau:'Give a gift', cadeauUit:'Give one of your critters to a friend. It moves to their island.', cadeauNaar:'To who?', cadeauWeg:'You gave it to {n}!', cadeauKrijg:'A gift from {n}!', cadeauGeenVriend:'No friend on the island yet.', nieuweWereld:'{e} is unlocked! Take the boat.', nogNodig:'Discover {n} more animals', groot:'Big world',
  kastTitel:'Dress-Up Shop', kastUit:'Pick a critter and buy something fun to wear!', kastKies:'For who?', kastAan:'On!', kastWeg:'Take off', kastGeen:'You have no critters yet. Buy an egg first!', vrKast:'You have {s} shells. The {i} costs {p}. How many shells are left?', kastNodig:'You have {s} shells, but the {i} costs {p}. How many more do you need?', kastKlaar:'Looking good!', eiOpen:'Open the egg!',
  welkom:'Welcome to Coconut Cove!', eersteEi:'Your first egg is about to hatch. Walk to the egg shop!', terug:'Welcome back! Your critters collected {n} shells.',
  eiTitel:'Egg Shop', eiUitleg:'Buy an egg. After a while a wacky critter hatches!', eiGewoon:'Surprise egg', eiGoud:'Golden egg', eiGoudUit:'Better chance of snacks and colours', eiVol:'Your incubator is full. Wait until an egg hatches.',
  eiBroed:'In the incubator', eiKlaar:'Ready!', eiKlokUit:'hatches at {t}',
  vrOver:'You have {s} shells. The egg costs {p}. How many shells are left?', vrNodig:'You have {s} shells. The egg costs {p}. How many more shells do you need?', vrMaal:'You buy {n} eggs of {p} shells. How much do you pay in total?',
  nodigGoed:'Right! Collect some more shells from your critters.', gekocht:'Bought! Your egg is in the incubator.', tipTel:'Tip: count back from {s}.', bijna:'Almost! Try again.',
  nieuw:'New critter!', zeld:'Rarity', verdient:'Gives {n} shell(s) each time', naarEiland:'It is now walking around your island.',
  fusieTitel:'Mix Machine', fusieUitleg:'Pick a body and a head. The machine turns them into one wacky new critter!', lijf:'Body', kop:'Head', meng:'Mix for {p}', weinig:'You need at least 2 critters. Buy eggs at the egg shop!', teWeinig:'You need {p} shells.', kiesLijf:'Tap the critter for the body', kiesKop:'Now tap the critter for the head', mengGelukt:'Mixed!', allebeiWeg:'The two critters become one new critter.',
  boomTitel:'Fact Tree', weegTitel:'Scale', klokTitel:'Clock Tower', vraag:'Question {i} of {n}', klaar:'Done!', ronde:'You got {g} out of {n} right and earn {s} shells!', nogEens:'Another round', sluit:'Close', verder:'Next',
  wEet:'What does a {d} eat?', wThuis:'Where does a {d} live?', wKan:'Can a {d} {k}?', ja:'Yes', nee:'No',
  vZwaar:'Who is the heaviest?', vLicht:'Who is the lightest?', vSnel:'Who is the fastest?', vTraag:'Who is the slowest?', vGroot:'Who is the biggest?', vKlein:'Who is the smallest?',
  volgZwaar:'From heavy to light', volgSnel:'From fast to slow', volgGroot:'From big to small',
  kLees:'What time is it?', kToren:'Look at the clock tower. What time is it there?', kLater:'It is {t}. Your egg hatches in {m}. What time will it be?', kMin:'{n} minutes', kUur:'1 hour', kUren:'{n} hours', kHalf:'half an hour', kKwart:'a quarter of an hour',
  boekTitel:'Collection Book', tDieren:'Animals', tZoo:'My critters', gevonden:'{n} of {m} animals found', mixen:'{n} wacky mixes discovered', geenZoo:'No critters yet. Buy an egg!', perKeer:'{n} each time',
  bootTitel:'Take the boat to…', hier:'You are here', varen:'Sail!', slot:'Unlock', aankomst:'Welcome to {e}!',
  betaalTitel:'Discover all the worlds!', betaalUit:'The first 3 worlds are free. Unlock 5 big worlds with 25 new animals, with one single payment. Playing together is always free.', koop:'Unlock for {p}', herstel:'Restore purchase', code:'I have a code', codeTyp:'Type your code', codeFout:'That code is not right.', bezig:'Just a moment…', mislukt:'The purchase did not work. Please try again later.', geenAankoop:'No earlier purchase found.', kanNiet:'Buying is not possible here.', ok:'Continue', annuleer:'Cancel', ontgrendeld:'All worlds are open!',
  vol:'Your island is full! Mix critters to make room.',
  klHaar:'Hair', klHaarKl:'Hair colour', klHuid:'Skin', klTrui:'Shirt', klKlaar:'Done',
  spNaam:'Pick your player name', spNaamUit:'This is how your friends see you. Every name exists only once.', spNeem:'I want this one', spAnder:'Another name', spBezet:'That name is taken. Pick another one.', spGeenNet:'No connection. Playing together needs the internet.',
  spMenu:'Play together', spMenuUit:'Play with friends on their phone, tablet or computer. You walk around one island together, collect shells and wave at each other.', spNieuw:'Open my island', spMee:'Visit a friend', spCode:'Type your friend\'s code', spMeedoen:'Join', spTerug:'Back', spVerbind:'Connecting…', spCodeGeef:'Give this code to your friends', spSpelen:'On the island: {n}', spStart:'To the island!', spStop:'Stop', spGeen:'No island found with code {c}.', spVol:'This island is full (4 players).', spWeg:'{n} left.', spErbij:'{n} is here!', spGastEi:'Your egg is waiting on your own island.', spGastMix:'Mixing only works on your own island.', spHost:'Host', spHernoem:'Pick another name', spEen:'A code has 4 letters.', spFout:'Could not connect. Is there internet?', spEindeHost:'Your friend\'s island has closed.' }
};
Object.assign(TXT.nl,{ kijk:'👀 Even kijken', kijkUit:'Wandel 1 minuut rond in {w} en zie welke gekke dieren daar wonen. Spelen kan pas als de wereld open is.', kijkSlot:'Dit is maar een kijkje!', kijkSlotBetaal:'Ontgrendel {w} om hier eitjes te kopen, te mengen en al deze dieren te verzamelen.', kijkSlotNodig:'Vind nog {n} dieren en {w} gaat open! Dan kan je hier alles doen.', kijkOp:'Het kijkje is voorbij!', kijkTerug:'⛵ Terug naar {w}', kijkWild:'Wild', kijkBalk:'👀 Kijkje', kijkKomt:'Welkom in {w}! Kijk maar even rond 👀', kijkSoon:'Bijna open!', kijkTip:'⛵ Tip: met de boot kan je al eens gaan kijken in de andere werelden!', kist:'Schatkist', kistTitel:'Schatkist!', kistUit:'De kist gaat open als je de reeks afmaakt.', kistVraag:'Welk getal komt hierna?', kistBuit:'Je vindt {n} schelpjes!', kistEi:'…en een gouden ei!', kistKomt:'Er ligt ergens een schatkist! ✨', t_kist:'Open {n} schatkist', taken:'Dagopdrachten', takenUit:'Elke dag 3 nieuwe opdrachten. Doe ze alle 3 voor een gouden ei!', takAlles:'Alle 3 klaar! Je krijgt een gouden ei 🥚', takNieuw:'Nieuwe dagopdrachten!', takGedaan:'Opdracht klaar: {n}', reeks:'{n} dagen op rij 🔥', morgen:'Morgen zijn er nieuwe opdrachten.',
  t_ei:'Laat {n} ei(eren) uitkomen', t_goed:'Geef {n} juiste antwoorden', t_klok:'{n} klokvragen juist', t_weeg:'{n} weegvragen juist', t_boom:'{n} weetjes juist', t_aai:'Aai {n} beestjes (tik erop)', t_mix:'Meng {n} beestje', t_schelp:'Raap {n} schelpjes', t_kleed:'Koop {n} kledingstuk', t_reis:'Vaar naar een andere wereld',
  stickers:'Stickers', stNieuw:'Nieuwe sticker: {n}!', stAantal:'{n} van {m} stickers',
  ruil:'Ruilen', ruilUit:'Bied een van je beestjes aan. Je vriend kiest er een terug.', ruilNaar:'Ruilen met', ruilBied:'{n} wil ruilen!', ruilBiedUit:'{n} biedt je {w} aan. Kies een van jouw beestjes om terug te geven.', ruilNee:'Nee, bedankt', ruilWacht:'Wachten op {n}…', ruilWeg:'{n} wil niet ruilen.', ruilKlaar:'Geruild met {n}!', ruilGeen:'Je hebt nog geen beestje om terug te geven.' });
Object.assign(TXT.en,{ kijk:'👀 Take a peek', kijkUit:'Walk around {w} for 1 minute and see which wacky animals live there. You can play here once the world is open.', kijkSlot:'This is just a peek!', kijkSlotBetaal:'Unlock {w} to buy eggs, mix critters and collect all these animals here.', kijkSlotNodig:'Find {n} more animals and {w} opens! Then you can do everything here.', kijkOp:'The peek is over!', kijkTerug:'⛵ Back to {w}', kijkWild:'Wild', kijkBalk:'👀 Peek', kijkKomt:'Welcome to {w}! Have a look around 👀', kijkSoon:'Almost open!', kijkTip:'⛵ Tip: take the boat to peek at the other worlds!', kist:'Treasure chest', kistTitel:'Treasure chest!', kistUit:'The chest opens when you finish the pattern.', kistVraag:'Which number comes next?', kistBuit:'You find {n} shells!', kistEi:'…and a golden egg!', kistKomt:'A treasure chest appeared somewhere! ✨', t_kist:'Open {n} treasure chest', taken:'Daily quests', takenUit:'3 new quests every day. Finish all 3 for a golden egg!', takAlles:'All 3 done! You get a golden egg 🥚', takNieuw:'New daily quests!', takGedaan:'Quest done: {n}', reeks:'{n} days in a row 🔥', morgen:'New quests tomorrow.',
  t_ei:'Hatch {n} egg(s)', t_goed:'Give {n} right answers', t_klok:'{n} clock questions right', t_weeg:'{n} scale questions right', t_boom:'{n} facts right', t_aai:'Pet {n} critters (tap them)', t_mix:'Mix {n} critter', t_schelp:'Collect {n} shells', t_kleed:'Buy {n} outfit item', t_reis:'Sail to another world',
  stickers:'Stickers', stNieuw:'New sticker: {n}!', stAantal:'{n} of {m} stickers',
  ruil:'Trade', ruilUit:'Offer one of your critters. Your friend picks one to give back.', ruilNaar:'Trade with', ruilBied:'{n} wants to trade!', ruilBiedUit:'{n} offers you {w}. Pick one of your critters to give back.', ruilNee:'No, thanks', ruilWacht:'Waiting for {n}…', ruilWeg:'{n} does not want to trade.', ruilKlaar:'Traded with {n}!', ruilGeen:'You have no critter to give back yet.' });
Object.assign(TXT.nl,{ spGastBoot:'Je bent op bezoek op het eiland van een vriend. De boot vaart alleen vanaf je eigen eiland.', spNaarHuis:'Terug naar mijn eiland', spSamenKijk:'Even kijken kan niet terwijl je samen speelt.', spThuis:'Welkom terug op je eigen eiland!', spGastMixThuis:'Je nieuwe beestje wacht thuis op je eigen eiland.' });
Object.assign(TXT.en,{ spGastBoot:'You are visiting a friend\'s island. The boat only sails from your own island.', spNaarHuis:'Back to my island', spSamenKijk:'You can\'t take a peek while playing together.', spThuis:'Welcome back to your own island!', spGastMixThuis:'Your new critter is waiting on your own island.' });
const tx = (k,v={}) => String(TXT[TAAL][k]??TXT.nl[k]??k).replace(/\{(\w+)\}/g,(_,x)=>v[x]??'');
const dn = id => DIER[id][TAAL];
const ETEN = {vlees:['vlees','meat'],vis:['vis','fish'],insect:['insecten','insects'],garnaal:['garnaaltjes','tiny shrimp'],plant:['planten','plants'],fruit:['fruit','fruit'],blad:['bladeren','leaves'],bamboe:['bamboe','bamboo'],schelp:['schelpdieren','shellfish'],muis:['muizen','mice'],gras:['gras','grass'],nectar:['nectar uit bloemen','nectar from flowers']};
const THUIS = {rivier:['in een rivier','in a river'],zee:['in de zee','in the sea'],vijver:['in een vijver','in a pond'],meer:['bij een meer','by a lake'],jungle:['in de jungle','in the jungle'],savanne:['op de savanne','on the savanna'],bos:['in het bos','in the forest'],ijs:['op het ijs','on the ice'],tuin:['in de tuin','in the garden'],weide:['in een weide','in a meadow'],strand:['op het strand','on the beach'],woestijn:['in de woestijn','in the desert'],boerderij:['op de boerderij','on the farm']};
const KAN = {zwem:['zwemmen','swim'],vlieg:['vliegen','fly'],klim:['klimmen','climb'],spring:['ver springen','jump far'],graaf:['holen graven','dig burrows']};
const L2 = o => o[TAAL==='nl'?0:1];

/* ---------- geluid ---------- */
let AC=null, stil=lees('wacky-stil',false), master;
function wek(){ if(AC){ if(AC.state==='suspended')AC.resume(); return; } try{ AC=new (window.AudioContext||window.webkitAudioContext)(); master=AC.createGain(); master.gain.value=stil?0:.5; master.connect(AC.destination); muziek(); }catch{} }
function toon(f,d=.15,type='triangle',v=.3,t=0,naar){ if(!AC)return; const s=AC.currentTime+t,o=AC.createOscillator(),g=AC.createGain(); o.type=type;o.frequency.setValueAtTime(f,s); if(naar)o.frequency.exponentialRampToValueAtTime(naar,s+d); g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.008);g.gain.exponentialRampToValueAtTime(.001,s+d); o.connect(g).connect(master);o.start(s);o.stop(s+d+.02); }
const snd = {
  schelp:()=>{toon(880,.08);toon(1320,.12,'triangle',.22,.05);}, klik:()=>toon(520,.06,'square',.08), goed:()=>[523,659,784,1047].forEach((f,i)=>toon(f,.18,'triangle',.28,i*.07)),
  fout:()=>toon(190,.22,'sawtooth',.12,0,120), plop:()=>toon(330,.14,'sine',.4,0,820), boing:()=>toon(220,.3,'sine',.35,0,660),
  tada:()=>{[523,659,784,1047,1319].forEach((f,i)=>toon(f,.25,'triangle',.25,i*.09)); toon(1568,.6,'triangle',.2,.5);},
  meng:()=>{for(let i=0;i<16;i++)toon(300+i*60,.08,'square',.06,i*.05); },
  krak:()=>{toon(700,.05,'square',.12);toon(500,.05,'square',.12,.08);toon(900,.07,'square',.12,.16);}
};
function muziek(){ let n=0; const bas=[147,196,165,220], mel=[[0,4,7,9,7,4],[2,5,9,12,9,5],[0,4,7,12,11,7],[4,7,11,12,11,7]];
  setInterval(()=>{ if(!AC||stil||document.hidden)return; const m=Math.floor(n/12)%4,b=n%12; if(b%6===0)toon(bas[m],.3,'triangle',.1); if(b%3===1)toon(bas[m]*2,.08,'sine',.05); if([0,2,4,6,8,10].includes(b)&&R()<.85){const s=mel[m][b/2];toon(294*Math.pow(2,s/12),.2,'triangle',.04);} n++; },180); }
addEventListener('pointerdown',wek); addEventListener('keydown',wek);

/* ---------- opslag ---------- */
const BEGIN = () => ({schelp:20, zoo:[], eieren:[], ontdekt:{}, mix:{}, eil:0, look:{huid:Math.floor(R()*5),haar:kies(HAAR),hk:Math.floor(R()*6),trui:Math.floor(R()*8)}, goed:0, fout:0, klok:8*60, idTel:1, laatst:0, eerste:true});
let S = Object.assign(BEGIN(), lees('wacky-spel',{}));
if(!Array.isArray(S.zoo))S.zoo=[]; if(!Array.isArray(S.eieren))S.eieren=[];
S.zoo=S.zoo.map(normWezen).filter(Boolean); S.eieren=S.eieren.filter(e=>e&&DIER[e.d]).map(e=>({...e,g:e.g||normWezen({a:e.d,b:e.d,s:e.s}).g}));
if(S.v!==2){ S.eil=[0,3,4][S.eil|0]||0; S.v=2; }
const puur=d=>({a:d,b:d,c:0,g:{}});
let bewaarT=0; const bewaar=()=>{ S.laatst=Date.now(); schrijf('wacky-spel',S); };

/* ---------- toestand ---------- */
let toest='titel', tijd=0, vorige=0, env=EILAND[0].lucht, open=null, speler=null, gasten={};
const P={x:0,z:9,ry:Math.PI,v:0,loop:false};
const RT=new Map(); // looptoestand per beestje
const schelpen=[]; let schelpId=1;
const conf=[];
const cam={eye:[0,10,20],at:[0,1,0],fov:.8,shift:0,focus:[0,0,0],size:16}, doel={eye:[0,10,20],at:[0,1,0],shift:0,size:16,snel:3};
let EIL=0; // eiland dat je nu ziet (bij samen spelen: dat van de gastheer)
let KIJK=null; // kijkje in een wereld die nog dicht is
let ZOO=()=>KIJK?KIJK.zoo:D&&!D.host&&D.zoo?D.zoo:S.zoo;
let D=null; // samen spelen
let volledig=!IN_APP||lees('wacky-volledig',false)===true;

function meld(t,d=1.6){ const m=$('melding'); m.textContent=t; m.hidden=false; meldT=d; } let meldT=0;
function zweef(t,p){ const q=E.project(p); if(!q.ok)return; const e=document.createElement('div'); e.className='zweef'; e.textContent=t; e.style.left=q.x+'px'; e.style.top=q.y+'px'; document.body.append(e); setTimeout(()=>e.remove(),950); }
const harten=[]; function hartjes(x,y,z,n=1){ for(let i=0;i<n;i++)harten.push({x:x+(R()-.5)*.4,y,z:z+(R()-.5)*.4,t:1.6+i*.2,f:R()*6}); }
function confetti(x,y,z,n=40){ for(let i=0;i<n;i++)conf.push({x,y,z,vx:(R()-.5)*6,vy:3+R()*5,vz:(R()-.5)*6,a:R()*6,b:R()*6,m:kies(WM.conf),t:2.4}); }

/* ---------- plaatjes van beestjes (voor knoppen en kaarten) ---------- */
const ICO=new Map(); let lichtIcoon=null;
function icoon(w, groot){
  const k=wezenSleutel(w)+(groot?'G':''); if(ICO.has(k))return ICO.get(k);
  const m=wezenMesh(w), Sc=schaalVan(w), hoed=w.g&&w.g.h?({top:.75,chef:.8,kroon:.55,ananas:.8,ijsje:.75,feest:.7,propeller:.6,viking:.55,koptel:.6}[w.g.h]||.45):0, h=(m.hoogte+hoed)*Sc, l=(m.L.r||.5)*Sc*1.6+.5, d=Math.max(h*1.12,l)*1.75+.8;
  const url=E.icon(()=>tekenWezen(w,{x:0,z:0,ry:.55,t:1.3,id:3,aura:false}),{eye:[d*.42,h*.5+d*.22,d],at:[0,h*.46,0],fov:.55,shift:0,size:Math.max(3,d),focus:[0,h*.4,0]},lichtIcoon,groot?360:240);
  ICO.set(k,url); return url;
}
const eiIcoon={};
function maakEiIconen(){
  lichtIcoon={...EILAND[0].lucht,sun:[-.5,.8,.8]};
  for(const[g,kl]of[['n','#fff6e9'],['g','#ffd23f']]) eiIcoon[g]=E.icon(()=>{E.draw(WM.ei,T(0,0,0,0,0,.15,2.2),{tint:lin(kl)}); for(let i=0;i<5;i++)E.draw(WM.vlek,T(Math.cos(i*1.3)*.3,.4+Math.sin(i*2)*.3,.35,0,0,0,.08,.08,.03),{tint:lin(['#ff5a8a','#59c8ff','#5ee07a','#b98cff','#ff8a1f'][i])});},{eye:[0,.6,2.6],at:[0,.52,0],fov:.55,shift:0,size:3,focus:[0,.5,0]},lichtIcoon,200);
  eiIcoon.schelp=E.icon(()=>E.draw(WM.schelp,T(0,0,0,1.1,0,0,3)),{eye:[0,.3,1.6],at:[0,0,0],fov:.55,shift:0,size:3,focus:[0,0,0]},lichtIcoon,96);
}

/* ---------- invoer ---------- */
const toets={}, stick={aan:false,x:0,y:0,ox:0,oy:0};
addEventListener('keydown',e=>{ const k=e.key.toLowerCase(); toets[k]=1; if(toest==='spel'&&!open&&['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault(); if(toest==='spel'&&!open&&(k==='enter'||k===' ')&&!$('actie').hidden)$('actie').click(); if(k==='escape'&&open)sluit(); });
addEventListener('keyup',e=>{toets[e.key.toLowerCase()]=0;}); addEventListener('blur',()=>{for(const k in toets)toets[k]=0;});
cv.addEventListener('pointerdown',e=>{ if(toest!=='spel'||open)return; stick.aan=true;stick.id=e.pointerId;stick.ox=e.clientX;stick.oy=e.clientY;stick.x=stick.y=0; const s=$('stick'); s.hidden=false;s.style.left=e.clientX+'px';s.style.top=e.clientY+'px';s.firstChild.style.transform=''; try{cv.setPointerCapture(e.pointerId);}catch{} });
cv.addEventListener('pointermove',e=>{ if(!stick.aan||e.pointerId!==stick.id)return; let x=(e.clientX-stick.ox)/52,y=(e.clientY-stick.oy)/52; const l=Math.hypot(x,y); if(l>1){x/=l;y/=l;} stick.x=x;stick.y=y; $('stick').firstChild.style.transform=`translate(${x*46}px,${y*46}px)`; });
for(const t of['pointerup','pointercancel'])cv.addEventListener(t,e=>{ const tik=stick.aan&&t==='pointerup'&&Math.hypot(e.clientX-stick.ox,e.clientY-stick.oy)<12; stick.aan=false;stick.x=stick.y=0;$('stick').hidden=true; if(tik)aai(e.clientX,e.clientY); });
// tap a critter to pet it
function aai(px,py){ if(toest!=="spel"||!$("venster").hidden)return; let best=null,bd=80; for(const w of ZOO()){ const r=RT.get(w.id); if(!r)continue; const q=E.project([r.x,.6*schaalVan(w),r.z]); if(!q.ok)continue; const d=Math.hypot(q.x-px,q.y-py); if(d<bd){bd=d;best=[w,r];} }
  if(!best)return; const [w,r]=best; r.actie='blij'; r.at=0; r.dur=1.6; hartjes(r.x,1.2,r.z,3); snd.boing(); if(!KIJK&&(r.aai||0)<tijd){ taak('aai'); r.aai=tijd+15; geef(1,[r.x,1.6,r.z]); } }

/* ---------- schermen ---------- */
function teksten(){
  document.documentElement.lang=window.LP_LANG||TAAL; $('bSpeel').textContent=tx('speel'); $('bSamen').textContent=tx('samen'); $('bKleed').textContent=tx('kleed');
  $('bTaal').textContent=tx('taal'); $('bGeluid').textContent=stil?tx('geluidUit'):tx('geluidAan'); $('bMenu').textContent=tx('menu'); labelsOpnieuw(); balk();
}
$('bTaal').onclick=()=>{ snd.klik(); if(window.LP_PICK)window.LP_PICK(); };
$('bGeluid').onclick=()=>{ stil=!stil; schrijf('wacky-stil',stil); wek(); if(master)master.gain.value=stil?0:.5; teksten(); };
function naar(t){ toest=t; $('titel').hidden=t!=='titel'; $('kleed').hidden=t!=='kleed'; $('balk').hidden=t!=='spel'; $('bMenu').hidden=t!=='spel'; $('bTaal').hidden=true; $('bGeluid').hidden=t!=='titel'; $('emobalk').hidden=!(t==='spel'&&D); if(t!=='spel'){$('actie').hidden=true;} sluit(); }
$('bSpeel').onclick=()=>{ wek(); snd.klik(); startSpel(); };
$('bKleed').onclick=()=>{ wek(); snd.klik(); naar('kleed'); tekenKleed(); };
$('bSamen').onclick=()=>{ wek(); snd.klik(); naarSamen(); };
$('bMenu').onclick=()=>{ snd.klik(); openMenu(); };

/* ---------- venster ---------- */
function venster(html, her){ $('venster').hidden=false; $('vPaneel').innerHTML=`<button class="dicht" id="vDicht" aria-label="${esc(tx('sluit'))}">✕</button>`+html; $('vDicht').onclick=()=>{snd.klik();sluit();}; open={her}; stick.aan=false; $('stick').hidden=true; $('actie').hidden=true; for(const k in toets)toets[k]=0; $('vPaneel').scrollTop=0; }
function sluit(){ $('venster').hidden=true; open=null; }
const on=(id,fn)=>{ const e=$(id); if(e) e.onclick=ev=>{ snd.klik(); fn(ev); }; };

/* ---------- spelbalk ---------- */
let laatsteSchelp=-1;
function balk(){ if(toest!=='spel')return; const b=$('balk'); b.innerHTML=`<span class="pil" id="pS"><img alt="" src="${eiIcoon.schelp||''}">${S.schelp}</span><span class="pil tekst">${esc(EILAND[EIL][TAAL])}</span><span class="pil tekst">${ZOO().length} ${ZOO().length===1?tx('wezen1'):tx('wezens')}</span>`+(D?`<span class="pil tekst">👥 ${1+Object.keys(gasten).length}</span>`:'')+(KIJK?`<button class="pil tekst knopPil gloei" id="pK">${tx('kijkBalk')} ${Math.ceil(KIJK.t)}s</button>`:'')+(KIJK?'':(()=>{ const T=dagTaken(), k=T.m.filter(m=>m.n>=m.doel&&!m.ok).length, n=T.m.filter(m=>m.n>=m.doel).length; return `<button class="pil tekst knopPil ${k?'gloei':''}" id="pT">📋 ${n}/3${k?' !':''}</button>`; })()); if($('pT'))$('pT').onclick=()=>{ snd.klik(); openTaken(); }; if($('pK'))$('pK').onclick=()=>{ snd.klik(); kijkSlot(); }; if(laatsteSchelp>=0&&laatsteSchelp!==S.schelp){ const p=$('pS'); p.classList.add('pop'); } laatsteSchelp=S.schelp; }
function geef(n,p){ S.schelp=Math.max(0,S.schelp+n); balk(); if(p&&n)zweef((n>0?'+':'')+n,p); bewaar(); }

/* ---------- daily quests ---------- */
const TAAK={ kist:[1,2], ei:[1,2], goed:[5,8,12], klok:[3,4], weeg:[3,4], boom:[3,4], aai:[3,5], mix:[1], schelp:[20,35,50], kleed:[1], reis:[1] };
const dagStr=d=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(), vandaag=()=>dagStr(new Date());
function dagTaken(){
  if(S.dag&&S.dag.d===vandaag())return S.dag;
  const gd=dagStr(new Date(Date.now()-864e5)), reeks=S.dag&&S.dag.alles&&S.dag.d===gd?(S.dag.reeks||0):0;
  let pool=Object.keys(TAAK).filter(k=>(k!=='mix'||S.zoo.length>=2)&&(k!=='reis'||EILAND.some((_,i)=>i!==S.eil&&wereldStatus(i)==='open')));
  pool=schud(pool).slice(0,3); S.dag={d:vandaag(),reeks,alles:false,m:pool.map(k=>({k,n:0,doel:kies(TAAK[k]),ok:false}))};
  bewaar(); return S.dag;
}
function taak(k,n=1){
  S.stat=S.stat||{}; S.stat[k]=(S.stat[k]||0)+n; if(k==='reis'){ S.stat.wereld=S.stat.wereld||{}; S.stat.wereld[S.eil]=1; }
  const T=dagTaken(); for(const m of T.m){ if(m.k!==k||m.n>=m.doel)continue; m.n=Math.min(m.doel,m.n+n); if(m.n>=m.doel){ setTimeout(()=>{ meld('✅ '+tx('takGedaan',{n:tx('t_'+m.k,{n:m.doel})}),2.4); snd.tada(); },600); } }
  bewaar(); balk(); stickerCheck();
}
function openTaken(){
  const T=dagTaken(), beloning=10+EIL*6;
  venster(`<h2>📋 ${tx('taken')}</h2><p class="sub">${tx('takenUit')}${T.reeks>1?' · '+tx('reeks',{n:T.reeks}):''}</p><div class="taken">${T.m.map((m,i)=>`<div class="taak ${m.ok?'af':''}"><div><b>${esc(tx('t_'+m.k,{n:m.doel}))}</b><div class="balkje"><i style="width:${Math.round(m.n/m.doel*100)}%"></i></div><small>${m.n} / ${m.doel}</small></div>${m.ok?`<span class="vink">✓</span>`:`<button class="knop klein" data-i="${i}" ${m.n<m.doel?'disabled':''}><img alt="" src="${eiIcoon.schelp||''}">+${beloning}</button>`}</div>`).join('')}</div>${T.alles?`<p class="feit">🎉 ${tx('morgen')}</p>`:''}`, openTaken);
  $('vPaneel').querySelectorAll('.taak button').forEach(b=>b.onclick=()=>{ const m=T.m[+b.dataset.i]; if(!m||m.ok||m.n<m.doel)return; m.ok=true; snd.tada(); geef(beloning,[P.x,1.6,P.z]);
    if(T.m.every(x=>x.ok)&&!T.alles){ T.alles=true; T.reeks=(T.reeks||0)+1; S.stat=S.stat||{}; S.stat.dagen=(S.stat.dagen||0)+1;
      const e=nieuwEi(true); e.klaar=Date.now()+5000; e.goud=1; if(S.eieren.length<4)S.eieren.push(e); else geef(40); confetti(P.x,2,P.z,90); meld(tx('takAlles'),3); stickerCheck(); }
    bewaar(); balk(); openTaken(); });
}

/* ---------- stickers (achievements) ---------- */
const STICKERS=[
  ['eerste','🥚','First hatch','Eerste ei',()=>(S.stat?.ei||0)>=1||S.zoo.length>=1],
  ['tien','🔟','10 critters found','10 dieren gevonden',()=>ontdekt()>=10],
  ['twintig','🏆','25 critters found','25 dieren gevonden',()=>ontdekt()>=25],
  ['alle','👑','Every critter found','Alle dieren gevonden',()=>ontdekt()>=DIEREN.length],
  ['mixer','🧪','Mad mixer (10 mixes)','Gekke menger (10 keer mengen)',()=>(S.stat?.mix||0)>=10],
  ['slim','🧠','50 right answers','50 juiste antwoorden',()=>S.goed>=50],
  ['prof','🎓','200 right answers','200 juiste antwoorden',()=>S.goed>=200],
  ['klok','⏰','Clock master (25 clocks)','Klokmeester (25 klokken)',()=>(S.stat?.klok||0)>=25],
  ['aai','💕','Pet 50 critters','50 keer aaien',()=>(S.stat?.aai||0)>=50],
  ['mode','🎩','Fashion star (10 outfits)','Modester (10 kledingstukken)',()=>(S.stat?.kleed||0)>=10],
  ['rijk','💰','500 shells collected','500 schelpjes geraapt',()=>(S.stat?.schelp||0)>=500],
  ['zeil','⛵','Visit 3 worlds','3 werelden bezocht',()=>Object.keys(S.stat?.wereld||{}).length>=3],
  ['wereld','🌍','Visit every world','Alle werelden bezocht',()=>Object.keys(S.stat?.wereld||{}).length>=EILAND.length],
  ['legend','🌟','Own a legendary critter','Een legendarisch beestje',()=>S.zoo.some(w=>zeldzaam(w)>=3)],
  ['week','🔥','7 days of quests','7 dagen opdrachten',()=>(S.stat?.dagen||0)>=7],
  ['schat','🗝️','Treasure hunter (10 chests)','Schatzoeker (10 kisten)',()=>(S.stat?.kist||0)>=10],
  ['vriend','🤝','Trade or gift with a friend','Ruilen of geven met een vriend',()=>(S.stat?.vriend||0)>=1]
];
let stWacht=0;
function stickerCheck(){ S.st=S.st||{}; for(const [id,e,en,nl,ok] of STICKERS){ if(S.st[id])continue; let j=false; try{j=ok();}catch{} if(j){ S.st[id]=1; bewaar(); stWacht+=1; setTimeout(()=>{ stWacht--; meld(e+' '+tx('stNieuw',{n:TAAL==='nl'?nl:en}),3); snd.tada(); confetti(P.x,2.5,P.z,40); },1500+stWacht*3200); } } }

/* ---------- spel starten ---------- */
function startSpel(){
  if(D&&!D.host){}else if(EIL!==S.eil){ EIL=S.eil; bouwEiland(EIL); }
  env=EILAND[EIL].lucht; naar('spel'); P.x=0;P.z=12*SCH;P.ry=Math.PI; plaatsZoo(true);
  const wasEerste=S.eerste;
  if(S.eerste){ S.eerste=false; S.eieren.push({d:'kroko',g:{},c:0,klaar:Date.now()+6000,goud:0}); bewaar(); setTimeout(()=>meld(tx('eersteEi'),3.5),400); meld(tx('welkom'),2.5); }
  else if(S.laatst&&!D){ const min=Math.min(120,(Date.now()-S.laatst)/60000), inc=S.zoo.reduce((a,w)=>a+inkomen(w),0), n=Math.floor(min*inc*.5); if(n>0){ geef(n); meld(tx('terug',{n}),3); } }
  { const nieuw=!S.dag||S.dag.d!==vandaag(); dagTaken(); if(nieuw&&!wasEerste)setTimeout(()=>meld('📋 '+tx('takNieuw'),2.5),3200); } stickerCheck();
  balk();
}
function vrijePlek(r=12*SCH){ for(let k=0;k<40;k++){ const a=R()*Math.PI*2, d=2+R()*r, x=Math.cos(a)*d, z=Math.sin(a)*d; if(!BOT.some(([bx,bz,br])=>Math.hypot(bx-x,bz-z)<br+1))return [x,z]; } return [0,4]; }
function plaatsZoo(alles){ for(const w of ZOO()){ if(!alles&&RT.has(w.id))continue; const [x,z]=vrijePlek(); RT.set(w.id,{x,z,ry:R()*6,tx:x,tz:z,wacht:R()*3,loop:false,prod:R()*8,juich:0}); } }

/* ---------- beweging ---------- */
function botsen(o,r=.45){
  for(const[bx,bz,br]of BOT){ const dx=o.x-bx,dz=o.z-bz,d=Math.hypot(dx,dz),m=br+r; if(d<m&&d>1e-4){ o.x=bx+dx/d*m; o.z=bz+dz/d*m; } }
  const d=Math.hypot(o.x,o.z), m=ROND*vorm(Math.atan2(o.z,o.x)); if(d>m){ o.x*=m/d; o.z*=m/d; }
}
function pasSpeler(dt){
  let x=(toets.arrowright||toets.d?1:0)-(toets.arrowleft||toets.a||toets.q?1:0), z=(toets.arrowdown||toets.s?1:0)-(toets.arrowup||toets.w||toets.z?1:0);
  if(stick.aan){x=stick.x;z=stick.y;} const l=Math.hypot(x,z); if(l>1){x/=l;z/=l;}
  if(open){x=z=0;}
  const sp=5.2; P.loop=l>.1; if(P.loop){ P.x+=x*sp*dt; P.z+=z*sp*dt; const doelR=Math.atan2(x,z); let d=((doelR-P.ry+Math.PI*3)%(Math.PI*2))-Math.PI; P.ry+=d*Math.min(1,dt*12); }
  botsen(P,.4);
}
function pasZoo(dt){
  const host=!D||D.host;
  for(const w of ZOO()){ let r=RT.get(w.id); if(!r){ plaatsZoo(false); r=RT.get(w.id); }
    if(r.juich>0)r.juich-=dt;
    // little moods: dance, spin, hop, nap; look at the player; say hello when you come close
    if(r.actie){ r.at+=dt; if(r.at>r.dur){ r.actie=null; } else if(r.actie==='slaap'&&Math.floor(r.at/1.6)!==Math.floor((r.at-dt)/1.6)) zweef('💤',[r.x,1.4,r.z]); }
    else if(!r.loop&&toest==='spel'&&R()<dt*.07){ const a=kies(['dans','tol','hop','slaap','dans','hop']); r.actie=a; r.at=0; r.dur={dans:2.6,tol:1.2,hop:1.7,slaap:7}[a]; if(a!=='slaap'&&R()<.5)hartjes(r.x,1.2,r.z,1); }
    const dP=Math.hypot(P.x-r.x,P.z-r.z);
    if(dP<3.2&&r.actie!=='slaap'){ const a=Math.atan2(P.x-r.x,P.z-r.z); let df=((a-r.ry+Math.PI*3)%(Math.PI*2))-Math.PI; r.kijk=klem(df,-1.1,1.1); } else r.kijk=null;
    if(dP<1.4&&toest==='spel'&&(r.groet||0)<tijd){ r.groet=tijd+10; if(r.actie==='slaap'){ r.actie=null; } r.actie='blij'; r.at=0; r.dur=1.4; hartjes(r.x,1.2,r.z,2); snd.boing(); }
    if(host){
      if(r.wacht>0||r.actie){ if(!r.actie)r.wacht-=dt; r.loop=false; }
      else { const dx=r.tx-r.x,dz=r.tz-r.z,d=Math.hypot(dx,dz); if(d<.15){ r.wacht=1.5+R()*4; const a=R()*6.28,k=2+R()*4; r.tx=klem(r.x+Math.cos(a)*k,-14*SCH,14*SCH); r.tz=klem(r.z+Math.sin(a)*k,-14*SCH,14*SCH); if(Math.hypot(r.tx,r.tz)>14*SCH){r.tx*=.7;r.tz*=.7;} }
        else { const sp=Math.min(1.6,.6+Math.log10(DIER[w.a].snel+1)*.45); r.x+=dx/d*sp*dt; r.z+=dz/d*sp*dt; r.loop=true; const doel=Math.atan2(dx,dz); let df=((doel-r.ry+Math.PI*3)%(Math.PI*2))-Math.PI; r.ry+=df*Math.min(1,dt*6); const ox=r.x,oz=r.z; botsen(r,.5); if(Math.hypot(ox-r.x,oz-r.z)>.01){ r.wacht=.2; r.tx=r.x+(R()-.5)*3; r.tz=r.z+(R()-.5)*3; } } }
      // schelpjes maken
      if(toest==='spel')r.prod-=dt; if(r.prod<=0){ r.prod=9+R()*3; if(schelpen.length<45){ const s={id:schelpId++,x:r.x+(R()-.5)*.8,z:r.z+(R()-.5)*.8,v:inkomen(w),y:1.2,vy:2.5,st:'val'}; schelpen.push(s); if(D&&D.host)D.kamer.stuur({t:'sp',s:[s.id,+s.x.toFixed(2),+s.z.toFixed(2),s.v]}); } }
    } else if(r.nx!=null){ const k=Math.min(1,dt*5); const ox=r.x,oz=r.z; r.x+=(r.nx-r.x)*k; r.z+=(r.nz-r.z)*k; const v=Math.hypot(r.x-ox,r.z-oz)/Math.max(dt,1e-3); r.loop=v>.2; if(r.loop){ const doel=Math.atan2(r.x-ox,r.z-oz); let df=((doel-r.ry+Math.PI*3)%(Math.PI*2))-Math.PI; r.ry+=df*Math.min(1,dt*6);} }
  }
}
function pasSchelpen(dt){ if(KIJK){ schelpen.length=0; return; }
  for(const s of schelpen){
    if(s.st==='val'){ s.vy-=12*dt; s.y=Math.max(.3,s.y+s.vy*dt); if(s.y<=.3){ s.st='grond'; s.y=.3; } }
    if(s.st==='pak'){ s.p+=dt*4; continue; }
    const d=Math.hypot(P.x-s.x,P.z-s.z);
    if(d<1.6&&s.st!=='pak'){ s.x+=(P.x-s.x)*Math.min(1,dt*7); s.z+=(P.z-s.z)*Math.min(1,dt*7); }
    if(d<.7){ if(D&&!D.host){ if(!s.vraag){ s.vraag=tijd+1; D.kamer.stuur({t:'claim',id:ME.id,s:s.id}); } } else pak(s,'ik'); }
  }
  for(let i=schelpen.length;i--;){ const s=schelpen[i]; if(s.st==='pak'&&s.p>=1)schelpen.splice(i,1); else if(s.vraag&&s.vraag<tijd&&s.st!=='pak')s.vraag=0; }
}
function pak(s,wie){ s.st='pak'; s.p=0; s.wie=wie;
  if(wie==='ik'||wie===speler?.id){ geef(s.v,[s.x,1,s.z]); snd.schelp(); taak('schelp',s.v); }
  if(D&&D.host) D.kamer.stuur({t:'pakt',id:s.id,wie:wie==='ik'?speler.id:wie}); }

/* ---------- gebouwen ---------- */
const GEB=['ei','fusie','boom','weeg','klok','boot','boek','kast'];
let dichtbij=null;
function pasActie(){
  let best=null,bd=1.7; for(const k of GEB){ const m=PLEK[k].mat, d=Math.hypot(P.x-m[0],P.z-m[1]); if(d<bd){bd=d;best=k;} }
  if(best==='ei'&&eiKlaar())best='eiOpen';
  if(KIST&&Math.hypot(P.x-KIST.x,P.z-KIST.z)<1.9*SCH)best='kist';
  if(best!==dichtbij){ dichtbij=best; const a=$('actie'); if(best&&!open){ a.hidden=false; a.textContent=best==='eiOpen'?tx('eiOpen'):tx('open',{n:tx(best)}); } else a.hidden=true; }
  if(open&&!$('actie').hidden)$('actie').hidden=true; if(!open&&dichtbij&&$('actie').hidden){ dichtbij=null; }
}
$('actie').onclick=()=>{ snd.klik(); const k=dichtbij; dichtbij=null; if(KIJK){ kijkSlot(); return; } ({ei:openEi,eiOpen:broedUit,fusie:openFusie,boom:()=>startRonde('boom'),weeg:()=>startRonde('weeg'),klok:()=>startRonde('klok'),boot:openBoot,boek:openBoek,kast:openKast,kist:openKist})[k]?.(); };

/* ---------- treasure chests with number patterns ---------- */
let KIST=null, kistT=25;
function pasKist(dt){
  if(KIJK){ KIST=null; return; }
  if(!KIST){ kistT-=dt; if(kistT<=0){ const [x,z]=vrijePlek(15*SCH); KIST={x,z,t:0}; kistT=80+R()*40; meld(tx('kistKomt'),2.4); snd.boing(); } }
  else KIST.t+=dt;
}
function tekenKist(t){
  if(!KIST)return; if(!WM.kist){ const b=new Build(); b.add(G.rbox(1,.6,.7,.08,2),T(0,.3,0),'#a0612c'); b.add(G.rbox(1.04,.08,.74,.02,1),T(0,.18,0),'#ffd21f',5); b.add(G.rbox(.12,.6,.74,.02,1),T(-.3,.3,0),'#ffd21f',5); b.add(G.rbox(.12,.6,.74,.02,1),T(.3,.3,0),'#ffd21f',5); b.add(G.rbox(.16,.2,.06,.03,1),T(0,.5,.37),'#ffd21f',5); WM.kist=b.mesh();
    const d=new Build(); d.add(G.cyl(.36,.36,1,14,true),T(0,0,0,0,0,Math.PI/2,1,1,1),'#b8743a'); d.add(G.cyl(.37,.37,.1,14),T(-.3,0,0,0,0,Math.PI/2),'#ffd21f',5); d.add(G.cyl(.37,.37,.1,14),T(.3,0,0,0,0,Math.PI/2),'#ffd21f',5); WM.deksel=d.mesh(); }
  const k=KIST, y=Math.min(0,(k.t-.6)*3)+Math.abs(Math.sin(t*3))*.05, ry=Math.sin(t*.8)*.3;
  E.draw(WM.kist,T(k.x,y,k.z,0,ry,0,SCH)); E.draw(WM.deksel,M4.mul(T(k.x,y,k.z,0,ry,0,SCH),T(0,.6,-.0,-.15-Math.max(0,Math.sin(t*4))*.15,0,0,1,.55,1)));
  for(let i=0;i<4;i++){ const a=t*1.5+i*1.57; E.draw(WM.vlek,T(k.x+Math.cos(a)*.8*SCH,(1+Math.sin(t*3+i)*.4)*SCH,k.z+Math.sin(a)*.8*SCH,0,0,0,.08),{noShadow:true,alpha:.9}); }
}
function maakReeks(){
  const lv=S.goed<15?0:S.goed<40?1:2, st=kies([[2,5,10],[3,4,5,10],[3,4,6,7,9,25]][lv]), terug=lv>0&&R()<.35, n0=terug?st*(5+Math.floor(R()*4)):st*Math.floor(R()*(lv?6:3));
  const r=[0,1,2,3].map(i=>n0+(terug?-1:1)*st*i), juist=n0+(terug?-1:1)*st*4; return {r,juist,ops:schud([...opties(juist,Math.max(3,st),0)])};
}
function openKist(){
  if(!KIST)return; const q=maakReeks(); let fout=0;
  const toonK=()=>{ venster(`<h2>🗝️ ${tx('kistTitel')}</h2><p class="sub">${tx('kistUit')}</p><p class="vraag">${tx('kistVraag')}</p><div class="reeks">${q.r.map(n=>`<span>${n}</span>`).join('')}<span class="vr">?</span></div><div class="antw">${q.ops.map(o=>`<button data-v="${o}">${o}</button>`).join('')}</div>`, toonK);
    $('vPaneel').querySelectorAll('.antw button').forEach(b=>b.onclick=()=>{ const v=+b.dataset.v;
      if(v===q.juist){ snd.goed(); if(!fout){S.goed++; taak('goed');} const k=KIST; KIST=null; const buit=12+EIL*7+(fout?0:6), ei=!fout&&R()<.2&&S.eieren.length<4; geef(buit,[k.x,1.4,k.z]); if(ei){ const e=nieuwEi(true); e.klaar=Date.now()+8000; e.goud=1; S.eieren.push(e); } taak('kist'); confetti(k.x,1.2,k.z,70); snd.tada();
        venster(`<h2 style="text-align:center">✨ ${tx('kistBuit',{n:buit})}</h2>${ei?`<p class="vraag" style="text-align:center;margin-right:0">${tx('kistEi')}</p>`:''}<div class="rij" style="justify-content:center"><button class="knop groot" id="vOk">${tx('ok')}</button></div>`); on('vOk',sluit); }
      else { fout++; S.fout++; snd.fout(); b.classList.add('fout'); b.disabled=true; } }); };
  toonK();
}

/* ---------- eieren ---------- */
const EIPRIJS=[10,16,24,36,48,60,75,90];
const eiKlaar=()=>S.eieren.some(e=>e.klaar<=Date.now());
const kl2=m=>{ const h=Math.floor(m/60)%12||12, mm=Math.floor(m%60); return h+':'+String(mm).padStart(2,'0'); };
function openEi(){
  if(D&&!D.host){}
  const p=EIPRIJS[EIL], g=Math.round(p*2.5);
  const broed=S.eieren.map(e=>{ const s=Math.max(0,Math.ceil((e.klaar-Date.now())/1000)); return `<div><img alt="" src="${eiIcoon[e.goud?'g':'n']}" style="width:56px;height:56px"><b>${s?Math.floor(s/60)+':'+String(s%60).padStart(2,'0'):tx('eiKlaar')}</b>${s?`<small>${esc(tx('eiKlokUit',{t:kl2(S.klok+s)}))}</small>`:''}</div>`; }).join('');
  venster(`<h2>${tx('eiTitel')}</h2><p class="sub">${tx('eiUitleg')}</p>
   <div class="kaarten"><button class="kaart" id="eiN"><img alt="" src="${eiIcoon.n}">${tx('eiGewoon')}<small>${esc(EILAND[EIL][TAAL])}</small><span class="prijs"><img alt="" src="${eiIcoon.schelp}">${p}</span></button>
   <button class="kaart" id="eiG"><img alt="" src="${eiIcoon.g}">${tx('eiGoud')}<small>${tx('eiGoudUit')}</small><span class="prijs"><img alt="" src="${eiIcoon.schelp}">${g}</span></button></div>
   ${S.eieren.length?`<h3>${tx('eiBroed')}</h3><div class="eieren">${broed}</div>`:''}`, openEi);
  on('eiN',()=>koopEi(p,0)); on('eiG',()=>koopEi(g,1));
}
// rekenvraag bij het kopen
function opties(juist, spreid=5, min=0){ const s=new Set([juist]); let k=0; while(s.size<4&&k++<60){ const d=Math.floor(R()*spreid*2+1)-spreid; if(d&&juist+d>=min)s.add(juist+d); } let i=1; while(s.size<4)s.add(juist+spreid+i++); return schud([...s]); }
function koopEi(p,goud){
  if(S.eieren.length>=3){ venster(`<h2>${tx('eiTitel')}</h2><p class="vraag">${tx('eiVol')}</p><div class="rij"><button class="knop" id="vOk">${tx('ok')}</button></div>`); on('vOk',openEi); return; }
  if(ZOO().length+S.eieren.length>=24&&!(D&&!D.host)){ venster(`<h2>${tx('eiTitel')}</h2><p class="vraag">${tx('vol')}</p><div class="rij"><button class="knop" id="vOk">${tx('ok')}</button></div>`); on('vOk',sluit); return; }
  const s=S.schelp, genoeg=s>=p, juist=genoeg?s-p:p-s, vraag=genoeg?tx('vrOver',{s,p}):tx('vrNodig',{s,p});
  const ops=opties(juist,Math.max(3,Math.ceil(juist*.3)));
  const toonV=(fout)=>{
    venster(`<h2>${tx('eiTitel')}</h2><p class="vraag">${esc(vraag)}</p>${fout?`<p class="feit">${esc(tx('bijna'))} ${genoeg?esc(tx('tipTel',{s})):''}</p>`:''}<div class="antw">${ops.map(o=>`<button data-v="${o}" ${fout&&fout.includes(o)?'class="fout"':''}>${o}</button>`).join('')}</div>`,()=>toonV(fout));
    $('vPaneel').querySelectorAll('.antw button').forEach(b=>b.onclick=()=>{ const v=+b.dataset.v;
      if(v===juist){ S.goed++; taak('goed'); snd.goed();
        if(genoeg){ geef(-p); S.eieren.push(nieuwEi(goud)); bewaar(); venster(`<h2>${tx('gekocht')}</h2><img class="groot-wezen" style="width:160px" alt="" src="${eiIcoon[goud?'g':'n']}"><div class="rij" style="justify-content:center;margin-top:12px"><button class="knop groot" id="vOk">${tx('ok')}</button></div>`); on('vOk',openEi); }
        else { geef(2); venster(`<h2>👍</h2><p class="vraag">${tx('nodigGoed')}</p><div class="rij"><button class="knop" id="vOk">${tx('ok')}</button></div>`); on('vOk',sluit); }
      } else { S.fout++; snd.fout(); b.classList.add('fout'); toonV([...(fout||[]),v]); $('vPaneel').classList.add('schud'); setTimeout(()=>$('vPaneel').classList.remove('schud'),400); }
    });
  };
  toonV(null);
}
function randGear(n){ const g={}; for(let i=0;i<n;i++){ const [sl,k]=kies(ALLEGEAR); g[sl]=k; } return g; }
function nieuwEi(goud){ const lijst=DIEREN.filter(d=>DIER[d].eil===EIL); return {d:kies(lijst), g:randGear(R()<(goud?.7:.3)?(goud&&R()<.35?2:1):0), c:R()<(goud?.35:.08)?1+Math.floor(R()*5):0, klaar:Date.now()+(goud?75000:45000), goud}; }
function broedUit(){
  const i=S.eieren.findIndex(e=>e.klaar<=Date.now()); if(i<0)return; const e=S.eieren.splice(i,1)[0];
  taak('ei'); const voor=ontdekt(); const w={id:S.idTel++,a:e.d,b:e.d,g:{...(e.g||{})},c:e.c}; S.ontdekt[e.d]=1; { const na=ontdekt(); const nw=EILAND.find(I=>I.nodig>voor&&I.nodig<=na); if(nw)setTimeout(()=>meld(`${nw.emo} ${tx('nieuweWereld',{e:nw[TAAL]})}`,3.5),900); } S.mix[wezenNaam(w)]=1;
  if(D&&!D.host){ S.zoo.push(w); bewaar(); toonNieuw(w,tx('spGastEi')); return; }
  S.zoo.push(w); bewaar(); const p=PLEK.ei; RT.set(w.id,{x:p.mat[0],z:p.mat[1]+.6,ry:0,tx:p.mat[0],tz:p.mat[1]+2,wacht:2,loop:false,prod:5,juich:2.5});
  confetti(p.mat[0],1.5,p.mat[1],60); snd.krak(); setTimeout(()=>snd.tada(),250); toonNieuw(w); zooVeranderd(); balk();
}
function toonNieuw(w, extra){
  const z=zeldzaam(w), A=DIER[w.a];
  venster(`<h2 style="text-align:center">${tx('nieuw')}</h2><img class="groot-wezen" alt="" src="${icoon(w,1)}"><h2 style="text-align:center;color:var(--oranje)">${esc(wezenNaam(w))}</h2>
    <p style="text-align:center"><span class="zeld" style="background:${ZELD[z].kl}">${ZELD[z][TAAL]}</span> · ${esc(tx('verdient',{n:inkomen(w)}))}</p>
    <p class="feit">🌿 ${esc(A.feit[TAAL])}</p><p class="sub" style="text-align:center">${esc(extra||tx('naarEiland'))}</p><div class="rij" style="justify-content:center;margin-top:10px"><button class="knop groot" id="vOk">${tx('ok')}</button></div>`);
  on('vOk',sluit);
}

/* ---------- dress-up shop ---------- */
let kastWie=null, kastSlot='h';
function openKast(){
  const z=ZOO()===S.zoo?S.zoo:S.zoo; if(!z.length){ venster(`<h2>${tx('kastTitel')}</h2><p class="vraag">${tx('kastGeen')}</p>`); return; }
  let w=z.find(x=>x.id===kastWie)||z[0]; kastWie=w.id;
  const items=Object.entries(GEAR[kastSlot]);
  venster(`<h2>${tx('kastTitel')}</h2><p class="sub">${tx('kastUit')}</p>
   <div class="mix" style="grid-template-columns:1fr"><div class="vak" style="border-style:solid"><img alt="" src="${icoon(w,1)}" style="max-width:180px"><span>${esc(wezenNaam(w))}</span></div></div>
   <p class="lab">${tx('kastKies')}</p><div class="kaarten" style="grid-template-columns:repeat(auto-fill,minmax(90px,1fr))">${z.map(x=>`<button class="kaart ${x.id===w.id?'aan':''}" data-w="${x.id}"><img alt="" src="${icoon(x)}"><small>${esc(wezenNaam(x).split(' ')[0])}</small></button>`).join('')}</div>
   <div class="tabs">${SLOTS.map(sl=>`<button data-s="${sl}" class="${sl===kastSlot?'aan':''}">${SLOTNAAM[sl][TAAL]}</button>`).join('')}</div>
   <div class="kaarten">${items.map(([k,it])=>{ const aan=w.g[kastSlot]===k; const dicht_=(it.n||0)>ontdekt(); return `<button class="kaart ${aan?'aan':''} ${dicht_?'slot':''}" data-k="${k}" ${dicht_?'data-dicht="'+it.n+'"':''}><img alt="" src="${icoon({...w,g:{...w.g,[kastSlot]:k}})}" ${dicht_?'style="filter:grayscale(1)"':''}>${esc(it[TAAL])}<span class="prijs">${dicht_?'🔒 '+esc(tx('nogNodig',{n:it.n-ontdekt()})):aan?tx('kastWeg'):`<img alt="" src="${eiIcoon.schelp}">${it.p}`}</span></button>`; }).join('')}</div>`, openKast);
  $('vPaneel').querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{ snd.klik(); kastWie=+b.dataset.w; openKast(); });
  $('vPaneel').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{ snd.klik(); kastSlot=b.dataset.s; const y=$('vPaneel').scrollTop; openKast(); $('vPaneel').scrollTop=y; });
  $('vPaneel').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{ snd.klik(); const k=b.dataset.k; if(b.dataset.dicht){ meld(tx('nogNodig',{n:+b.dataset.dicht-ontdekt()}),1.8); return; } if(w.g[kastSlot]===k){ delete w.g[kastSlot]; bewaar(); zooVeranderd(); openKast(); return; } koopGear(w,kastSlot,k); });
}
function koopGear(w,sl,k){
  const it=GEAR[sl][k], p=it.p, s=S.schelp, genoeg=s>=p, juist=genoeg?s-p:p-s, naam=it[TAAL].toLowerCase();
  const vraag=genoeg?tx('vrKast',{s,p,i:naam}):tx('kastNodig',{s,p,i:naam}), ops=opties(juist,Math.max(3,Math.ceil(juist*.3)));
  const toonV=fout=>{ venster(`<h2>${tx('kastTitel')}</h2><p class="vraag">${esc(vraag)}</p>${fout?`<p class="feit">${esc(tx('bijna'))}</p>`:''}<div class="antw">${ops.map(o=>`<button data-v="${o}" ${fout&&fout.includes(o)?'class="fout"':''}>${o}</button>`).join('')}</div>`,()=>toonV(fout));
    $('vPaneel').querySelectorAll('.antw button').forEach(b=>b.onclick=()=>{ const v=+b.dataset.v;
      if(v===juist){ S.goed++; taak('goed'); snd.goed(); if(genoeg){ geef(-p); taak('kleed'); w.g[sl]=k; S.mix[wezenNaam(w)]=1; bewaar(); zooVeranderd(); const r=RT.get(w.id); if(r)r.juich=2; snd.tada(); venster(`<h2 style="text-align:center">${tx('kastKlaar')}</h2><img class="groot-wezen" alt="" src="${icoon(w,1)}"><h2 style="text-align:center;color:var(--oranje)">${esc(wezenNaam(w))}</h2><div class="rij" style="justify-content:center;margin-top:10px"><button class="knop groot" id="vOk">${tx('ok')}</button></div>`); on('vOk',openKast); }
        else { geef(2); venster(`<h2>👍</h2><p class="vraag">${tx('nodigGoed')}</p><div class="rij"><button class="knop" id="vOk">${tx('ok')}</button></div>`); on('vOk',sluit); } }
      else { S.fout++; snd.fout(); toonV([...(fout||[]),v]); } }); };
  toonV(null);
}

/* ---------- mengmachine ---------- */
const MENGPRIJS=20; let keuze=[];
function openFusie(){
  const z=S.zoo; if(z.length<2){ venster(`<h2>${tx('fusieTitel')}</h2><p class="vraag">${tx('weinig')}</p><div class="rij"><button class="knop" id="vOk">${tx('ok')}</button></div>`); on('vOk',sluit); return; }
  keuze=keuze.filter(id=>z.some(w=>w.id===id)).slice(0,2);
  const A=z.find(w=>w.id===keuze[0]), B=z.find(w=>w.id===keuze[1]);
  const res=A&&B?{a:A.a,b:B.b,c:0,g:{}}:null;
  const vak=(w,l)=>`<div class="vak">${w?`<img alt="" src="${icoon(w)}">`:''}<span>${l}${w?'<br>'+esc(wezenNaam(w)):''}</span></div>`;
  venster(`<h2>${tx('fusieTitel')}</h2><p class="sub">${tx('fusieUitleg')}</p>
    <div class="mix">${vak(A,tx('lijf'))}<b>+</b>${vak(B,tx('kop'))}<b>=</b><div class="vak">${res?`<img alt="" src="${icoon(res)}" style="filter:brightness(0) opacity(.75)">`:''}<span>${res?esc(wezenNaam(res).split(' ')[0])+' ?':'?'}</span></div></div>
    <p class="sub" style="font-weight:800">${!A?tx('kiesLijf'):!B?tx('kiesKop'):tx('allebeiWeg')}</p>
    <div class="kaarten">${z.map(w=>`<button class="kaart ${keuze.includes(w.id)?'aan':''}" data-id="${w.id}"><img alt="" src="${icoon(w)}">${esc(wezenNaam(w))}<span class="zeld" style="background:${ZELD[zeldzaam(w)].kl}">${ZELD[zeldzaam(w)][TAAL]}</span></button>`).join('')}</div>
    <div class="rij"><button class="knop groot" id="fMeng" ${A&&B?'':'disabled'}>${tx('meng',{p:MENGPRIJS})}</button></div>`, openFusie);
  $('vPaneel').querySelectorAll('.kaart').forEach(b=>b.onclick=()=>{ snd.klik(); const id=+b.dataset.id; if(keuze.includes(id))keuze=keuze.filter(x=>x!==id); else if(keuze.length<2)keuze.push(id); else keuze=[keuze[0],id]; const y=$('vPaneel').scrollTop; openFusie(); $('vPaneel').scrollTop=y; });
  on('fMeng',()=>{ if(S.schelp<MENGPRIJS){ meld(tx('teWeinig',{p:MENGPRIJS})); return; } meng(A,B); });
}
function meng(A,B){
  geef(-MENGPRIJS); const g={}; for(const sl of SLOTS){ const k=R()<.5?(A.g[sl]||B.g[sl]):(B.g[sl]||A.g[sl]); if(k)g[sl]=k; } if(R()<.35){ const [sl,k]=kies(ALLEGEAR); g[sl]=k; } const c=R()<.25?1+Math.floor(R()*6):(A.c||B.c);
  const w={id:S.idTel++,a:A.a,b:B.b,g,c}; const ra=RT.get(A.id);
  S.zoo=S.zoo.filter(x=>x.id!==A.id&&x.id!==B.id); RT.delete(A.id); RT.delete(B.id); S.zoo.push(w); S.mix[wezenNaam(w)]=1; keuze=[]; bewaar();
  if(D&&!D.host){ taak('mix'); snd.meng(); sluit(); mengShow=1.4; setTimeout(()=>{ const p=PLEK.fusie; confetti(p.x,3,p.z,80); snd.tada(); toonNieuw(w,tx('spGastMixThuis')); },1400); return; }
  const p=PLEK.fusie; RT.set(w.id,{x:p.mat[0],z:p.mat[1]+.4,ry:0,tx:p.mat[0]-1,tz:p.mat[1]+2.5,wacht:2.5,loop:false,prod:5,juich:2.5});
  taak('mix'); snd.meng(); sluit(); mengShow=1.4; setTimeout(()=>{ confetti(p.x,3,p.z,80); snd.tada(); toonNieuw(w); },1400); zooVeranderd();
}
let mengShow=0;

/* ---------- lesrondes: weetjes, weegschaal, klok ---------- */
let RONDE=null;
function startRonde(soort){ RONDE={soort,i:0,n:5,goed:0,uit:[]}; volgende(); }
function dierenVoorVragen(soort){ const ok=d=>!DIER[d].fantasie&&!(soort==='boom'&&DIER[d].oud); let open_=DIEREN.filter(d=>ok(d)&&(DIER[d].eil===EIL||S.ontdekt[d])); if(open_.length<3)open_=DIEREN.filter(d=>ok(d)&&DIER[d].eil<=Math.max(2,EIL)); return open_; }
function maakVraag(soort){
  const pool=dierenVoorVragen(soort);
  if(soort==='boom'){
    const d=kies(pool), A=DIER[d], tp=kies(['eet','thuis','kan']);
    if(tp==='eet'){ const fout=schud(Object.keys(ETEN).filter(k=>k!==A.eten)).slice(0,3); return {v:tx('wEet',{d:dn(d).toLowerCase()}),tekst:1,ops:schud([A.eten,...fout]).map(k=>({l:L2(ETEN[k]),ok:k===A.eten})),feit:A.feit[TAAL],img:icoon(puur(d))}; }
    if(tp==='thuis'){ const fout=schud(Object.keys(THUIS).filter(k=>k!==A.thuis)).slice(0,3); return {v:tx('wThuis',{d:dn(d).toLowerCase()}),tekst:1,ops:schud([A.thuis,...fout]).map(k=>({l:L2(THUIS[k]),ok:k===A.thuis})),feit:A.feit[TAAL],img:icoon(puur(d))}; }
    const k=kies(Object.keys(KAN)), ja=A.kan.includes(k); return {v:tx('wKan',{d:dn(d).toLowerCase(),k:L2(KAN[k])}),tekst:1,ops:[{l:tx('ja'),ok:ja},{l:tx('nee'),ok:!ja}],feit:A.feit[TAAL],img:icoon(puur(d))};
  }
  if(soort==='weeg'){
    const tp=kies(['gewicht','snel','groot']), hoog=R()<.6, n=S.goed>12&&R()<.5?3:2;
    let ds=[]; for(let k=0;k<30&&ds.length<n;k++){ const d=kies(pool); if(!ds.includes(d)&&ds.every(x=>{const a=DIER[x][tp],b=DIER[d][tp];return Math.max(a,b)/Math.min(a,b)>1.4;}))ds.push(d); }
    if(ds.length<2)ds=['olifant','kikker'];
    const best=ds.reduce((a,b)=>(hoog?DIER[b][tp]>DIER[a][tp]:DIER[b][tp]<DIER[a][tp])?b:a);
    const v={gewicht:hoog?'vZwaar':'vLicht',snel:hoog?'vSnel':'vTraag',groot:hoog?'vGroot':'vKlein'}[tp];
    const volg=ds.slice().sort((a,b)=>DIER[b][tp]-DIER[a][tp]).map(dn).join('  >  ');
    return {v:tx(v),ops:ds.map(d=>({l:dn(d),img:icoon(puur(d)),ok:d===best})),feit:tx({gewicht:'volgZwaar',snel:'volgSnel',groot:'volgGroot'}[tp])+': '+volg};
  }
  // klok
  const lv=S.goed<10?0:S.goed<25?1:S.goed<45?2:3, stapM=[60,30,15,5][lv];
  const tp=kies(lv?['lees','lees','later','toren']:['lees','toren']);
  let m=(1+Math.floor(R()*12))*60+Math.floor(R()*(60/stapM))*stapM, v=tx('kLees'), start=m;
  if(tp==='toren'){ m=Math.round(S.klok/stapM)*stapM; S.klok=m; v=tx('kToren'); }
  if(tp==='later'){ const plus=kies(lv>1?[15,30,45,60,90,120]:[30,60,120]); start=m; m+=plus; v=tx('kLater',{t:kl2(start),m:plus===15?tx('kKwart'):plus===30?tx('kHalf'):plus===60?tx('kUur'):plus%60===0?tx('kUren',{n:plus/60}):tx('kMin',{n:plus})}); }
  const juist=kl2(m), s=new Set([juist]); const kand=[m+60,m-60,m+stapM,m-stapM,m+30,m+120,((m%60)/5)*60+Math.floor(m/60)%12*5]; for(const k of schud(kand)){ if(s.size>=4)break; const t=kl2((k+1440)%1440); s.add(t); }
  return {v,ops:schud([...s]).map(l=>({l,ok:l===juist})),klok:tp==='later'?start:m,feit:''};
}
function tekenKlok(m){ const c=document.createElement('canvas'); c.width=c.height=440; const x=c.getContext('2d'), r=200; x.translate(220,220);
  x.fillStyle='#17264d'; x.beginPath(); x.arc(0,0,r+14,0,7); x.fill(); x.fillStyle='#fffaf0'; x.beginPath(); x.arc(0,0,r,0,7); x.fill();
  x.fillStyle='#17264d'; x.textAlign='center'; x.textBaseline='middle'; x.font='800 44px "Baloo 2",sans-serif';
  for(let i=1;i<=12;i++){ const a=i/12*Math.PI*2; x.fillText(i,Math.sin(a)*r*.78,-Math.cos(a)*r*.78+3); }
  for(let i=0;i<60;i++){ const a=i/60*Math.PI*2; x.lineWidth=i%5?3:7; x.strokeStyle=i%5?'#9aa3b8':'#17264d'; x.beginPath(); x.moveTo(Math.sin(a)*r*.93,-Math.cos(a)*r*.93); x.lineTo(Math.sin(a)*r*(i%5?.88:.85),-Math.cos(a)*r*(i%5?.88:.85)); x.stroke(); }
  const h=(m/60)%12, mi=m%60; x.lineCap='round';
  x.strokeStyle='#17264d'; x.lineWidth=16; x.beginPath(); x.moveTo(0,0); x.lineTo(Math.sin(h/12*Math.PI*2)*r*.5,-Math.cos(h/12*Math.PI*2)*r*.5); x.stroke();
  x.strokeStyle='#ff7a2f'; x.lineWidth=10; x.beginPath(); x.moveTo(0,0); x.lineTo(Math.sin(mi/60*Math.PI*2)*r*.78,-Math.cos(mi/60*Math.PI*2)*r*.78); x.stroke();
  x.fillStyle='#17264d'; x.beginPath(); x.arc(0,0,14,0,7); x.fill(); return c.toDataURL(); }
function volgende(){
  const r=RONDE; if(r.i>=r.n){ return rondeKlaar(); }
  const q=maakVraag(r.soort); r.q=q; r.fout=0;
  const titel=tx({boom:'boomTitel',weeg:'weegTitel',klok:'klokTitel'}[r.soort]);
  const balkje=`<div class="voortgang">${Array.from({length:r.n},(_,i)=>`<i class="${i<r.i?(r.uit[i]?'g':'f'):i===r.i?'nu':''}"></i>`).join('')}</div>`;
  const beeld=q.klok!=null?`<img class="klokbeeld" alt="" src="${tekenKlok(q.klok)}">`:q.img?`<img alt="" src="${q.img}" style="display:block;width:130px;height:130px;margin:0 auto">`:'';
  venster(`<h2>${esc(titel)}</h2><p class="sub">${esc(tx('vraag',{i:r.i+1,n:r.n}))}</p>${balkje}<p class="vraag">${esc(q.v)}</p>${beeld}
    <div class="antw ${q.tekst?'tekst':''}" ${q.ops.length===3?'style="grid-template-columns:repeat(3,1fr)"':''}>${q.ops.map((o,i)=>`<button data-i="${i}">${o.img?`<img alt="" src="${o.img}">`:''}${o.img?`<small>${esc(o.l)}</small>`:esc(o.l)}</button>`).join('')}</div><div id="vNa"></div>`);
  $('vPaneel').querySelectorAll('.antw button').forEach(b=>b.onclick=()=>{
    const o=q.ops[+b.dataset.i]; if(r.klaar)return;
    if(o.ok){ snd.goed(); b.classList.add('goed'); r.uit[r.i]=r.fout===0; if(r.fout===0){r.goed++;S.goed++; taak('goed'); taak(r.soort);} r.klaar=1;
      $('vPaneel').querySelectorAll('.antw button').forEach(x=>{ if(x!==b)x.classList.add('fout'); });
      $('vNa').innerHTML=`${q.feit?`<p class="feit">${esc(q.feit)}</p>`:''}<div class="rij" style="margin-top:12px"><button class="knop groot" id="vVerder">${tx('verder')}</button></div>`;
      on('vVerder',()=>{ r.klaar=0; r.i++; volgende(); });
    } else { snd.fout(); S.fout++; r.fout++; b.classList.add('fout'); }
  });
}
function rondeKlaar(){
  const r=RONDE, beloning=r.goed*(3+EIL*2)+(r.goed===r.n?5:0); geef(beloning,[P.x,1.5,P.z]); if(r.goed>=4){ snd.tada(); confetti(P.x,2,P.z,50); }
  venster(`<h2 style="text-align:center">${tx('klaar')}</h2><p class="vraag" style="text-align:center;margin-right:0">${esc(tx('ronde',{g:r.goed,n:r.n,s:beloning}))}</p><div class="rij" style="justify-content:center"><button class="knop groot" id="vNog">${tx('nogEens')}</button><button class="knop licht" id="vOk">${tx('sluit')}</button></div>`);
  on('vNog',()=>startRonde(r.soort)); on('vOk',sluit); RONDE=null;
}

/* ---------- verzamelboek ---------- */
let boekTab='dieren';
function openBoek(){
  const n=Object.keys(S.ontdekt).filter(d=>DIER[d]).length, mx=Object.keys(S.mix).length;
  const dieren=DIEREN.map(d=>{ const ok=S.ontdekt[d], A=DIER[d], slot=wereldStatus(A.eil)!=='open'; return `<div class="kaart ${ok?'':'slot'}"><img alt="" src="${icoon(puur(d))}" ${ok?'':'style="filter:brightness(0) opacity(.35)"'}>${ok?esc(dn(d)):'?'}<small>${slot?'🔒 ':''}${EILAND[A.eil].emo} ${esc(EILAND[A.eil][TAAL])}</small></div>`; }).join('');
  const zoo=S.zoo.length?S.zoo.slice().sort((a,b)=>zeldzaam(b)-zeldzaam(a)).map(w=>`<div class="kaart"><img alt="" src="${icoon(w)}">${esc(wezenNaam(w))}<span class="zeld" style="background:${ZELD[zeldzaam(w)].kl}">${ZELD[zeldzaam(w)][TAAL]}</span><small>${esc(tx('perKeer',{n:inkomen(w)}))}</small></div>`).join(''):`<p class="vraag">${tx('geenZoo')}</p>`;
  venster(`<h2>${tx('boekTitel')}</h2><p class="sub">${esc(tx('gevonden',{n,m:DIEREN.length}))} · ${esc(tx('mixen',{n:mx}))}</p><div class="tabs"><button id="tD" class="${boekTab==='dieren'?'aan':''}">${tx('tDieren')}</button><button id="tZ" class="${boekTab==='zoo'?'aan':''}">${tx('tZoo')}</button><button id="tS" class="${boekTab==='st'?'aan':''}">🏅 ${tx('stickers')}</button></div><div class="kaarten">${boekTab==='dieren'?dieren:''}</div>${boekTab==='zoo'?`<div class="kaarten">${zoo}</div>`:''}${boekTab==='st'?`<p class="lab">${esc(tx('stAantal',{n:Object.keys(S.st||{}).length,m:STICKERS.length}))}</p><div class="kaarten">${STICKERS.map(([id,e,en,nl])=>`<div class="kaart sticker ${S.st?.[id]?'':'slot'}"><span class="st">${S.st?.[id]?e:'❔'}</span>${esc(TAAL==='nl'?nl:en)}</div>`).join('')}</div>`:''}`, openBoek);
  on('tD',()=>{boekTab='dieren';openBoek();}); on('tZ',()=>{boekTab='zoo';openBoek();}); on('tS',()=>{boekTab='st';openBoek();});
}

/* ---------- boot ---------- */
const ontdekt=()=>Object.keys(S.ontdekt).filter(d=>DIER[d]).length;
function wereldStatus(i){ const I=EILAND[i]; if(I.betaal&&!volledig)return 'betaal'; if(ontdekt()<I.nodig&&!S.open?.[i])return 'nodig'; return 'open'; }
function openBoot(){
  const gast=D&&!D.host;
  const n=ontdekt();
  venster(`<h2>${tx('bootTitel')}</h2>${gast?`<p class="vraag">${tx('spGastBoot')}</p><div class="rij" style="justify-content:center;margin:6px 0 10px"><button class="knop groot" id="bNaarHuis">🏝️ ${tx('spNaarHuis')}</button></div>`:''}<p class="sub">${esc(tx('gevonden',{n,m:DIEREN.length}))}</p><div class="kaarten">${EILAND.map((I,i)=>{ const st=wereldStatus(i), ds=DIEREN.filter(d=>DIER[d].eil===i);
    return `<button class="kaart ${i===EIL?'aan':''} ${st!=='open'?'slot':''}" data-i="${i}"><img alt="" src="${icoon({a:ds[0],b:ds[1],c:0,g:{h:['bloem','muts','feest','propeller','viking','cowboy','piraat','kroon'][i]}})}"><span>${I.emo} ${esc(I[TAAL])}</span><small>${i===EIL?tx('hier'):st==='betaal'?'💎 '+tx('volle'):st==='nodig'?'🔒 '+esc(tx('nogNodig',{n:I.nodig-n})):ds.length+' '+tx('tDieren').toLowerCase()}</small>${I.k>1?`<small>⭐ ${tx('groot')}</small>`:''}</button>`; }).join('')}</div>`, openBoot);
  if(gast) on('bNaarHuis',()=>{ sluit(); verlaat(); meld(tx('spThuis'),2.2); });
  $('vPaneel').querySelectorAll('.kaart').forEach(b=>b.onclick=()=>{ snd.klik(); const i=+b.dataset.i; if(i===EIL&&!gast)return; const st=wereldStatus(i); if(st!=='open'){ toonWereld(i); return; } if(gast){ verlaat(); if(i===EIL){ sluit(); meld(tx('spThuis'),2.2); return; } } reis(i); });
}
function toonWereld(i){
  const I=EILAND[i], st=wereldStatus(i), ds=DIEREN.filter(d=>DIER[d].eil===i), nog=I.nodig-ontdekt();
  venster(`<h2 style="text-align:center">${I.emo} ${esc(I[TAAL])}</h2><div class="kaarten">${ds.map((d,k)=>`<div class="kaart"><img alt="" src="${icoon({a:d,b:d,c:0,g:k%2?{}:{h:['bloem','muts','feest','propeller','viking','cowboy','piraat','kroon'][i]}})}">${esc(DIER[d][TAAL])}</div>`).join('')}</div>
   <p class="vraag" style="text-align:center;margin-right:0">${st==='betaal'?'💎 '+esc(tx('kijkSlotBetaal',{w:I[TAAL]})):'🔒 '+esc(tx('kijkSlotNodig',{n:nog,w:I[TAAL]}))}</p>
   <div class="rij" style="justify-content:center"><button class="knop groot" id="wKijk">${tx('kijk')}</button>${st==='betaal'?`<button class="knop groot licht" id="wKoop">💎 ${tx('koop')}</button>`:''}</div><p class="sub" style="text-align:center">${esc(tx('kijkUit',{w:I[TAAL]}))}</p>`, ()=>toonWereld(i));
  on('wKijk',()=>{ if(D){ meld(tx('spSamenKijk'),3); return; } kijkje(i); }); on('wKoop',()=>naarBetaal());
}
function kijkje(i){
  const ds=schud(DIEREN.filter(d=>DIER[d].eil===i));
  const zoo=ds.concat(ds).slice(0,Math.max(6,ds.length)).map((d,k)=>({id:9000+k,a:d,b:k<ds.length?d:ds[(k+1)%ds.length],c:k>=ds.length?1+(k%4):0,g:randGear(k%3?1:2),wild:1}));
  const van=KIJK?KIJK.van:EIL; KIJK={van,i,t:60,zoo}; reis(i,true); meld(tx('kijkKomt',{w:EILAND[i][TAAL]}),3);
  zoo.forEach((w,k)=>{ const r=RT.get(w.id); if(!r)return; const a=-1.2+k/(zoo.length-1||1)*2.4; r.x=P.x+Math.sin(a)*(3+k%2*1.4); r.z=P.z-4.5+Math.cos(a)*-1.5-(k%2)*1.2; r.wacht=2+k*.7; r.actie=k%3?'blij':'dans'; r.at=0; r.dur=3; });
}
function kijkSlot(){
  const I=EILAND[KIJK.i], st=wereldStatus(KIJK.i);
  venster(`<h2 style="text-align:center">👀 ${tx('kijkSlot')}</h2><p class="vraag" style="text-align:center;margin-right:0">${st==='betaal'?esc(tx('kijkSlotBetaal',{w:I[TAAL]})):esc(tx('kijkSlotNodig',{n:I.nodig-ontdekt(),w:I[TAAL]}))}</p><div class="rij" style="justify-content:center">${st==='betaal'?`<button class="knop groot" id="kKoop">💎 ${tx('koop')}</button>`:''}<button class="knop groot licht" id="kTerug">${esc(tx('kijkTerug',{w:EILAND[KIJK.van][TAAL]}))}</button></div>`, kijkSlot);
  on('kKoop',()=>naarBetaal()); on('kTerug',eindKijk);
}
function eindKijk(){ if(!KIJK)return; const v=KIJK.van; KIJK=null; reis(v,true); }
let tipT=150; function pasTip(dt){ if(KIJK||D||open||toest!=='spel'||tipT<0)return; tipT-=dt; if(tipT<0&&EILAND.some((_,i)=>wereldStatus(i)!=='open')){ meld(tx('kijkTip'),4); snd.boing(); } }
function pasKijk(dt){ if(!KIJK)return; const voor=Math.ceil(KIJK.t); KIJK.t-=dt; if(Math.ceil(KIJK.t)!==voor)balk();
  if(KIJK.t<=0){ const wi=KIJK.i, I=EILAND[wi], st=wereldStatus(wi), d0=DIEREN.filter(d=>DIER[d].eil===wi); KIJK.t=0; eindKijk();
    venster(`<h2 style="text-align:center">👀 ${tx('kijkOp')}</h2><img class="groot-wezen" alt="" src="${icoon({a:d0[0],b:d0[1]||d0[0],c:0,g:{h:'kroon'}},1)}"><p class="vraag" style="text-align:center;margin-right:0">${st==='betaal'?esc(tx('kijkSlotBetaal',{w:I[TAAL]})):esc(tx('kijkSlotNodig',{n:I.nodig-ontdekt(),w:I[TAAL]}))}</p><div class="rij" style="justify-content:center">${st==='betaal'?`<button class="knop groot" id="kKoop">💎 ${tx('koop')}</button>`:''}<button class="knop groot licht" id="vOk">${tx('ok')}</button></div>`);
    on('kKoop',()=>naarBetaal()); on('vOk',sluit); } }
function reis(i,stil){ sluit(); KIST=null; kistT=20; EIL=i; if(!KIJK){ S.eil=i; } bewaar(); bouwEiland(i); env=EILAND[i].lucht; schelpen.length=0; P.x=0;P.z=14*SCH;P.ry=Math.PI; plaatsZoo(true); if(!KIJK)meld(tx('aankomst',{e:EILAND[i][TAAL]}),2.2); snd.tada(); balk(); labelsOpnieuw(); zooVeranderd(); if(!stil)taak('reis'); }

/* ---------- menu ---------- */
function openMenu(){
  venster(`<h2>${tx('menu')}</h2><div class="rij" style="margin-top:14px;flex-direction:column;align-items:stretch">
   <button class="knop" id="mTaken">📋 ${tx('taken')}</button>${D&&Object.keys(gasten).length?`<button class="knop" id="mRuil">🔄 ${tx('ruil')}</button><button class="knop" id="mCadeau">🎁 ${tx('cadeau')}</button>`:''}<button class="knop" id="mBoek">📖 ${tx('boek')}</button><button class="knop" id="mKleed">👕 ${tx('kleed')}</button><button class="knop" id="mTaal">${tx('taal')}</button><button class="knop" id="mGeluid">🔊 ${stil?tx('geluidUit'):tx('geluidAan')}</button>${volledig?'':`<button class="knop" id="mKoop">🏝️ ${tx('betaalTitel')}</button>`}<button class="knop licht" id="mTitel">🏠 ${D?tx('spStop'):'Wacky Isle'}</button></div>`, openMenu);
  on('mBoek',openBoek); on('mCadeau',openCadeau); on('mTaken',openTaken); on('mRuil',openRuil); on('mKleed',()=>{naar('kleed');tekenKleed();}); on('mTaal',()=>$('bTaal').click()); on('mGeluid',()=>{$('bGeluid').click();openMenu();}); on('mKoop',naarBetaal);
  on('mTitel',()=>{ if(D)verlaat(); if(KIJK){ const v=KIJK.van; KIJK=null; EIL=v; } naar('titel'); });
}

/* ---------- kleedkamer ---------- */
let mij=null;
const HAARNAAM={kort:['Kort','Short'],stekels:['Stekels','Spiky'],krullen:['Krullen','Curly'],kuif:['Kuif','Quiff'],pet:['Pet','Cap'],lang:['Lang','Long'],staart:['Paardenstaart','Ponytail'],knotjes:['Knotjes','Buns'],vlechten:['Vlechten','Braids']};
function tekenKleed(){
  const l=S.look, o=$('klPaneel'); o.innerHTML=`<h2>${tx('kleed')}</h2>`;
  const zet=(k,v)=>{ l[k]=v; snd.klik(); mij.l=l; mij.bouw(); bewaar(); const y=o.scrollTop; tekenKleed(); o.scrollTop=y; if(D)D.kamer.track(); };
  const rij=(t,k,arr,fn)=>{ const h=document.createElement('span'); h.className='lab'; h.textContent=t; const r=document.createElement('div'); r.className='stalen'; arr.forEach((a,i)=>{ const q=fn(a,i,k); if(!q.textContent)q.setAttribute('aria-label',h.textContent+' '+(i+1)); r.append(q); }); o.append(h,r); };
  const kleur=(a,i,k)=>{ const b=document.createElement('button'); b.className='staal'+(l[k]===i?' aan':''); b.style.background=a; b.setAttribute('aria-label',k+' '+(i+1)); b.onclick=()=>zet(k,i); return b; };
  const chip=(v,i,k)=>{ const b=document.createElement('button'); b.className='chip'+(l[k]===v?' aan':''); b.textContent=L2(HAARNAAM[v]||[v,v]); b.onclick=()=>zet(k,v); return b; };
  rij(tx('klHaar'),'haar',HAAR,chip); rij(tx('klHaarKl'),'hk',HAARKLEUR,kleur); rij(tx('klHuid'),'huid',HUID,kleur); rij(tx('klTrui'),'trui',TRUI,kleur);
  const k=document.createElement('button'); k.className='knop groot'; k.textContent=tx('klKlaar'); k.onclick=()=>{ snd.klik(); if(S.zoo.length||!S.eerste)startSpel(); else naar('titel'); }; o.append(k);
}

/* ---------- betalen (enkel in de app) ---------- */
const PRODUCT='be.agvit.wackyisle.volledig'; let prijsTekst='€2,99', NP=null;
const capPlugin = n => { const C = window.Capacitor || {}; try { return C.registerPlugin ? C.registerPlugin(n) : (C.Plugins && C.Plugins[n]) || null; } catch (e) { return (C.Plugins && C.Plugins[n]) || null; } }; // the native bridge exposes plugins as Capacitor.Plugins (no @capacitor/core bundled)
if(IN_APP){ try{ NP=capPlugin('NativePurchases'); }catch{} }
window.__iap={ get np(){ return !!NP; }, get full(){ return volledig; }, open(){ naarBetaal(); } }; // for automated purchase tests
const isGekocht=l=>(l||[]).some(p=>p&&p.productIdentifier===PRODUCT&&(p.purchaseState==null||p.purchaseState==='1'||p.purchaseState==='PURCHASED'||p.purchaseState===1));
function zetVolledig(){ volledig=true; schrijf('wacky-volledig',true); }
async function controleerAankoop(){ if(!NP)return; try{ const {purchases}=await NP.getPurchases({productType:'inapp'}); if(isGekocht(purchases))zetVolledig(); }catch{} try{ const {product}=await NP.getProduct({productIdentifier:PRODUCT,productType:'inapp'}); if(product&&product.priceString)prijsTekst=product.priceString; }catch{} }
function naarBetaal(melding=''){
  const kaart=i=>{ const ds=DIEREN.filter(d=>DIER[d].eil===i); return `<div class="kaart"><img alt="" src="${icoon({a:ds[0],b:ds[0],c:0,g:{h:['','','','kroon','viking','cowboy','top','bloem'][i]}})}">${EILAND[i].emo} ${esc(EILAND[i][TAAL])}<small>${ds.length} ${tx('tDieren').toLowerCase()}</small></div>`; };
  venster(`<h2>${tx('betaalTitel')}</h2><p class="sub">${tx('betaalUit')}</p><div class="kaarten">${EILAND.map((I,i)=>I.betaal?kaart(i):'').join('')}</div>
   <div id="bzPoort" hidden><p class="lab">${tx('codeTyp')}</p><input class="codein" id="bzIn" inputmode="numeric" maxlength="8" autocomplete="off"><div class="rij"><button class="knop" id="bzOk">${tx('ok')}</button><button class="knop licht" id="bzTerug">${tx('annuleer')}</button></div></div>
   <p class="duFout" id="bzMelding">${esc(melding)}</p>
   <div class="rij" id="bzKnoppen"><button class="knop groot" id="bzKoop" ${NP?'':'disabled'}>${esc(tx('koop',{p:prijsTekst}))}</button><button class="knop licht klein" id="bzHerstel">${tx('herstel')}</button><button class="knop licht klein" id="bzCode">${tx('code')}</button></div>`, ()=>naarBetaal());
  if(!NP)$('bzMelding').textContent=tx('kanNiet');
  on('bzKoop',koop); on('bzCode',()=>{ $('bzPoort').hidden=false; $('bzKnoppen').hidden=true; setTimeout(()=>$('bzIn').focus(),50); }); on('bzTerug',()=>{ $('bzPoort').hidden=true; $('bzKnoppen').hidden=false; });
  on('bzOk',()=>{ const v=parseInt($('bzIn').value,10); if(v===0x45cde26){ zetVolledig(); klaarBetaald(); } else { snd.fout(); $('bzMelding').textContent=tx('codeFout'); $('bzIn').value=''; } });
  $('bzIn').onkeydown=e=>{ if(e.key==='Enter')$('bzOk').click(); };
  on('bzHerstel',async()=>{ if(!NP)return; $('bzMelding').textContent=tx('bezig'); try{ await NP.restorePurchases(); }catch{} await controleerAankoop(); if(volledig)klaarBetaald(); else $('bzMelding').textContent=tx('geenAankoop'); });
}
async function koop(){ $('bzMelding').textContent=tx('bezig'); $('bzKoop').disabled=true;
  try{ await NP.purchaseProduct({productIdentifier:PRODUCT,productType:'inapp',quantity:1}); zetVolledig(); klaarBetaald(); }
  catch(e){ const m=String(e&&(e.message||e.code)||''); $('bzMelding').textContent=/cancel|annul|1$/i.test(m)?'':tx('mislukt'); $('bzKoop').disabled=false; } }
function klaarBetaald(){ snd.tada(); confetti(P.x,3,P.z,80); venster(`<h2 style="text-align:center">🎉 ${tx('ontgrendeld')}</h2><div class="rij" style="justify-content:center;margin-top:14px"><button class="knop groot" id="vOk">${tx('boot')} ⛵</button></div>`); on('vOk',openBoot); }
controleerAankoop();

/* ---------- samen spelen ---------- */
const BIJV=['Zippy','Bubbly','Funky','Jolly','Wobbly','Sunny','Cosmic','Turbo','Mega','Super','Happy','Silly','Bouncy','Sparkly','Fluffy','Snappy'];
const WOORD=['Panda','Koala','Mango','Kiwi','Banana','Turtle','Gecko','Lemur','Otter','Parrot','Rocket','Comet','Pickle','Noodle','Donut','Waffle'];
const LETTERS='BCDFGHJKLMNPQRSTVWXZ', EMO=['👋','💃','❤️','😂','🎉'];
let ME=lees('wacky-speler',null), spView='menu', spFout='', voorstel=null, bezig=false;
if(!(ME&&typeof ME.id==='string'&&typeof ME.naam==='string'&&typeof ME.geheim==='string'))ME=null;
const nieuwVoorstel=()=>{voorstel=[kies(BIJV),kies(WOORD),10+Math.floor(R()*90)];};
function naarSamen(){ if(!ME){nieuwVoorstel();spView='naam';} else spView=D?'lobby':'menu'; spFout=''; tekenSamen();
  if(ME) NET.check(ME.id,ME.geheim).then(ok=>{ if(!ok){ ME=null; try{localStorage.removeItem('wacky-speler');}catch{} if(spView==='menu'){nieuwVoorstel();spView='naam';tekenSamen();} } }).catch(()=>{}); }
function tekenSamen(){
  const f=spFout?`<p class="duFout">${esc(spFout)}</p>`:''; let h='';
  if(spView==='naam') h=`<h2>${tx('spNaam')}</h2><p class="sub">${tx('spNaamUit')}</p><div class="spnaam">${esc(voorstel.join(' '))}</div>${f}<div class="rij"><button class="knop groot" id="sNeem">${tx('spNeem')}</button><button class="knop" id="sAnder">${tx('spAnder')}</button></div>`;
  else if(spView==='menu') h=`<h2>${tx('spMenu')}</h2><p class="sub">${tx('spMenuUit')}</p><div class="spnaam">${esc(ME.naam)}</div>${f}<div class="rij"><button class="knop groot" id="sNieuw">${tx('spNieuw')}</button><button class="knop" id="sMee">${tx('spMee')}</button></div><p style="margin-top:12px"><button class="knop klein licht" id="sHernoem">${tx('spHernoem')}</button></p>`;
  else if(spView==='code') h=`<h2>${tx('spCode')}</h2><input class="codein" id="sIn" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Code">${f}<div class="rij"><button class="knop groot" id="sJoin">${tx('spMeedoen')}</button><button class="knop licht" id="sTerug">${tx('spTerug')}</button></div>`;
  else if(spView==='wacht') h=`<h2>${tx('spVerbind')}</h2>${f}<div class="rij" style="margin-top:14px"><button class="knop licht" id="sStop">${tx('spStop')}</button></div>`;
  else if(spView==='lobby'){ const namen=[ME.naam+(D.host?' ⭐':''),...Object.values(gasten).map(g=>g.naam+(g.host?' ⭐':''))];
    h=(D.host?`<h2>${tx('spCodeGeef')}</h2><div class="code">${esc(D.code)}</div>`:`<h2>${esc(D.code)}</h2>`)+`<p class="lab">${esc(tx('spSpelen',{n:namen.length}))}</p><div class="spelers">${namen.map(n=>`<div>${esc(n)}</div>`).join('')}</div>${f}<div class="rij"><button class="knop groot" id="sStart" ${D.host||D.zoo?'':'disabled'}>${tx('spStart')}</button><button class="knop licht" id="sStop">${tx('spStop')}</button></div>`; }
  venster(h, tekenSamen);
  on('sAnder',()=>{nieuwVoorstel();spFout='';tekenSamen();}); on('sNeem',neemNaam); on('sHernoem',()=>{nieuwVoorstel();spView='naam';tekenSamen();});
  on('sNieuw',()=>{ let c=''; for(let i=0;i<4;i++)c+=LETTERS[Math.floor(R()*LETTERS.length)]; startKamer(c,true); });
  on('sMee',()=>{ spView='code'; spFout=''; tekenSamen(); setTimeout(()=>{const i=$('sIn');i&&i.focus();},50); });
  on('sTerug',()=>{ spView='menu'; tekenSamen(); }); on('sJoin',doeJoin); on('sStop',()=>{ verlaat(); spView='menu'; tekenSamen(); });
  on('sStart',()=>{ spView='spel'; sluit(); startSpel(); });
  const i=$('sIn'); if(i){ i.oninput=()=>{i.value=i.value.toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);}; i.onkeydown=e=>{if(e.key==='Enter')doeJoin();}; }
}
async function neemNaam(){ if(bezig)return; bezig=true; spFout='';
  try{ for(let k=0;k<6;k++){ const r=await NET.claim(voorstel[0],voorstel[1],voorstel[2]); if(r&&r.id){ ME={id:r.id,naam:r.naam,geheim:r.geheim}; schrijf('wacky-speler',ME); snd.goed(); spView='menu'; break; } voorstel[2]=10+Math.floor(R()*90); }
    if(!ME)spFout=tx('spBezet'); }catch{ spFout=tx('spGeenNet'); }
  bezig=false; if(open)tekenSamen(); }
function doeJoin(){ const c=($('sIn')||{}).value||''; if(!/^[A-Z]{4}$/.test(c)){spFout=tx('spEen');tekenSamen();return;} startKamer(c,false); }
function verlaat(){ if(D){ try{D.kamer.weg();}catch{} clearTimeout(D.tm); const wasGast=!D.host; D=null; gasten={}; if(wasGast){ EIL=S.eil; bouwEiland(EIL); env=EILAND[EIL].lucht; RT.clear(); schelpen.length=0; plaatsZoo(true); } } $('emobalk').hidden=true; labelsOpnieuw(); balk(); }
async function startKamer(code,host){
  verlaat(); spView='wacht'; spFout=''; tekenSamen();
  try{ await NET.laad(); }catch{ spFout=tx('spGeenNet'); spView='menu'; tekenSamen(); return; }
  speler={id:ME.id}; const d=D={code,host,zoo:null,t0:Date.now(),posT:0,cpT:0};
  d.kamer=NET.kamer(code,ME.id,{
    klaar:()=>{ if(D!==d)return; spView='lobby'; tekenSamen(); if(!host)d.tm=setTimeout(()=>{ if(D===d&&!d.zoo){ verlaat(); spFout=tx('spGeen',{c:code}); spView='code'; tekenSamen(); } },7000); else stuurZoo(); },
    fout:()=>{ if(D!==d)return; verlaat(); spFout=tx('spFout'); spView='menu'; if(open)tekenSamen(); },
    leden:st=>{ if(D===d)ledenSync(st); },
    bericht:p=>{ if(D===d)ontvang(p); }
  },()=>({naam:ME.naam,look:S.look,host,t:d.t0}));
  renderEmo();
}
function renderEmo(){ const b=$('emobalk'); b.innerHTML=EMO.map((e,i)=>`<button data-i="${i}" aria-label="emote">${e}</button>`).join(''); b.querySelectorAll('button').forEach(x=>x.onclick=()=>{ const i=+x.dataset.i; mijnEmo={e:EMO[i],t:2.2}; if(D)D.kamer.stuur({t:'emo',id:ME.id,e:i}); if(i===1)P.dans=2.2; }); }
let mijnEmo=null;
function ledenSync(st){
  const L=Object.entries(st).map(([id,a])=>{ const x=a&&a[0]||{}; return {id,naam:typeof x.naam==='string'?x.naam.slice(0,40):'?',look:geldigLook(x.look),host:x.host===true,t:+x.t||0}; }).sort((a,b)=>a.t-b.t);
  if(L.length>4&&L.findIndex(x=>x.id===ME.id)>=4){ verlaat(); spFout=tx('spVol'); spView='code'; if(open)tekenSamen(); return; }
  const nieuw={}; for(const p of L.slice(0,4)){ if(p.id===ME.id)continue; const oud=gasten[p.id]; nieuw[p.id]=Object.assign(oud||{x:0,z:12,ry:Math.PI,tx:0,tz:12,loop:false,emo:null},p); if(!oud&&toest==='spel')meld(tx('spErbij',{n:p.naam}),1.8); if(!oud||JSON.stringify(oud.look)!==JSON.stringify(p.look)){ nieuw[p.id].kid=new Kid({...p.look},Object.keys(nieuw).length+3); } }
  for(const id in gasten) if(!nieuw[id]){ if(toest==='spel')meld(tx('spWeg',{n:gasten[id].naam}),1.8); if(!D.host&&gasten[id].host){ const g=gasten; gasten=nieuw; verlaat(); meld(tx('spEindeHost'),3); return; } }
  gasten=nieuw; if(D.host&&Object.keys(nieuw).length)stuurZoo(); labelsOpnieuw(); balk(); if(open&&spView==='lobby')tekenSamen();
}
function geldigLook(l){ l=l||{}; return {huid:klem(l.huid|0,0,4),haar:HAAR.includes(l.haar)?l.haar:'kort',hk:klem(l.hk|0,0,5),trui:klem(l.trui|0,0,7)}; }
function stuurZoo(){ if(!D||!D.host)return; D.kamer.stuur({t:'zoo',eil:EIL,w:S.zoo.slice(0,24).map(w=>[w.id,w.a,w.b,w.c,SLOTS.map(x=>w.g[x]||'').join(',')])}); }
function zooVeranderd(){ if(D&&D.host)stuurZoo(); }
function ontvang(p){
  const t=p.t, g=id=>gasten[id];
  if(t==='pos'&&typeof p.id==='string'&&g(p.id)&&Array.isArray(p.p)){ const[x,z,r,l]=p.p; if(Number.isFinite(x)&&Number.isFinite(z)){ const q=g(p.id); q.tx=klem(x,-25,25); q.tz=klem(z,-25,25); q.tr=Number.isFinite(r)?r:0; q.loop=l===1; } }
  else if(t==='emo'&&g(p.id)){ const i=p.e|0; if(EMO[i]){ g(p.id).emo={e:EMO[i],t:2.2}; if(i===1)g(p.id).dans=2.2; } }
  else if(t==='zoo'&&!D.host&&Array.isArray(p.w)){ const e=klem(p.eil|0,0,EILAND.length-1); const lijst=p.w.slice(0,24).map(a=>{ if(!Array.isArray(a))return null; const gs=String(a[4]||'').split(','), g={}; SLOTS.forEach((x,i)=>{ if(gs[i])g[x]=gs[i]; }); return normWezen({id:a[0]|0,a:a[1],b:a[2],c:a[3]|0,g}); }).filter(Boolean);
    const eerst=!D.zoo; D.zoo=lijst; clearTimeout(D.tm); if(EIL!==e||eerst){ EIL=e; bouwEiland(e); env=EILAND[e].lucht; RT.clear(); schelpen.length=0; } plaatsZoo(false); for(const id of [...RT.keys()]) if(!lijst.some(w=>w.id===id))RT.delete(id); if(open&&spView==='lobby')tekenSamen(); balk(); }
  else if(t==='cp'&&!D.host&&Array.isArray(p.c)){ for(const a of p.c){ if(!Array.isArray(a))continue; const r=RT.get(a[0]|0); if(r&&Number.isFinite(a[1])&&Number.isFinite(a[2])){ r.nx=a[1]; r.nz=a[2]; } } }
  else if(t==='sp'&&!D.host&&Array.isArray(p.s)&&schelpen.length<60){ const[id,x,z,v]=p.s; if(Number.isInteger(id)&&Number.isFinite(x)&&Number.isFinite(z)) schelpen.push({id,x:klem(x,-20,20),z:klem(z,-20,20),v:klem(v|0,1,8),y:1.2,vy:2.5,st:'val'}); }
  else if(t==='claim'&&D.host&&g(p.id)){ const s=schelpen.find(x=>x.id===p.s); if(s&&s.st!=='pak')pak(s,p.id); }
  else if(t==='pakt'&&!D.host){ const s=schelpen.find(x=>x.id===p.id); if(s&&s.st!=='pak'){ s.st='pak'; s.p=0; if(p.wie===ME.id){ geef(s.v,[s.x,1,s.z]); snd.schelp(); taak('schelp',s.v); } } }
  else if(t==='gift'&&g(p.id)) krijgCadeau(p);
  else if((t==='ruil'||t==='ruilJa'||t==='ruilOk'||t==='ruilNee')&&g(p.id)&&p.naar===ME.id) ruilBericht(t,p);
}
function samenTik(dt){
  if(!D)return; D.posT-=dt; D.cpT-=dt;
  if(D.posT<0){ D.posT=.14; D.kamer.stuur({t:'pos',id:ME.id,p:[+P.x.toFixed(2),+P.z.toFixed(2),+P.ry.toFixed(2),P.loop?1:0]}); }
  if(D.host&&D.cpT<0&&Object.keys(gasten).length){ D.cpT=.4; D.kamer.stuur({t:'cp',c:S.zoo.slice(0,24).map(w=>{const r=RT.get(w.id);return r?[w.id,+r.x.toFixed(2),+r.z.toFixed(2)]:null;}).filter(Boolean)}); }
  for(const id in gasten){ const q=gasten[id], k=Math.min(1,dt*9); q.x+=(q.tx-q.x)*k; q.z+=(q.tz-q.z)*k; const d=((q.tr||0)-q.ry+Math.PI*3)%(Math.PI*2)-Math.PI; q.ry+=d*k; if(q.emo){q.emo.t-=dt;if(q.emo.t<=0)q.emo=null;} if(q.dans>0)q.dans-=dt; }
}

/* ---------- gifts between friends ---------- */
let cadeauWie=null, cadeauT=0;
function openCadeau(){
  const vr=Object.entries(gasten); if(!vr.length||!S.zoo.length){ venster(`<h2>${tx('cadeau')}</h2><p class="vraag">${tx(S.zoo.length?'cadeauGeenVriend':'kastGeen')}</p>`); return; }
  if(!gasten[cadeauWie])cadeauWie=vr[0][0];
  venster(`<h2>🎁 ${tx('cadeau')}</h2><p class="sub">${tx('cadeauUit')}</p><p class="lab">${tx('cadeauNaar')}</p><div class="tabs">${vr.map(([id,g])=>`<button data-v="${esc(id)}" class="${id===cadeauWie?'aan':''}">${esc(g.naam)}</button>`).join('')}</div>
    <div class="kaarten">${S.zoo.map(w=>`<button class="kaart" data-id="${w.id}"><img alt="" src="${icoon(w)}">${esc(wezenNaam(w))}<span class="zeld" style="background:${ZELD[zeldzaam(w)].kl}">${ZELD[zeldzaam(w)][TAAL]}</span></button>`).join('')}</div>`, openCadeau);
  $('vPaneel').querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{ snd.klik(); cadeauWie=b.dataset.v; openCadeau(); });
  $('vPaneel').querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{ snd.klik(); const w=S.zoo.find(x=>x.id===+b.dataset.id), g=gasten[cadeauWie]; if(!w||!g||!D||tijd<cadeauT)return; cadeauT=tijd+3;
    D.kamer.stuur({t:'gift',id:ME.id,naar:cadeauWie,w:[w.a,w.b,w.c,SLOTS.map(x=>w.g[x]||'').join(',')]});
    S.zoo=S.zoo.filter(x=>x.id!==w.id); RT.delete(w.id); taak('vriend'); bewaar(); zooVeranderd(); balk(); snd.tada(); confetti(P.x,2,P.z,40);
    venster(`<h2 style="text-align:center">${esc(tx('cadeauWeg',{n:g.naam}))}</h2><img class="groot-wezen" alt="" src="${icoon(w,1)}"><div class="rij" style="justify-content:center"><button class="knop groot" id="vOk">${tx('ok')}</button></div>`); on('vOk',sluit); });
}
function krijgCadeau(p){
  if(p.naar!==ME.id||!Array.isArray(p.w))return; const gs=String(p.w[3]||'').split(','), g={}; SLOTS.forEach((x,i)=>{ if(gs[i])g[x]=gs[i]; });
  const w=normWezen({id:S.idTel++,a:p.w[0],b:p.w[1],c:p.w[2]|0,g}); if(!w||S.zoo.length>=30)return;
  S.zoo.push(w); S.ontdekt[w.a]=1; S.ontdekt[w.b]=1; S.mix[wezenNaam(w)]=1; bewaar(); zooVeranderd(); balk(); snd.tada(); confetti(P.x,2,P.z,60);
  const van=gasten[p.id]?gasten[p.id].naam:'?'; toonNieuw(w, tx('cadeauKrijg',{n:van}));
}

/* ---------- trading between friends ---------- */
const pakW=w=>[w.a,w.b,w.c,SLOTS.map(x=>w.g[x]||'').join(',')];
const leesW=a=>{ if(!Array.isArray(a))return null; const gs=String(a[3]||'').split(','), g={}; SLOTS.forEach((x,i)=>{ if(gs[i])g[x]=gs[i]; }); return normWezen({id:0,a:a[0],b:a[1],c:a[2]|0,g}); };
let ruilWie=null, mijnBod=null, hunBod=null, ruilT=0;
const kaartW=w=>`<button class="kaart" data-id="${w.id}"><img alt="" src="${icoon(w)}">${esc(wezenNaam(w))}<span class="zeld" style="background:${ZELD[zeldzaam(w)].kl}">${ZELD[zeldzaam(w)][TAAL]}</span></button>`;
function openRuil(){
  const vr=Object.entries(gasten); if(!vr.length||!S.zoo.length){ venster(`<h2>🔄 ${tx('ruil')}</h2><p class="vraag">${tx(S.zoo.length?'cadeauGeenVriend':'kastGeen')}</p>`); return; }
  if(mijnBod&&gasten[mijnBod.naar]&&tijd<mijnBod.tot){ venster(`<h2>🔄 ${tx('ruil')}</h2><p class="vraag" style="text-align:center">${esc(tx('ruilWacht',{n:gasten[mijnBod.naar].naam}))}</p>`, openRuil); return; }
  mijnBod=null; if(!gasten[ruilWie])ruilWie=vr[0][0];
  venster(`<h2>🔄 ${tx('ruil')}</h2><p class="sub">${tx('ruilUit')}</p><p class="lab">${tx('ruilNaar')}</p><div class="tabs">${vr.map(([id,g])=>`<button data-v="${esc(id)}" class="${id===ruilWie?'aan':''}">${esc(g.naam)}</button>`).join('')}</div><div class="kaarten">${S.zoo.map(kaartW).join('')}</div>`, openRuil);
  $('vPaneel').querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{ snd.klik(); ruilWie=b.dataset.v; openRuil(); });
  $('vPaneel').querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{ snd.klik(); const w=S.zoo.find(x=>x.id===+b.dataset.id); if(!w||!D||tijd<ruilT)return; ruilT=tijd+2;
    mijnBod={rid:Math.random().toString(36).slice(2,9),wid:w.id,naar:ruilWie,tot:tijd+60}; D.kamer.stuur({t:'ruil',id:ME.id,naar:ruilWie,rid:mijnBod.rid,w:pakW(w)}); openRuil(); });
}
function toonBod(){
  const b=hunBod; if(!b)return; const van=gasten[b.id]?.naam||'?';
  venster(`<h2 style="text-align:center">🔄 ${esc(tx('ruilBied',{n:van}))}</h2><img class="groot-wezen" alt="" src="${icoon(b.w,1)}"><p class="vraag" style="text-align:center;margin-right:0">${esc(tx('ruilBiedUit',{n:van,w:wezenNaam(b.w)}))}</p>${S.zoo.length?`<div class="kaarten">${S.zoo.map(kaartW).join('')}</div>`:`<p class="feit">${tx('ruilGeen')}</p>`}<div class="rij" style="justify-content:center"><button class="knop licht" id="rNee">${tx('ruilNee')}</button></div>`, toonBod);
  on('rNee',()=>{ D&&D.kamer.stuur({t:'ruilNee',id:ME.id,naar:b.id,rid:b.rid}); hunBod=null; sluit(); });
  $('vPaneel').querySelectorAll('[data-id]').forEach(k=>k.onclick=()=>{ snd.klik(); const w=S.zoo.find(x=>x.id===+k.dataset.id); if(!w||!D)return; b.mijn=w.id; D.kamer.stuur({t:'ruilJa',id:ME.id,naar:b.id,rid:b.rid,w:pakW(w)});
    venster(`<h2>🔄 ${tx('ruil')}</h2><p class="vraag" style="text-align:center">${esc(tx('ruilWacht',{n:van}))}</p>`); });
}
function krijgRuil(w,van){ w.id=S.idTel++; S.zoo.push(w); S.ontdekt[w.a]=1; S.ontdekt[w.b]=1; S.mix[wezenNaam(w)]=1; taak('vriend'); bewaar(); zooVeranderd(); balk(); snd.tada(); confetti(P.x,2,P.z,60); toonNieuw(w, tx('ruilKlaar',{n:van})); }
function ruilBericht(t,p){
  const van=gasten[p.id]?.naam||'?';
  if(t==='ruil'){ const w=leesW(p.w); if(!w||hunBod)return; hunBod={id:p.id,rid:String(p.rid||''),w}; snd.tada(); toonBod(); }
  else if(t==='ruilNee'&&mijnBod&&mijnBod.rid===p.rid){ mijnBod=null; meld(tx('ruilWeg',{n:van}),2.5); if(open&&open.her===openRuil)sluit(); }
  else if(t==='ruilJa'&&mijnBod&&mijnBod.rid===p.rid&&mijnBod.naar===p.id){ const w=leesW(p.w), mijn=S.zoo.find(x=>x.id===mijnBod.wid); mijnBod=null; if(!w||!mijn)return;
    S.zoo=S.zoo.filter(x=>x.id!==mijn.id); RT.delete(mijn.id); D.kamer.stuur({t:'ruilOk',id:ME.id,naar:p.id,rid:p.rid}); krijgRuil(w,van); }
  else if(t==='ruilOk'&&hunBod&&hunBod.rid===p.rid&&hunBod.mijn!=null){ const b=hunBod; hunBod=null; S.zoo=S.zoo.filter(x=>x.id!==b.mijn); RT.delete(b.mijn); krijgRuil(b.w,van); }
}

/* ---------- namen boven gebouwen en spelers ---------- */
const LAB=new Map();
function labelsOpnieuw(){ for(const e of LAB.values())e.remove(); LAB.clear(); }
function label(k,tekst,p,cls=''){ let e=LAB.get(k); if(!e){ e=document.createElement('div'); e.className='label '+cls; $('labels').append(e); LAB.set(k,e); }
  if(e.dataset.t!==tekst){ e.dataset.t=tekst; e.innerHTML=tekst; } const q=E.project(p); const zie=q.ok&&q.x>-50&&q.x<innerWidth+50&&q.y>-50&&q.y<innerHeight+50; e.hidden=!zie; if(zie){ e.style.left=q.x+'px'; e.style.top=q.y+'px'; } return e; }
function tekenLabels(){
  if(toest!=='spel'){ for(const e of LAB.values())e.hidden=true; return; }
  const hoog={ei:3.4,fusie:3.9,boom:5.6,weeg:2.6,klok:6.6,boot:2.2,boek:1.9,kast:4.1};
  for(const k of GEB){ const p=PLEK[k]; label('g'+k,esc(tx(k)),[k==='boot'?1.9*SCH:p.x,hoog[k]*SCH,k==='boot'?18.4*SCH:p.z]); }
  if(mijnEmo) label('mij','<span class="emo">'+mijnEmo.e+'</span>',[P.x,2.3,P.z],'speler'); else if(LAB.has('mij')){LAB.get('mij').remove();LAB.delete('mij');}
  for(const id in gasten){ const q=gasten[id]; label('s'+id,(q.emo?'<span class="emo">'+q.emo.e+'</span>':'')+esc(q.naam),[q.x,2.3,q.z],'speler'); }
  for(const k of [...LAB.keys()]) if(k[0]==='s'&&!gasten[k.slice(1)]){ LAB.get(k).remove(); LAB.delete(k); }
  // naam van het beestje waar je naast staat
  let best=null,bd=2.2; for(const w of ZOO()){ const r=RT.get(w.id); if(!r)continue; const d=Math.hypot(r.x-P.x,r.z-P.z); if(d<bd){bd=d;best=[w,r];} }
  if(best){ const [w,r]=best; label('w',esc(wezenNaam(w)),[r.x,wezenMesh(w).hoogte*schaalVan(w)+.6,r.z]).style.background=ZELD[zeldzaam(w)].kl; } else if(LAB.has('w')){ LAB.get('w').remove(); LAB.delete('w'); }
}

/* ---------- hoofdlus ---------- */
let traag=0, telF=0;
function lus(nu){
  requestAnimationFrame(lus); const ms=nu-vorige; let dt=Math.min(.05,ms/1000||0); vorige=nu; if(document.hidden)return; stap(dt);
  if(ms<200){traag+=ms;if(++telF===90){if(traag/90>30&&E.scale>.55){E.scale-=.15;if(E.shadowSize>1024){E.shadowSize=1024;E.makeShadow();}}traag=telF=0;}}
}
function stap(dt){
  tijd+=dt; if(meldT>0){meldT-=dt;if(meldT<=0)$('melding').hidden=true;}
  if(toest==='spel'){ S.klok=(S.klok+dt)%1440; pasSpeler(dt); pasZoo(dt); pasSchelpen(dt); pasKist(dt); pasKijk(dt); pasTip(dt); pasActie(); samenTik(dt); if(mijnEmo){mijnEmo.t-=dt;if(mijnEmo.t<=0)mijnEmo=null;} if(P.dans>0)P.dans-=dt; bewaarT-=dt; if(bewaarT<0){bewaarT=5;bewaar();} if(mengShow>0)mengShow-=dt; }
  else pasZoo(dt);
  const por=innerWidth<innerHeight;
  if(toest==='spel'){ doel.eye=por?[P.x,8.6,P.z+8.4]:[P.x,9.5,P.z+10]; doel.at=[P.x,.7,P.z-(por?.6:.5)]; doel.shift=0; doel.size=14; doel.snel=5; cam.focus=[P.x,0,P.z-2]; }
  else if(toest==='kleed'){ doel.eye=por?[P.x,1.9,P.z+5.4]:[P.x+1.1,1.6,P.z+4.4]; doel.at=por?[P.x,-.35,P.z]:[P.x+1.1,.95,P.z]; doel.shift=por?.0:0; doel.size=5; doel.snel=6; cam.focus=[P.x,0,P.z]; }
  else { const a=tijd*.06; doel.eye=[Math.sin(a)*(por?20:17),por?11:8,Math.cos(a)*(por?20:17)]; doel.at=[0,por?3:2,0]; doel.shift=0; doel.size=18; doel.snel=2; cam.focus=[0,0,0]; }
  const k=1-Math.exp(-doel.snel*dt); cam.eye=V.mix(cam.eye,doel.eye,k); cam.at=V.mix(cam.at,doel.at,k); cam.size=doel.size;
  for(const h of harten)h.t-=dt; for(let i=harten.length;i--;)if(harten[i].t<0)harten.splice(i,1);
  for(const c of conf){c.t-=dt;c.vy-=9*dt;c.vx*=.98;c.vz*=.98;c.x+=c.vx*dt;c.y=Math.max(.3,c.y+c.vy*dt);c.z+=c.vz*dt;c.a+=dt*7;c.b+=dt*5;} for(let i=conf.length;i--;)if(conf[i].t<0)conf.splice(i,1);
  // tekenen
  E.resize(); tekenEiland(tijd,{uur:Math.floor(S.klok/60),min:S.klok%60}); if(toest==='spel')tekenKist(tijd);
  for(const w of ZOO()){ const r=RT.get(w.id); if(r) tekenWezen(w,{x:r.x,z:r.z,ry:r.ry,t:tijd,loop:r.loop,id:w.id,juich:r.juich>0,actie:r.actie,at:r.at,kijk:r.kijk}); }
  for(const h of harten){ E.draw(WM.hart,T(h.x+Math.sin(h.t*4+h.f)*.15,h.y+(1.6-h.t)*1.1,h.z,0,h.t*2,0,.9*Math.min(1,h.t*2)),{noShadow:true}); }
  // eieren in de broedmachine
  const e=WM.eiPos; if(e&&(!D||D.host)) S.eieren.forEach((ei,i)=>{ const kl=ei.klaar<=Date.now(), wb=kl?Math.sin(tijd*14)*.25:Math.sin(tijd*2+i)*.05; const x=PLEK.ei.mat[0]-1.2+i*.95, z=PLEK.ei.mat[1]-.2; E.draw(WM.ei,T(x,.25,z,0,0,wb,1.3),{tint:ei.goud?lin('#ffd23f'):undefined,lijn:.02,lijnKl:lin('#1a1230')}); if(kl)E.draw(WM.ring,T(x,.27,z,0,0,0,1+Math.sin(tijd*5)*.1),{noShadow:true,alpha:.8}); });
  // schelpjes
  for(const s of schelpen){ const k2=s.st==='pak'?Math.max(0,1-s.p):1; E.draw(WM.schelp,T(s.x,s.y+(s.st==='grond'?Math.sin(tijd*3+s.id)*.05+.08:0)+(s.st==='pak'?s.p*1.2:0),s.z,1.2,tijd*2+s.id,0,(1+(s.v>1?.3:0))*k2)); }
  // spelers
  if(!mij){ mij=new Kid(S.look,1); }
  if(toest==='spel'||toest==='kleed'){ mij.draw({x:P.x,z:P.z,ry:toest==='kleed'?Math.sin(tijd*.7)*.6:P.ry,t:tijd,anim:P.dans>0?'dans':P.loop?'loop':toest==='kleed'?'zwaai':'sta',s:.9,opt:{lijn:.018,lijnKl:lin('#1a1230')}}); }
  for(const id in gasten){ const q=gasten[id]; if(q.kid) q.kid.draw({x:q.x,z:q.z,ry:q.ry,t:tijd,anim:q.dans>0?'dans':q.loop?'loop':'sta',s:.9,opt:{lijn:.018,lijnKl:lin('#1a1230')}}); }
  if(mengShow>0){ const f=PLEK.fusie; E.draw(WM.vlek,T(f.x,2+Math.sin(tijd*30)*.1,f.z-.5,0,0,0,1.2*(1.4-mengShow)),{alpha:.5,noShadow:true}); }
  for(const c of conf)E.draw(c.m,T(c.x,c.y,c.z,c.a,c.b),{noShadow:true});
  E.render(cam,env,tijd);
  tekenLabels();
}
async function begin(){
  if(!E.init(cv)){ $('titel').hidden=false; $('titel').innerHTML='<div class="paneel"><h2>3D?</h2><p>Probeer het in een recente versie van Chrome, Safari, Edge of Firefox.</p></div>'; return; }
  try{ await Promise.race([Promise.all([document.fonts.load('800 80px "Baloo 2"'),document.fonts.load('700 20px "Baloo 2"')]),new Promise(r=>setTimeout(r,2500))]); }catch{}
  S.look=geldigLook(S.look); bouwGezichten(); EIL=S.eil=klem(S.eil|0,0,EILAND.length-1); if(EILAND[EIL].betaal&&!volledig)EIL=S.eil=0; bouwEiland(EIL); env=EILAND[EIL].lucht; E.resize(); maakEiIconen();
  // op het titelscherm lopen er altijd een paar gekke beestjes rond
  if(!S.zoo.length) TITELZOO=[{id:9001,a:'haai',b:'kroko',c:0,g:{v:'sneakers',h:'propeller'}},{id:9002,a:'olifant',b:'kikker',c:0,g:{h:'kroon'}},{id:9003,a:'pinguin',b:'tijger',c:2,g:{f:'bril'}},{id:9004,a:'giraf',b:'haai',c:0,g:{l:'donut'}},{id:9005,a:'capy',b:'capy',c:0,g:{h:'cowboy',f:'snor'}},{id:9006,a:'flamingo',b:'flamingo',c:0,g:{h:'feest'}},{id:9007,a:'draak',b:'aap',c:0,g:{f:'bril'}},{id:9008,a:'konijn',b:'axolotl',c:1,g:{h:'bloem'}}];
  plaatsZoo(true); naar('titel'); teksten();
  window.WACKY={get S(){return S},balk,get KIJK(){return KIJK},kijkje,toonWereld,icoon,get KIST(){return KIST},openKist,kistNu(){kistT=0},get P(){return P},get toest(){return toest},stap,stick,RT,get D(){return D},openEi,openFusie,startRonde,openBoek,openBoot,broedUit,naarBetaal,reis,nieuwEi,toonNieuw,openKast,openTaken,sluit,meld};
  requestAnimationFrame(lus);
}
let TITELZOO=null; const _zoo=ZOO; ZOO=()=>toest==='titel'&&TITELZOO&&!S.zoo.length?TITELZOO:_zoo();
addEventListener('lp-save',()=>bewaar());
document.addEventListener('visibilitychange',()=>{ if(document.hidden){ bewaar(); if(AC)AC.suspend(); } else if(AC&&!stil)AC.resume(); });
for(const t of['gesturestart','gesturechange','gestureend'])document.addEventListener(t,e=>e.preventDefault(),{passive:false});
document.addEventListener('dblclick',e=>e.preventDefault(),{passive:false});
if(IN_APP){ try{ const App=capPlugin('App'); App.addListener('backButton',()=>{ if(open)sluit(); else if(toest==='titel')App.exitApp(); else naar('titel'); }); }catch{} }
begin();
}
