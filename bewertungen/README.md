# Bewertungen aus der App

Hier liegen Exporte aus Mimir (Tab „Gemerkt“ → „Bewertungen kopieren“).
Der Fakten-Nachtlauf liest die **neueste** Datei und stellt das nächste Paket darauf ab.

So legst du einen Export ab (geht auch am Handy):
1. In Mimir auf „Bewertungen kopieren“ tippen.
2. Auf GitHub im Repo den Ordner `bewertungen` öffnen → **Add file** → **Create new file**.
3. Dateiname: `JJJJ-MM-TT.json` (z. B. `2026-12-03.json`), Text einfügen.
4. **Commit changes** → „Commit directly to the main branch“ → bestätigen.

Die Datei enthält pro Fakt: Bewertung (`vote`), gemerkt (`saved`), Sekunden auf dem Bildschirm (`seconds`),
wie oft gesehen (`views`) und ob der ganze Text geöffnet wurde (`more`). Keine persönlichen Daten.
