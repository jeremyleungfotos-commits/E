# Changelog

## 0.4.0 – GitHub Pages Edition

- GitHub-Actions-Workflow für automatisches Testen, Bauen und Veröffentlichen auf GitHub Pages ergänzt
- relative Produktionspfade für Benutzerseiten und beliebig benannte Projektseiten geprüft
- `404.html` und `.nojekyll` werden beim Pages-Build automatisch erzeugt
- eigenständiger Befehl `npm run build:pages` ergänzt
- deutsche Klick-für-Klick-Anleitung für den GitHub-Webupload ergänzt
- Node.js-Mindestversion präzisiert und frische Installation über `npm ci` geprüft

## 0.4.0 – Harvest & Trade

- Boden-Spawn vollständig behoben: neue Welten verwenden eine absichtlich ungültige Startmarke; beim Laden werden Boden, Fuss- und Kopffreiheit geprüft und alte unsichere Positionen automatisch an einen sicheren Sonnenhain-Platz versetzt
- 56 Blockdefinitionen, 129 Gegenstände, 74 Rezepte, 32 Kreaturentypen und 12 Strukturarten
- prozedurales 32×32-Iconsystem für jeden registrierten Gegenstand; eigene Silhouetten für Blockwürfel, Spitzhacken, Äxte, Schaufeln, Klingen, Bögen, Ackerhauen, Rüstung, Saat, Nahrung und Materialien
- Inventar, Schnellleiste, Rezeptmuster und Bestiarium auf die neuen Pixelgrafiken umgestellt
- Sonnenweizen und Glutwurzel mit Saat, Ackerland, jungen/reifen Wachstumsstufen, Erntebeute und Kochrezepten
- fünf Ackerhauen-Stufen und Rechtsklick-Ackerbau integriert
- Sonnenweilersiedlung mit Häusern, Wegen und Feldern sowie Dünenwacht, Eiskuppel und überwucherte Ruine ergänzt
- Wanderhändler mit Sonnenmünzen, sieben Tauschangeboten und interaktivem Handelsfenster
- XP-Leiste und Levelsystem; Erfahrung aus Fertigung, Bergbau, Ernte, Kampf, Aufgaben und Handel
- vier auswählbare integrierte Grafikprofile: Klassisch, Weiches Licht, Lebendige Farben und Filmisch
- Kreaturenmodelle um Ohren, Schwänze, Schnauzen, Augen, Kiefer und Händlerausrüstung erweitert
- Lauf-, Arm-, Kopf-, Flügel-, Atem- und Aktionsschwung-Animationen verbessert
- Testsuite von 20 auf 28 Einzelprüfungen erweitert, darunter alle zwölf Strukturvorlagen, Saat/Wachstum, Handel, Erfahrung, Shader-Auswahl und Spawn-Sicherheitsverdrahtung

## 0.3.0 – First Light

- Referenzvideo als allgemeine Qualitäts- und Ablaufreferenz für einen verständlichen ersten Spieltag ausgewertet; keine Bild-, Ton- oder Spieldateien übernommen
- neue Welten beginnen gezielt in einem hellen, flachen Sonnenhain mit Bäumen in Sichtweite
- zusätzliche natürliche Steinaufschlüsse, dichtere Wiesen, hellere Instanzfarben und Standardsichtweite von vier Chunks
- Tagdauer auf rund 13 Minuten erhöht und Tages-, Nacht- und Lokalbeleuchtung neu abgestimmt
- vollständiger Tag-1-Pfad: Holz, Dielen, Werkbank, Holzhacke, Stein, Steinwerkzeug, Nahrung, Unterstand, Lagerfeuer und erster Morgen
- fünfstufige Checkliste im HUD und 18 fortlaufende Expeditionsziele
- Fortschritt merkt sich Handlungen, die vor dem zugehörigen Ziel ausgeführt wurden
- Feldwerkbank und Lagerfeuer als neue platzierbare, eigens texturierte Blöcke
- vier echte Fertigungskontexte: Feld, Werkbank, Lagerfeuer und Feldesse
- Rezeptansicht mit 3×3-Zutatenvorschau, Stationskennzeichnung und sinnvoller Sortierung
- am Lagerfeuer kochen, lokales warmes Licht erzeugen und nachts bis zum Morgen ruhen
- sichtbare Spielerhand auch ohne ausgerüsteten Gegenstand
- Zielblock-Kontur mit zunehmender Abbauintensität
- ausgewählter Gegenstand wird oberhalb der Schnellleiste benannt
- 51 Blockdefinitionen, 118 Gegenstände und 67 Rezepte
- Testsuite auf 20 Einzeltests erweitert, einschliesslich Startgebiet, Stationsregeln und rückwirkendem Tag-1-Fortschritt

## 0.2.0 – Expanded Expedition

- globale Beleuchtung, Himmel, Nebel und Standardbelichtung deutlich aufgehellt
- Helligkeitsregler von 75 bis 160 Prozent ergänzt
- Texturauflösung von 32×32 auf prozedurale 64×64-Materialien erhöht
- getrennte Ober-, Unter- und Seitentexturen für Oberflächen und Stämme
- acht statt vier Biome mit dichterem Gras, Wildblumen, Eis und neuen Baumtypen
- acht grosse biomabhängige Bauwerktypen mit geglättetem Baugrund
- 49 statt 18 Blockdefinitionen und 116 registrierte Gegenstände
- 63 Rezepte, fünf Werkzeugstufen, zwei Bögen und drei Rüstungssets
- Schaufelklasse, Fernkampfreichweite, Rüstungsslots und Schadensreduktion
- sichtbarer Gegenstand beziehungsweise sichtbares Werkzeug in der Ego-Perspektive
- 20 statt zwei Kreaturentypen mit acht Modell-/Verhaltensfamilien
- Wasser-, Flug-, Nahkampf-, Distanz-, neutrale und Explosions-KI
- Bestiarium, Inventarsuche, Inhaltsfilter und Ausrüstungsübersicht
- Bonusbeute von Oberflächen, Laub, Sand und Pflanzen
- elf Expeditionsziele einschliesslich Bauwerksentdeckung und Ausrüstungsfortschritt
- Standardsichtweite auf drei Chunks erhöht
- lokaler Produktionsserver gegen rohe und URL-codierte Pfad-Traversal-Versuche gehärtet
- Testsuite von 9 auf 17 Einzeltests erweitert

## 0.1.0 – Early Expedition

- eigenständige Emberwild-Identität und Aestra-Welt eingeführt
- prozedurale, seed-reproduzierbare Voxelwelt mit Chunk-Streaming
- vier Biome, Höhlen, Gewässer, Adern, Bäume und Schreine
- 17 selbst erzeugte Blockmaterialien
- Spielerphysik, Wasserbewegung, Kreativflug und zwei Perspektiven
- Abbau, Platzierung, Werkzeuge, Haltbarkeit, Partikel und Kampf
- Mooshüpfer und Gloamling mit eigener KI
- Inventar, Schnellleiste, sieben Rezepte und sechs Expeditionsziele
- Überlebenswerte, Tageszeit und synthetisiertes Audio
- vollständiger Hauptmenüpfad, Weltarchiv, Einstellungen und Barrierefreiheit
- versionierte Spielstände, Autosave und PWA-Grundgerüst
- neun automatisierte Kernsystemtests
