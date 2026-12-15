const EN = {
  "nav.histoire": "Story",
  "nav.preuves": "Credentials",
  "nav.clinic": "Project",
  "nav.contact": "Contact",
  "hero.role": "Bachelor in Digitalisation and Data Science",
  "hero.lead": "I like understanding complex systems. But what really drives me is making them simple and useful for others.",
  "hero.action": "Get in touch",
  "h.histoire": "My story",
  "s1.t": "Who I am",
  "s1.p": "A translator of complexity: data, artificial intelligence, development. Simple. And useful.",
  "s2.t": "What changed",
  "s2.p": "At first, I wanted the effort to be seen. It was technically complex. Nobody noticed. I was frustrated. Today, I want it to disappear. It is not the user's job to understand the complexity. It is mine to make it invisible.",
  "s3.t": "My compass",
  "s3.p": "Understand before acting: what I know, what I do not know yet. Intellectual honesty, continuous learning, autonomy, quality.",
  "s4.t": "My drive, my limits",
  "s4.p": "Building for real. Learning, programming, creating, designing, solving, discovering. What annoys me: sloppy work, lack of rigour, empty-shell competence.",
  "s5.t": "Self-awareness",
  "s5.p": "My strength: connecting. I learn on my own, I connect several disciplines, I turn an idea into a project. My risk: spreading myself thin, wanting to explore too many subjects at once. It is my main area to improve.",
  "s6.t": "Me and others",
  "s6.p": "Peers, not rivals. I try to understand what each person can bring, rather than ranking them. I learn from others, and I share when I can be useful. Comparing only has value on observable facts and results.",
  "s7.t": "My direction",
  "s7.p": "Bringing four worlds together: data, artificial intelligence, development, user experience, to solve real problems.",
  "s8.t": "What sets me apart",
  "s8.p": "Three flawless candidates. I do not stop at the technology: why build it? for whom? what value?",
  quote: "“If a user has to make an effort to understand what I built, then I still have work to do.”",
  "h.preuves": "Credentials",
  "p1.t": "GCI World, April 2026",
  "p1.p": "Course on the fundamental theories and implementations of data science, Matsuo-Iwasawa Laboratory, University of Tokyo. Final assessment passed. Issued on 31 August 2026.",
  "p2.t": "Agile project management with Scrum",
  "p2.p": "MOOC Gestion de Projet, specialisation. Obtained on 21 November 2026. Partial validation of the course.",
  "p3.t": "Common core GdP 28",
  "p3.p": "MOOC Gestion de Projet. Obtained on 28 October 2026. Partial validation of the course.",
  "h.clinic": "Academic project: clinical data",
  "c.titre": "Determinants of mortality and length of stay in intensive care",
  "c1.t": "Question",
  "c1.p": "Which factors explain mortality and length of stay?",
  "c2.t": "Data",
  "c2.p": "Clinic database: 100 intensive-care stays, 32 variables (demographics, admission, vital signs, biology, interventions).",
  "c3.t": "Method",
  "c3.p": "Normality and association tests, then four models: logistic, Firth, linear, Cox. Tools: R (gtsummary, ggplot2, survival, pROC, logistf).",
  "c4.t": "What we found",
  "c4.p": "In-hospital mortality: 35 deaths out of 100 stays. Among the variables tested, lactate stands out: median value 3.51 in patients who died versus 1.30 in survivors (Wilcoxon test, p < 0.001). Age, sex, unit and vasopressors do not stand out.",
  "c5.t": "Limits",
  "c5.p": "Sample of 100 stays, no external validation, severity scores not included. For length of stay, the report's linear models use only 10 stays: inconclusive.",
  "c6.t": "Setting",
  "c6.p": "Group project of three people, co-signed report. My role: I did most of the work in R (data cleaning, descriptive statistics, visualizations and statistical tests).",
  "c.fig": "Figure 5 of the group report: mortality by shock status (lactate > 2 mmol/L). The chart is in French.",
  "h.contact": "Contact",
  "k1.t": "Email"
};

