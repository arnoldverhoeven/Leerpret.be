# Planet Hop – de app

De app is dezelfde game als op https://leerpret.be/planet-hop. Alle spelcode staat in `../planet-hop/`. Wat je daar aanpast, komt in de website én in de app. Deze map pakt het spel in als app voor Android en iOS (Capacitor), net zoals `../wacky-isle/` dat doet voor Wacky Isle.

- App-id (Android en iOS): `be.agvit.planethop`
- Privacyverklaring: https://leerpret.be/planet-hop/privacy
- Samen spelen gebruikt het Supabase-project **Leerpret** (dezelfde spelersnamen als Wacky Isle: `wacky_naam_claim`, `wacky_naam_check`; Realtime-kanalen `planethop-XXXX`).
- Contact in de winkels: arnold.verhoeven@agv-it.be

## Bouwen

GitHub bouwt de app in de cloud (`.github/workflows/planet-hop.yml`).
- Bij elke push naar `planet-hop/` of `planet-hop-app/`: enkel bouwen en controleren.
- Nieuwe versie in de winkels: **GitHub → Actions → Planet Hop app → Run workflow**. Die zet de versie in Google Play (interne test, AAB ook op de tak `play-aab-planethop`) en TestFlight.

## Gratis en betalend

- Gratis: Cheese Moon, Jelly Planet en Fizz Planet (9 opdrachten), vliegen, ruimteschapen, kleerkast, piloten en samen spelen.
- Eenmalige aankoop (niet-verbruikbaar, `be.agvit.planethop.galaxy`, €2,99): Disco, Volcano, Ice Cream, Dino, Pirate Cove, Toy en Rainbow Planet (27 opdrachten).
- Knop **Restore purchase** en een beoordelingscode voor de reviewers: **58204617** (knop 🔑 Code in het ontgrendelscherm).
- Op leerpret.be/planet-hop is alles gratis.

## Winkelteksten

**Name (iOS en Play, max. 30):** Planet Hop: Educational Game
**Subtitle (iOS, max. 30):** Space math adventure for kids
**Short description (Play, max. 80):** Fly a rocket, explore 10 planets and learn math with silly space friends!
**Keywords (iOS):** kids,math,learning,space,rocket,planets,counting,times tables,clock,school,alien,adding
**Promotional text (iOS):** Blast off with Blip! Visit 10 wacky planets, help silly aliens with fun missions and learn adding, times tables, measuring and the clock along the way.

**Description:**
Blast off with Blip, the little green alien, in Planet Hop – an educational space game for kids!

• Fly your own rocket through a real 3D galaxy and land on 10 wacky planets.
• Walk around every planet and help the silly locals with missions: collect cheese for Moolinda the Moo-nicorn, bounce on Grandma Gloop's jelly trampolines, ride the toy train around Toy Planet, fire the pirate cannon on Pirate Cove and race across Rainbow Planet.
• Learn while you play: adding and subtracting, times tables, measuring distances in km and telling the time are part of every mission and of the fuel pump.
• Rescue lost space sheep, find secret golden stickers and climb from Space Cadet to Legend of the Galaxy.
• Unlock 8 pilots, buy funny hats and paint your rocket with the stars you earn.
• Play together with up to 4 friends using a 4-letter code. Player names are made from fixed words and there is no chat – only emojis and high fives.

Free: Cheese Moon, Jelly Planet and Fizz Planet with 9 missions. One purchase unlocks the whole galaxy: 7 more planets and 27 missions. No ads, no subscriptions.

**Review notes:** No account or login is needed. To unlock the paid planets without buying, land on a locked planet (for example Disco Planet), wait for the "Unlock" screen, tap "🔑 Code" and enter 58204617. Playing together uses a 4-letter code that players share themselves.
