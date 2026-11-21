# Szerzői útmutató – leckék írása

Ez a dokumentum minden lecke írójára (emberre és AI-ügynökre egyaránt) kötelező. A formai minta: [lessons/_minta/minta.html](../lessons/_minta/minta.html) – ebben minden építőelem szerepel.

## 1. Az alapelv: csak arra építünk, ami már megvolt

A tananyag célja, hogy egy adott szinten álló tanuló **minden** leckét megértsen pusztán a korábbi leckék alapján.

- A lecke csak olyan fogalmat, jelölést, tételt, módszert használhat, amelyet
  (a) ez a lecke vezet be és megmagyaráz, vagy
  (b) a lecke előfeltételeinek (`prereqs`) **tranzitív lezártja** már bevezetett (a `curriculum.js` `introduces` mezői szerint).
- A hétköznapi tudás (pl. idő, pénz, hosszúság mint tapasztalat) az alsóbb szinteken is használható, de matematikai fogalomként csak bevezetés után.
- Ha egy feladathoz vagy bizonyításhoz kellene valami, ami még nem volt: vagy hagyd ki, vagy vezesd be röviden itt (és jelezd a `notes`-ban), vagy tedd „Kitekintés” (`details.more`) blokkba, egyértelműen jelezve, hogy későbbi anyag.
- A feladatok megoldásai is csak a megengedett eszközöket használhatják. (Pl. 3. szinten nincs másodfokú megoldóképlet, 4. szint előtt nincs trigonometria, 5. szint előtt nincs derivált.)
- Előre-hivatkozás („később látni fogjuk…”) megengedett, de a megértéshez nem lehet szükséges.

## 2. Fájl és keret

- Hely: `lessons/<szint>/<id>.html`, pl. `lessons/3/3-geometria-04.html`. Az `id` a `curriculum.js`-ből jön.
- A fej pontosan a mintáé (relatív útvonalak `../../`-vel), a `<body data-lesson="<id>">` kötelező.
- Egy `<main class="lesson">`, benne pontosan egy `<h1>` (a lecke címe, egyezzen a tananyagbelivel), utána `<p class="lead">` (1–3 mondat: miről szól a lecke).
- A szintet, szálat, előfeltételeket, lapozót, „kész” gombot **a motor generálja** – ne írd bele.
- Nincs külső hivatkozás (CDN, kép URL). Minden ábra beágyazott (SVG vagy JSXGraph).
- Más leckére hivatkozni relatív linkkel lehet: `<a href="../2/2-szam-03.html">…</a>` – csak a tananyagban létező leckére.

## 3. Ajánlott szerkezet (`<h2>` szakaszok)

1. **Bevezető / Miért érdekes?** – motiváló kérdés, probléma vagy jelenség.
2. **Elmélet** – fogalmak (`.box.def`), tételek (`.box.thm`), bizonyítások (`.box.proof`), magyarázó ábrák. Akár több `<h2>`-re bontva.
3. **Kidolgozott példák** – legalább 2–4 `.box.example`, lépésről lépésre, a gondolatmenetet is megmutatva („Mire figyeljünk?”, „Miért jó ez az ötlet?”).
4. **Gyakori hibák** (`.box.warn`) – ahol releváns.
5. **Feladatok** – lásd 5. pont.
6. **Összefoglalás** (`.box.summary`) – a lecke lényege pontokba szedve.

Opcionális: `.box.history` (érdekesség, történet), `.box.method` (módszer/stratégia, főleg versenyszinten), `<details class="more">` (kitekintés).

## 4. Építőelemek

| Elem | HTML |
|---|---|
| Definíció | `<div class="box def" data-title="név">…</div>` |
| Tétel / segédtétel / következmény | `.box.thm`, `.box.lemma`, `.box.cor` |
| Bizonyítás | `<div class="box proof">…</div>` (a ∎ jelet a CSS teszi ki) |
| Példa | `.box.example` |
| Megjegyzés / gyakori hiba / érdekesség / módszer / összefoglalás | `.box.note`, `.box.warn`, `.box.history`, `.box.method`, `.box.summary` |
| Kinyitható kitekintés | `<details class="more"><summary>Cím</summary>…</details>` |

A számozást és a címkét („2. tétel”) a motor teszi ki; a `data-title` HTML-t is tartalmazhat (pl. `$…$`).

### Feladat

```html
<div class="exercise" data-difficulty="2" data-tag="bizonyítás">
  <p>Feladat szövege…</p>
  <div class="check" data-answer="5/6" data-unit="cm"></div>   <!-- opcionális automatikus ellenőrzés -->
  <details class="hint"><p>Tipp…</p></details>                 <!-- opcionális, többször is -->
  <details class="solution"><p>Teljes megoldás…</p></details>  <!-- KÖTELEZŐ -->
</div>
```