const UI = {
  fr: { langBtn: "EN", langLabel: "Switch to English", themeDark: "Sombre", themeLight: "Clair", themeLabel: "Changer de thème", pause: "Pause", resume: "Reprendre", pauseLabel: "Mettre le mouvement en pause", resumeLabel: "Reprendre le mouvement" },
  en: { langBtn: "FR", langLabel: "Passer en français", themeDark: "Dark", themeLight: "Light", themeLabel: "Change theme", pause: "Pause", resume: "Resume", pauseLabel: "Pause motion", resumeLabel: "Resume motion" }
};

const root = document.documentElement;
const langBtn = document.getElementById("lang");
const themeBtn = document.getElementById("theme");
const nodes = [...document.querySelectorAll("[data-i18n]")].filter((n) => n !== themeBtn);
const nav = document.querySelector("header nav");

nodes.forEach((n) => { n.dataset.fr = n.textContent; });
const navLabelFr = nav.getAttribute("aria-label");

let lang = "fr";
let theme = "light";

function store(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }
function load(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }

function applyLang(next) {
  lang = next;
  root.lang = next;
  nodes.forEach((n) => { n.textContent = next === "en" ? EN[n.dataset.i18n] : n.dataset.fr; });
  nav.setAttribute("aria-label", next === "en" ? "Navigation" : navLabelFr);
  langBtn.textContent = UI[next].langBtn;
  langBtn.setAttribute("aria-label", UI[next].langLabel);
  applyTheme(theme);
  renderPause();
  buildTitles();
  fitSignature();
}

function applyTheme(next) {
  theme = next;
  root.dataset.theme = next;
  themeBtn.textContent = next === "dark" ? UI[lang].themeLight : UI[lang].themeDark;
  themeBtn.setAttribute("aria-label", UI[lang].themeLabel);
}

// Footer élastique. Valeurs : fiche comp-footer-textpressure-reactbits (lue le 13 déc.). Code réécrit, rien copié (licence non lue).
// Lecture de la fiche, non copiée : « position / écart » de l'onde au repos est lu ici comme position de la lettre dans le mot (0 à 1), une crête sur le mot.
const signature = document.getElementById("signature");
const foot = signature.parentElement;
const pauseBtn = document.getElementById("pause");
const reduceQuery = matchMedia("(prefers-reduced-motion: reduce)");
let lastWidth = 0;
let paused = false;

const RADIUS = 0.5;
const LAG_MS = 1000 * 0.5 * 0.5;
const IDLE_TAU_MS = 320;
const IDLE_PERIOD_S = 3.2;
const RIPPLE_S = 1.3;
const RIPPLE_SPEED = 1.25;
const RIPPLE_MAX = 6;
const SLEEP_AFTER = 60;
const REST = '"wght" 100, "wdth" 25';

const signatureText = signature.textContent.trim();
signature.textContent = "";
const srText = document.createElement("span");
srText.className = "sr";
srText.textContent = signatureText;
signature.appendChild(srText);
const chars = [...signatureText].map((c) => {
  const s = document.createElement("span");
  s.className = "sig-ch";
  s.setAttribute("aria-hidden", "true");
  s.textContent = c === " " ? " " : c;
  signature.appendChild(s);
  return s;
});

const pointer = { x: 0, y: 0, sx: 0, sy: 0, seen: false };
let ripples = [];
let idleMix = 0;
let clock = 0;
let lastT = 0;
let raf = 0;
let still = 0;
let lastKey = "";
let visible = true;

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const idleOn = () => !paused && !reduceQuery.matches;

function wake() {
  if (raf || !visible) return;
  lastT = 0;
  still = 0;
  raf = requestAnimationFrame(frame);
}

function feedPointer(x, y) {
  if (!pointer.seen) { pointer.sx = x; pointer.sy = y; }
  pointer.x = x;
  pointer.y = y;
  pointer.seen = true;
  wake();
}

