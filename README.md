# Mimir

Überraschende Fakten statt Doomscrolling. Mimir funktioniert wie Reels, nur mit Fakten:
Ab v5 ist Mimir ein Bild-Feed: Hat ein Fakt ein Feld `w` (Wikipedia-Artikel, z. B. `en:Pando (tree)`),
zeigt die App dessen frei lizenziertes Titelbild über den ganzen Bildschirm (Querformat ganz, mit unscharfem
Hintergrund). Oben steht die kurze Frage (`qs`), unten erscheint nach der Lesezeit von selbst die Pointe (`ps`, `ss`).
Fotos werden im Service Worker zwischengespeichert. Ohne `w` zeigt die App die bisherige Grafik.
Etwa jede 4. Karte ist ein Rätsel.

Jede Karte beginnt mit einer Frage. Je nach Kartenformat (Feld `k` im Fakt) tippst du sie an,
wählst eine Antwort (Entweder-oder, Mythos oder Fakt, Zeitstrahl) oder schätzt mit dem Schieberegler.
Danach kommt die Auflösung mit Animation. Nach der Auflösung: rechts wischen = gefällt,
links = gefällt nicht. Nach oben wischen = nächster Fakt, Stern = als Icebreaker merken,
auf die Auflösung tippen = ganzen Text lesen. Etwa jede 15. Karte ist eine seltene Karte mit Goldrahmen.

Reihenfolge (ab v4): Ungesehenes zuerst, neueste Pakete zuerst. Davon wählt Mimir ca. 70 % nach
deinem Geschmack pro Thema (gut, gemerkt und „mehr“ zählen dafür, nö dagegen) und 30 % rein zufällig.

**App öffnen:** https://semihpusuc.github.io/mimir/

## Aus welchen Dateien die App besteht

| Datei | Was sie macht |
|---|---|
| `index.html` | Die ganze App: Aufbau (HTML), Design (CSS) und Logik (JavaScript) samt Fakten |
| `manifest.webmanifest` | Die „Visitenkarte“ der App: Name, Icons, Farben, Vollbild. Damit bietet Android „Installieren“ an |
| `sw.js` | Der Service Worker: speichert die App auf dem Handy, damit sie auch offline startet |
| `icons/` | Das App-Icon in allen Größen, die Android, iPhone und Browser brauchen |

## Wie eine Änderung live geht

1. Dateien ändern
2. Commit (ein gespeicherter Versionsstand mit Beschreibung)
3. Push zu GitHub
4. GitHub Pages veröffentlicht die neue Version nach etwa einer Minute automatisch

Wichtig: Bei jeder neuen Version in `sw.js` die Nummer in `CACHE` erhöhen,
sonst zeigt das Handy noch eine Weile die alte, gespeicherte Version.

## Daten

Bewertungen und gemerkte Fakten bleiben nur auf dem Handy (im Browser-Speicher).
Die App zählt außerdem mit, wie lange ein Fakt auf dem Bildschirm war und ob der ganze Text
geöffnet wurde. Für neue, passendere Fakten: im Tab „Gemerkt“ auf „Bewertungen kopieren“ tippen
und den Text im Chat mit Claude einfügen.