- `data-difficulty`: 1 = gyakorló, 2 = haladó, 3 = kihívás. `data-tag` (opcionális): pl. „bizonyítás”, „szöveges”, „verseny”, „OKTV 2019” stb.
- `.check` – egyetlen szám/kifejezés: `data-answer="12"`, `"5/6"`, `"sqrt(2)"`, `"2*pi"`; alternatívák `|`-vel: `"0.5|1/2"`.
  - Tűrés: `data-tol="1e-3"` (relatív; alap 1e-6). A tanuló írhat tizedesvesszőt, törtet, `sqrt`, `pi`, `^` jelet.
  - Több érték (sorrend nélkül): `data-type="set" data-answer="2;-3"` – a tanuló `;`-vel választja el őket.
  - Szöveges válasz: `data-type="text" data-answer="igen|igaz"` (kis/nagybetű nem számít).
  - `data-label="$x=$"`, `data-unit="cm²"`, `data-placeholder` opcionális.
  - Csak akkor használd, ha a válasz egyértelműen beírható. Bizonyítási feladatnál ne.
- Feleletválasztós: `<ul class="mc"><li>…</li><li data-correct>…</li></ul>` (egy vagy több helyes).
- Minden feladatnak **teljes, érthető megoldása** legyen (nem csak végeredmény), a lecke szintjén és eszközeivel.

### Mennyiség

- Feladatok: legalább **8**, ajánlott 10–15, mindhárom nehézségi szintből; a sorrend nehézség szerint növekvő. Versenyszinten (6–7.) kevesebb, de mélyebb feladat is elég (min. 6), részletes megoldással.
- Kidolgozott példák: legalább 2 (versenyszinten 3–5, a módszer több arcát mutatva).
- Egy lecke ≈ egy alapos tanulási alkalom (30–60 perc olvasás + feladatmegoldás).

## 5. Képletek (KaTeX)

- Szövegközi: `$…$`, kiemelt: `$$…$$`. Csak KaTeX által támogatott parancsok.
- **HTML-csapda:** képletben a `<` és `>` jel helyett `\lt` és `\gt` (vagy `&lt;`, `&gt;`) kell, különben a böngésző tagnak nézi. `\le`, `\ge`, `\ne` nyugodtan.
- Szöveges `$` jel (pénz) ne legyen – Ft-ot használunk.
- Saját makrók: `\N \Z \Q \R \C`, `\lnko{}`→`\lnko(a,b)`, `\lkkt`, `\tg`, `\ctg`, `\arctg`, `\abs{x}`, `\floor{x}`, `\ceil{x}`, `\vek{AB}`, `\szakasz{AB}`, `\dd x`, `\P(A)`, `\E(X)`, `\D(X)`.
- Magyar jelölések:
  - tizedesvessző: `$3{,}14$` (a `{,}` kell, hogy ne legyen utána szóköz); ezres tagolás: `$12\,345$`;
  - pont koordinátái: `$A(2;\,3)$`, intervallum: `$[a;\,b]$`, `$]a;\,b[$` (nyílt);
  - `\tg x`, `\ctg x`; lnko, lkkt; `$a \mid b$` (osztója); `$a \equiv b \pmod{m}$`;
  - szorzás alsóbb szinteken `\cdot`, osztás `:` is lehet; halmazok: `\cup`, `\cap`, `\setminus`, `\emptyset`.
- Feladatszövegben a számok is képletben legyenek ($5$ cm), hogy egységes legyen a betűtípus.
- A képlet és az utána közvetlenül következő írásjel vagy rag (`$5$-öt.`) sorvégi szétválását a motor automatikusan megakadályozza – ehhez nem kell kézzel `nowrap`-ot írni; a ragot sima kötőjellel (`-`) írd.
- A `<summary>` címben is lehet képlet.

## 6. Ábrák

Minden geometria-lecke és a legtöbb függvény-lecke kapjon ábrát; ahol a mozgatás segít a megértésben, legyen interaktív.

### Interaktív (JSXGraph)

```html
<figure class="geo" data-bbox="-1,6,8,-1" data-axis="false" data-grid="false">
  <script type="text/geo">
    const A = b.create('point', [0, 0], {name: 'A'});
    const B = b.create('point', [5, 1], {name: 'B'});
    b.create('segment', [A, B]);
  </script>
  <figcaption>Mit mutat az ábra, mit érdemes kipróbálni.</figcaption>
</figure>
```

