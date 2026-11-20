#!/usr/bin/env node
// Egy lecke írásához szükséges kontextus kiírása:
//   node tools/context.mjs <lecke-id>
// - a lecke rekordja (cím, bevezetendő fogalmak, vázlat)
// - a közvetlen előfeltételek
// - az előfeltételek TRANZITÍV lezártjának összes bevezetett fogalma (ezt szabad használni)
// - a lecke utódai (mire készít fel), és hogy mely leckék vannak már kész állapotban (linkelhetők)
import { readFileSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ctx = { window: {} };
vm.runInNewContext(readFileSync(join(ROOT, "curriculum/curriculum.js"), "utf8"), ctx);
const CUR = ctx.window.CURRICULUM;
const byId = new Map(CUR.lessons.map((l) => [l.id, l]));
const id = process.argv[2];
const l = byId.get(id);
if (!l) { console.error("Ismeretlen lecke: " + id); process.exit(1); }

const closure = new Set();
const stack = [...(l.prereqs || [])];
while (stack.length) { const p = stack.pop(); if (closure.has(p)) continue; closure.add(p); stack.push(...(byId.get(p)?.prereqs || [])); }
const ordered = CUR.lessons.filter((x) => closure.has(x.id));
const lv = CUR.levels.find((x) => x.id === l.level);

const out = [];
out.push(`# LECKE: ${l.id} – ${l.title}`);
out.push(`Szint: ${l.level} (${lv?.name}, ${lv?.grades}) · Szál: ${l.strand} · Fájl: ${l.file} · ≈${l.minutes} perc`);
out.push(`Összefoglaló: ${l.summary}`);
out.push(`Bevezetendő fogalmak (introduces): ${(l.introduces || []).join("; ")}`);
out.push(`Vázlat (outline):\n${(l.outline || []).map((x) => "  - " + x).join("\n")}`);
out.push("");
out.push(`## Közvetlen előfeltételek`);
for (const p of l.prereqs || []) { const q = byId.get(p); out.push(`- ${p} – ${q.title} [${q.status}] → ${q.file}`); }
out.push("");
out.push(`## SZABADON HASZNÁLHATÓ ismeretek (az előfeltételek tranzitív lezártja, ${ordered.length} lecke)`);
for (const q of ordered) out.push(`- [${q.id}] ${q.title}: ${(q.introduces || []).join("; ")}`);
out.push("");
const succ = CUR.lessons.filter((x) => (x.prereqs || []).includes(id));
out.push(`## Erre épülő leckék (ezekre készít fel – az anyagukat NE vedd előre)`);
for (const s of succ) out.push(`- [${s.id}] ${s.title}: ${(s.introduces || []).join("; ")}`);
const sameLevelLater = CUR.lessons.filter((x) => x.level === l.level && CUR.lessons.indexOf(x) > CUR.lessons.indexOf(l) && x.strand === l.strand);
if (sameLevelLater.length) {
  out.push("");
  out.push(`## Ugyanezen a szinten és szálon KÉSŐBB jövő leckék (az anyagukat ne használd)`);
  for (const s of sameLevelLater) out.push(`- [${s.id}] ${s.title}`);
}
console.log(out.join("\n"));
