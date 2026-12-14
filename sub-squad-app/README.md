# Sub Squad – de app

De app is hetzelfde spel als op https://leerpret.be/sub-squad. Alle spelcode staat in `../sub-squad/`. Wat je daar aanpast, komt in de website én in de app. Deze map pakt het spel in als app voor Android en iOS (Capacitor), net zoals `../planet-hop-app/` dat doet voor Planet Hop.

- App-id (Android en iOS): `be.agvit.subsquad`
- Privacyverklaring: https://leerpret.be/sub-squad/privacy
- Samen spelen gebruikt het Supabase-project **Leerpret** (dezelfde spelersnamen als Wacky Isle en Planet Hop: `wacky_naam_claim`, `wacky_naam_check`; Realtime-kanalen `subsquad-XXXX`).
- Contact in de winkels: arnold.verhoeven@agv-it.be

## Bouwen

GitHub bouwt de app in de cloud (`.github/workflows/sub-squad.yml`).
- Bij elke push naar `sub-squad/` of `sub-squad-app/`: enkel bouwen en controleren.
- Nieuwe versie in de winkels: **GitHub → Actions → Sub Squad app → Run workflow**. Die zet de AAB op de tak `play-aab-subsquad` (om in Play Console te uploaden) en de iOS-versie in TestFlight.
- Iconen en opstartscherm: `assets/` (gemaakt van het ChatGPT-icoon), daarna `npm run assets`.

## Gratis en betalend

- Gratis: Sunny Shallows, Kelp Forest en Coral Castle (9 opdrachten), zwemmen, de duikboot, schatkisten, ringen, schildpadjes, kleerkast en samen spelen.
- Eenmalige aankoop (niet-verbruikbaar, `be.agvit.subsquad.ocean`, €2,99): Jelly Lagoon, Volcano Vents, Frosty Fjord, Treasure Trench, Shipwreck Bay, Lost City en Rainbow Reef (27 opdrachten).
- Knop **Restore purchase** en een beoordelingscode voor de reviewers: **58204617** (knop 🔑 Code in het ontgrendelscherm).
- Op leerpret.be/sub-squad is alles gratis.

## Winkelteksten

**Name (iOS en Play, max. 30):** Sub Squad: Educational Game
**Subtitle (iOS, max. 30):** Ocean math adventure for kids
**Short description (Play, max. 80):** Dive with your sub, explore the ocean floor and learn math with sea friends!
**Keywords (iOS):** kids,math,learning,ocean,submarine,sea,diving,counting,times tables,clock,school,fish
**Promotional text (iOS):** Dive in with George! Explore one big ocean, help silly sea creatures with fun missions and learn adding, times tables, sharing and the clock along the way.

**Description:**
Dive in with George in Sub Squad – an educational ocean game for kids!

• Swim around one big 3D ocean floor with ten places to discover, from Sunny Shallows to the deep, dark Treasure Trench.
• Hop in your own yellow submarine to zoom to faraway places – or call it when you need it.
• Help the silly sea creatures with missions: find socks for Sir Socktopus, dance on the glowing tiles with Jelly Jill, fire the old pirate cannon in Shipwreck Bay, ride the Bubble Express around the Lost City and race across Rainbow Reef.
• Learn while you play: adding and subtracting, times tables, sharing fairly, metres and depth, and telling the time are part of every mission and of the air stations.
• Keep your air bottle filled: every few minutes you solve sums at an air station.
• Open treasure chests, swim through bubble rings, rescue lost baby turtles and find secret golden stickers.
• Unlock 8 more divers, buy shirts and funny hats and paint your submarine with the stars you earn.
• Play together with up to 4 friends using a 4-letter code. Player names are made from fixed words and there is no chat – only emojis and high fives.

Free: Sunny Shallows, Kelp Forest and Coral Castle with 9 missions. One purchase unlocks the whole ocean: 7 more places and 27 missions. No ads, no subscriptions.

**Review notes:** No account or login is needed. To unlock the paid places without buying, swim (or drive the submarine) into a locked place, for example Jelly Lagoon, wait for the "Unlock" screen, tap "🔑 Code" and enter 58204617. Playing together uses a 4-letter code that players share themselves.