- A kódban elérhető: `b` (a tábla), `C` (téma-színek: `C.fg, C.muted, C.blue, C.red, C.green, C.orange, C.purple, C.teal, C.yellow, C.gray, C.fill`), `JXG`.
- **Színt mindig `C.*`-ból** adj (a sötét mód miatt); ne írj be hex kódot.
- `data-bbox="xmin,ymax,xmax,ymin"`; a képarány ebből jön (vagy `data-ratio`). `data-axis="true"` tengelyek, `data-grid="true"` rács, `data-nav="true"` nagyítás/mozgatás.
- Szabad (mozgatható) pont alapból kék. Ami nem mozgatható: `{fixed: true}` vagy származtatott pont (`midpoint`, `intersection`, `glider`…). Ha nincs mozgatható elem: `data-interactive="false"`; saját tipp: `data-hint="…"`.
- Dinamikus szöveg: `b.create('text', [x, y, () => '…'])`. Feliratban KaTeX: `{useKatex: true}` a szövegnél; egyszerű betűnevekhez nem kell.
- Osztályok: `figure.geo.small` (keskeny), `figure.geo.wide` (teljes szélesség).
- Hasznos elemek: `point, glider, segment, line, circle, polygon, angle, midpoint, perpendicular, parallel, intersection, functiongraph, curve, slider, text, arrow, integral, riemannsum, tangent, reflection, transform, inequality`.
- Csúszka: `const s = b.create('slider', [[x1,y],[x2,y],[min, kezdő, max]], {name: 'a', snapWidth: 1});` majd `s.Value()`.

### Statikus SVG

```html
<figure class="svg small">
  <svg viewBox="0 0 240 170" role="img" aria-label="rövid leírás">…</svg>
  <figcaption>…</figcaption>
</figure>
```

- Színek: `currentColor` (szövegszín) és CSS-változók: `var(--def)`, `var(--thm)`, `var(--example)`, `var(--warn)`, `var(--note)`, `var(--accent)`, `var(--fg-muted)`, `var(--def-soft)` stb. Élénk rajzszínek (mindkét témában felismerhetők, pl. színfelismeréshez): `var(--red)`, `var(--yellow)`, `var(--green)`, `var(--blue)`, `var(--orange)`, `var(--purple)`, `var(--pink)`, `var(--brown)`. Hex kód ne legyen.
- Feliratok `<text>`-tel, `font-size` 13–18 a viewBox-hoz mérten; dőlt (`font-style="italic"`) a változóneveknél.
- Ne szélesebb 560 px-nél logikailag; mobilon kicsinyedik.

## 7. Stílus és nyelv

- Magyar nyelv, helyes matematikai szaknyelvvel (a magyar iskolai hagyomány szerinti elnevezésekkel: befogó, átfogó, lnko, számtani sorozat, mértani közép, …).
- A hangnem a szinthez igazodjon:
  - **1. szint:** rövid mondatok, közvetlen megszólítás („Számold meg…”), sok kép, konkrét tárgyak, kis számok. Kerüld a formális jelölést, ahol nem kell.
  - **2–3. szint:** barátságos, de pontos; minden új szakszó definícióval; sok kidolgozott példa.
  - **4–5. szint:** érettségi pontosság, a tételek bizonyítással (ahol a szinten bizonyítható), alkalmazási feladatok.
  - **6–7. szint:** versenyszemlélet: ötletek, módszerek, „hogyan jöhetünk rá?”, teljes, szigorú bizonyítások; klasszikus versenyfeladatok forrásmegjelöléssel (pl. „IMO 1988/6”, „KöMaL B. 4321”, „OKTV 2015/16, II. kat.”) – a **megoldást saját szavaiddal** írd.
- Eredeti szöveg: tankönyvekből, honlapokról ne másolj. Közismert tételek, definíciók és klasszikus feladatok természetesen szerepelhetnek.
- Minden matematikai állítás legyen helyes. Számold újra a példákat és a `data-answer` értékeket!

## 8. Ellenőrzés (kötelező, mielőtt késznek jelölöd)

```bash
node tools/validate.mjs lessons/3/3-geometria-04.html        # szerkezet, KaTeX, feladatok, linkek
SHOT_DIR=<saját, leckénkénti scratch-könyvtár> node tools/shot.mjs lessons/3/3-geometria-04.html --full --open-details
                                                             # böngészős futtatás: JS/KaTeX/ábrahibák,
                                                             # túlcsordulás 1280 és 390 px-en, képernyőképek
```

Mindkettőnek hiba nélkül kell lefutnia. A képernyőképeket nézd meg (ábrák olvashatók, semmi nem lóg ki). Ezután a `curriculum.js`-ben a lecke `status` mezője `"ready"` lehet (ezt a koordinátor állítja).