function frame(t) {
  raf = 0;
  if (!visible) return;
  const dt = lastT ? Math.min(t - lastT, 64) : 16;
  lastT = t;
  clock += dt / 1000;

  const k = 1 - Math.exp(-dt / LAG_MS);
  pointer.sx += (pointer.x - pointer.sx) * k;
  pointer.sy += (pointer.y - pointer.sy) * k;
  const wantIdle = idleOn() && !pointer.seen ? 1 : 0;
  idleMix += (wantIdle - idleMix) * (1 - Math.exp(-dt / IDLE_TAU_MS));
  ripples = ripples.filter((r) => (t - r.t0) / 1000 < RIPPLE_S);

  const rects = chars.map((c) => c.getBoundingClientRect());
  const W = signature.getBoundingClientRect().width;
  const band = Math.max(W * 0.14, 32);
  const n = chars.length;
  const settings = rects.map((r, i) => {
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    let p = 0;
    if (pointer.seen) p = clamp01(1 - Math.hypot(pointer.sx - cx, pointer.sy - cy) / (W * RADIUS));
    if (idleMix > 0.001) {
      const pos = n > 1 ? i / (n - 1) : 0;
      const crest = 0.5 + 0.5 * Math.cos(2 * Math.PI * (pos - clock / IDLE_PERIOD_S));
      p = Math.max(p, idleMix * crest * crest);
    }
    for (const rp of ripples) {
      const age = (t - rp.t0) / 1000;
      const d = Math.hypot(rp.x - cx, rp.y - cy);
      const inten = clamp01(1 - Math.abs(d - W * RIPPLE_SPEED * age) / band) * (1 - age / RIPPLE_S);
      p = Math.max(p, inten);
    }
    const wdth = Math.min(151, Math.max(25, Math.floor(5 + 200 * p)));
    const wght = Math.floor(100 + 900 * p);
    return '"wght" ' + wght + ', "wdth" ' + wdth;
  });
  chars.forEach((c, i) => { c.style.fontVariationSettings = settings[i]; });

  const key = settings.join("|");
  still = key === lastKey ? still + 1 : 0;
  lastKey = key;
  if (still > SLEEP_AFTER && !ripples.length) return;
  raf = requestAnimationFrame(frame);
}

function naturalWidth() {
  return chars.reduce((w, c) => w + c.getBoundingClientRect().width, 0);
}

function fitSignature() {
  const style = getComputedStyle(foot);
  const available = foot.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  if (!available) return;
  chars.forEach((c) => { c.style.fontVariationSettings = REST; });
  // Le corps est réglé par les paliers CSS de `.signature`, pas ici.
  lastWidth = foot.clientWidth;
  lastKey = "";
  wake();
}

function renderPause() {
  pauseBtn.hidden = reduceQuery.matches;
  pauseBtn.textContent = paused ? UI[lang].resume : UI[lang].pause;
  pauseBtn.setAttribute("aria-label", paused ? UI[lang].resumeLabel : UI[lang].pauseLabel);
}

pauseBtn.addEventListener("click", () => { paused = !paused; renderPause(); wake(); });
reduceQuery.addEventListener("change", () => { renderPause(); wake(); });

window.addEventListener("pointermove", (e) => feedPointer(e.clientX, e.clientY));
window.addEventListener("pointerdown", (e) => {
  feedPointer(e.clientX, e.clientY);
  if (reduceQuery.matches) return;
  ripples.push({ x: e.clientX, y: e.clientY, t0: performance.now() });
  if (ripples.length > RIPPLE_MAX) ripples.shift();
});
const unsee = () => { pointer.seen = false; wake(); };
window.addEventListener("pointercancel", unsee);
window.addEventListener("pointerup", (e) => { if (e.pointerType === "touch") unsee(); });
document.documentElement.addEventListener("pointerleave", unsee);
window.addEventListener("scroll", wake, { capture: true, passive: true });
new IntersectionObserver((entries) => {
  visible = entries[entries.length - 1].isIntersecting;
  if (visible) wake();
}).observe(signature);

