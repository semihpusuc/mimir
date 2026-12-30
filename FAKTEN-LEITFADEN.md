# Fakten-Leitfaden für Mimir

Diese Datei steuert den **Fakten-Nachtlauf**: Claude arbeitet nachts allein, findet neue Fakten,
prüft sie und legt sie als Pull Request vor. Semih prüft morgens und merged.
Änderungen an Geschmack und Regeln gehören hierher, nicht in den Prompt der geplanten Aufgabe.

---

## 1. Was einen Mimir-Fakt ausmacht

**Die Pointe hat Vorrang vor allem anderen.** Themen sind zweitrangig.

Ein Fakt ist gut, wenn:
- er beim Gegenüber ein **„Echt jetzt?“** auslöst,
- sich **in einem Satz erzählen** lässt,
- eine **Neugierlücke** hat: Die Frage macht neugierig, die Auflösung überrascht,
- Semih ihn **ungefragt beim Abendessen erzählen** würde.

Was gut funktioniert hat:
- **Perspektivwechsel:** Kleopatra lebte näher an der Mondlandung als am Bau der Cheops-Pyramide.
- **Ironie:** Der Erfinder des Basketballs ist der einzige Kansas-Trainer mit negativer Bilanz.
- **Alltägliches mit absurder Herkunft:** Die erste Webcam filmte eine Kaffeekanne.
- **Ungewöhnliche Systeme:** Die Schweiz hat keinen Regierungschef, sondern sieben.
- **Zahlen, die das Weltbild verschieben:** 96 % von Buffetts Vermögen entstanden nach seinem 65. Geburtstag.
- **Orte und Dinge, die man kaum glaubt**, auch mit starkem Bild: z. B. eine 200 km lange Steilküste,
  an der flache Wüste senkrecht ins Meer abbricht (Bunda Cliffs).

Was nicht funktioniert hat:
- **Nette Anekdote ohne Aha:** PIN hat vier Stellen wegen der Frau des Erfinders; Börse unter einem Baum gegründet.
- **Bekannte Meilensteine:** ELIZA, AlphaGo Zug 37, Clarke-Orbit. Wer sich für ein Thema interessiert, kennt sie schon.
- Alles, dessen Pointe erst erklärt werden muss.

