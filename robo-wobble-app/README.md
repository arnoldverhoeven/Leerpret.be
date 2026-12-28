# Robo Wobble – de app

De app is hetzelfde spel als op https://leerpret.be/george/robo-wobble. Alle spelcode staat in `../george/robo-wobble/`. Wat je daar aanpast, komt in de website én in de app. Deze map pakt het spel in als app voor Android en iOS (Capacitor), net zoals `../rex-rangers-app/` dat doet voor Rex Rangers.

- App-id (Android en iOS): `be.agvit.robowobble`
- Privacyverklaring: https://leerpret.be/robo-wobble/privacy
- Contact in de winkels: arnold.verhoeven@agv-it.be
- Geen internet nodig (behalve voor de aankoop), geen samen spelen, geen account, geen reclame.
- Het spel heeft WebGL 2 (OpenGL ES 3) nodig.

## Bouwen

GitHub bouwt de app in de cloud (`.github/workflows/robo-wobble.yml`).
- Bij elke push naar `george/robo-wobble/` of `robo-wobble-app/`: enkel bouwen en controleren.
- Nieuwe versie in de winkels: **GitHub → Actions → Robo Wobble app → Run workflow**. Die zet de AAB op de tak `play-aab-robowobble` (om in Play Console te uploaden) en de iOS-versie in TestFlight.
- Iconen: het originele icoon komt overal volledig in beeld, niet ingezoomd.

## Het spel in het kort

- Bestanden, in volgorde van laden: lang (vertalingen), i18n, engine (eigen 3D-motor), util, models, kit (bouwstenen voor de werelden), bolt (Bolt met al zijn hoofden, voeten, rugzakken en huisdieren), robots (de tien vrienden), levels (50 puzzels en de oplosser), world (een wereld opbouwen), data (vrienden, klusjes, weetjes), state (voortgang, besturing), board (het puzzelbord), common, minis, w01 tot w10 (de tien werelden met hun attracties en minigames), audio, play (rondlopen), puzzle (programmeren), panels (kaarten), maker (puzzelmaker), draw (camera en hoofdlus).
- `w_<wereld>.jpg`: de foto's op de wereldkaart.
- Zeven talen: de Engelse teksten zijn de sleutels in `lang.js`.
- 10 werelden, 50 puzzels (150 sterren), 30 klusjes, 240 gouden moertjes, 10 gouden tandwielen, 41 weetjes, 11 minigames, 6 eigen puzzels.
- Beeldkwaliteit: Snel, Mooi, Best of Auto (past zich vanzelf aan het toestel aan).
- Testen: `?debug=1` toont snelheid en aantal driehoeken, `?app=1` toont de app-versie met het slot, `?lang=fr` kiest een taal.

## Gratis en betalend

- Gratis: 3 werelden (Junkyard Jungle, Candy Factory, Frozen Fridge) met 15 puzzels en 9 klusjes, de werkplaats en de puzzelmaker.
- Eenmalige aankoop (niet-verbruikbaar, `be.agvit.robowobble.allworlds`, €2,99): Pinball Palace, Robot Disco, Toy Shop Tower, Clock Tower, Lava-Lamp Lagoon, Rocket Garage en Robo Rally (35 puzzels en 21 klusjes).
- In betalende werelden kan je 30 seconden rondkijken, daarna komt het ontgrendelscherm.
- Knop **Restore purchase** en een beoordelingscode voor de reviewers: **58204617** (knop 🔑 Code in het ontgrendelscherm).
- Op leerpret.be is alles gratis.

## Winkelteksten

In zeven talen in `store/winkelteksten.json` (naam, ondertitel, korte beschrijving, trefwoorden, promotekst, beschrijving en "wat is er nieuw").

**Review notes:** No account or login is needed. To unlock the paid worlds without buying, open the world map (🌍), tap "🤖 Unlock all worlds", then "🔑 Code" and enter 58204617. There is no online play and no chat.
