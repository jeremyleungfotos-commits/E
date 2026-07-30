# Inhaltsmatrix 0.4.0

Statuswerte: **fertig** = im aktuellen Build spielbar; **teilweise** = funktionsfähig, aber noch nicht im langfristigen Endumfang; **geplant** = noch nicht implementiert.

## Blockregister

56 Definitionen einschliesslich Luft; 49 davon erscheinen als platzierbare Inventargegenstände. Vier weitere IDs bilden sichtbare junge und reife Feldfrüchte.

| Gruppe | Inhalte | Verhalten / Asset | Status |
| --- | --- | --- | --- |
| Weltbasis und Gelände | Luft, Grundstein, Dämmerschiefer, Nährerde, Sonnensode, Glutsand, Reiflehm, Tintenmoos, Aestrawasser, Bruchstein, Hellstein, Pulverschnee, Klareis, Blauerde, Dschungelrasen, Nachtbasalt, Ascheboden, Azurstrand | Kollision, Härte, Wasser, Biomoberflächen; prozedurale 64×64-Texturen | fertig |
| Vegetation und Holz | Glutstamm, Bernsteinlaub, Urwaldlaub, Urwaldstamm, Glutkaktus, Reifstamm, Reifnadeln, Schilfdach | Axtbonus, Transparenz, Baumarten, Bonusbeute | fertig |
| Landwirtschaft | Ackerland, junger/reifer Sonnenweizen, junge/reife Glutwurzel | Ackerhaue, Saat, transparentes Kreuzmodell, zeitbasiertes Wachstum, Ernte und Saatbeute | fertig |
| Adern und Kristalle | Prismader, Glutader, Lumenprisma, Kupferader, Eisenader, Goldader, Himmelsader, Kohlenstein | höhen- und biomabhängige Verteilung, eigene Beute | fertig |
| Gebaute Materialien | Runenquader, Glutdiele, Glaslicht, Aestralstahlblock, Hellsteinziegel, Dunkelziegel, Bernsteinsandstein, Moorziegel, Laternenstein, Feldwerkbank, Lagerfeuer, Feldesse, Archivstein, Sternenmosaik, Nachtglas, Kristallziegel, Pfadstein | Bauwerke, vier Fertigungskontexte, transparente und emissive Varianten | fertig |
| Blockzustände | feste ID, Kollision, Transparenz, Emission, Härte, Werkzeugklasse, Beute | zentral datengetrieben | teilweise; Ausrichtung und komplexe Zustände fehlen |

## Gegenstände

| Kategorie | Anzahl | Beispiele | Status |
| --- | ---: | --- | --- |
| platzierbare Blöcke | 49 | Oberflächen, Ackerland, Holz, Glas, Ziegel, Leuchtblöcke und Arbeitsstationen | fertig |
| Rohstoffe und Beute | 25 | Barren, Rohmetalle, Fasern, Leder, Wolle, Knochen, Gelee, Schuppen, Sonnenmünze | fertig |
| Nahrung | 14 | Sonnenbeere, Sonnenweizen, Glutwurzel, Feldbrot, Embereintopf, Flussfilet, Kristallapfel | fertig |
| Saat | 2 | Sonnenweizensaat und Glutwurzelsaat | fertig |
| Werkzeuge und Waffen | 27 | 5× Spitzhacke/Axt/Schaufel/Klinge/Ackerhaue sowie 2 Bögen | fertig |
| Rüstung | 12 | Wildleder-, Stahl- und Prismaset mit je 4 Slots | fertig |
| Gesamt | **129** | Inventarsuche, sechs Kategorien und individuelle 32×32-Icons | fertig |

## Fertigung

