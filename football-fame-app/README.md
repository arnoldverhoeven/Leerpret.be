# Football Fame – de app

De app is hetzelfde spel als op https://leerpret.be/george/football-fame. Alle spelcode staat in `../george/football-fame/`. Wat je daar aanpast, komt in de website én in de app. Deze map pakt het spel in als app voor Android en iOS (Capacitor), net zoals `../sub-squad-app/` dat doet voor Sub Squad.

- App-id (Android en iOS): `be.agvit.footballfame`
- Privacyverklaring: https://leerpret.be/football-fame/privacy
- Samen spelen gebruikt het Supabase-project **Leerpret** (dezelfde spelersnamen als de andere games; Realtime-kanalen `compasskids-XXXX`).
- Contact in de winkels: arnold.verhoeven@agv-it.be

## Bouwen

GitHub bouwt de app in de cloud (`.github/workflows/football-fame.yml`).
- Bij elke push naar `george/football-fame/` of `football-fame-app/`: enkel bouwen en controleren.
- Nieuwe versie in de winkels: **GitHub → Actions → Football Fame app → Run workflow**. Die zet de AAB op de tak `play-aab-compasskids` (om in Play Console te uploaden) en de iOS-versie in TestFlight.
- Iconen en opstartscherm: `assets/` (gemaakt van het ChatGPT-icoon), daarna `npm run assets`.

## Gratis en betalend

- Gratis: één land per werelddeel: België (Antwerpen), Egypte, Japan, Canada, Brazilië, Australië en Antarctica (21 opdrachten), de luchtballon, fotomomenten, paspoort, kleerkast en samen spelen.
- Eenmalige aankoop (niet-verbruikbaar, `be.agvit.footballfame.world`, €2,99): Frankrijk, Italië, Kenia, India, China, VS, Mexico, Colombia, Peru en Nieuw-Zeeland (30 opdrachten). In betalende landen kan je 45 seconden rondkijken.
- Knop **Restore purchase** en een beoordelingscode voor de reviewers: **58204617** (knop 🔑 Code in het ontgrendelscherm).
- Op leerpret.be is alles gratis.

## Winkelteksten

**Name (iOS en Play, max. 30):** Football Fame: Educational Game
**Subtitle (iOS, max. 30):** Fly around the world & learn
**Short description (Play, max. 80):** Fly your balloon around the world, learn flags, capitals and the compass!
**Keywords (iOS):** geography,kids,world,map,flags,countries,compass,learning,school,travel,capitals,quiz
**Promotional text (iOS):** Hop in your hot-air balloon with George! Start in Antwerp, fly to Egypt, Japan and beyond, snap photos of famous landmarks and learn flags, capitals and the compass.

**Description:**
Explore the whole world with George in Football Fame – an educational geography game for kids!

• Start in Antwerp, Belgium, at the Brabo fountain, the cathedral, the MAS and the River Scheldt – and visit the Atomium too.
• Hop in your own rainbow hot-air balloon and fly across a 3D world map. Every country lies where it really is on the globe.
• Learn the compass: north, east, south and west. Your compass always shows the way, and some missions only tell you the direction!
• Walk around 17 places on all continents and meet funny animal friends: Pieter the Pigeon, Kamal the Camel, Bao the Panda, Skip the Kangaroo, Penny the Penguin and many more.
• Snap photos of famous landmarks like the Eiffel Tower, the pyramids, Mount Fuji, the Statue of Liberty and the Sydney Opera House – and learn a fun fact with every photo.
• Collect a passport stamp in every country and learn its flag, capital and how to say hello.
• Keep your balloon flying: answer geography questions, sums and clock questions at the hot-air stations.
• Find lost suitcases, open souvenir chests, fly through sky rings and hunt for golden stamps.
• Unlock 8 more explorers, shirts, funny hats and balloon colours with the stars you earn.
• Play together with up to 4 friends using a 4-letter code. Player names are made from fixed words and there is no chat – only emojis and high fives.

Free: one country on every continent – Belgium, Egypt, Japan, Canada, Brazil, Australia and Antarctica – with 21 missions. One purchase unlocks the whole world: 10 more countries (France, Italy, Kenya, India, China, the USA, Mexico, Colombia, Peru and New Zealand) and 30 missions. No ads, no subscriptions.

**Review notes:** No account or login is needed. To unlock the paid countries without buying, fly the balloon (or walk) into a locked country, for example France, wait for the "Unlock" screen, tap "🔑 Code" and enter 58204617. Playing together uses a 4-letter code that players share themselves.
