#!/usr/bin/env node
// Statikus ellenőrzés: tananyag-szerkezet + leckefájlok.
//   node tools/validate.mjs                 – minden
//   node tools/validate.mjs leckek/3/x.html – csak a megadott lecke(k) (+ a tananyag)
// Kilépési kód: 0 ha nincs hiba, 1 ha van. Figyelmeztetések nem buktatnak.
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { resolve, dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { createRequire } from "node:module";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const katex = require(join(ROOT, "vendor/katex/katex.min.js"));

const errors = [], warns = [];
const E = (f, m) => errors.push(`${f}: ${m}`);
const W = (f, m) => warns.push(`${f}: ${m}`);

// ---- tananyag ----
const ctx = { window: {} };
vm.runInNewContext(readFileSync(join(ROOT, "curriculum/curriculum.js"), "utf8"), ctx);
const CUR = ctx.window.CURRICULUM;

// ---- címkemagyarázatok (assets/js/tags.js) ----
const tagCtx = { window: {} };
const TF = "assets/js/tags.js";
try { vm.runInNewContext(readFileSync(join(ROOT, TF), "utf8"), tagCtx); } catch (e) { E(TF, `nem tölthető be: ${e.message}`); }
const TAG_INFO = tagCtx.window.TAG_INFO || {};
for (const [k, v] of Object.entries(TAG_INFO)) {
  if (typeof v !== "string" || !v.trim()) E(TF, `üres magyarázat: „${k}”`);
  else if (/[$<>]/.test(v)) E(TF, `„${k}”: csak sima szöveg lehet ($…$ képlet és HTML nélkül), a buborék úgy jeleníti meg, ahogy van`);
}
const usedTags = new Set();
const levelIds = new Set(CUR.levels.map((l) => l.id));
const strandIds = new Set(CUR.strands.map((s) => s.id));
const seen = new Map();
const CF = "curriculum.js";
CUR.lessons.forEach((l, i) => {
  if (!l.id || !/^[a-z0-9-]+$/.test(l.id)) E(CF, `érvénytelen id: ${l.id}`);
  if (seen.has(l.id)) E(CF, `ismétlődő id: ${l.id}`);
  if (!levelIds.has(l.level)) E(CF, `${l.id}: ismeretlen szint ${l.level}`);
  if (!strandIds.has(l.strand)) E(CF, `${l.id}: ismeretlen szál ${l.strand}`);
  if (!l.title) E(CF, `${l.id}: nincs cím`);
  if (l.file !== `leckek/${l.level}/${l.id}.html`) E(CF, `${l.id}: a file mező legyen leckek/${l.level}/${l.id}.html`);
  for (const p of l.prereqs || []) {
    if (!seen.has(p)) E(CF, `${l.id}: az előfeltétel (${p}) nem szerepel korábban a listában`);
    else if (seen.get(p).level > l.level) E(CF, `${l.id}: magasabb szintű előfeltétel (${p})`);
  }
  if (i > 0 && CUR.lessons[i - 1].level > l.level) E(CF, `${l.id}: a leckék szint szerint növekvő sorrendben legyenek`);
  seen.set(l.id, l);
  if (l.status === "ready" && !existsSync(join(ROOT, l.file))) E(CF, `${l.id}: ready, de hiányzik a fájl ${l.file}`);
  if (l.status !== "ready" && existsSync(join(ROOT, l.file))) W(CF, `${l.id}: a fájl létezik, de a státusz nem ready`);
});

// ---- leckék ----
const MACROS = {
  "\\N": "\\mathbb{N}", "\\Z": "\\mathbb{Z}", "\\Q": "\\mathbb{Q}", "\\R": "\\mathbb{R}", "\\C": "\\mathbb{C}",
  "\\lnko": "\\operatorname{lnko}", "\\lkkt": "\\operatorname{lkkt}", "\\tg": "\\operatorname{tg}", "\\ctg": "\\operatorname{ctg}",
  "\\arctg": "\\operatorname{arc\\,tg}", "\\arcctg": "\\operatorname{arc\\,ctg}", "\\abs": "\\left|#1\\right|",
  "\\floor": "\\left\\lfloor #1\\right\\rfloor", "\\ceil": "\\left\\lceil #1\\right\\rceil", "\\vek": "\\overrightarrow{#1}",
  "\\szakasz": "\\overline{#1}", "\\dd": "\\,\\mathrm{d}", "\\intoo": "\\mathopen{]}#1;\\,#2\\mathclose{[}", "\\intcc": "\\mathopen{[}#1;\\,#2\\mathclose{]}", "\\intco": "\\mathopen{[}#1;\\,#2\\mathclose{[}", "\\intoc": "\\mathopen{]}#1;\\,#2\\mathclose{]}", "\\P": "\\operatorname{P}", "\\E": "\\operatorname{E}", "\\D": "\\operatorname{D}",
};
const decode = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");

function checkMath(f, html) {
  // szöveg-szegmensek: a tagek mentén vágunk (a KaTeX auto-render sem lép át elemhatárt)
  const body = html.replace(/<script[\s\S]*?<\/script>/gi, "\u0000").replace(/<style[\s\S]*?<\/style>/gi, "\u0000")
    .replace(/<(code|pre)[\s\S]*?<\/\1>/gi, "\u0000").replace(/<!--[\s\S]*?-->/g, "\u0000");
  const segs = body.split(/<[^>]*>/).map(decode);
  let count = 0;
  for (const seg of segs) {
    const re = /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\$([^$]+?)\$|\\\(([\s\S]+?)\\\)/g;
    let m, rest = seg;
    while ((m = re.exec(seg))) {
      const tex = m[1] ?? m[2] ?? m[3] ?? m[4];
      const display = m[1] != null || m[2] != null;
      count++;
      try { katex.renderToString(tex, { displayMode: display, throwOnError: true, macros: { ...MACROS }, strict: "ignore" }); }
      catch (e) { E(f, `KaTeX: ${e.message.split("\n")[0]} ← «${tex.slice(0, 80)}»`); }
      // elveszett backslash gyanúja (pl. "5 gt 3", "frac12")
      const bare = /(^|[^\\a-zA-Z])(gt|lt|le|ge|ne|cdot|frac|sqrt|times|div|pm|infty|alpha|beta|pi)(?![a-zA-Z])/.exec(tex.replace(/\\text\{[^}]*\}/g, ""));
      if (bare && !/^(le|ne|ge|pi)$/.test(bare[2])) E(f, `backslash nélküli parancs gyanúja (${bare[2]}) ← «${tex.slice(0, 80)}»`);
      // "\ne", "\neq", "\not", "\nu"... ahol a "\n" sortöréssé vált (pl. JS-stringből)
      if (/\n(?:e|eq|eg|ot|otin|u|abla|i|ewline|mid|subseteq|exists|leq|geq|parallel)(?![a-zA-Z])/.test(tex)) E(f, `sortörés egy parancs helyén (elveszett \\n…?) ← «${tex.replace(/\n/g, "⏎").slice(0, 80)}»`);
    }
    rest = seg.replace(re, "");
    if (/(^|[^\\])\$/.test(rest)) E(f, `páratlan $ jel egy szövegrészben: «${seg.trim().slice(0, 100)}»`);
  }
  return count;
}