| Gruppe | Anzahl | Verhalten | Status |
| --- | ---: | --- | --- |
| Baumaterialien und Verarbeitung | 26 | Blöcke, alternative Holzverarbeitung, Werkbank, Lagerfeuer, Barren, Staub, Glas, Feldesse | fertig |
| Werkzeuge und Waffen | 27 | fünf Materialstufen mit Ackerhauen und zwei Fernkampfwaffen | fertig |
| Rüstung | 12 | vier Slots pro Materialset | fertig |
| Nahrung | 7 | verarbeitete Mahlzeiten | fertig |
| Saatgewinnung | 2 | Ernte in neue Saat aufteilen | fertig |
| Gesamt | **74** | Zutatenprüfung, Stationsprüfung, Verbrauch, Ausgabe, Kreativmodus | fertig |

## Welt

| Gruppe | Inhalte | Status |
| --- | --- | --- |
| Biome | Sonnenhain, Bernsteinweite, Reifschleier, Glutmoor, Smaragdwildnis, Kristallhochland, Aschenmark, Azurküste | fertig |
| Gelände | Hügel, Bergrücken, Senken, Küsten, Hochland, gefrorene Gewässer und natürliche Steinaufschlüsse | fertig |
| Untergrund | Höhlen und sieben Aderfamilien | fertig |
| Vegetation | drei Baumfamilien, Kakteen, Gras und Wildblumen | fertig |
| Landmarken | Sonnenhof, Sonnenweilersiedlung, Bernsteintempel, Dünenwacht, Reifwacht, Eiskuppel, Schilfhütte, Rankentempel, überwucherte Ruine, Sternwarte, Aschenbastion, Azurleuchtturm | fertig |
| Wetter | Biomnebel, Wolken, Tag/Nacht | teilweise; Niederschlag fehlt |
| weitere Reiche | Aschentiefe, Spiegelsaum | geplant |

## Kreaturen

| Kategorie | Kreaturen | KI / Beute | Status |
| --- | --- | --- | --- |
| friedlich | 13 Arten, darunter Mooshüpfer, Sonnenhorn, Wolkenalpaka, Gezeitenkrabbe, Glühfleder, Schneehase und Moorschwimmer | Wandern, Flucht, Land/Wasser/Flug, individuelle Beute | fertig |
| neutral | 9 Arten, darunter Dornkeiler, Reifrücken, Schmiedewächter, Wanderhändler, Aschenwolf, Sandläufer, Kristallkäfer und Steinwächter | friedlich bis provoziert, Handel, eigener Schaden und Beute | fertig |
| feindlich | 10 Arten, darunter Gloamling, Knochenwächter, Knallkappe, Aschengeist, Tiefenschleicher und Sturmrochen | Nahkampf, Fernkampf, Explosion, Flug, Wasser und Nachtregeln | fertig |
| Bosse | Unterwelt- und Endspielboss | – | geplant |

## Fortschritt und UI

| Gruppe | Inhalt | Status |
| --- | --- | --- |
| Expeditionen | 18 Ziele; davon 12 für den vollständigen ersten Spieltag | fertig |
| Hauptpfad | Boot, Hauptmenü, Welterstellung, Weltenliste, Einstellungen | fertig |
| Spiel-HUD | Biom/Struktur, Koordinaten, Tag, fünfstufiger Tagesplan, Ziel, Gesundheit, Hunger, Ausdauer, Rüstung, XP/Stufe, Gegenstandsname, Schnellleiste | fertig |
| Rucksack | Suche, sechs Filter, individuelle Itembilder, Ausrüstung, Vorräte, Stationsstatus, 3×3-Rezeptvorschau, Fertigung, Bestiarium | fertig |
| Handel | Wanderhändler, Sonnenmünzen und sieben Angebote mit XP | fertig |
| System | Pause, Tod, Respawn, Autosave, manuelles Speichern | fertig |
| Multiplayer | Serverliste, Lobby, Chat | geplant |

## Langfristige Zielwerte

Die langfristigen Ziele von mindestens 450 Blöcken, 250 Nicht-Block-Gegenständen, 50 Biomen, 60 Kreaturen, 25 Strukturgruppen, 600 Fertigungsvorgängen und 75 Herausforderungen sind noch nicht erreicht. Varianten werden nicht künstlich als getrennte Inhalte gezählt.
