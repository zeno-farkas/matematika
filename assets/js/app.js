/* ==========================================================================
   Matematika – közös oldalmotor
   - felső sáv, oldalsáv-navigáció (a curriculum.js alapján)
   - óra-fejléc, előfeltételek, lapozó, "kész" jelölés (localStorage)
   - dobozok (definíció, tétel, …) címkézése és számozása
   - feladatok: válaszellenőrzés, feleletválasztós, megoldott-jelölés
   - KaTeX képletek, JSXGraph ábrák (téma-tudatosan, újrarajzolással)
   Hibákat a <html data-errors="…"> attribútumba is gyűjti (a tesztelőnek).
   ========================================================================== */
(function () {
  "use strict";

  const SCRIPT = document.currentScript;
  const ROOT = SCRIPT ? SCRIPT.src.replace(/assets\/js\/app\.js(\?.*)?$/, "") : "../../";
  const CUR = window.CURRICULUM || { levels: [], strands: [], lessons: [] };
  const errors = [];
  function reportError(msg) {
    errors.push(String(msg));
    document.documentElement.setAttribute("data-errors", errors.join(" || "));
    if (window.console) console.error("[matek] " + msg);
  }
  window.addEventListener("error", (e) => reportError("JS: " + e.message + " @" + (e.filename || "").split("/").pop() + ":" + e.lineno));

  /* ---------- tárolás (biztonságosan) ---------- */
  const store = {
    get(k) { try { return localStorage.getItem("matek:" + k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem("matek:" + k, v); } catch (e) {} },
    del(k) { try { localStorage.removeItem("matek:" + k); } catch (e) {} },
  };

  /* ---------- téma ---------- */
  function currentTheme() {
    const t = document.documentElement.getAttribute("data-theme");
    if (t) return t;
    return window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  const savedTheme = store.get("theme");
  if (savedTheme) document.documentElement.setAttribute("data-theme", savedTheme);

  /* ---------- segédek ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  function el(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === "class") n.className = v;
      else if (k === "html") n.innerHTML = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? "" : v);
    }
    for (const k of kids.flat()) if (k != null) n.append(k.nodeType ? k : document.createTextNode(k));
    return n;
  }
  const ICON = {
    // a logó: π körben (az assets/icons/favicon.svg ugyanez a rajz)
    logo: '<svg class="logo" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round"><circle cx="16" cy="16" r="13" stroke-width="1.8"/><path d="M9 12.2c1-1.4 2.3-1.9 4.2-1.9H23.5M13.6 10.6c0 4.4-.7 8-2.9 11.4M19.4 10.6v9.2c0 1.5.8 2.2 1.9 2.2s1.8-.6 2.2-1.4" stroke-width="2.2"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    sync: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="12" height="9" rx="1.5"/><path d="M1 16h14"/><rect x="16" y="8" width="6" height="12" rx="1.5"/><path d="M18.5 17h1"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></svg>',
  };

  const lessonById = new Map(CUR.lessons.map((l) => [l.id, l]));
  const levelById = new Map(CUR.levels.map((l) => [l.id, l]));
  const strandById = new Map(CUR.strands.map((s) => [s.id, s]));
  const isReady = (l) => l && l.status === "ready";
  const href = (l) => ROOT + l.file;
  const isDone = (id) => store.get("done:" + id) === "1";
  const strandColor = (sid) => "var(--s-" + sid + ")";

  /* ---------- haladás átvitele (assets/js/sync.js, igény szerint betöltve) ---------- */
  function loadScript(src) {
    return new Promise((res, rej) => { const s = el("script", { src }); s.onload = res; s.onerror = () => rej(new Error("nem tölthető be: " + src)); document.head.append(s); });
  }
  const Sync = {
    loaded: null,
    load() {
      // a QR-könyvtár nem kötelező: ha nem töltődik be, a párbeszéd QR nélkül (linkkel) működik
      if (!this.loaded) this.loaded = Promise.all([loadScript(ROOT + "assets/js/sync.js"), loadScript(ROOT + "vendor/qrcode-generator/qrcode.js").catch(() => null)])
        .then(() => { window.MatekSync.setup({ root: ROOT, el, isLesson: (id) => lessonById.has(id) }); return window.MatekSync; });
      return this.loaded;
    },
    run(what) {
      this.load().then((S) => S[what === "open" ? "open" : "importFromHash"]()).catch((e) => {
        this.loaded = null; reportError("sync: " + e.message);
        alert("A haladás átvitele most nem tölthető be (nincs internetkapcsolat?). Próbáld újra később.");
      });
    },
  };

  /* ---------- keret: felső sáv + oldalsáv ---------- */
  function buildChrome(currentId) {
    const body = document.body;
    const main = $("main");
    const page = el("div", { class: "page" });
    main.parentNode.insertBefore(page, main);
    page.append(main);

    const themeBtn = el("button", { class: "icon-btn", "aria-label": "Világos/sötét mód", title: "Világos/sötét mód" });
    const setThemeIcon = () => (themeBtn.innerHTML = currentTheme() === "dark" ? ICON.sun : ICON.moon);
    setThemeIcon();
    themeBtn.addEventListener("click", () => {
      const next = currentTheme() === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      store.set("theme", next);
      setThemeIcon();
      Geo.redrawAll();
    });
    if (window.matchMedia) matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { if (!document.documentElement.getAttribute("data-theme")) { setThemeIcon(); Geo.redrawAll(); } });

    const menuBtn = el("button", { class: "icon-btn menu-btn", "aria-label": "Tartalomjegyzék", html: ICON.menu,
      onclick: () => body.classList.toggle("nav-open") });
    const top = el("header", { class: "topbar" },
      menuBtn,
      el("a", { class: "brand", href: ROOT + "index.html", html: ICON.logo + "Matematika<span class=\"sub\"> <span>·</span> alapoktól az olimpiáig</span>" }),
      el("div", { class: "spacer" }),
      el("button", { class: "icon-btn", type: "button", "aria-label": "Haladás átvitele másik eszközre", title: "Haladás átvitele (telefon ↔ laptop)", html: ICON.sync,
        onclick: () => Sync.run("open") }),
      el("a", { class: "icon-btn", href: ROOT + "index.html", "aria-label": "Főoldal", title: "Főoldal", html: ICON.home }),
      themeBtn);
    body.prepend(top);

    const side = el("nav", { class: "sidebar", "aria-label": "Tartalomjegyzék" });
    const search = el("input", { class: "search", type: "search", placeholder: "Keresés a leckék között…", "aria-label": "Keresés" });
    side.append(search);
    const cur = lessonById.get(currentId);
    for (const lv of CUR.levels) {
      const lessons = CUR.lessons.filter((l) => l.level === lv.id);
      if (!lessons.length) continue;
      const ready = lessons.filter(isReady);
      const done = ready.filter((l) => isDone(l.id)).length;
      const det = el("details", { class: "nav-level" });
      if (cur ? cur.level === lv.id : false) det.open = true;
      det.append(el("summary", null,
        el("span", { class: "lvl-num" }, String(lv.id)),
        el("span", null, lv.name),
        el("span", { class: "lvl-prog" }, ready.length ? done + "/" + ready.length : "")));
      for (const st of CUR.strands) {
        const ls = lessons.filter((l) => l.strand === st.id);
        if (!ls.length) continue;
        const box = el("div", { class: "nav-strand", style: "--strand:" + strandColor(st.id) },
          el("div", { class: "nav-strand-title" }, st.name));
        for (const l of ls) {
          const a = isReady(l)
            ? el("a", { class: "nav-lesson" + (l.id === currentId ? " current" : ""), href: href(l), "data-title": l.title.toLowerCase() },
                el("span", null, l.title), isDone(l.id) ? el("span", { class: "done-mark", title: "Kész" }, "✓") : null)
            : el("span", { class: "nav-lesson planned", title: "Készül", "data-title": l.title.toLowerCase() }, l.title);
          box.append(a);
        }
        det.append(box);
      }
      side.append(det);
    }
    search.addEventListener("input", () => {
      const q = search.value.trim().toLowerCase();
      for (const d of $$(".nav-level", side)) {
        let any = false;
        for (const s of $$(".nav-strand", d)) {
          let sAny = false;
          for (const a of $$(".nav-lesson", s)) {
            const hit = !q || a.dataset.title.includes(q);
            a.classList.toggle("nav-hidden", !hit);
            sAny = sAny || hit;
          }
          s.classList.toggle("nav-hidden", !sAny);
          any = any || sAny;
        }
        d.classList.toggle("nav-hidden", !any);
        if (q) d.open = any;
      }
    });
    body.append(side, el("div", { class: "scrim", onclick: () => body.classList.remove("nav-open") }));
    const curLink = $(".nav-lesson.current", side);
    if (curLink) setTimeout(() => curLink.scrollIntoView({ block: "center" }), 0);
  }

  /* ---------- óra-specifikus részek ---------- */
  function buildLessonParts(id) {
    const l = lessonById.get(id);
    const main = $("main.lesson");
    if (!l || !main) { if (main && !id.startsWith("_")) reportError("Ismeretlen lecke-azonosító: " + id); return; }
    const lv = levelById.get(l.level), st = strandById.get(l.strand);
    document.title = l.title + " – Matematika";

    const h1 = $("h1", main);
    const meta = el("div", { class: "lesson-meta" },
      el("a", { class: "chip level", href: ROOT + "index.html#szint-" + l.level }, l.level + ". szint · " + (lv ? lv.name : "")),
      st ? el("span", { class: "chip", style: "--strand:" + strandColor(st.id) }, el("span", { class: "dot" }), st.name) : null);
    if (h1) h1.before(meta); else main.prepend(meta);

    // előfeltételek
    const pre = (l.prereqs || []).map((p) => lessonById.get(p)).filter(Boolean);
    if (pre.length && !$(".prereq-box", main)) {
      const box = el("aside", { class: "prereq-box" }, el("strong", null, "Amire építünk:"));
      const ul = el("ul");
      for (const p of pre) ul.append(el("li", null, isReady(p) ? el("a", { href: href(p) }, p.title) : p.title,
        el("span", { style: "color:var(--fg-faint)" }, " (" + p.level + ". szint)")));
      box.append(ul);
      const anchor = $(".lead", main) || h1;
      if (anchor) anchor.after(box); else main.prepend(box);
    }

    // lábléc: kész-jelölés, lapozó, továbbvezető leckék
    const footer = el("footer", { class: "lesson-footer" });
    const btn = el("button", { class: "done-toggle" });
    const paint = () => { const d = isDone(id); btn.classList.toggle("is-done", d); btn.textContent = d ? "✓ Elvégeztem ezt a leckét" : "Megjelölöm elvégzettként"; };
    btn.addEventListener("click", () => { isDone(id) ? store.del("done:" + id) : store.set("done:" + id, "1"); paint(); });
    paint();
    footer.append(btn);

    // lapozó: a tanterv szerinti közvetlen szomszédok; ami még nem kész, az szürkén, link nélkül jelenik meg
    const i = CUR.lessons.findIndex((x) => x.id === id);
    const prev = CUR.lessons[i - 1], next = CUR.lessons[i + 1];
    const pager = el("div", { class: "pager" });
    const pageLink = (l, cls, label) => isReady(l)
      ? el("a", { class: cls, href: href(l) }, el("small", null, label), l.title)
      : el("span", { class: cls + " planned", title: "Készül" }, el("small", null, label + " (készül)"), l.title);
    if (prev) pager.append(pageLink(prev, "prev", "← Előző"));
    if (next) pager.append(pageLink(next, "next", "Következő →"));
    footer.append(pager);

    const succ = CUR.lessons.filter((x) => (x.prereqs || []).includes(id));
    if (succ.length) {
      const p = el("div", { class: "successors" }, el("strong", null, "Erre a leckére épül: "));
      succ.forEach((s, k) => { if (k) p.append(", "); p.append(isReady(s) ? el("a", { href: href(s) }, s.title) : s.title); });
      footer.append(p);
    }
    footer.append(siteCredit());
    main.append(footer);
  }

  /* ---------- licenc-sor: minden lecke és a főoldal alján ---------- */
  const siteCredit = () => el("p", { class: "site-credit" },
    "A tananyag közkincs (Public Domain, CC0 1.0): szabadon másolható, átdolgozható és felhasználható. ",
    el("a", { href: ROOT + "impresszum.html" }, "Impresszum és licenc"));

  /* ---------- dobozok ---------- */
  const BOX_LABEL = {
    def: "Definíció", thm: "Tétel", lemma: "Segédtétel", cor: "Következmény", proof: "Bizonyítás",
    example: "Példa", note: "Megjegyzés", warn: "Gyakori hiba", history: "Érdekesség", summary: "Összefoglalás", method: "Módszer",
  };
  const NUMBERED = new Set(["def", "thm", "lemma", "cor", "example"]);
  function buildBoxes(root) {
    const counters = {};
    for (const b of $$(".box", root)) {
      if ($(":scope > .box-title", b)) continue;
      const type = Object.keys(BOX_LABEL).find((t) => b.classList.contains(t)) || "note";
      let label = BOX_LABEL[type];
      if (NUMBERED.has(type)) {
        const key = type === "lemma" || type === "cor" ? "thm" : type;
        counters[key] = (counters[key] || 0) + 1;
        label = counters[key] + ". " + label.toLowerCase();
        label = label.charAt(0).toUpperCase() + label.slice(1);
        b.id = b.id || type + "-" + counters[key];
      }
      const t = el("span", { class: "box-title" }, label);
      if (b.dataset.title) t.append(" ", el("span", { class: "box-name", html: "(" + b.dataset.title + ")" }));
      b.prepend(t);
    }
  }

  /* ---------- feladatok ---------- */
  // Biztonságos kifejezés-kiértékelő: számok (tizedesvessző/pont), + - * / ^ ( ), sqrt, pi, π, √, gyök
  function evaluate(src) {
    let s = String(src).trim().toLowerCase()
      .replace(/−/g, "-").replace(/[·×]/g, "*").replace(/:/g, "/").replace(/π/g, "pi").replace(/√/g, "sqrt").replace(/gyök/g, "sqrt")
      .replace(/(\d),(\d)/g, "$1.$2").replace(/\s+/g, "");
    if (!s) return NaN;
    let i = 0;
    const peek = () => s[i];
    function num() {
      const m = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/.exec(s.slice(i));
      if (!m) throw 0; i += m[0].length; return parseFloat(m[0]);
    }
    function atom() {
      if (peek() === "(") { i++; const v = expr(); if (peek() !== ")") throw 0; i++; return v; }
      if (s.startsWith("sqrt", i)) { i += 4; return Math.sqrt(unary()); }
      if (s.startsWith("pi", i)) { i += 2; return Math.PI; }
      if (s[i] === "e" && !/[a-z]/.test(s[i + 1] || "")) { i += 1; return Math.E; }
      return num();
    }
    function postfix() {
      let v = atom();
      // implicit szorzás: 2pi, 3sqrt2, 2(3)
      while (i < s.length && (s[i] === "(" || s.startsWith("pi", i) || s.startsWith("sqrt", i))) v *= atom();
      return v;
    }
    function power() { const b = postfix(); if (peek() === "^") { i++; return Math.pow(b, unary()); } return b; }
    function unary() { if (peek() === "-") { i++; return -unary(); } if (peek() === "+") { i++; return unary(); } return power(); }
    function term() { let v = unary(); while (peek() === "*" || peek() === "/") { const o = s[i++]; const r = unary(); v = o === "*" ? v * r : v / r; } return v; }
    function expr() { let v = term(); while (peek() === "+" || peek() === "-") { const o = s[i++]; const r = term(); v = o === "+" ? v + r : v - r; } return v; }
    try { const v = expr(); if (i !== s.length) return NaN; return v; } catch (e) { return NaN; }
  }
  window.MatekEval = evaluate;
  const normText = (t) => String(t).trim().toLowerCase().replace(/\s+/g, " ").replace(/\s*([,;])\s*/g, "$1 ").replace(/\s*:\s*/g, ":").replace(/[.,;]\s*$/, "").trim();
  // data-tol megadva: |a−b| ≤ tol·max(1,|b|) (a régi viselkedés); alapból relatív 1e-6 + 1e-9 abszolút,
  // hogy a nagyon kicsi válaszoknál (pl. 4,5·10⁻⁶) se fogadjunk el bármit
  function closeEnough(a, b, tol) {
    if (tol == null || isNaN(tol)) return Math.abs(a - b) <= 1e-9 + 1e-6 * Math.abs(b);
    return Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
  }
  function checkAnswer(spec, input) {
    const type = spec.type || "number";
    const alts = spec.answer.split("|");
    if (type === "text") return alts.some((a) => normText(a) === normText(input));
    if (type === "set") {
      const want = alts[0].split(";").map(evaluate);
      let got = input.split(";").map(evaluate);
      // ha a tanuló vesszővel/szóközzel választotta el az egész számokat, azt is elfogadjuk
      if (got.length !== want.length && !input.includes(";") && want.every(Number.isInteger)) got = input.trim().split(/[\s,]+/).map(evaluate);
      if (got.some(isNaN) || got.length !== want.length) return false;
      const used = new Array(got.length).fill(false);
      return want.every((w) => { const k = got.findIndex((g, j) => !used[j] && closeEnough(g, w, spec.tol)); if (k < 0) return false; used[k] = true; return true; });
    }
    const v = evaluate(input);
    if (isNaN(v)) return null;
    return alts.some((a) => closeEnough(v, evaluate(a), spec.tol));
  }

  /* ---------- címkemagyarázatok ----------
     A feladat címkéje (data-tag) gomb lesz: ha fölé visszük az egeret, billentyűzettel rálépünk, vagy megérintjük,
     buborékban megjelenik a magyarázata. A szövegek az assets/js/tags.js-ben vannak (window.TAG_INFO, kulcs: a címke
     pontos szövege); csak olyan oldalon töltődik be, ahol van címke. Magyarázat nélküli címke sima címke marad. */
  const TagTips = {
    cur: null,      // a nyitott buborék: { chip, tip, pinned }
    hovered: false, // az egér a nyitott címke vagy a buborék fölött van
    timer: 0,
    init(chips) {
      if (!chips.length) return;
      loadScript(ROOT + "assets/js/tags.js").then(() => {
        const info = window.TAG_INFO || {};
        chips.forEach((chip, i) => { const t = info[chip.textContent]; if (t) this.attach(chip, t, i + 1); });
        document.documentElement.setAttribute("data-tags", "ready");
      }).catch((e) => reportError("címkék: " + e.message));
      // bezárás: koppintás/kattintás máshová, Esc; görgetéskor és átméretezéskor a buborék követi a címkét
      document.addEventListener("pointerdown", (e) => {
        if (this.cur && !this.cur.chip.contains(e.target) && !this.cur.tip.contains(e.target)) this.hide();
      }, true);
      document.addEventListener("keydown", (e) => { if (e.key === "Escape" && this.cur) this.hide(); });
      const follow = () => { if (this.cur) this.place(this.cur.chip, this.cur.tip); };
      window.addEventListener("scroll", follow, { passive: true, capture: true });
      window.addEventListener("resize", follow);
    },
    attach(span, text, n) {
      const tip = el("span", { class: "tag-tip", role: "tooltip", id: "tag-tip-" + n, hidden: true }, text);
      const chip = el("button", { type: "button", class: "ex-tag", "aria-describedby": tip.id }, span.textContent);
      span.replaceWith(chip);
      chip.after(tip);
      const isMouse = (e) => e.pointerType === "mouse";
      const enter = (e) => { if (!isMouse(e)) return; clearTimeout(this.timer); this.hovered = true; if (!this.cur || this.cur.chip !== chip) this.show(chip, tip, false); };
      const leave = (e) => {
        if (!isMouse(e)) return;
        this.hovered = false;
        clearTimeout(this.timer); // kis késleltetés, hogy az egér átérhessen a címkéről a buborékra
        this.timer = setTimeout(() => { if (this.cur && this.cur.chip === chip && !this.cur.pinned && !this.hovered) this.hide(); }, 200);
      };
      for (const x of [chip, tip]) { x.addEventListener("pointerenter", enter); x.addEventListener("pointerleave", leave); }
      // kattintás / koppintás / Enter / szóköz: nyitva rögzíti a buborékot, vagy ha már rögzítve van, bezárja
      chip.addEventListener("click", () => {
        if (this.cur && this.cur.chip === chip && this.cur.pinned) this.hide();
        else this.show(chip, tip, true);
      });
      chip.addEventListener("focus", () => { if (chip.matches(":focus-visible")) this.show(chip, tip, false); });
      chip.addEventListener("blur", () => { if (this.cur && this.cur.chip === chip && !this.hovered) this.hide(); });
    },
    show(chip, tip, pinned) {
      if (this.cur && this.cur.chip !== chip) this.hide();
      tip.hidden = false;
      chip.classList.add("open");
      this.cur = { chip, tip, pinned: pinned || (this.cur ? this.cur.pinned : false) };
      this.place(chip, tip);
    },
    hide() {
      if (!this.cur) return;
      this.cur.tip.hidden = true;
      this.cur.chip.classList.remove("open");
      this.cur = null; this.hovered = false;
    },
    // a címke fölé, ha a felső sáv alatt van hely, különben alá; mindig az ablakon belül
    place(chip, tip) {
      const r = chip.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight, gap = 10, m = 8;
      const top0 = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--topbar-h")) || 0) + m;
      const above = r.top - gap - h >= top0;
      const left = Math.max(m, Math.min(r.left + r.width / 2 - w / 2, document.documentElement.clientWidth - w - m));
      tip.dataset.side = above ? "above" : "below";
      tip.style.left = left + "px";
      tip.style.top = (above ? r.top - gap - h : r.bottom + gap) + "px";
      tip.style.setProperty("--arrow-x", Math.max(12, Math.min(r.left + r.width / 2 - left, w - 12)) + "px");
    },
  };

  function buildExercises(root, lessonId) {
    let n = 0;
    for (const ex of $$(".exercise", root)) {
      n++;
      const key = "ex:" + lessonId + ":" + (ex.dataset.key || n); // data-key: állandó azonosító (beszúráskor sem csúszik el)
      const d = parseInt(ex.dataset.difficulty || "1", 10);
      const head = el("div", { class: "ex-head" },
        el("span", null, n + ". feladat"),
        el("span", { class: "stars", title: ["", "Gyakorló", "Haladó", "Kihívás"][d] || "" }, "★".repeat(Math.max(1, Math.min(3, d)))),
        ex.dataset.tag ? el("span", { class: "ex-tag" }, ex.dataset.tag) : null);
      const solvedMark = el("span", { class: "solved" }, store.get(key) === "1" ? "✓ megoldva" : "");
      head.append(solvedMark);
      ex.prepend(head);
      ex.id = ex.id || "feladat-" + n;
      const markSolved = () => { store.set(key, "1"); solvedMark.textContent = "✓ megoldva"; };

      for (const c of $$(".check", ex)) {
        if (!c.dataset.answer) { reportError("check data-answer nélkül: " + ex.id); continue; }
        const spec = { answer: c.dataset.answer, type: c.dataset.type, tol: c.dataset.tol ? parseFloat(c.dataset.tol) : null };
        const inp = el("input", { type: "text", inputmode: spec.type === "text" ? "text" : "decimal", autocomplete: "off", spellcheck: "false",
          placeholder: c.dataset.placeholder || (spec.type === "set" ? "pl. 2; -3" : "válasz"), "aria-label": "Válasz" });
        const fb = el("span", { class: "feedback", "aria-live": "polite" });
        const go = () => {
          const r = checkAnswer(spec, inp.value);
          inp.classList.remove("ok", "bad"); fb.className = "feedback";
          if (r === null) { fb.textContent = "Nem tudom értelmezni – számot vagy pl. 3/4 alakot írj."; return; }
          if (r) { inp.classList.add("ok"); fb.classList.add("ok"); fb.textContent = "Helyes! ✓"; markSolved(); }
          else { inp.classList.add("bad"); fb.classList.add("bad"); fb.textContent = "Még nem jó – próbáld újra, vagy nézd meg a tippet."; }
        };
        inp.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
        c.append(...[c.dataset.label ? el("span", { class: "label", html: c.dataset.label }) : null, inp,
          c.dataset.unit ? el("span", { class: "unit", html: c.dataset.unit }) : null,
          el("button", { type: "button", onclick: go }, "Ellenőrzés"), fb].filter(Boolean));
      }
      for (const ul of $$("ul.mc", ex)) {
        for (const li of $$(":scope > li", ul)) {
          li.setAttribute("role", "button"); li.tabIndex = 0;
          const pick = () => {
            const ok = li.hasAttribute("data-correct");
            li.classList.add(ok ? "ok" : "bad");
            if (ok) markSolved();
          };
          li.addEventListener("click", pick);
          li.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
        }
      }
      for (const dt of $$("details.hint, details.solution", ex)) {
        if (!$(":scope > summary", dt)) dt.prepend(el("summary", null, dt.classList.contains("hint") ? "Tipp" : "Megoldás"));
      }
    }
    for (const dt of $$("details.more", root)) if (!$(":scope > summary", dt)) dt.prepend(el("summary", null, "Részletek"));
    TagTips.init($$(".exercise > .ex-head > .ex-tag", root));
  }

  /* ---------- KaTeX ---------- */
  const MACROS = {
    "\\N": "\\mathbb{N}", "\\Z": "\\mathbb{Z}", "\\Q": "\\mathbb{Q}", "\\R": "\\mathbb{R}", "\\C": "\\mathbb{C}",
    "\\lnko": "\\operatorname{lnko}", "\\lkkt": "\\operatorname{lkkt}",
    "\\tg": "\\operatorname{tg}", "\\ctg": "\\operatorname{ctg}", "\\arctg": "\\operatorname{arc\\,tg}", "\\arcctg": "\\operatorname{arc\\,ctg}",
    "\\abs": "\\left|#1\\right|", "\\floor": "\\left\\lfloor #1\\right\\rfloor", "\\ceil": "\\left\\lceil #1\\right\\rceil",
    "\\vek": "\\overrightarrow{#1}", "\\szakasz": "\\overline{#1}",
    // intervallumok: \intoo{a}{b} = ]a; b[, \intcc = [a; b], \intco = [a; b[, \intoc = ]a; b] (helyes térköz, negatív végpont is)
    "\\intoo": "\\mathopen{]}#1;\\,#2\\mathclose{[}", "\\intcc": "\\mathopen{[}#1;\\,#2\\mathclose{]}",
    "\\intco": "\\mathopen{[}#1;\\,#2\\mathclose{[}", "\\intoc": "\\mathopen{]}#1;\\,#2\\mathclose{]}",
    "\\dd": "\\,\\mathrm{d}", "\\P": "\\operatorname{P}", "\\E": "\\operatorname{E}", "\\D": "\\operatorname{D}",
  };
  window.MATEK_MACROS = MACROS;
  function renderMath(root) {
    if (!window.renderMathInElement) { reportError("KaTeX nem töltődött be"); return; }
    renderMathInElement(root, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "\\[", right: "\\]", display: true },
        { left: "$", right: "$", display: false },
        { left: "\\(", right: "\\)", display: false },
      ],
      ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code", "option", "input"],
      ignoredClasses: ["no-math"],
      macros: MACROS,
      throwOnError: false,
      strict: "ignore",
      trust: false,
      errorCallback: (msg, err) => reportError("KaTeX: " + msg + " " + (err && err.message ? err.message : "")),
    });
    for (const e of $$(".katex-error", root)) reportError("KaTeX: " + (e.getAttribute("title") || e.textContent));
    // a képlet utáni írásjel / rag (pl. "$x$-et.") ne törjön külön sorba
    // (az auto-render minden képletet egy osztály nélküli <span>-be tesz – azt ragasztjuk az utána jövő szöveghez)
    for (const k of $$(".katex", root)) {
      if (k.closest(".katex-display")) continue;
      let host = k;
      while (host.parentNode && host.parentNode.tagName === "SPAN" && !host.parentNode.className && host.parentNode.childNodes.length === 1) host = host.parentNode;
      if (host.parentNode && host.parentNode.classList && host.parentNode.classList.contains("nowrap")) continue;
      // előtte: nyitó zárójel / idézőjel („($x$", „„$3$-at"); utána: rag és írásjel
      const pv = host.previousSibling, nx = host.nextSibling;
      const mp = pv && pv.nodeType === 3 ? /[(\[„“"‘'«]+$/u.exec(pv.data) : null;
      const mn = nx && nx.nodeType === 3 ? /^(?:[-‑–][\p{L}]+)?(?:\u00a0[^\s\u00a0]+)?[.,;:!?)\]…”"'’»]*/u.exec(nx.data) : null;
      if (!(mp && mp[0]) && !(mn && mn[0])) continue;
      const wrap = el("span", { class: "nowrap" });
      host.before(wrap);
      if (mp && mp[0]) { wrap.append(document.createTextNode(mp[0])); pv.data = pv.data.slice(0, pv.data.length - mp[0].length); }
      wrap.append(host);
      if (mn && mn[0]) { wrap.append(document.createTextNode(mn[0])); nx.data = nx.data.slice(mn[0].length); }
      // A .nowrap a képlet utolsó „atomját" (.base) ragasztja a szöveghez; a többi atomot egy törhető csoportba tesszük,
      // így a hosszú képlet belül (=, + után) törhet, de a rag/írásjel nem szakad le (Chrome-ban az inline-block utáni
      // törést a szülő white-space-e dönti el – ezért nem elég a .katex-re normal-t tenni).
      const html = $(".katex-html", k);
      const bases = html ? [...html.children].filter((e) => e.classList.contains("base")) : [];
      if (bases.length > 1) {
        const grp = el("span", { class: "kgrp" });
        bases[0].before(grp);
        for (const b of bases.slice(0, -1)) grp.append(b);
      }
    }
  }

  /* ---------- Geometria (JSXGraph) ---------- */
  const Geo = {
    boards: [],
    colors() {
      const cs = getComputedStyle(document.documentElement);
      const v = (n) => cs.getPropertyValue(n).trim();
      const dark = currentTheme() === "dark";
      return {
        dark,
        fg: v("--fg"), muted: v("--fg-muted"), faint: v("--fg-faint"), bg: v("--bg-elev"), grid: v("--border"),
        blue: dark ? "#7ea6ff" : "#2357c6", red: dark ? "#ff6b6b" : "#d32f2f", green: dark ? "#5cc98a" : "#1d7a46",
        orange: dark ? "#ffb066" : "#d9650b", purple: dark ? "#c39bf2" : "#7a3fb8", teal: dark ? "#5cc6d1" : "#0f6f7a",
        yellow: dark ? "#f5c84c" : "#e0a800", gray: dark ? "#8a8f99" : "#7a7f88",
        fill: dark ? 0.22 : 0.15,
      };
    },
    applyDefaults(C) {
      const O = JXG.Options;
      O.text.strokeColor = C.fg;
      O.text.fontSize = 15;
      O.point.strokeColor = C.blue; O.point.fillColor = C.blue; O.point.size = 3;
      O.point.label = { strokeColor: C.fg, fontSize: 15 };
      O.label = O.label || {}; O.label.strokeColor = C.fg; // glider, metszéspont, felezőpont stb. felirata is témaszínű
      for (const t of ["glider", "intersection", "midpoint", "mirrorelement", "reflection", "otherintersection", "orthogonalprojection", "parallelpoint", "perpendicularpoint"]) {
        O[t] = O[t] || {}; O[t].label = Object.assign({}, O[t].label, { strokeColor: C.fg });
      }
      O.line.strokeColor = C.fg; O.line.strokeWidth = 2;
      O.segment = O.segment || {}; O.segment.strokeColor = C.fg;
      O.circle.strokeColor = C.blue; O.circle.strokeWidth = 2;
      O.polygon.fillColor = C.blue; O.polygon.fillOpacity = C.fill; O.polygon.borders = { strokeColor: C.fg, strokeWidth: 2 };
      O.angle.fillColor = C.orange; O.angle.strokeColor = C.orange; O.angle.fillOpacity = 0.3; O.angle.radius = 0.6;
      O.angle.label = { strokeColor: C.orange };
      O.functiongraph = O.functiongraph || {}; O.functiongraph.strokeColor = C.blue; O.functiongraph.strokeWidth = 2.5;
      O.curve.strokeColor = C.blue; O.curve.strokeWidth = 2.5;
      O.slider = O.slider || {};
      // összefésülés, nem csere: a csúszka saját alapértékei (drawLabels:false, strokeWidth:3 stb.) maradjanak
      const mergeInto = (o, k, v) => { o[k] = Object.assign({}, o[k], v); };
      mergeInto(O.slider, "baseline", { strokeColor: C.muted }); mergeInto(O.slider, "highline", { strokeColor: C.blue });
      mergeInto(O.slider, "ticks", { strokeColor: C.muted }); O.slider.fillColor = C.blue; O.slider.strokeColor = C.blue;
      mergeInto(O.slider, "label", { strokeColor: C.fg });
      // valódi mínuszjel (U+2212) a hu-HU számformázásban (csúszka- és tengelyfeliratok)
      const GE = JXG.GeometryElement && JXG.GeometryElement.prototype;
      if (GE && GE.formatNumberLocale && !GE._huMinus) {
        const orig = GE.formatNumberLocale;
        GE.formatNumberLocale = function (...a) { const r = orig.apply(this, a); return typeof r === "string" ? r.replace(/-/g, "\u2212") : r; };
        GE._huMinus = true;
      }
      O.board.intl = { enabled: true, locale: "hu-HU" }; // tizedesvessző a tengelyfeliratokon, csúszkákon
      O.board.showCopyright = false;
      O.board.showInfobox = false;
    },
    make(fig) {
      if (!window.JXG) { reportError("JSXGraph nem töltődött be"); return; }
      const code = fig._geoCode;
      const bbox = (fig.dataset.bbox || "-5,5,5,-5").split(",").map(Number);
      const C = Geo.colors();
      Geo.applyDefaults(C);
      let div = fig._geoDiv;
      if (!div) {
        div = el("div", { class: "geo-board", id: "geo-" + Math.random().toString(36).slice(2, 9) });
        div.style.setProperty("--ratio", fig.dataset.ratio || String(Math.abs((bbox[2] - bbox[0]) / (bbox[1] - bbox[3]))));
        fig.prepend(div);
        fig._geoDiv = div;
        if (fig.dataset.interactive !== "false" && !$(".geo-hint", fig)) {
          const hint = el("div", { class: "geo-hint" }, fig.dataset.hint || "A kék pontok egérrel vagy ujjal mozgathatók.");
          if (fig.dataset.hint !== "") div.after(hint);
        }
      }
      const axis = fig.dataset.axis === "true";
      const grid = fig.dataset.grid === "true";
      const opts = {
        boundingbox: bbox, keepaspectratio: fig.dataset.keepaspect !== "false", axis,
        grid: grid ? { majorStep: 1, strokeColor: C.grid } : false,
        showNavigation: fig.dataset.nav === "true", showCopyright: false, pan: { enabled: fig.dataset.nav === "true" }, zoom: { enabled: fig.dataset.nav === "true", wheel: true },
        resize: { enabled: true, throttle: 100 },
        defaultAxes: { x: { strokeColor: C.muted, ticks: { strokeColor: C.grid, label: { strokeColor: C.muted } } }, y: { strokeColor: C.muted, ticks: { strokeColor: C.grid, label: { strokeColor: C.muted } } } },
      };
      try {
        const b = JXG.JSXGraph.initBoard(div.id, opts);
        fig._geoBoard = b;
        b.suspendUpdate();
        // a kód változói: b (tábla), C (színek), JXG
        new Function("b", "C", "JXG", code)(b, C, JXG);
        b.unsuspendUpdate();
      } catch (e) {
        reportError("Ábra (" + (fig.id || "névtelen") + "): " + e.message);
        div.after(el("div", { class: "geo-error" }, "Ábrahiba: " + e.message));
      }
    },
    init(root) {
      for (const fig of $$("figure.geo", root)) {
        const sc = $("script[type='text/geo']", fig);
        if (!sc) { reportError("figure.geo <script type=text/geo> nélkül"); continue; }
        fig._geoCode = sc.textContent;
        sc.remove();
        Geo.boards.push(fig);
        // csak láthatóvá váláskor rajzolunk (lusta), de dump/teszt esetén azonnal
        if ("IntersectionObserver" in window && !navigator.webdriver && !/HeadlessChrome/.test(navigator.userAgent)) {
          const io = new IntersectionObserver((ents) => { if (ents.some((x) => x.isIntersecting)) { io.disconnect(); Geo.make(fig); } }, { rootMargin: "300px" });
          io.observe(fig);
        } else Geo.make(fig);
      }
    },
    redrawAll() {
      for (const fig of Geo.boards) {
        if (!fig._geoBoard) continue;
        JXG.JSXGraph.freeBoard(fig._geoBoard);
        fig._geoBoard = null;
        fig._geoDiv.innerHTML = "";
        Geo.make(fig);
      }
      for (const s of $$("figure.svg")) s.dispatchEvent(new CustomEvent("themechange"));
    },
  };
  window.Geo = Geo;

  /* ---------- főoldal ---------- */
  function buildHome() {
    const host = $("#curriculum");
    if (!host) return;
    const legend = el("div", { class: "strand-legend" });
    for (const s of CUR.strands) legend.append(el("span", { class: "chip", style: "--strand:" + strandColor(s.id) }, el("span", { class: "dot" }), s.name));
    host.append(legend);
    const grid = el("div", { class: "level-grid" });
    for (const lv of CUR.levels) {
      const ls = CUR.lessons.filter((l) => l.level === lv.id);
      const ready = ls.filter(isReady);
      const done = ready.filter((l) => isDone(l.id)).length;
      const pct = ready.length ? Math.round((100 * done) / ready.length) : 0;
      const strands = CUR.strands.filter((s) => ls.some((l) => l.strand === s.id));
      grid.append(el("a", { class: "level-card", href: "#szint-" + lv.id, style: "text-decoration:none;color:inherit" },
        el("h2", null, el("span", { class: "lvl-num" }, String(lv.id)), lv.name),
        el("div", { class: "grades" }, lv.grades + " · " + ls.length + " lecke" + (ready.length < ls.length ? " (" + ready.length + " kész)" : "")),
        el("p", null, lv.description),
        el("div", { class: "progress", title: done + "/" + ready.length + " elvégezve" }, el("i", { style: "width:" + pct + "%" })),
        el("div", { class: "progress-label" }, done + " / " + ready.length + " elvégezve"),
        el("div", { class: "strand-row" }, strands.map((s) => el("span", { class: "chip", style: "--strand:" + strandColor(s.id) }, el("span", { class: "dot" }), s.short || s.name)))));
    }
    host.append(grid);
    for (const lv of CUR.levels) {
      const ls = CUR.lessons.filter((l) => l.level === lv.id);
      if (!ls.length) continue;
      const sec = el("section", { class: "level-detail", id: "szint-" + lv.id },
        el("h2", null, lv.id + ". szint – " + lv.name + " ", el("span", { style: "font-weight:400;color:var(--fg-faint);font-size:.8em" }, "(" + lv.grades + ")")));
      if (lv.goal) sec.append(el("p", { class: "lead" }, lv.goal));
      for (const s of CUR.strands) {
        const sl = ls.filter((l) => l.strand === s.id);
        if (!sl.length) continue;
        const ul = el("ul", { class: "lesson-list" });
        for (const l of sl) {
          const inner = [l.title, isDone(l.id) ? el("span", { class: "done-mark" }, "✓") : null, l.summary ? el("small", null, l.summary) : null];
          ul.append(el("li", null, isReady(l) ? el("a", { href: href(l) }, ...inner) : el("span", { class: "planned", title: "Készül" }, ...inner)));
        }
        sec.append(el("div", { class: "strand-block", style: "--strand:" + strandColor(s.id) }, el("h3", null, s.name), ul));
      }
      host.append(sec);
    }
    host.after(el("footer", { class: "home-footer" }, siteCredit()));
  }

  /* ---------- indítás ---------- */
  function start() {
    const id = document.body.dataset.lesson || null;
    try { buildChrome(id); } catch (e) { reportError("chrome: " + e.message); }
    const main = $("main");
    try { if (id) buildLessonParts(id); else buildHome(); } catch (e) { reportError("lesson: " + e.message); }
    try { buildBoxes(main); } catch (e) { reportError("boxes: " + e.message); }
    try { buildExercises(main, id || "home"); } catch (e) { reportError("exercises: " + e.message); }
    try { renderMath(main); } catch (e) { reportError("math: " + e.message); }
    try { Geo.init(main); } catch (e) { reportError("geo: " + e.message); }
    const syncHash = () => { if (/^#haladas=\d/.test(location.hash)) Sync.run("hash"); };
    syncHash();
    window.addEventListener("hashchange", syncHash); // ugyanabban a fülben megnyitott link: nincs újratöltés
    document.documentElement.setAttribute("data-ready", "1");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
