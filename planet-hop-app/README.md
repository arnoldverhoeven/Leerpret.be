# Planet Hop – de app

Alle spelcode staat in `../george/planet-hop/`. Wat je daar aanpast, komt in de website én in de app. Deze map pakt het spel in als app voor Android en iOS (Capacitor), net zoals `../sub-squad-app/` dat doet voor Sub Squad.

- App-id (Android en iOS): `be.agvit.planethop`
- Privacyverklaring: https://leerpret.be/planet-hop/privacy
- Samen spelen gebruikt het Supabase-project **Leerpret** (dezelfde spelersnamen als de andere games; Realtime-kanalen `planethop-XXXX`).
- Contact in de winkels: arnold.verhoeven@agv-it.be

## Bouwen

GitHub bouwt de app in de cloud (`.github/workflows/planet-hop.yml`).
- Bij elke push naar `george/planet-hop/` of `planet-hop-app/`: enkel bouwen en controleren.
- Nieuwe versie in de winkels: **GitHub → Actions → Planet Hop app → Run workflow**. Die zet de AAB op de tak `play-aab-planethop` (om in Play Console te uploaden) en de iOS-versie in TestFlight.
- Iconen: het originele icoon komt overal volledig in beeld, niet ingezoomd.
- Het spel heeft WebGL 2 (OpenGL ES 3) nodig.

## Het spel in het kort

- Elke planeet is een echte bol: je kan er helemaal rond wandelen. De motor buigt een plat vlak rond de bol (`E.bd`, `bendP` in `engine.js`).
- Bestanden, in volgorde van laden: lang (vertalingen), i18n, engine (eigen 3D-motor), util, models, plants, world, sculpt (de zachte figuren, voorgerekend), chars (de 10 planeetvrienden), pilot (Blip, George en de andere piloten), data (vrienden, opdrachten, vragen, weetjes), critters (de 30 ruimtedieren), state (voortgang, besturing), common (raket, maanbuggy, kleine dingen), ground (de bol, het licht, de lucht), minis, space (de open ruimte), p_<planeet> (de 10 planeten met hun minispelletjes), audio, net en friends (samen spelen), play, panels (kaart, album, kleerkast, ontgrendelscherm), draw.
- Zeven talen: de Engelse teksten zijn de sleutels in `lang.js`.
- 10 planeten met samen 56 opdrachten, 23 minispelletjes (3 daarvan in de open ruimte), 30 ruimtedieren voor het album, 36 fotoplekken met een weetje, 15 ruimteschapen, 10 gouden stickers, 10 schatkisten en 9 piloten.
- De voortgang van oudere versies blijft bewaard (`planethop-v2`).
- Beeldkwaliteit: Snel, Mooi, Super of Auto (past zich vanzelf aan het toestel aan).
- Testen: `?debug=1` toont snelheid en aantal driehoeken, `?app=1` toont de app-versie met het slot, `?lang=fr` kiest een taal, `?w=pirate` start op een planeet (cheese, jelly, fizz, disco, volcano, icecream, dino, pirate, toy, rainbow).

## Gratis en betalend

- Gratis: Cheese Moon, Jelly Planet en Fizz Planet (15 opdrachten, 9 minispelletjes), de hele open ruimte, de raket, de maanbuggy, het album, de kleerkast en samen spelen.
- Eenmalige aankoop (niet-verbruikbaar, `be.agvit.planethop.galaxy`, €2,99): Disco, Volcano, Ice Cream, Dino, Pirate Cove, Toy en Rainbow Planet (41 opdrachten).
- Op betalende planeten kan je 30 seconden rondkijken, daarna komt het ontgrendelscherm.
- Knop **Restore purchase** en een beoordelingscode voor de reviewers: **58204617** (knop 🔑 Code in het ontgrendelscherm).

## Winkelteksten

In zeven talen in `store/winkelteksten.json` (naam, ondertitel, korte beschrijving, trefwoorden, promotekst, beschrijving en "wat is er nieuw").

**Review notes:** No account or login is needed. To unlock the paid planets without buying, open the star map (🗺️), tap "🌌 Unlock the whole galaxy", then "🔑 Code" and enter 58204617. Playing together uses a 4-letter code that players share themselves. There is no chat: players only see each other's generated name, character and emojis.
