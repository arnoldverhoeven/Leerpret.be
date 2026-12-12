# Wacky Isle – de app

De app is dezelfde game als op https://leerpret.be/wacky. Alle spelcode staat in `../wacky/`. Wat je daar aanpast, komt in de website én in de app. Deze map pakt het spel in als app voor Android en iOS (Capacitor), net zoals `../taco-time/` dat doet voor Taco Tijd.

- App-id (Android en iOS): `be.agvit.wackyisle`
- Privacyverklaring: https://leerpret.be/wacky/privacy
- Samen spelen gebruikt het Supabase-project **Leerpret** (tabel `wacky_spelers`, functies `wacky_naam_claim` en `wacky_naam_check`, Realtime-kanalen `wacky-XXXX`).
- Contact in de winkels: arnold.verhoeven@agv-it.be

## Bouwen

GitHub bouwt de app in de cloud (`.github/workflows/wacky-isle.yml`). Je hebt geen Mac nodig.

- Bij elke push naar `wacky/` of `wacky-isle/` wordt de app enkel gebouwd en gecontroleerd.
- Voor een nieuwe versie in de winkels: **GitHub → Actions → Wacky Isle app → Run workflow**. De workflow bouwt, ondertekent en zet de versie klaar in Google Play (interne test) en TestFlight.
- Het versienummer staat in `package.json` (`"version"`). Het buildnummer telt vanzelf op.

## Eenmalig instellen

De workflow gebruikt dezelfde GitHub-geheimen als Taco Tijd (`TACO_TIME_SECRETS` of de losse Android-geheimen, `ASC_KEY_ID`, `ASC_ISSUER_ID`, `APPLE_TEAM_ID`). Daar hoef je niets nieuws voor aan te maken. De Android-uploadsleutel van Taco Tijd mag je ook voor deze app gebruiken; Google ondertekent de app zelf met Play App Signing.

### Apple
1. developer.apple.com → Identifiers → **+** → App ID `be.agvit.wackyisle`, naam Wacky Isle.
2. App Store Connect → Apps → **+** → Nieuwe app: iOS, naam **Wacky Isle**, hoofdtaal **Engels (VS)**, bundle-ID `be.agvit.wackyisle`, SKU `wackyisle`. Voeg Nederlands (België) toe als tweede taal.
3. In-app-aankopen → **+** → Niet-verbruikbaar, product-ID `be.agvit.wackyisle.volledig`, prijs €2,99.
4. Start de workflow. Na ongeveer 15 minuten staat de build in TestFlight.
5. Vul de winkelpagina in met de teksten hieronder. Kies daarna **Verstuur voor beoordeling**.

### Google Play
1. Play Console → **App maken**: naam Wacky Isle, Engels (VS), **Game**, **Gratis**.
2. Start de workflow en download het `.aab`-bestand onder *Artifacts* (of van de tak `play-aab-wacky`).
3. Zet de eerste versie zelf online: Testen → Interne test → Nieuwe release → upload het `.aab`-bestand.
4. Producten beheren → In-app-producten → `be.agvit.wackyisle.volledig`, €2,99.
5. Vul de winkelvermelding, de contentclassificatie, de doelgroep (5–8 en 9–12 jaar), de gegevensbeveiliging en de privacy-URL in en zet daarna een release in Productie.

## Gratis en betalend

- Gratis: Coconut Cove, Mushroom Hollow en Bubblegum Bay (16 dieren), dagopdrachten, stickers, schatkisten en samen spelen.
- Eenmalige aankoop (niet-verbruikbaar, `be.agvit.wackyisle.volledig`, €2,99): de 5 grote werelden (Jungle Jamboree, Frostbite Fjord, Sizzle Safari, Dino Volcano, Rainbow Cloud Kingdom) met 25 extra dieren.
- Er is een knop **Aankoop herstellen** en een beoordelingscode voor de reviewers (zie `PRODUCT` en de code-check in `../wacky/game.js`).
- Op leerpret.be/wacky is alles gratis.

## Winkelteksten

**Name:** Wacky Isle
**Subtitle (iOS, max. 30):** Mix critters, learn & explore
**Short description (Play, max. 80):** Hatch and mix wacky critters, solve fun quizzes and explore 8 crazy islands!
**Keywords (iOS):** kids,learning,math,animals,clock,time,zoo,critters,mix,island,educational,school

**Description:**
Welcome to Wacky Isle! Hatch eggs, mix animals into hilarious new critters and dress them up with silly hats, glasses and capes.

• Hatch surprise eggs: a crocodile, a capybara with a mandarin on its head, a dragon…
• Mix any body with any head in the Mix Machine. Over 1,600 wacky combinations!
• Learn while you play: count your shells to buy eggs, read the clock tower, compare animals on the scale and discover real animal facts in the Fact Tree.
• Solve number patterns to open treasure chests.
• Daily quests, 17 stickers and a collection book to fill.
• 8 worlds with their own shape and style: from Mushroom Hollow to a floating Rainbow Cloud Kingdom.
• Play together with friends: walk around one island, wave, give gifts and trade critters. Player names are made from fixed words, there is no chat.

No ads. No tracking. The first 3 worlds are free; one purchase unlocks the 5 big worlds.

**Nederlands (kort):** Laat eitjes uitkomen, meng dieren tot gekke beestjes en leer ondertussen rekenen, klok lezen en weetjes over dieren. 8 eilanden, dagopdrachten, schatkisten en samen spelen met vrienden. Geen reclame, geen tracking.

**Categorie:** Educatief (iOS: Onderwijs + Games/Familie; Play: Game → Educatief). **Leeftijd:** 4+ (iOS) / PEGI 3.
