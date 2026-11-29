// Prüft die Fakten in index.html automatisch, bevor ein Pull Request aufgemacht wird.
// Aufruf:  node tools/check-facts.mjs
// Ergebnis: "GRÜN" (alles ok) oder eine Liste mit Fehlern und Exit-Code 1.
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const start = html.indexOf("const TOPICS = {");
const byId = html.indexOf("const byId");
if (start < 0 || byId < 0) { console.error("Fakten-Bereich in index.html nicht gefunden."); process.exit(1); }
const data = html.slice(start, byId);

// Den Fakten-Teil der App in einer abgeschotteten Umgebung ausführen und die Daten herausholen
let F;
try {
  F = vm.runInNewContext(data + "\n;({FACTS, TOPICS, ART, ARTT, ICONS, artSvg})", { esc: (s) => String(s) });
} catch (e) {
  console.error("ROT: index.html lässt sich nicht ausführen (Syntaxfehler?)\n" + e.message);
  process.exit(1);
}
const { FACTS, TOPICS, ART, ARTT, ICONS, artSvg } = F;

const errors = [];
const err = (id, msg) => errors.push(`${id}: ${msg}`);
const ids = new Set();
const hooks = new Map();
const norm = (t) => String(t).toLowerCase().replace(/[^a-z0-9äöüß]/g, "");

for (const t of Object.keys(TOPICS)) {
  if (!/^#[0-9a-f]{6}$/i.test(TOPICS[t])) err("TOPICS", `Thema „${t}“ hat keine gültige Farbe (#rrggbb)`);
}

for (const f of FACTS) {
  const id = f.id || "(ohne id)";
  if (!f.id || !/^[a-z0-9]+-[a-z0-9-]+$/.test(f.id)) err(id, "id fehlt oder hat falsches Format (z. B. tech-301)");
  if (ids.has(f.id)) err(id, "id doppelt");
  ids.add(f.id);

  for (const k of ["topic", "hook", "body", "ice"]) if (!f[k] || typeof f[k] !== "string") err(id, `Feld „${k}“ fehlt`);
  if (f.topic && !TOPICS[f.topic]) err(id, `Thema „${f.topic}“ fehlt in TOPICS (dort mit Farbe ergänzen)`);

  const h = norm(f.hook || "");
  if (h && hooks.has(h)) err(id, `gleicher Hook wie ${hooks.get(h)}`);
  hooks.set(h, id);

  if (!Array.isArray(f.src) || f.src.length !== 2 || !/^https:\/\//.test(f.src[1] || "")) err(id, "src muss [\"Titel\", \"https://…\"] sein");

  // Ab Paket 3: Neugierlücke ist Pflicht
  if ((f.v || 1) >= 3) {
    if (!f.q || f.q.length > 110) err(id, "q (Neugier-Frage) fehlt oder ist länger als 110 Zeichen");
    if (!f.a || f.a.length > 140) err(id, "a (Auflösung) fehlt oder ist länger als 140 Zeichen");
    if (f.q && f.a && norm(f.q).includes(norm(f.a).slice(0, 25))) err(id, "q verrät schon die Auflösung");
  }
  if (f.hook && f.hook.length > 140) err(id, "hook länger als 140 Zeichen");
  if (f.body && (f.body.length < 120 || f.body.length > 700)) err(id, `body sollte 120–700 Zeichen haben (hat ${f.body.length})`);

  // Grafik muss sich zeichnen lassen
  if (typeof f.art === "string") { if (!ART[f.art]) err(id, `Grafik „${f.art}“ gibt es nicht`); }
  else if (!f.art || !ARTT[f.art.t]) err(id, "art fehlt oder art.t ist keine Vorlage (bignum, timeline, bars, icon, duo)");
  else {
    const needIcon = f.art.t === "icon" ? [f.art.icon] : f.art.t === "duo" ? [f.art.a?.icon, f.art.b?.icon] : [];
    for (const n of needIcon) if (!ICONS[n]) err(id, `Icon „${n}“ gibt es nicht. Vorhanden: ${Object.keys(ICONS).join(", ")}`);
    try {
      const svg = artSvg(f);
      if (/undefined|NaN/.test(svg)) err(id, "Grafik enthält „undefined“ oder „NaN“ (Feld vergessen?)");
    } catch (e) { err(id, "Grafik wirft einen Fehler: " + e.message); }
  }
}

const byTopic = {};
const byPack = {};
for (const f of FACTS) { byTopic[f.topic] = (byTopic[f.topic] || 0) + 1; byPack[f.v || 1] = (byPack[f.v || 1] || 0) + 1; }
console.log(`${FACTS.length} Fakten · nach Paket: ${JSON.stringify(byPack)} · nach Thema: ${JSON.stringify(byTopic)}`);

if (errors.length) {
  console.error(`\nROT: ${errors.length} Fehler\n- ` + errors.join("\n- "));
  process.exit(1);
}
console.log("GRÜN");