// Onde sur les titres (SPEC : « même onde sur les titres »). Formule de la fiche footer (pression selon la distance au pointeur, retard 250 ms, rayon 0,5 × largeur du titre).
// Adaptation : le repos reste l'aspect actuel du titre (poids et largeur lus dans le CSS) ; la pression monte vers wght 1000 et wdth 151. Pas d'onde au repos.
const titleEls = [...document.querySelectorAll(".hero h1, .band h2")];
let titles = [];
const tp = { x: 0, y: 0, sx: 0, sy: 0, seen: false };
let tRaf = 0;
let tLast = 0;
let tStill = 0;

function splitTitle(h) {
  const old = h.querySelector(":scope > .sr");
  const text = (old ? old.textContent : h.textContent).trim();
  const cs = getComputedStyle(h);
  const rest = { w: parseFloat(cs.fontWeight) || 400, d: parseFloat(cs.fontStretch) || 100 };
  const restSet = '"wght" ' + rest.w + ', "wdth" ' + rest.d;
  h.textContent = "";
  const sr = document.createElement("span");
  sr.className = "sr";
  sr.textContent = text;
  h.appendChild(sr);
  const spans = [];
  const words = text.split(" ");
  words.forEach((word, wi) => {
    const w = document.createElement("span");
    w.className = "tw";
    w.setAttribute("aria-hidden", "true");
    for (const c of word) {
      const s = document.createElement("span");
      s.className = "tl";
      s.textContent = c;
      s.style.fontVariationSettings = restSet;
      w.appendChild(s);
      spans.push(s);
    }
    h.appendChild(w);
    if (wi < words.length - 1) h.appendChild(document.createTextNode(" "));
  });
  return { el: h, spans, rest, restSet, last: spans.map(() => restSet), active: false };
}

function buildTitles() {
  titles = titleEls.map(splitTitle);
  tWake();
}

function tWake() {
  if (tRaf) return;
  tLast = 0;
  tStill = 0;
  tRaf = requestAnimationFrame(tFrame);
}

function tFrame(t) {
  tRaf = 0;
  const dt = tLast ? Math.min(t - tLast, 64) : 16;
  tLast = t;
  const k = 1 - Math.exp(-dt / LAG_MS);
  tp.sx += (tp.x - tp.sx) * k;
  tp.sy += (tp.y - tp.sy) * k;
  let changed = false;
  for (const T of titles) {
    const r = T.el.getBoundingClientRect();
    const reach = r.width * RADIUS;
    const near = tp.seen && tp.sx > r.left - reach && tp.sx < r.right + reach && tp.sy > r.top - reach && tp.sy < r.bottom + reach;
    if (!near && !T.active) continue;
    const rects = T.spans.map((s) => s.getBoundingClientRect());
    let titleChanged = false;
    rects.forEach((rc, i) => {
      let p = 0;
      if (near) p = clamp01(1 - Math.hypot(tp.sx - (rc.left + rc.width / 2), tp.sy - (rc.top + rc.height / 2)) / reach);
      const v = '"wght" ' + Math.floor(T.rest.w + (1000 - T.rest.w) * p) + ', "wdth" ' + Math.floor(T.rest.d + (151 - T.rest.d) * p);
      if (v !== T.last[i]) { T.spans[i].style.fontVariationSettings = v; T.last[i] = v; titleChanged = true; }
    });
    T.active = near || titleChanged;
    if (titleChanged) changed = true;
  }
  tStill = changed ? 0 : tStill + 1;
  if (tStill > SLEEP_AFTER) return;
  tRaf = requestAnimationFrame(tFrame);
}

window.addEventListener("pointermove", (e) => {
  if (!tp.seen) { tp.sx = e.clientX; tp.sy = e.clientY; }
  tp.x = e.clientX;
  tp.y = e.clientY;
  tp.seen = true;
  tWake();
});
const tUnsee = () => { tp.seen = false; tWake(); };
window.addEventListener("pointercancel", tUnsee);
window.addEventListener("pointerup", (e) => { if (e.pointerType === "touch") tUnsee(); });
document.documentElement.addEventListener("pointerleave", tUnsee);
window.addEventListener("scroll", tWake, { capture: true, passive: true });