function checkLesson(path) {
  const f = relative(ROOT, path);
  const html = readFileSync(path, "utf8");
  const id = (html.match(/<body[^>]*data-lesson="([^"]+)"/) || [])[1];
  if (!id) return E(f, "hiányzó <body data-lesson>");
  const l = seen.get(id);
  if (!l && !id.startsWith("_")) E(f, `a data-lesson (${id}) nincs a tananyagban`);
  if (l && join(ROOT, l.file) !== path) E(f, `a fájl helye nem egyezik a tananyagbelivel (${l.file})`);
  const depth = relative(dirname(path), ROOT).split("/").filter(Boolean).length;
  const up = "../".repeat(depth);
  for (const need of ["vendor/katex/katex.min.css", "assets/css/main.css", "vendor/katex/katex.min.js", "vendor/katex/contrib/auto-render.min.js",
    "vendor/jsxgraph/jsxgraphcore.js", "curriculum/curriculum.js", "assets/js/app.js", "assets/icons/favicon.svg"]) {
    if (!html.includes(up + need)) E(f, `hiányzó hivatkozás: ${up + need}`);
  }
  if (!/<main class="lesson">/.test(html)) E(f, 'hiányzó <main class="lesson">');
  const h1 = (html.match(/<h1>/g) || []).length;
  if (h1 !== 1) E(f, `pontosan egy <h1> kell (${h1} van)`);
  // tagek egyensúlya (durva)
  const markup = html.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<!--[\s\S]*?-->/g, ""); // a szkriptek stringjeiben lévő tageket nem számoljuk
  for (const t of ["div", "details", "figure", "section", "ul", "ol", "p", "table"]) {
    const o = (markup.match(new RegExp(`<${t}[\\s>]`, "g")) || []).length, c = (markup.match(new RegExp(`</${t}>`, "g")) || []).length;
    if (o !== c) E(f, `<${t}> nyitó/záró eltérés: ${o}/${c}`);
  }
  // feladatok
  const exs = html.split(/<div class="exercise"/).slice(1);
  if (l && exs.length < 6) W(f, `kevés feladat (${exs.length})`);
  const seenKeys = new Set();
  exs.forEach((ex, i) => {
    const chunk = ex.split(/<div class="exercise"|<h2/)[0];
    // állandó azonosító a haladás mentéséhez (localStorage + átviteli kód): pozitív egész, leckén belül egyedi
    const key = (ex.slice(0, ex.indexOf(">")).match(/data-key="([^"]*)"/) || [])[1];
    if (!key) E(f, `${i + 1}. feladat: nincs data-key (új feladat: az eddigi legnagyobb + 1)`);
    else if (!/^[1-9]\d?$/.test(key) || +key > 64) E(f, `${i + 1}. feladat: hibás data-key="${key}" (1–64 közötti egész; a haladás-kód ennyit kezel)`);
    else if (seenKeys.has(key)) E(f, `${i + 1}. feladat: ismétlődő data-key="${key}"`);
    else seenKeys.add(key);
    if (!/class="solution"/.test(chunk)) E(f, `${i + 1}. feladat: nincs megoldás (details.solution)`);
    for (const m of chunk.matchAll(/<div class="check"([^>]*)>/g)) {
      const a = (m[1].match(/data-answer="([^"]*)"/) || [])[1];
      if (!a) E(f, `${i + 1}. feladat: check data-answer nélkül`);
    }
    if (/<ul class="mc">/.test(chunk) && !/data-correct/.test(chunk)) E(f, `${i + 1}. feladat: mc helyes válasz (data-correct) nélkül`);
    // minden címkének kell magyarázat (az egérrel fölé menve / érintésre megjelenő buborék) az assets/js/tags.js-ben
    const tag = (ex.slice(0, ex.indexOf(">")).match(/data-tag="([^"]*)"/) || [])[1];
    if (tag != null) {
      usedTags.add(tag);
      if (!Object.prototype.hasOwnProperty.call(TAG_INFO, tag)) E(f, `${i + 1}. feladat: a(z) „${tag}” címkének nincs magyarázata az assets/js/tags.js-ben`);
    }
  });
  // ábrakód szintaxisa
  for (const m of html.matchAll(/<script type="text\/geo">([\s\S]*?)<\/script>/g)) {
    try { new Function("b", "C", "JXG", m[1]); } catch (e) { E(f, `ábrakód szintaxishiba: ${e.message}`); }
  }
  if (/<figure class="geo[^"]*"(?![^>]*data-bbox)/.test(html)) W(f, "figure.geo data-bbox nélkül (alapértelmezett -5,5,5,-5)");
  // belső hivatkozások
  for (const m of html.matchAll(/href="([^"#:]+\.html)(#[^"]*)?"/g)) {
    const target = resolve(dirname(path), m[1]);
    if (existsSync(target)) continue;
    const planned = CUR.lessons.some((x) => join(ROOT, x.file) === target);
    if (planned) W(f, `hivatkozás még el nem készült leckére: ${m[1]}`); else E(f, `törött hivatkozás: ${m[1]}`);
  }
  const n = checkMath(f, html);
  if (l && n < 5) W(f, `alig van képlet (${n})`);
}

let targets = process.argv.slice(2).map((p) => resolve(p));
if (!targets.length) {
  const walk = (d) => readdirSync(d).flatMap((x) => { const p = join(d, x); return statSync(p).isDirectory() ? walk(p) : p.endsWith(".html") ? [p] : []; });
  targets = existsSync(join(ROOT, "leckek")) ? walk(join(ROOT, "leckek")) : [];
}
for (const t of targets) checkLesson(t);
if (!process.argv[2]) for (const k of Object.keys(TAG_INFO)) if (!usedTags.has(k)) W(TF, `olyan címke magyarázata, amelyet egyik lecke sem használ: „${k}”`);

const ready = CUR.lessons.filter((l) => l.status === "ready").length;
console.log(`Tananyag: ${CUR.lessons.length} lecke (${ready} kész). Ellenőrzött fájlok: ${targets.length}.`);
for (const w of warns) console.log("FIGYELEM  " + w);
for (const e of errors) console.log("HIBA      " + e);
console.log(errors.length ? `${errors.length} hiba.` : "Nincs hiba.");
process.exit(errors.length ? 1 : 0);
