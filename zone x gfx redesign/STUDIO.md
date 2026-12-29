# Zone X Level-Studio

Im Ordner `zone x gfx redesign` startet `python3 studio.py` den lokalen Editor auf Port 3000. Die Konsole zeigt die Adresse mit `/?editor` für den Direkteinstieg. Alternativ öffnet **Level-Editor** im Spiel dieselbe Oberfläche. Mit `--port 3030` lässt sich ein anderer Port wählen.

## Spielen auf dem Cloud-Desktop

Wähle im Cloud-Desktop den geöffneten Chromium-Tab **Zone X** und klicke auf **START MISSION**. Mit den Pfeiltasten oder WASD bewegst du die Spielfigur, mit der Leertaste führst du Aktionen aus. F schaltet die Vollbildansicht um.

Der Spielserver lauscht standardmäßig ausschließlich auf der lokalen Schnittstelle der Cloud-Maschine. Nach einem vollständigen Neustart startest du ihn bei Bedarf im Terminal des Cloud-Desktops erneut.

```sh
cd '/workspace/Zone-X-REA/zone x gfx redesign'
python3 studio.py
```

Der Hauptpfad öffnet das Spiel. Im selben Cloud-Browser erreichst du das Studio über **Level-Editor**. Fehlt WebGL, nutzt das Spiel automatisch **Klassik 2D**. Die Spielregeln der Echtzeit-Engine, der Editor und das Speichern bleiben verfügbar.

Für einen privaten Link auf einem anderen Gerät muss der Eigentümer in **Edit Environment → HTTP Previews** den Port 3000 hinzufügen, mit Enter bestätigen und **Apply → Apply to this chat** wählen. Erst wenn die authentifizierte Vorschau verfügbar ist, den Server mit `python3 studio.py --preview-host HOSTNAME` starten. Dabei steht `HOSTNAME` für den exakten Hostnamen der von der Cloud vergebenen Vorschauadresse, ohne Protokoll und Pfad. Diese Option bindet den Server an alle Netzwerkschnittstellen. Verwende sie ausschließlich hinter dem geschützten Cloud-Zugang. Die Anmeldung übernimmt die Cloud.

## Spielen ohne Server

Mit `python3 build_bundle.py --standalone Zone-X.html` erstellst du eine einzelne HTML-Datei mit Spiel, Grafik, Editor, Generator und Solver. Speichere sie auf deinem Gerät und öffne sie im Browser. Vom Titelbild aus starten die Leertaste oder **START MISSION** das Spiel. Über **Level-Editor** gelangst du zu den Vorschlägen.

Die Datei enthält keine persönlichen Spielstände. Der Browserspeicher für lokale Dateien hängt vom Browser ab. Nutze **↓ JSON** und **↑ JSON laden**, um Level dauerhaft zu sichern und in das Cloud-Studio zu übernehmen. Das Speichern ins Repository ist nur mit dem Studio-Server verfügbar.

## Ein Level entwickeln

1. **Spielstärke** beeinflusst Verzweigungen, Umwege, Laserzahl und die Auswahl unter den gelösten Entwürfen. **Komplexität** schaltet weitere Komponenten für die Generierung frei. Unter **Werkzeuge im Level** kannst du einzelne Gruppen abwählen. Die Zeichenpalette bleibt vollständig verfügbar.
2. **Breite** und **Höhe** legen die nächste Karte fest. Du kannst zwischen 13 × 9 und 62 × 32 Feldern wählen. Kleinere Karten haben im festen Speicher der 3D-Engine einen unzugänglichen Rand. Ein Kernpaar besteht aus einem Kern und einem Container.
3. **Vorschläge generieren** untersucht 6 bis 48 Entwürfe. Der Seed bestimmt zusammen mit den Reglern die Zufallsfolge. Der Pfeil neben dem Seed wählt einen neuen Wert. Klicke auf eine der bis zu drei geprüften Karten. Für Warp-Paare und alle Gefahren zugleich benötigen kleine Karten mitunter mehr Platz.
4. Bearbeite die Karte mit Stift, Linie, Rechteck oder Füllwerkzeug. Rechtsklick radiert. Mit Strg+Z und Strg+Y kannst du Schritte zurücknehmen und wiederholen. Um Start und Ziel zu verschieben, wähle ihr Symbol und klicke auf ein freies Feld. Neue Warp-Pads verbinden sich in Leserichtung zu einem Ring.
5. **Prüfen & lösen** sucht nach einer Route. Du kannst sie abspielen, einzelne Züge anwählen oder den Weg einblenden. **2D-Test** verwendet dieselben Regeln. Pfeiltasten bewegen, die Leertaste wartet. **3D spielen** (ohne WebGL **Spielen**) schreibt das Level in den ausgewählten lokalen Slot und startet die Spiel-Engine.

## Was der Solver nachweist

Die lokale Bestensuche bewertet Wege anhand der noch nötigen Transporte und vorberechneter Distanzen zu den Zielen. Sie verfolgt Position, Inventar, verbrauchte Bausteine und Laserphase. Ein Spieler kann einen Kern tragen. Jeder Container nimmt genau einen Kern auf. Nach der letzten Lieferung führt der Weg zum Ausgang. Jede generierte Lösung wird vor der Anzeige im 2D-Modell durchgespielt.

Schlüssel und Matten werden je einmal verbraucht, der Spaten bleibt. Lasertüren schalten nach einem oder zwei Zügen. Droiden sind feste Hindernisse, Bonusobjekte passierbar. Die Echtzeit-Engine hat in beiden Grafikmodi andere Zeit-, Gegner- und Inventarregeln. Eine Lösung des 2D-Tests garantiert weder einen Sieg in der Echtzeit-Engine noch den kürzesten Weg. Bei Erreichen des Suchlimits bleibt die Lösbarkeit offen.

## Speichern

- Die fünf Slots liegen im Browserspeicher des aktuellen Ursprungs. **JSON** exportiert eine eigenständige Datei mit Leveldaten und bei generierten Karten den Einstellungen. **JSON laden** prüft Dateien bis 256 KiB vor der Übernahme.
- **Ins Repo speichern** legt unter `zone x gfx redesign/levels/` eine neue JSON-Datei an. **Automatisch ins Repo** speichert nach 1,5 Sekunden ohne weitere Bearbeitung. Jede Speicherung hat einen eigenen Dateinamen. Git-Commit und Push bleiben manuell.
- Der Server akzeptiert beim lokalen Start Schreibzugriffe vom eigenen Browserursprung auf 127.0.0.1 oder localhost. Im Vorschaumodus akzeptiert er zusätzlich den konfigurierten HTTPS-Ursprung. Gespeicherte Level sind über die Vorschau nicht abrufbar. Beim direkten Öffnen der HTML-Datei und bei rein statischem Hosting bleibt der JSON-Export verfügbar.

## Entwicklung

Nach Änderungen an den JS-Modulen mit `python3 build_bundle.py` das eingecheckte Bundle neu erzeugen. Der Browser verwendet für die Suche einen Modul-Worker. Die Einzeldatei enthält einen eingebetteten Worker. Beim direkten Öffnen der normalen `index.html` läuft die Suche im Hauptthread. Generator und Solver laufen ohne API-Schlüssel.

Mit Node.js 24, Python 3.12, Playwright und Chromium im gleichen Ordner testen.

```sh
node --check src/bundle/zonex_gfx_redesign.bundle.js
node --test tests/puzzle.test.mjs
python3 -B -m unittest discover -s tests -v
```

Der Browsertest verwendet einen temporären Speicherordner und einen eigenen freien Port.