langBtn.addEventListener("click", () => {
  const next = lang === "fr" ? "en" : "fr";
  store("lang", next);
  applyLang(next);
});
themeBtn.addEventListener("click", () => {
  const next = theme === "dark" ? "light" : "dark";
  store("theme", next);
  applyTheme(next);
});

theme = load("theme") === "dark" ? "dark" : "light";
applyLang(load("lang") === "en" ? "en" : "fr");

if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitSignature);
new ResizeObserver(() => { if (foot.clientWidth !== lastWidth) fitSignature(); }).observe(foot);

// Intro v3. Valeurs : fiche comp-intro-chamdaane-point-exclamation (durée totale cinq secondes), INTRO-BRIEF-v3.md.
// Toutes les valeurs de temps sont en millisecondes, comptées depuis le démarrage des animations.
const BAR_IN_START = 500;   // la barre commence à pousser au-dessus du point
const BAR_IN_END = 650;     // barre complète
const TILT_L_START = 950;   // « ! » debout jusque-là
const TILT_L_END = 1100;    // fin du basculement vers la gauche (durée mesurée dans la vidéo)
const TILT_L_DEG = -68;     // angle mesuré dans la vidéo : de -67 à -70
const LEFT_FIRST = 1150;    // départ de la première lettre
const STAGGER = 120;        // décalage entre deux départs de lettres
const FLIGHT = 270;         // vol d'une lettre, du bout de la barre à sa place
const TILT_R_START = 1650;  // pivot vers la droite
const TILT_R_END = 1850;
const TILT_R_DEG = 68;      // choix de conception : symétrique du pivot gauche, non mesuré
const RIGHT_FIRST = 1850;   // départ de la première lettre de droite
const UP_START = 2330;      // redressement de la barre et sortie du D
const UP_END = 2430;
const NAME_DONE = 2600;     // nom complet : le « ! » s'efface
const SWAP_START = 4000;    // début du remplacement par PORTFOLIO
const SWAP_STEP = 110;      // une lettre remplacée à chaque pas
const END_AT = 5000;        // sortie immédiate
const LETTER_ROT = 60;      // rotation de départ des lettres, en degrés (choix de conception)
const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
const INTRO_NAME = "CHAMDAANE";
const INTRO_WORD = "PORTFOLIO";
const BANG_AT = 4;          // le « ! » occupe la place de la cinquième lettre
const SKIP_EVENTS = ["pointerdown", "keydown", "wheel", "touchstart"];

const introEl = document.getElementById("intro");
const introStage = document.getElementById("intro-stage");
const introWord = document.getElementById("intro-word");
const timers = [];
let introDone = false;

// Les échéances se comptent depuis le démarrage réel des animations (startTime), pas depuis l'appel :
// à froid, l'animation démarre plus tard que les minuteries (mesuré le 13 décembre).
let introBase = 0;
function at(ms, fn) { timers.push(setTimeout(fn, Math.max(0, ms - (performance.now() - introBase)))); }

function endIntro() {
  if (introDone) return;
  introDone = true;
  timers.forEach(clearTimeout);
  SKIP_EVENTS.forEach((t) => window.removeEventListener(t, endIntro));
  introEl.remove();
}

function glyphWidth(text) {
  const m = document.createElement("span");
  m.className = "intro-ch";
  m.style.position = "absolute";
  m.style.visibility = "hidden";
  m.textContent = text;
  introWord.append(m);
  const w = m.getBoundingClientRect().width;
  m.remove();
  return w;
}

