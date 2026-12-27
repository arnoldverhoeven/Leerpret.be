# Turbo Tables – de app

De app is hetzelfde spel als op https://leerpret.be/george/turbo-tables. Alle spelcode staat in `../george/turbo-tables/`. Wat je daar aanpast, komt in de website én in de app. Deze map pakt het spel in als app voor Android en iOS (Capacitor), net zoals `../robo-wobble-app/` dat doet voor Robo Wobble.

- App-id (Android en iOS): `be.agvit.turbotables`
- Privacyverklaring: https://leerpret.be/turbo-tables/privacy
- Samen spelen gebruikt het Supabase-project **Leerpret** (dezelfde spelersnamen als de andere games; Realtime-kanalen `turbotables-XXXX`).
- Contact in de winkels: arnold.verhoeven@agv-it.be

## Bouwen

GitHub bouwt de app in de cloud (`.github/workflows/turbo-tables.yml`).
- Bij elke push naar `george/turbo-tables/` of `turbo-tables-app/`: enkel bouwen en controleren.
- Nieuwe versie in de winkels: **GitHub → Actions → Turbo Tables app → Run workflow**. Die zet de AAB op de tak `play-aab-turbotables` (om in Play Console te uploaden) en de iOS-versie in TestFlight.
- Iconen en opstartscherm: `assets/` (gemaakt van het ChatGPT-icoon), daarna `node build-www.mjs && npm run assets`.

## Gratis en betalend

- Gratis: 4 eilandplekken: Ranger Camp, Fern Forest, Red Rock Desert en Egg Beach (12 opdrachten), de dinoballon, dinokaarten, eieren redden, fossielkisten, kleerkast en samen spelen.
- Eenmalige aankoop (niet-verbruikbaar, `be.agvit.turbotables.full`, €2,99): T-Rex Volcano, Raptor Canyon, Long Neck Lake, Three Horn Plains, Spino Swamp, Pterosaur Peaks, Turtle Bay, Boulder Garden, Honk Valley en Mammoth Glacier (30 opdrachten, ritje op Bruno de brachiosaurus).
- In betalende plekken kan je telkens 30 seconden rondkijken ("proeven"), daarna komt het ontgrendelscherm.
- Knop **Restore purchase** en een beoordelingscode voor de reviewers: **61937284** (knop 🔑 Code in het ontgrendelscherm).
- Op leerpret.be is alles gratis.

## Winkelteksten

**Name (iOS en Play, max. 30):** Turbo Tables: Educational Game
**Subtitle (iOS, max. 30):** Dino adventure for kids
**Short description (Play, max. 80):** Explore Dino Islands with George: dinosaurs, fossils, eggs and the compass!
**Keywords (iOS):** dinosaur,dino,kids,t-rex,fossil,learning,school,jurassic,compass,math,educational,adventure
**Promotional text (iOS):** Become a junior dino ranger with George! Fly the dino balloon over islands full of mountains, rivers and waterfalls, rescue lost eggs, dig up fossils and meet Rexy the T-Rex.

**Description:**
Become a real dino ranger with George in Turbo Tables – an educational dinosaur game for kids!

• Explore Dino Islands: 14 places on big islands full of mountains, rivers, waterfalls and forests.
• Fly your own dino hot-air balloon from island to island and use the compass to find your way.
• Meet funny dinosaur friends, each with their own outfit: Rexy the T-Rex with his crown and cape, Steggy with her flower crown, Trixie with her party hat, Rapto with his cool sunglasses, Bella the long-neck with her big sun hat, Woolly the mammoth with her earmuffs, Professor Pip the owl and many more.
• Learn about dinosaurs while you play: what they ate, when they lived (Triassic, Jurassic, Cretaceous, Ice Age), how long and heavy they were.
• Rescue lost dino eggs, dig up fossils, open fossil crates, fly through sky rings and race against raptors.
• Ride on the back of Bruno the Brachiosaurus around Long Neck Lake!
• Collect dino cards for every dinosaur you meet.
• Unlock explorers, shirts, funny hats and balloon colours with the stars you earn.
• Play together with up to 4 friends using a 4-letter code. Player names are made from fixed words and there is no chat – only emojis and high fives.

Free: Ranger Camp, Fern Forest, Red Rock Desert and Egg Beach with 12 missions. You can peek into every other place for 30 seconds. One purchase unlocks all of Dino Islands: 10 more places and 30 missions. No ads, no subscriptions.

**Review notes:** No account or login is needed. To unlock the paid places without buying, fly the balloon (or walk) into a locked place, for example T-Rex Volcano, wait 30 seconds for the "Unlock" screen, tap "🔑 Code" and enter 61937284. Playing together uses a 4-letter code that players share themselves.
