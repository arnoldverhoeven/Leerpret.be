# Taco Team (eerder Taco Tijd) – de app

De app is dezelfde game als op https://leerpret.be/tacos. Alle spelcode staat in `../tacos/`: pas je daar iets aan, dan komt het in de website én in de app. Deze map pakt het spel in als app voor Android en iOS (Capacitor).

- App-id (Android en iOS): `be.agvit.tacotime`
- Privacyverklaring: https://leerpret.be/tacos/privacy
- Samen spelen gebruikt het Supabase-project **Leerpret** (tabel `taco_spelers`, functies `taco_naam_claim` en `taco_naam_check`, Realtime-kanalen `taco-XXXX`).
- Beelden voor de winkels staan in `store/`.

## Bouwen

Je hebt geen Mac nodig. GitHub bouwt de app in de cloud (`.github/workflows/taco-time.yml`):

- Bij elke push naar `tacos/` of `taco-time/` wordt de app enkel gebouwd en gecontroleerd.
- Wil je een nieuwe versie naar de winkels sturen, ga dan naar **GitHub → Actions → Taco Tijd app → Run workflow**. De workflow bouwt dan, ondertekent en zet de versie klaar in Google Play (interne test) en TestFlight.
- Het versienummer zet je in `package.json` (`"version"`). Het buildnummer telt vanzelf op.

## Eenmalig instellen

### GitHub-geheimen
Ga naar **Settings → Secrets and variables → Actions → New repository secret** en maak deze geheimen aan:

| Geheim | Waar haal je het |
|---|---|
| `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_PASSWORD`, `ANDROID_KEY_ALIAS` | Uit het zip-bestand met de Android-sleutel (`Taco-Time-GitHub-geheimen.txt`) |
| `ASC_KEY_ID`, `ASC_ISSUER_ID` | App Store Connect → Gebruikers en toegang → Integraties → App Store Connect API → sleutel met rol **Admin** |
| `ASC_KEY_P8` | De volledige inhoud van het gedownloade `AuthKey_XXXX.p8` (open met Kladblok, alles kopiëren) |
| `APPLE_TEAM_ID` | developer.apple.com → Account → Membership details |
| `PLAY_SERVICE_ACCOUNT_JSON` | Pas na de eerste release, voor automatisch uploaden. Maak in Google Cloud een serviceaccount met een JSON-sleutel en geef dat account in Play Console toegang tot de app. |

### Apple
1. Ga naar developer.apple.com → Identifiers → **+** → App ID `be.agvit.tacotime` met de naam Taco Tijd.
2. Ga naar App Store Connect → Apps → **+** → Nieuwe app: iOS, naam **Taco Tijd**, hoofdtaal Nederlands, bundle-ID `be.agvit.tacotime`, SKU `tacotime`.
3. Start de workflow. Na ongeveer 15 minuten staat de build in TestFlight.
4. Vul de winkelpagina in met de teksten hieronder en de beelden uit `store/iphone` en `store/ipad`. Kies daarna **Verstuur voor beoordeling**.

### Google Play
1. Ga naar Play Console → **App maken**: naam Taco Tijd, Nederlands, kies **Game** en **Gratis**.
2. Start de workflow en download het `.aab`-bestand onder *Artifacts*.
3. Zet de eerste versie zelf online: Testen → Interne test → Nieuwe release → upload het `.aab`-bestand en aanvaard **Play App Signing**.
4. Vul de winkelvermelding, de contentclassificatie, de doelgroep en de gegevensbeveiliging in (zie hieronder) en zet daarna een release in Productie.

## Betalen vanaf dag 3

Maandag en dinsdag zijn gratis. Woensdag tot vrijdag ontgrendel je met één eenmalige aankoop (in-app, niet-verbruikbaar):

- Product-ID (Apple en Google): `be.agvit.tacotime.volledig`
- Prijs: €2,99
- Tik op **Ontgrendel**: meteen het aankoopvenster van Apple of Google (geen extra ouderslot in het spel). Er is ook een knop **Aankoop herstellen**.
- **Ik heb een code**: met de beoordelingscode (zie de instructies voor de beoordelaars in Play Console en App Store Connect) wordt alles ontgrendeld zonder te betalen.
- Samen spelen blijft gratis. Op leerpret.be/tacos is alles gratis.
- Om geld te ontvangen moeten de *Overeenkomst voor betaalde apps* (Apple) en het *betalingsprofiel* (Google) in orde zijn.

## Winkelteksten (Engels, sinds 1.0.4 heet de app Taco Team)

**Naam:** Taco Team: Educational Game
**Ondertitel (iOS, max. 30):** Maths at the taco stand
**Promotietekst (iOS):** Grab leaves on the playground, make tacos and become the maths boss of the playground. Alone or with a friend!
**Korte beschrijving (Play, max. 80):** Grab money leaves, make tacos and practise maths with money at your taco stand!
**Trefwoorden (iOS):** maths,math,money,change,times tables,counting,adding,learning,kids,school,playground,taco,euro

**Beschrijving:**
Taco Team! There is a taco stand on the playground, and the autumn leaves are your money: yellow is €1, orange €2 and red €5.

• Grab as many leaves as you can before the bell rings, but watch out for the ball!
• Buy taco shells and open your stand.
• Make every taco exactly the way the customer wants it.
• Work out how much the customer has to pay: one taco costs €3.
• Give back the right change.

Play a whole school week, from Monday to the big taco party on Friday. Every day is different: rain, wind and a very hungry teacher.

Play together: challenge a friend with a 4-letter code. You grab leaves on the same playground and then race to sell the most tacos. Whoever has the most money wins!

In the dressing room you choose hair, clothes and super powers for nine kids.

Monday and Tuesday are free. One purchase unlocks the whole week.

Made in Belgium for children aged 6 to 10. No ads, no chat and no account needed.

**Wat is er nieuw (1.0.4):** Taco Tijd is now Taco Team! The game is fully in English, with clearer pictures of the ingredients and the extras for your stand.

## Antwoorden voor de formulieren

- **Categorie:** Onderwijs, met als tweede categorie Spellen → Educatief / Familie. Een plaats in de Kids-categorie van Apple kan ook, maar Apple beoordeelt die strenger. Begin daarom eerst zonder.
- **Leeftijd:** Apple 4+, PEGI 3. Er is geen geweld en geen gebruikerscontent: spelersnamen komen uit een vaste woordenlijst.
- **Doelgroep (Play):** 6–8 en 9–12 jaar. Het spel volgt het Families-beleid: geen reclame, geen analysediensten en geen links naar buiten.
- **Gegevensbeveiliging (Play):** het spel verzamelt alleen een gebruikers-ID (de spelersnaam met het ID erbij). Dat is optioneel, enkel voor Samen spelen, en dient alleen voor de werking van de app. Er wordt niets gedeeld met anderen. Alles is versleuteld onderweg en verwijderen kan op aanvraag.
- **App-privacy (Apple):** Identificatoren → Gebruikers-ID, alleen voor de werking van de app, niet gekoppeld aan identiteit en geen tracking.
- **Inloggegevens voor de beoordelaar:** niet nodig. Vermeld wel: "Samen spelen: tik op Nieuw spel op twee toestellen en typ op het tweede toestel de code in."
