# Waar deze stad vandaan komt

Deze stad is een ombouw van **[Ede in 3D](https://github.com/rolandsmeenk/ede-in-3d) van Roland Smeenk**, naar de vorm die de [Openworld Engine](https://github.com/jwhengeveld/openworld-engine) kan inlezen. Ede in 3D is op zijn beurt een aftakking van [slop-utrecht](https://github.com/bertt/slop-utrecht) van bertt, dat voortkomt uit [slop-newyork](https://github.com/mrdoob/slop-newyork) van mrdoob. De licentie van dat werk is MIT, © 2026 Mr.doob en © 2026 John Fewell. De volledige tekst staat in [LICENSE-ede-in-3d.txt](LICENSE-ede-in-3d.txt).

Dit is geen uitgave van Roland Smeenk. Zit er een fout in deze ombouw, meld die dan hier en niet daar.

## Wat uit Ede in 3D komt

- **144 nagebouwde gebouwen en monumenten**, waaronder de Oude Kerk, de molens Concordia en De Keetmolen, het raadhuis, Cultura, station Ede-Wageningen, de Westhal en de schoorstenen van ENKA, de kazernes, Huis Kernhem, de Gasfabriek, de Stingerbol, de Eder Kuil en Chico y Chica.
- **De bomenlijst** van de gemeente Ede en de provincie Gelderland, voor de plek en de soort van bomen.
- **De keuze van de plekken.** De teksten erbij zijn nieuw geschreven.

## Wat er aan de gebouwen is veranderd

- Ze zijn omgerekend naar de kaart en de hoogte van de engine en ingepakt in één bestand (`data/gebouwen.bin.gz`).
- Baksteen, pannen, metaal en glas worden door de engine getekend; 's avonds branden er lampen achter de ramen.
- De doorgangen onder het raadhuis en in de Sterkerij zijn echt uitgesneden. Je kunt eronderdoor.
- Botsmuren zijn uit de vormen zelf berekend. Poorten en open hallen blijven dus open.

## Wat niet is overgenomen

- Muurschilderingen, logo's en opschriften op gevels: daar gelden rechten van anderen op.
- Gevelkaarten die op foto's van Mapillary zijn gebaseerd (CC BY-SA 4.0).
- Gebouwen buiten het gebied van deze stad (3 bij 4 kilometer).

## Wat opnieuw is opgebouwd

Grond, water, alle andere huizen, hoogte, wegen, sporen, dienstregeling, borden en winkels komen uit open data, met de pijplijn van de Openworld Engine.

## Wat (nog) niet klopt

- Winkels komen uit OpenStreetMap en zijn niet ter plaatse gecontroleerd.
- Gevels van gewone huizen zijn ingevuld naar bouwjaar en soort, niet nagemeten.
- Kale bouwgrond bij het station ziet er erg licht uit.

## Opnieuw bouwen

`scripts/pijplijn.json` hoort in `game/steden/ede/` van de [engine](https://github.com/jwhengeveld/openworld-engine). Zet Ede in 3D in een map `bron` en maak een map `werk`. Dan, vanuit de map van de engine:

1. `server.mjs` toont de bron aan een browser, `export.cjs` leest daar de gebouwen uit.
2. `kies.py` kiest welke gebouwen meegaan en welke panden daarvoor plaatsmaken. Draai daarna de stadspijplijn van de engine.
3. `bomen.py` maakt de bomenlijst.
4. `omzetten.py` (met `doorgang.py`) schrijft `data/gebouwen.bin.gz`.

De scripts zijn voor deze ene ombouw geschreven. Ze staan hier zodat te volgen is wat er gebeurd is.

### Bestanden voor een nieuwe bouw

| Bestand in `scripts/` | Waar het hoort of wat het doet |
|---|---|
| `engine-2.6.3.patch` | kleine aanpassingen aan de engine en de bouwscripts die deze bouw gebruikte: `git apply` op versie 2.6.3 |
| `pijplijn.json` | `game/steden/ede/pijplijn.json` |
| `winkels.txt` | `tools/winkels/ede.txt`, uit OpenStreetMap (ODbL) |
| `bomen.json` | `tools/bomen/ede.json` |
| `inhoud.py` | schrijft teksten, plekken en opdrachten in `stad.json` en `taal/`; leest `wijken.json` en `racenamen.json` ernaast |

Wat nog nagevraagd moet worden staat in [open-vragen.json](open-vragen.json). Wie Ede goed kent is welkom om te helpen.
