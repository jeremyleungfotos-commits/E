# Asset-Manifest

Alle visuellen und akustischen Inhalte dieses Builds wurden für Emberwild neu erzeugt. Es wurden keine Originaldateien, Screenshots, Resource Packs, Sounds oder Modelle anderer Spiele verwendet.

| Asset / Quelle | Zweck | Erstellungsart | Lizenzstatus |
| --- | --- | --- | --- |
| `public/embermark.svg` | App-Icon und Flammensignet | manuell als eigenständige SVG-Geometrie erstellt | projektintern erstellt |
| CSS-Wortmarke `EMBERWILD` | Hauptmenü-Logo | HTML/CSS, keine Bildvorlage | projektintern erstellt |
| 56 Blockmaterialien | Weltmaterialien | zur Laufzeit in `textures.ts` auf 64×64-Canvas generiert | projektintern erstellt |
| Ober-/Unter-/Seitentexturen | Grasflächen und Stämme | separate prozedurale Canvas-Varianten | projektintern erstellt |
| Blockvariationen | sichtbare Wiederholungsreduktion | Seed-abhängige Instanzfarbvariation | projektintern erstellt |
| 32 Kreaturenmodelle | Bestiarium | acht eigene blockgeometrische Modellfamilien mit individuellen Farben, Körperdetails und Animationen | projektintern erstellt |
| Handmodelle | gehaltene Blöcke, Werkzeuge, Bögen, Nahrung und Rüstung | laufzeitgenerierte Boxgeometrien | projektintern erstellt |
| Gras, Wildblumen und Feldfrüchte | Bodendetails | selbst erzeugte 16×16-Alpha-Texturen auf Kreuzflächen | projektintern erstellt |
| Sonne, Mond, Sterne, Wolken | Himmel | Three.js-Geometrien und eigene Laufzeitparameter | projektintern erstellt |
| Abbau-/Trefferpartikel | Feedback | prozedurale Würfelpartikel | projektintern erstellt |
| 129 Item-Icons | Inventar, Schnellleiste und Rezepte | zur Laufzeit in `itemIcons.ts` als individuelle 32×32-Pixelgrafiken erzeugt | projektintern erstellt |
| 32 Bestiarium-Icons | Kreaturenübersicht | zur Laufzeit aus Modellfamilie, Kategorie und eigener Farbpalette erzeugt | projektintern erstellt |
| Schritte, Abbau, Platzierung, Treffer | Soundeffekte | Web-Audio-Oszillatoren und gefiltertes Rauschen | zur Laufzeit eigenständig synthetisiert |
| Ambienttöne | Biomstimmung | prozedurale Tonfolgen aus eigenen Skalen | zur Laufzeit eigenständig synthetisiert |
| Schrift | UI | lokal vorhandene Systemschriften; keine Schriftdatei verteilt | Betriebssystemressource |

## Technische Regeln

- Blocktexturen nutzen 64×64; Vegetations- und Feldfruchtmasken nutzen 16×16; Gegenstands- und Kreaturenbilder nutzen 32×32.
- Pixelmuster, Erzadern, Runen, Holzlinien und Transparenz werden im Code erzeugt.
- Kein Laufzeitabruf externer Bild-, Audio- oder Fontdateien.
- Materialdateien und fremde KI-Ausgaben sind nicht Bestandteil des Builds.