// Le « ! » est le vrai caractère de la police : on le dessine deux fois sur un canevas, une fois réduit à sa barre,
// une fois réduit à son point (coupure à la ligne vide entre les deux). La barre pivote, le point ne bouge pas.
function makeBang(ch, cell) {
  const dpr = window.devicePixelRatio || 1;
  const cs = getComputedStyle(introWord);
  const font = cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily;
  const chRect = ch.getBoundingClientRect();
  const cellRect = cell.getBoundingClientRect();
  const stageRect = introStage.getBoundingClientRect();
  const lh = chRect.height;
  const probe = document.createElement("canvas").getContext("2d");
  probe.font = font;
  const m = probe.measureText("!");
  const base = (lh - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent;
  const w = Math.ceil(m.width) + 8;
  const cw = Math.round(w * dpr);
  const chh = Math.round(lh * dpr);
  const draw = () => {
    const c = document.createElement("canvas");
    c.width = cw;
    c.height = chh;
    const x = c.getContext("2d");
    x.scale(dpr, dpr);
    x.font = font;
    x.fillStyle = cs.color;
    x.textBaseline = "alphabetic";
    x.fillText("!", (w - m.width) / 2, base);
    return c;
  };
  const full = draw();
  const px = full.getContext("2d").getImageData(0, 0, cw, chh).data;
  const inked = (x, y) => px[(y * cw + x) * 4 + 3] > 20;
  const runs = [];
  let s = -1;
  for (let y = 0; y < chh; y++) {
    let any = false;
    for (let x = 0; x < cw && !any; x++) any = inked(x, y);
    if (any && s < 0) s = y;
    if (!any && s >= 0) { runs.push([s, y - 1]); s = -1; }
  }
  if (s >= 0) runs.push([s, chh - 1]);
  let barRows;
  let dotRows;
  if (runs.length >= 2) {
    barRows = runs[0];
    dotRows = runs[runs.length - 1];
  } else {
    const a = runs[0][0];
    const b = runs[0][1];
    const cut = a + Math.round((b - a) * 0.78);
    barRows = [a, cut];
    dotRows = [cut + 1, b];
  }
  let l = cw;
  let r = 0;
  for (let y = barRows[0]; y <= barRows[1]; y++) {
    for (let x = 0; x < cw; x++) if (inked(x, y)) { if (x < l) l = x; if (x > r) r = x; }
  }
  const part = (rows) => {
    const c = draw();
    const x = c.getContext("2d");
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, cw, rows[0]);
    x.clearRect(0, rows[1] + 1, cw, chh);
    return c;
  };
  // La barre du « ! » doit tomber exactement sur la haste verticale du D : on mesure l'encre du D dans la même police
  // (première colonne encrée et largeur de la haste à mi-hauteur) et on cale la barre dessus.
  const dw = Math.round((probe.measureText(ch.textContent).width + 8) * dpr);
  const dc = document.createElement("canvas");
  dc.width = dw;
  dc.height = chh;
  const dctx = dc.getContext("2d");
  dctx.scale(dpr, dpr);
  dctx.font = font;
  dctx.fillStyle = cs.color;
  dctx.textBaseline = "alphabetic";
  dctx.fillText(ch.textContent, 0, base);
  const dpx = dctx.getImageData(0, 0, dw, chh).data;
  const mid = Math.round((barRows[0] + barRows[1]) / 2);
  let sa = -1;
  let sb = -1;
  for (let x = 0; x < dw; x++) {
    const on = dpx[(mid * dw + x) * 4 + 3] > 20;
    if (on && sa < 0) sa = x;
    if (!on && sa >= 0) { sb = x - 1; break; }
  }
  const stemCenter = sa >= 0 && sb >= 0 ? (sa + sb) / 2 / dpr : cellRect.width / 2 - chRect.left;
  const pivotX = (l + r + 1) / 2 / dpr;
  const pivotY = (barRows[1] + 1) / dpr;
  const place = (c, id) => {
    c.id = id;
    c.className = "intro-bang";
    c.style.width = w + "px";
    c.style.height = lh + "px";
    c.style.left = (chRect.left + stemCenter - pivotX - stageRect.left) + "px";
    c.style.top = (chRect.top - stageRect.top) + "px";
    introStage.append(c);
  };
  const dotEl = part(dotRows);
  const barEl = part(barRows);
  place(dotEl, "intro-dot");
  place(barEl, "intro-bar");
  barEl.style.transformOrigin = pivotX + "px " + pivotY + "px";
  barEl.style.transform = "scaleY(0)";
  const b = barEl.getBoundingClientRect();
  return { dotEl, barEl, pivot: { x: b.left + pivotX, y: b.top + pivotY }, length: (barRows[1] - barRows[0] + 1) / dpr };
}

