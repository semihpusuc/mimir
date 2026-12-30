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

// Kartenformate: duell (Entweder-oder), mythos (Mythos oder Fakt), schaetzen (Schieberegler), zeitstrahl (Was war früher?)
const K_TYPES = ["duell", "mythos", "schaetzen", "zeitstrahl"];
const isStr = (s, max) => typeof s === "string" && s.trim().length > 0 && s.length <= max;
const isNum = (n) => typeof n === "number" && Number.isFinite(n);
function checkK(id, f) {
  const k = f.k;
  if (!k || typeof k !== "object" || Array.isArray(k)) return err(id, "k muss ein Objekt sein");
  if (!K_TYPES.includes(k.t)) return err(id, `k.t „${k.t}“ unbekannt (erlaubt: ${K_TYPES.join(", ")})`);
  const allowed = { duell: ["t", "opts", "right"], mythos: ["t", "claim", "truth"],
    schaetzen: ["t", "val", "min", "max", "step", "curve", "unit"], zeitstrahl: ["t", "items"] }[k.t];
  for (const key of Object.keys(k)) if (!allowed.includes(key)) err(id, `k (${k.t}): unbekanntes Feld „${key}“`);
  if (k.t === "duell") {
    if (!Array.isArray(k.opts) || k.opts.length !== 2 || !k.opts.every((o) => isStr(o, 24))) err(id, "k (duell): opts muss genau 2 Texte mit je max. 24 Zeichen haben");
    else if (k.opts[0] === k.opts[1]) err(id, "k (duell): die beiden Optionen sind gleich");
    if (k.right !== 0 && k.right !== 1) err(id, "k (duell): right muss 0 oder 1 sein");
  } else if (k.t === "mythos") {
    if (!isStr(k.claim, 120)) err(id, "k (mythos): claim fehlt oder ist länger als 120 Zeichen");
    if (typeof k.truth !== "boolean") err(id, "k (mythos): truth muss true oder false sein");
    if (f.q !== k.claim) err(id, "k (mythos): q muss genau gleich claim sein");
  } else if (k.t === "schaetzen") {
    for (const key of ["val", "min", "max", "step"]) if (!isNum(k[key])) err(id, `k (schaetzen): ${key} muss eine Zahl sein`);
    if (k.curve !== 1 && k.curve !== 2) err(id, "k (schaetzen): curve muss 1 oder 2 sein");
    if (!isStr(k.unit, 12)) err(id, "k (schaetzen): unit fehlt oder ist länger als 12 Zeichen");
    if ([k.val, k.min, k.max, k.step].every(isNum)) {
      if (!(k.min < k.max)) err(id, "k (schaetzen): min muss kleiner als max sein");
      if (k.val < k.min || k.val > k.max) err(id, "k (schaetzen): val muss zwischen min und max liegen");
      if (!(k.step > 0)) err(id, "k (schaetzen): step muss größer als 0 sein");
      else {
        const r = (k.val - k.min) / k.step;
        if (Math.abs(r - Math.round(r)) > 1e-9) err(id, "k (schaetzen): val ist mit step von min aus nicht erreichbar ((val-min) % step ≠ 0)");
      }
    }
  } else if (k.t === "zeitstrahl") {
    if (!Array.isArray(k.items) || k.items.length !== 2) return err(id, "k (zeitstrahl): items muss genau 2 Einträge haben");
    for (const it of k.items) {
      if (!it || !isStr(it.label, 24)) err(id, "k (zeitstrahl): label fehlt oder ist länger als 24 Zeichen");
      if (!it || !Number.isInteger(it.y)) err(id, "k (zeitstrahl): y muss ein ganzzahliges Jahr sein (v. Chr. negativ)");
    }
    if (k.items[0]?.y === k.items[1]?.y) err(id, "k (zeitstrahl): die beiden Jahre müssen verschieden sein");
  }
}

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

  // Neugierlücke ist für alle Fakten Pflicht
  if (!f.q || typeof f.q !== "string" || f.q.length > 110) err(id, "q (Neugier-Frage) fehlt oder ist länger als 110 Zeichen");
  if (!f.a || typeof f.a !== "string" || f.a.length > 140) err(id, "a (Auflösung) fehlt oder ist länger als 140 Zeichen");
  if (f.q && f.a && norm(f.q).includes(norm(f.a).slice(0, 25))) err(id, "q verrät schon die Auflösung");

  // Kartenformat k (optional)
  if (f.k !== undefined) checkK(id, f);

  // Kurztexte für den Bild-Feed: qs (Frage oben), ps (große Pointe), ss (Zeile darunter)
  const qsMax = f.k?.t === "mythos" ? 70 : 60;
  if (!isStr(f.qs, qsMax)) err(id, `qs (kurze Frage) fehlt oder ist länger als ${qsMax} Zeichen${f.qs ? ` (hat ${f.qs.length})` : ""}`);
  if (!isStr(f.ps, 28)) err(id, `ps (Pointe) fehlt oder ist länger als 28 Zeichen${f.ps ? ` (hat ${f.ps.length})` : ""}`);
  if (!isStr(f.ss, 80)) err(id, `ss (Zeile unter der Pointe) fehlt oder ist länger als 80 Zeichen${f.ss ? ` (hat ${f.ss.length})` : ""}`);
  if (f.qs && f.ps && norm(f.ps) && norm(f.qs).includes(norm(f.ps))) err(id, "qs verrät schon die Pointe ps");

  // Foto (optional): w = Wikipedia-Artikel mit Sprachpräfix, wf = "contain"
  if (f.w !== undefined && (typeof f.w !== "string" || !/^(en|de):.+/.test(f.w))) err(id, "w muss ein Wikipedia-Titel mit Sprachpräfix sein, z. B. \"en:Pando (tree)\"");
  if (f.wf !== undefined && f.wf !== "contain") err(id, "wf darf nur \"contain\" sein");
  if (f.wf !== undefined && f.w === undefined) err(id, "wf ohne w ergibt keinen Sinn");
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
const byK = { frage: 0 };
for (const f of FACTS) { const t = f.k?.t || "frage"; byK[t] = (byK[t] || 0) + 1; }
const withW = FACTS.filter((f) => f.w).length;
console.log(`Fakten mit Foto (w): ${withW} von ${FACTS.length} (${Math.round((withW / FACTS.length) * 100)} %)`);
console.log("Karten je Format: " + Object.entries(byK).map(([t, c]) => `${t} ${c} (${Math.round((c / FACTS.length) * 100)} %)`).join(" · "));

if (errors.length) {
  console.error(`\nROT: ${errors.length} Fehler\n- ` + errors.join("\n- "));
  process.exit(1);
}
console.log("GRÜN");
