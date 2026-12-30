# Ede

Ede op ware grootte, van Kernhem tot het ENKA-terrein, met 144 nagebouwde gebouwen en monumenten uit Ede in 3D van Roland Smeenk, twee molens, het station en de Eder Kuil.

[![Speel deze stad](knop.svg)](https://jwhengeveld.github.io/openworld-engine/spel/?pakket=jwhengeveld/openworld-nl-ede)

Versie 1.0.1, 56 MB. Oorspronkelijke maker: [Roland Smeenk](https://github.com/rolandsmeenk). Dit is de stad voor de [Openworld Engine](https://github.com/jwhengeveld/openworld-engine).

## Met dank aan Roland Smeenk

De bekende gebouwen in deze stad zijn gemaakt door **[Roland Smeenk](https://github.com/rolandsmeenk)** voor zijn project **[Ede in 3D](https://github.com/rolandsmeenk/ede-in-3d)**. Deze repository is een ombouw daarvan, zodat je er in de Openworld Engine doorheen kunt lopen en rijden. Kijk vooral ook bij het origineel: daar zit nog veel meer in.

Ede in 3D is een aftakking van [slop-utrecht](https://github.com/bertt/slop-utrecht) van bertt, dat voortkomt uit [slop-newyork](https://github.com/mrdoob/slop-newyork) van mrdoob (MIT, © 2026 Mr.doob en © 2026 John Fewell). Wat is overgenomen en wat is veranderd staat in [docs/HERKOMST.md](docs/HERKOMST.md).

## Spelen

Klik op de knop, of open het spel, kies bij Instellingen "Steden, spellen en uitbreidingen beheren" en dan "Zelf toevoegen via GitHub". Vul `jwhengeveld/openworld-nl-ede` in.

Dit pakket bevat eigen code. Die draait in het spel bij de speler en kan alles wat het spel kan. De speler ziet dat voor het toevoegen en kan de code bij Instellingen uitzetten.

## Hoe dit met de engine werkt

Deze repository bevat alleen de stad. Het spel zelf, de Openworld Engine, staat ergens anders en verandert hier niet door.

In `pack.json` staat van elk bestand de grootte en een controlegetal (SHA-256). Het spel leest eerst die lijst en haalt daarna alleen op wat het nog niet heeft. Elk bestand wordt nagekeken en dan op het apparaat van de speler bewaard. Er zit geen server tussen: de bestanden komen rechtstreeks van hier.

Staat er in `pack.json` een hoger nummer bij `versie`, dan biedt het spel de nieuwe versie aan wie dit pakket al heeft. Alleen de bestanden die veranderd zijn worden opnieuw opgehaald.

`engineMin` (hier 2.4.1) is de laagste versie van de engine waarmee dit werkt. Een ouder spel weigert het pakket en zegt waarom.

Iedereen kan dit pakket toevoegen door in het spel `jwhengeveld/openworld-nl-ede` in te vullen. In de lijst van goedgekeurde steden en spellen, die het spel zelf laat zien, komt het pas als de maker van de engine het in `aanbod.json` van de engine zet.

Meer hierover: [het formaat van een pakket](https://github.com/jwhengeveld/openworld-engine/blob/main/docs/STADSPAKKET.md) en [het aanbod](https://github.com/jwhengeveld/openworld-engine/blob/main/docs/AANBOD.md).

## Voor de maker

1. Wijzig wat je wilt en hoog `versie` op in `pack.json` en `stad.json`.
2. Draai in de map van de engine `node tools/compileer.mjs uitgeven <deze map>` en daarna `node tools/compileer.mjs nakijken <deze map>`. Zonder de eerste stap kloppen de controlegetallen niet meer.
3. Push. Zet eenmalig GitHub Pages aan: Settings, Pages, Deploy from a branch, `main`, `/ (root)`. Het pakket staat dan op `https://jwhengeveld.github.io/openworld-nl-ede/`.
4. Zet eenmalig bij About (het tandwiel op de voorpagina van de repository) het onderwerp `openworld-stad`. Dan verschijnt het vanzelf in het spel in de lijst van anderen. Goedkeuring is niet nodig.

## Bronnen en licentie

- Nagebouwde gebouwen: Ede in 3D van Roland Smeenk (github.com/rolandsmeenk/ede-in-3d, MIT, © 2026 Mr.doob en © 2026 John Fewell)
- Gebouwvormen in dat project: © 3DBAG door tudelft3d en 3DGI (CC BY 4.0)
- BGT, BAG, AHN en luchtfoto: Kadaster, PDOK, Beeldmateriaal Nederland en Het Waterschapshuis
- Winkels, sporen, plekken en overige kaartgegevens: © OpenStreetMap-bijdragers (ODbL); dienstregeling: OVapi en Stichting OpenGeo
- Wijknamen en drukte: © CBS en Kadaster (CC BY 4.0)
- Bomen: bomenlijst gemeente Ede en provincie Gelderland, via Ede in 3D

- gegevens: zie bronvermelding
- code: zie LICENSE
- nagebouwde gebouwen (`data/gebouwen.bin.gz`): MIT, zie [docs/LICENSE-ede-in-3d.txt](docs/LICENSE-ede-in-3d.txt)
- beelden: zie LICENSE

Zie ook `LICENSE`. Kaartgegevens houden de licentie van hun bron.

---

## English

Ede at full scale, from Kernhem to the ENKA site, with 144 modelled buildings and monuments from Ede in 3D by Roland Smeenk, two windmills, the station and the Eder Kuil.

Version 1.0.1, 56 MB. Original maker: [Roland Smeenk](https://github.com/rolandsmeenk). This is the city for the [Openworld Engine](https://github.com/jwhengeveld/openworld-engine).

### Credits

The landmark buildings were made by **[Roland Smeenk](https://github.com/rolandsmeenk)** for **[Ede in 3D](https://github.com/rolandsmeenk/ede-in-3d)** (MIT, © 2026 Mr.doob and © 2026 John Fewell), a fork of [slop-utrecht](https://github.com/bertt/slop-utrecht) based on [slop-newyork](https://github.com/mrdoob/slop-newyork). This repository converts them for the Openworld Engine; it is not a release by Roland Smeenk. The models stay under the [MIT License](docs/LICENSE-ede-in-3d.txt).

### Playing

Use the button above, or open the game, go to Settings, "Manage cities, games and extensions", then "Add your own from GitHub" and enter `jwhengeveld/openworld-nl-ede`.

This package contains its own code. It runs in the player's game and can do everything the game can. The player is told before adding it and can switch it off.

### How this works with the engine

This repository holds only the city; the game itself, the Openworld Engine, lives elsewhere. `pack.json` lists every file with its size and SHA-256 checksum. The game reads that list first, downloads only what it does not have yet, checks each file and stores it on the player's device. A higher `version` (`versie`) is offered as an update. `engineMin` is the oldest engine version this works with.

More: [package format](https://github.com/jwhengeveld/openworld-engine/blob/main/docs/en/PACKAGES.md) and [the catalogue](https://github.com/jwhengeveld/openworld-engine/blob/main/docs/en/CATALOGUE.md).

### For the maker

1. Change what you like and raise `versie` in `pack.json`.
2. In the engine folder run `node tools/compileer.mjs uitgeven <this folder>` and then `node tools/compileer.mjs nakijken <this folder>`.
3. Push and switch on GitHub Pages once (branch `main`, `/ (root)`). The package is then at `https://jwhengeveld.github.io/openworld-nl-ede/`.
4. Add the topic `openworld-stad` to the repository, so it shows up in the game's list of others. No approval is needed.