function startIntro() {
  if (introDone) return;
  const chars = [];
  const cells = [];
  [...INTRO_NAME].forEach((letter, i) => {
    const cell = document.createElement("span");
    cell.className = "intro-cell";
    cell.style.width = Math.ceil(Math.max(glyphWidth(letter), glyphWidth(INTRO_WORD[i]))) + "px";
    const ch = document.createElement("span");
    ch.className = "intro-ch";
    ch.textContent = letter;
    cell.append(ch);
    introWord.append(cell);
    chars.push(ch);
    cells.push(cell);
  });
  const bang = makeBang(chars[BANG_AT], cells[BANG_AT]);
  const tip = (deg) => {
    const a = deg * Math.PI / 180;
    return [bang.pivot.x + bang.length * Math.sin(a), bang.pivot.y - bang.length * Math.cos(a)];
  };
  const fly = (ch, deg, rot, start) => {
    const r = ch.getBoundingClientRect();
    const t = tip(deg);
    const dx = t[0] - (r.left + r.width / 2);
    const dy = t[1] - (r.top + r.height / 2);
    ch.animate(
      [
        { transform: "translate(" + dx + "px, " + dy + "px) rotate(" + rot + "deg)", opacity: 0 },
        { transform: "translate(0px, 0px) rotate(0deg)", opacity: 1 }
      ],
      { duration: FLIGHT, delay: start, easing: EASE, fill: "both" }
    );
  };
  chars.forEach((ch, i) => {
    if (i < BANG_AT) fly(ch, TILT_L_DEG, -LETTER_ROT, LEFT_FIRST + i * STAGGER);
    else if (i === BANG_AT) {
      // le D se révèle de sa haste vers la droite : la barre du « ! » est cette haste
      ch.animate(
        [{ clipPath: "inset(0 100% 0 0)", opacity: 1 }, { clipPath: "inset(0 0 0 0)", opacity: 1 }],
        { duration: FLIGHT, delay: UP_START, easing: EASE, fill: "both" }
      );
    }
    else fly(ch, TILT_R_DEG, LETTER_ROT, RIGHT_FIRST + (i - BANG_AT - 1) * STAGGER);
  });
  const o = (t) => t / UP_END;
  const rest = "rotate(0deg) scaleY(1)";
  const left = "rotate(" + TILT_L_DEG + "deg) scaleY(1)";
  const right = "rotate(" + TILT_R_DEG + "deg) scaleY(1)";
  const barAnim = bang.barEl.animate(
    [
      { offset: 0, transform: "rotate(0deg) scaleY(0)", easing: EASE },
      { offset: o(BAR_IN_START), transform: "rotate(0deg) scaleY(0)", easing: EASE },
      { offset: o(BAR_IN_END), transform: rest },
      { offset: o(TILT_L_START), transform: rest, easing: EASE },
      { offset: o(TILT_L_END), transform: left },
      { offset: o(TILT_R_START), transform: left, easing: EASE },
      { offset: o(TILT_R_END), transform: right },
      { offset: o(UP_START), transform: right, easing: EASE },
      { offset: 1, transform: rest }
    ],
    { duration: UP_END, fill: "both" }
  );
  barAnim.ready.then(() => {
    if (introDone) return;
    introBase = barAnim.startTime;
    at(UP_END, () => { bang.dotEl.hidden = true; });
    at(NAME_DONE, () => { bang.barEl.hidden = true; });
    chars.forEach((ch, i) => at(SWAP_START + i * SWAP_STEP, () => { ch.textContent = INTRO_WORD[i]; }));
    at(END_AT, endIntro);
  }).catch(() => {});
}

if (introEl && root.dataset.intro === "on") {
  SKIP_EVENTS.forEach((t) => window.addEventListener(t, endIntro, { passive: true }));
  const ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.race([ready, new Promise((r) => setTimeout(r, 500))]).then(startIntro);
} else if (introEl) {
  introEl.remove();
}