**Themen:** Bisher Technik, AI, Politik, Geschichte, Sci-Fi, Basketball, Geld, Invest. Das sind nur Startimpulse.
Neue Themen sind ausdrücklich erlaubt (z. B. Natur, Weltraum, Körper, Sprache, Essen, Orte), wenn sie
bessere Pointen liefern. Neues Thema = neuer Eintrag in `TOPICS` in `index.html` mit einer eigenen,
gut unterscheidbaren Farbe (#rrggbb, hell genug auf dunklem Grund). Lieber wenige starke Themen als viele schwache.

**Politik:** nur überprüfbare Fakten über Systeme, Geschichte und Kurioses, keine Meinungen und
keine Bewertung von Parteien oder Personen.

## 2. Aufbau eines Fakts

Neue Fakten kommen in `index.html` in das Array `NEW_FACTS`, direkt **oberhalb** der Zeile mit
`NACHTLAUF-MARKER` (mit Komma nach dem vorigen Eintrag). Beispiel:

```js
 {
  "id": "natur-301",
  "topic": "Natur",
  "q": "Was passiert, wenn man in Australien zu weit nach Süden fährt?",
  "a": "Die Wüste hört einfach auf: 200 km lang bricht sie bis zu 120 m senkrecht ins Meer ab.",
  "k": {"t":"schaetzen","val":200,"min":0,"max":1000,"step":10,"curve":1,"unit":"km"},
  "hook": "In Australien endet eine flache Wüste 200 km lang an einer senkrechten Steilküste.",
  "body": "Die Bunda Cliffs ... (2–4 Sätze Hintergrund, 120–700 Zeichen)",
  "ice": "Ein Satz, wie man es im Gespräch erzählt.",
  "src": ["Titel der Quelle", "https://..."],
  "art": { "t": "bignum", "big": "200", "unit": "km", "cap": "Bunda Cliffs · Südaustralien", "sub": "bis 120 m hoch" },
  "v": 3
 },
```

| Feld | Inhalt |
|---|---|
| `id` | `<thema>-<nummer>`, eindeutig. Nummern ab 301 für Paket 3, ab 401 für Paket 4 usw. |
| `topic` | Muss in `TOPICS` stehen |
| `q` | **Neugier-Frage oder Anreißer.** Pflicht für jeden Fakt. Verrät die Pointe nicht. Max. 110 Zeichen |
| `a` | **Auflösung** in einem Satz, die Pointe. Pflicht. Max. 140 Zeichen. Möglichst mit der knappen Pointe beginnen („Haie. Sie schwimmen …“): Die App hebt alles bis zum ersten Punkt groß hervor |
| `k` | **Kartenformat**, optional. Siehe unten. Fehlt `k`, ist es eine normale Frage-Karte (Tippen löst auf) |
| `hook` | Der Fakt als Aussage (für Listen). Max. 140 Zeichen |
| `body` | Hintergrund, 120–700 Zeichen, mit konkreten Zahlen, Namen, Jahren |
| `ice` | Wie man es erzählt, ein lockerer Satz |
| `src` | `["Titel", "https://…"]`, die beste, seriöseste Quelle |
| `art` | Grafik-Vorlage, siehe unten |
| `v` | Paketnummer: 3 für das erste Nachtlauf-Paket, danach jeweils +1 pro neuem Branch |
| `qs`, `ps`, `ss` | Kurztexte für den Bild-Feed, Pflicht. Siehe Abschnitt „Bild-Feed“ unten |
| `w`, `wf` | Foto aus Wikipedia, optional. Siehe Abschnitt „Bild-Feed“ unten |

**Grafik-Vorlagen** (`art.t`):
- `bignum`: `big` (kurz!), `unit`, `cap`, `sub`. Für eine verblüffende Zahl.
- `timeline`: `items: [{ "y": Jahr, "label": "kurz" }, …]` (2–4 Punkte), `cap`. Für zeitliche Überraschungen.
- `bars`: `rows: [{ "label", "v": Zahl, "text", "hl": true }]` (2–3 Zeilen), `cap`. Für Vergleiche.
- `icon`: `icon`, `label`, `sub`. Icons: go, qr, crown, hand, chip, bug, bottle, flag, calendar,
  typewriter, globe, sushi, dog, star, robot, volcano, book, coin.
- `duo`: `a: {icon, label}`, `op` (z. B. „→“, „=“, „vs“), `b: {icon, label}`, `cap`.
Braucht ein Fakt ein neues Icon, darf es in `ICONS` ergänzt werden (einfaches SVG auf 100 × 100, nur Linien).

### Kartenformate (`k`)

Die App zeigt zuerst die Frage `q` und löst erst nach einer Interaktion mit `a` auf. Das Feld `k` legt fest,
**wie** man interagiert. Ohne `k` ist die Karte eine normale Frage-Karte (Tippen löst auf). Das ist völlig in Ordnung:
`k` nur setzen, wenn ein Format **wirklich passt**. Für **jeden neuen Fakt** prüft der Nachtlauf, ob eines passt.
Wenn `k` gesetzt ist, muss `q` zum Format passen; `a` bleibt die Auflösung. Ein Feld `rare` wird nie gesetzt,
seltene Karten wählt die App selbst.

**Entweder-oder** (`duell`): `q` stellt genau diese Wahl. Genau 2 Optionen, je max. 24 Zeichen, `right` = Index der richtigen.
Die richtige Option nicht immer an Position 0.
```json
"q": "Was gab es auf der Erde zuerst: Haie oder Bäume?",
"k": {"t":"duell","opts":["Bäume","Haie"],"right":1}
```

**Mythos oder Fakt** (`mythos`): `claim` ist eine Aussage (max. 120 Zeichen), die man glauben oder bezweifeln kann.
`q` ist **genau gleich** `claim`. `truth: false` nur, wenn `claim` ein verbreiteter Irrtum ist, den der Fakt widerlegt.
Etwa ein Drittel bis die Hälfte der Mythos-Karten mit `truth: false`. `a` beginnt dann am besten mit „Mythos.“ bzw. „Fakt.“.
```json
"q": "Bern ist die offizielle Hauptstadt der Schweiz.",
"a": "Mythos. Bern heißt offiziell nur „Bundesstadt“, die Verfassung von 1999 erwähnt die Stadt gar nicht mehr.",
"k": {"t":"mythos","claim":"Bern ist die offizielle Hauptstadt der Schweiz.","truth":false}
```

**Schätzen** (`schaetzen`, Schieberegler): `val` ist die **exakte Zahl aus `body`** (keine gerundeten Werte erfinden;
steht dort „rund 3.800“, ist `val` 3800). `min < val < max` oder `val = min`. Den Bereich so wählen, dass falsche Intuitionen
Platz haben (was Leute spontan schätzen würden, liegt gut im Bereich) und `val` nicht verräterisch in der Mitte oder am Rand liegt.
`step` so, dass `val` erreichbar ist (`(val - min)` durch `step` teilbar). `curve: 2`, wenn `val` im unteren Zehntel des Bereichs liegt,
sonst `1`. `unit` kurz (max. 12 Zeichen). Nur echte, schätzbare Zahlen, keine Jahreszahlen (dafür Zeitstrahl).
```json
"q": "Wie viele Dreier traf Shaquille O’Neal in 19 NBA-Saisons?",
"k": {"t":"schaetzen","val":1,"min":0,"max":300,"step":1,"curve":2,"unit":"Dreier"}
```

**Zeitstrahl** (`zeitstrahl`, „Was war früher?“): genau 2 Einträge mit verschiedenen, ganzzahligen Jahren, `label` max. 24 Zeichen.
Die überraschend frühere Sache nicht immer zuerst. Jahre exakt aus `body`/Quelle, v. Chr. als negative Zahl. `q` fragt „Was war früher …?“ o. Ä.
```json
"q": "Was wurde zuerst erfunden: das Faxgerät oder das Telefon?",
"k": {"t":"zeitstrahl","items":[{"label":"Telefon","y":1876},{"label":"Faxgerät","y":1843}]}
```

### Bild-Feed: Kurztexte (`qs`, `ps`, `ss`) und Foto (`w`, `wf`)

Im Bild-Feed füllt ein Foto den ganzen Bildschirm. Oben steht eine kurze Frage, nach der Auflösung unten
eine große Pointe und eine kurze Zeile. Vorbild ist `labs/bild.html`. **Jeder Fakt braucht `qs`, `ps` und `ss`**,
auch jeder neue Fakt aus einem Nachtlauf. Alles muss durch `body` und Quelle gedeckt sein.

| Feld | Inhalt |
|---|---|
| `qs` | Kurze Frage für oben, **max. 60 Zeichen**, in einem Blick lesbar. Verrät die Pointe nicht (`qs` darf `ps` nicht enthalten). Darf sich auf das Foto beziehen („diese Insel“, „dieser Pinguin“), aber **nur wenn `w` gesetzt ist** und das Foto genau das zeigt. Bei Mythos-Karten (`k.t = "mythos"`) ist `qs` die Aussage, **max. 70 Zeichen**, sinngleich mit `k.claim` |
| `ps` | Pointe, **max. 28 Zeichen**, wird sehr groß gezeigt („Eins.“, „Die Emus.“, „21 Stunden.“). Bei Mythos-Karten meist „Mythos.“ oder „Fakt.“ |
| `ss` | Eine kurze Zeile unter der Pointe, **max. 80 Zeichen**, die die Pointe verständlich macht |
| `w` | Optional: Titel eines Wikipedia-Artikels mit Sprachpräfix, z. B. `"en:Pando (tree)"` oder `"de:Fasaneninsel"`. Die App lädt dessen Titelbild (nur frei lizenzierte Bilder). Fehlt `w`, zeigt die App die Grafik aus `art` |
| `wf` | Optional, nur `"contain"`: wenn das Wichtige am Bildrand liegt und nicht abgeschnitten werden darf (Querformat wird ohnehin ganz gezeigt) |

Regeln für `w`:
- Das **Titelbild** (Lead-Bild) des Artikels muss ein **Foto genau des Gegenstands, Ortes oder Tieres aus der Pointe** sein.
  Keine Karten, Diagramme, Logos, Flaggen, Wappen, Gemälde von Personen, Screenshots.
- **Keine Fotos realer Personen als Motiv.** Bei Fakten über Menschen einen Artikel zu einem passenden Ort oder Gegenstand
  wählen (Stadion, Gebäude, Objekt) oder `w` weglassen.
- Titelbild prüfen: Artikel per Websuche finden, lesen und nach dem ersten Bild im Infobox-/Kopfbereich und seiner
  Bildunterschrift fragen. Englische Artikel haben meist bessere Titelbilder, deutsche sind erlaubt.
- Den **genauen Artikeltitel** verwenden, keine Weiterleitung (z. B. `en:ATM`, nicht `en:Automated teller machine`).
- **Im Zweifel `w` weglassen.** Passgenauigkeit geht vor Quote.

Beispiel (Mythos-Karte mit Foto):
```json
"qs": "Bern ist die offizielle Hauptstadt der Schweiz.",
"ps": "Mythos.",
"ss": "Bern heißt nur „Bundesstadt“. Die Verfassung von 1999 nennt es gar nicht.",
"w": "en:Old City (Bern)"
```
Beispiel (normale Karte, Frage bezieht sich aufs Foto):
```json
"qs": "Wie viele Lebewesen siehst du hier?",
"ps": "Eins.",
"ss": "47.000 Stämme, eine einzige Pappel mit gemeinsamer Wurzel.",
"w": "en:Pando (tree)"
```

**Zielverteilung** über alle Fakten: grob 35–50 % ohne `k`, der Rest verteilt auf die vier Formate, keines über 25 %.
`node tools/check-facts.mjs` zeigt am Ende die aktuelle Verteilung. Im Zweifel kein `k` setzen: Qualität vor Vollständigkeit.

## 3. Ablauf eines Nachtlaufs

1. **Branch wählen.** `git fetch origin`. Gibt es einen Branch `claude/fakten-*` mit Commits, die noch
   nicht in `main` sind: dort weiterarbeiten (dann dieselbe Paketnummer `v` weiterverwenden).
   Sonst neuen Branch `claude/fakten-JJJJ-MM-TT` von `main` anlegen; `v` = höchste vorhandene Paketnummer + 1.
2. **Geschmack einlesen.** Diese Datei, dazu die neueste Datei in `bewertungen/` (falls vorhanden):
   Was wurde nach rechts gewischt, gemerkt, lange angesehen (`seconds`), aufgeklappt (`more`)?
   Daraus ableiten, welche Arten von Pointen funktionieren. Themen mit guten Werten bevorzugen,
   aber jede Nacht auch 20–30 % Neues ausprobieren.
3. **Vorhandene Fakten lesen** (alle `hook` in `index.html`), damit nichts doppelt kommt.
4. **Sammeln:** mindestens 50 Kandidaten per Websuche. Streng filtern nach Abschnitt 1. Behalten: **20–30**.
   Qualität vor Menge: lieber 15 starke als 30 mittelmäßige.
5. **Prüfen:** Jeden Fakt mit mindestens einer seriösen Quelle belegen (Fachmedien, Museen, Behörden,
   Wikipedia mit Einzelnachweis, Fachartikel). Zahlen, Jahre und Namen exakt übernehmen.
   Ist ein Fakt umstritten oder nur als Anekdote belegt: weglassen oder im `body` klar als Überlieferung kennzeichnen.
6. **Eintragen** wie in Abschnitt 2, Sprache Deutsch. Für jeden Fakt prüfen, ob ein Kartenformat `k` passt
   (Entweder-oder, Mythos oder Fakt, Schätzen, Zeitstrahl); wenn ja, `k` setzen und `q` passend formulieren.
   Zahlen und Jahre in `k` gegen `body` und Quelle prüfen.
   Für jeden Fakt die Kurztexte `qs`, `ps`, `ss` schreiben und prüfen, ob es ein passendes Foto gibt (`w`, siehe Abschnitt „Bild-Feed“).
7. **Testen:** `node tools/check-facts.mjs` muss **GRÜN** melden. Bei ROT korrigieren und erneut prüfen.
8. **Commit und Push:** Commit `fakten: +<Anzahl> (Paket <v>, <Datum>)`, Branch pushen.
9. **Pull Request** gegen `main` öffnen bzw. die Beschreibung ergänzen:
   Tabelle mit Thema, Frage `q`, Auflösung `a`, Format `k` (Kern, z. B. „val 1, Bereich 0–300 Dreier“ oder „—“), Quelle; dazu „Unsicherheiten“ (Fakten mit schwächerer Quellenlage)
   und „Was ich aus den Bewertungen abgeleitet habe“.
   PR öffnen über die REST-API: `gh api repos/semihpusuc/mimir/pulls -f title=… -f head=<branch> -f base=main -F body=@datei`.

## 4. Harte Regeln

- **Nur** den Fakten-Teil von `index.html` ändern (`TOPICS`, `ICONS`, `NEW_FACTS`). App-Logik, Design,
  `sw.js`, `APP_VERSION` und alle anderen Dateien bleiben unangetastet. Dateien in `bewertungen/` nur lesen.
- **Nie auf `main` pushen**, kein Force-Push, keine Historie umschreiben.
- Keine Rückfragen. Unklarheiten als Annahme in der PR-Beschreibung notieren.
- Nichts erfinden. Ein Fakt ohne belastbare Quelle kommt nicht rein.
- Keine Fakten, die Menschen herabwürdigen, und keine medizinischen Ratschläge.
