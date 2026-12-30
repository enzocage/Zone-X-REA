# Zone X • Orbit & Form 1.0

Lade [Zone-X-Orbit.html](https://github.com/enzocage/Zone-X-REA/releases/download/v1.0/Zone-X-Orbit.html) herunter und öffne die Datei im Browser. Das Spiel startet in „Form“. Es enthält acht Studien und zehn Orbit-Sektoren.

In **Form** wechselst du beim Betreten eines Punktes seine Farbe. Färbe alle Punkte rot und erreiche den Ring. In **Orbit** bringst du die Kerne einzeln zu freien Sockeln und erreichst anschließend das Portal.

| Taste | Aktion |
| --- | --- |
| Pfeile oder WASD | Bewegen |
| Leertaste | Warten |
| Z / H / R | Zurück / Hinweis / Neustart |
| L / V | Levelreihe und Level / Grafikstil |
| Q / E / C | Drehen / Zentrieren |
| T | Draufsicht |
| G | Galerie oder Hangar |
| I / Esc | Hilfe / Pause |

Ein Klick oder Tipp aufs Feld wählt eine Route. Ziehen dreht die Kamera. Das Mausrad oder zwei Finger ändern den Zoom. Begleiter und Mobiles sind rein dekorativ. Fortschritt und Einstellungen bleiben im lokalen Browserspeicher, soweit dieser verfügbar ist.

## Im Repository

Im Ordner `zone x gfx redesign` startet `python3 studio.py` den lokalen Server. Öffne [Orbit](http://127.0.0.1:3000/orbit.html) oder das [Studio](http://127.0.0.1:3000/?editor). „In Orbit spielen“ übergibt den aktuellen Entwurf.

Das Web-Bundle, die gepackten Assets und das Blood-WebAssembly-Modul sind enthalten. Für den Neubau im Unterordner `orbit` mit Node.js 24 nacheinander `npm ci`, `npm test` und `npm run build` ausführen. Die Einzeldatei entsteht in `dist/Zone-X-Orbit.html`.

## Produktion

[Blood](https://github.com/anomalyco/blood/tree/f3fc22cb0beab5bef698feaf274a7d472deb61af) und [Bloodshot](https://github.com/anomalyco/bloodshot/tree/6f0301833c1585fae0aad4f88861665c17743f13) sind in `tools/revisions.mjs` festgelegt. Für neue Assets den angegebenen Bloodshot-Stand mit der zugehörigen Toolchain einrichten und `BLOODSHOT_DIR` auf dessen Checkout setzen. Der native Build benötigt die Linux-Abhängigkeiten von Bloodshot und FFmpeg. Mit `npm run factory` entstehen die vier Serien in `dist/creator`. Für das WebAssembly-Modul sind `npm run blood` und eine eingerichtete Blood- und LLVM/Wasm-Toolchain erforderlich. `npm run sky` erzeugt die Himmelsbilder. Anschließend das Web-Bundle neu bauen.

Die [Creator-Dateien](https://github.com/enzocage/Zone-X-REA/releases/download/v1.0/Zone-X-Creator.zip) enthalten 54 GLBs, Materialkarten, HDR-Panorama, VFX-Atlanten, Vorschaubilder, Bloodshot-Quellen und Prüfberichte. Lizenzhinweise stehen unter `../assets/orbit` und in der HTML-Einzeldatei.
