/* =========================================================================
   Splunk · Zero to Hero — offline study app
   Content modules live in ./modules/<id>.js and register on window.SZH_MODULES
   ========================================================================= */
"use strict";

const MANIFEST = [
  { id: "idxc", title: "Indexer Clustering", short: "Indexer Clustering", version: "10.4", accent: "#7A8F2A", icon: "db" },
  { id: "msc", title: "Multisite Clustering", short: "Multisite", version: "10.4", accent: "#3F7FB5", icon: "server" },
  { id: "shc", title: "Search Head Clustering", short: "SH Clustering", version: "10.4", accent: "#2A9D8F", icon: "server" },
  { id: "tls", title: "TLS & Certificates", short: "TLS & Certs", version: "10.4", accent: "#B5862A", icon: "lock" },
  { id: "edge-processor", title: "Splunk Edge Processor", short: "Edge Processor", version: "10.x", accent: "#C2477F", icon: "bolt" },
  { id: "troubleshooting", title: "Troubleshooting Splunk Enterprise", short: "Troubleshooting", version: "10.2", accent: "#E08A2E", icon: "wrench" },
  { id: "data-admin",      title: "Splunk Enterprise Data Administration", short: "Data Admin", version: "9.1", accent: "#6F8FE0", icon: "db" },
  { id: "system-admin",    title: "Splunk Enterprise System Administration", short: "System Admin", version: "9.1", accent: "#2E9E4F", icon: "server" },
  { id: "es-using",        title: "Using Enterprise Security 8", short: "Using ES", version: "8", accent: "#D9729E", icon: "shield" },
  { id: "es-admin",        title: "Administering Enterprise Security 8", short: "Administering ES", version: "8", accent: "#A09980", icon: "shieldcog" }
];

/* ── Icons ─────────────────────────────────────────────────────────────── */
const IC = {
  search: '<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/>',
  home:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
  review:'<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  flame:'<path d="M12 2s5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 1-3.5S9 11 11 11c0-4 1-9 1-9z"/>',
  star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  book:'<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z"/>',
  cards:'<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>',
  quiz:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  list:'<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.2"/><circle cx="4.5" cy="12" r="1.2"/><circle cx="4.5" cy="18" r="1.2"/>',
  siren:'<path d="M6 18v-6a6 6 0 0 1 12 0v6"/><path d="M4 18h16v3H4z"/><path d="M12 2v2M4.2 5.2l1.4 1.4M19.8 5.2l-1.4 1.4"/>',
  wrench:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8V21h3.2l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
  db:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
  server:'<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>',
  shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  shieldcog:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><circle cx="12" cy="12" r="2.5"/>',
  lock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  check:'<path d="M4 12.5l5 5L20 6.5"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>',
  arrowL:'<path d="M15 6l-6 6 6 6"/>',
  arrowR:'<path d="M9 6l6 6-6 6"/>',
  up:'<path d="M6 15l6-6 6 6"/>',
  down:'<path d="M6 9l6 6 6-6"/>',
  grip:'<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>',
  trophy:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon:'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>'
};
const icon = (n, s = 18, w = 2) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || ""}</svg>`;

/* ── Utilities ─────────────────────────────────────────────────────────── */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function fmt(s) {
  const codes = [];
  let t = String(s).replace(/`([^`]+)`/g, (m, c) => { codes.push(c); return "\u0000" + (codes.length - 1) + "\u0000"; });
  t = esc(t);
  t = t.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  t = t.replace(/(^|[\s(])\*([^*\s][^*]*?)\*(?=[\s).,:;!?]|$)/g, "$1<em>$2</em>");
  return t.replace(/\u0000(\d+)\u0000/g, (m, i) => `<code>${esc(codes[+i])}</code>`);
}
function hash(str) { let h = 5381; for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const sample = (a, n) => shuffle(a).slice(0, n);
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function fmtTime(sec) { sec = Math.max(0, Math.round(sec)); return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`; }
function lev(a, b) {
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  let p = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; }
  return p[n];
}
const norm = s => String(s).toLowerCase().replace(/[`'"\s]/g, "").replace(/[.,;:!]+$/, "");

/* ── Cloze helpers ─────────────────────────────────────────────────────── */
function clozeParts(c) {
  const answers = [];
  const s = c.replace(/\[\[(.+?)\]\]/g, (m, a) => { answers.push(a.split("|")); return "\u0001" + (answers.length - 1) + "\u0001"; });
  return { s, answers };
}
function renderCloze(c, reveal) {
  const { s, answers } = clozeParts(c);
  return fmt(s).replace(/\u0001(\d+)\u0001/g, (m, i) => reveal
    ? `<span class="cloze-fill">${esc(answers[+i][0])}</span>`
    : `<span class="cloze-blank">&nbsp;?&nbsp;</span>`);
}
function checkCloze(c, input) {
  const { answers } = clozeParts(c);
  const alts = answers[0] || [];
  const n = norm(input);
  if (!n) return { ok: false };
  for (const a of alts) { if (n === norm(a)) return { ok: true, exact: true }; }
  for (const a of alts) { const na = norm(a); if (na.length >= 6 && lev(n, na) <= 1) return { ok: true, exact: false }; }
  return { ok: false };
}

/* ── Persistent state ──────────────────────────────────────────────────── */
const KEY = "szh.progress.v1";
const DEFAULT_STATE = () => ({ v: 1, xp: 0, cards: {}, quiz: {}, studied: {}, activity: {}, best: {}, seq: {}, drills: {}, badges: {}, newLog: {}, reviews: 0, settings: { theme: "light", look: 2, newPerDay: 20, quizLen: 10 } });
let S;
function load() {
  try { const raw = localStorage.getItem(KEY); S = raw ? Object.assign(DEFAULT_STATE(), JSON.parse(raw)) : DEFAULT_STATE(); }
  catch (e) { S = DEFAULT_STATE(); }
  const savedLook = (S.settings || {}).look;
  S.settings = Object.assign(DEFAULT_STATE().settings, S.settings || {});
  // One-time switch to the peax look (light by default) for progress saved before the redesign
  if (savedLook !== 2) { S.settings.theme = "light"; S.settings.look = 2; }
}
let saveTimer = null;
function save() { clearTimeout(saveTimer); saveTimer = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast("Couldn't save progress (storage full?)"); } }, 120); }
function bumpActivity(n = 1) { const k = dayKey(); S.activity[k] = (S.activity[k] || 0) + n; }

/* ── XP, levels, streaks, badges ───────────────────────────────────────── */
const TITLES = ["Rookie", "Search Apprentice", "Pipe Wrangler", "Log Hunter", "Forwarder Whisperer", "Queue Tamer", "Bundle Master", "Scheduler Sage", "Cluster Captain", "Splunk Hero"];
const xpFor = L => 50 * L * (L - 1);
function levelInfo(xp = S.xp) {
  let L = 1; while (xp >= xpFor(L + 1)) L++;
  const cur = xpFor(L), next = xpFor(L + 1);
  return { L, title: TITLES[Math.min(L - 1, TITLES.length - 1)], into: xp - cur, need: next - cur, pct: (xp - cur) / (next - cur) * 100 };
}
function addXP(n, label, silent) {
  if (n <= 0) return;
  const before = levelInfo().L;
  S.xp += n; save();
  if (!silent) toast(`+${n} XP${label ? " · " + label : ""}`, "xp");
  const after = levelInfo();
  if (after.L > before) { setTimeout(() => { toast(`Level ${after.L}: ${after.title}!`, "badge-t"); confetti(); }, 400); }
  renderChrome();
}
function streak() {
  let d = new Date(), n = 0;
  if (!S.activity[dayKey(d)]) d.setDate(d.getDate() - 1);
  while (S.activity[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
const BADGES = [
  { id: "first", name: "First Flip", desc: "Review your first flashcard", icon: "cards" },
  { id: "r100", name: "Centurion", desc: "100 flashcard reviews", icon: "review" },
  { id: "r500", name: "Indexer of Facts", desc: "500 flashcard reviews", icon: "db" },
  { id: "s3", name: "Warming Up", desc: "3-day streak", icon: "flame" },
  { id: "s7", name: "On Fire", desc: "7-day streak", icon: "flame" },
  { id: "perfect", name: "Flawless", desc: "Perfect score on a quiz of 8 or more", icon: "target" },
  { id: "memfast", name: "Photographic", desc: "Finish Memory Match in under 60 s", icon: "grid" },
  { id: "seq5", name: "In Order", desc: "Solve 5 different sequences", icon: "list" },
  { id: "drills", name: "Incident Commander", desc: "Complete every incident drill in a module", icon: "siren" },
  { id: "studyall", name: "Read the Manual", desc: "Study every topic in a module", icon: "book" }
];
function award(id) {
  if (S.badges[id]) return;
  S.badges[id] = Date.now(); save();
  const b = BADGES.find(x => x.id === id);
  setTimeout(() => toast(`Badge unlocked: ${b.name}`, "badge-t"), 600);
}
function checkBadges() {
  if (S.reviews >= 1) award("first");
  if (S.reviews >= 100) award("r100");
  if (S.reviews >= 500) award("r500");
  const st = streak(); if (st >= 3) award("s3"); if (st >= 7) award("s7");
  if (Object.keys(S.seq).filter(k => S.seq[k].solved).length >= 5) award("seq5");
  for (const m of loadedModules()) {
    if (m.drills && m.drills.length && m.drills.every(d => S.drills[d.id])) award("drills");
    if (m.topics.every(t => S.studied[t.id])) award("studyall");
  }
}

/* ── Module data ───────────────────────────────────────────────────────── */
const MODS = {};       // id -> module data (with derived items)
const CARD_INDEX = {}; // cardId -> card
function prepareModule(m) {
  m.allCards = [];
  m.topics.forEach((t, ti) => {
    t.index = ti; t.moduleId = m.id;
    t.cardItems = (t.cards || []).map(c => {
      const item = Object.assign({}, c, { id: "c" + hash(m.id + "|" + (c.q || c.c)), type: c.c ? "cloze" : "qa", topicId: t.id, moduleId: m.id });
      CARD_INDEX[item.id] = item; m.allCards.push(item); return item;
    });
    t.quizItems = (t.quiz || []).map(q => Object.assign({}, q, { id: "q" + hash(m.id + "|" + q.q), topicId: t.id }));
  });
  MODS[m.id] = m;
}
const loadedModules = () => MANIFEST.filter(x => MODS[x.id]).map(x => MODS[x.id]);
const topicById = id => { for (const m of loadedModules()) { const t = m.topics.find(t => t.id === id); if (t) return t; } return null; };

/* ── Spaced repetition (SM-2 variant) ──────────────────────────────────── */
const DAY = 864e5;
function nextState(st, g) {
  st = st ? Object.assign({}, st) : { r: 0, i: 0, e: 2.5, l: 0 };
  const now = Date.now();
  if (g === 0) { st.r = 0; st.l = (st.l || 0) + 1; st.e = Math.max(1.3, st.e - 0.2); st.i = 0; st.d = now + 60e3; }
  else {
    if (g === 1) { st.i = st.r === 0 ? 0.5 : Math.max(1, +(st.i * 1.2).toFixed(2)); st.e = Math.max(1.3, st.e - 0.15); }
    else if (g === 2) { st.i = st.r === 0 ? 1 : st.r === 1 ? 3 : Math.round(st.i * st.e); }
    else { st.i = st.r === 0 ? 4 : Math.round(Math.max(st.i, 1) * st.e * 1.3); st.e += 0.15; }
    st.r++; st.d = now + st.i * DAY;
  }
  st.s = now; return st;
}
function ivLabel(st, g) {
  const n = nextState(st, g);
  if (g === 0) return "<1 min";
  const d = n.i; if (d < 1) return Math.round(d * 24) + " h";
  if (d < 30) return Math.round(d) + " d"; if (d < 365) return (d / 30).toFixed(1).replace(".0", "") + " mo";
  return (d / 365).toFixed(1) + " y";
}
const cardMastery = st => !st ? 0 : st.r === 0 ? 0.1 : Math.min(1, 0.25 + 0.75 * Math.min(st.i, 21) / 21);
const isDue = (st, now = Date.now()) => st && st.d <= now;
function dueCards(cards) { const now = Date.now(); return cards.filter(c => isDue(S.cards[c.id], now)); }
function newCards(cards) { return cards.filter(c => !S.cards[c.id]); }
function newLeftToday() { const k = dayKey(); return Math.max(0, S.settings.newPerDay - (S.newLog[k] || 0)); }

function topicMastery(t) {
  const cs = t.cardItems; const srs = cs.length ? cs.reduce((a, c) => a + cardMastery(S.cards[c.id]), 0) / cs.length : 0;
  const q = S.quiz[t.id]; const qa = q && q.length ? q.reduce((a, b) => a + b, 0) / q.length : 0;
  const st = S.studied[t.id] ? 1 : 0;
  return srs * 0.65 + qa * 0.25 + st * 0.10;
}
function moduleMastery(m) { return m.topics.reduce((a, t) => a + topicMastery(t), 0) / m.topics.length; }
function recordQuiz(topicId, ok) { const a = S.quiz[topicId] || []; a.push(ok ? 1 : 0); while (a.length > 20) a.shift(); S.quiz[topicId] = a; }

/* ── Toasts & confetti ─────────────────────────────────────────────────── */
function toast(msg, cls = "") {
  const el = document.createElement("div"); el.className = "toast " + cls;
  el.innerHTML = (cls === "xp" ? icon("star", 15) : cls === "badge-t" ? icon("trophy", 15) : icon("info", 15)) + `<span>${esc(msg)}</span>`;
  $("#toasts").appendChild(el);
  setTimeout(() => { el.style.transition = "opacity .4s, transform .4s"; el.style.opacity = "0"; el.style.transform = "translateY(6px)"; }, 2200);
  setTimeout(() => el.remove(), 2700);
}
function confetti() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cv = $("#confetti"), ctx = cv.getContext("2d");
  cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; ctx.scale(devicePixelRatio, devicePixelRatio);
  const cols = ["#014122", "#74E86D", "#A09980", "#E08A2E", "#6F8FE0", "#D9729E", "#CECCBF"];
  const P = Array.from({ length: 140 }, () => ({ x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .35, vx: (Math.random() - .5) * 14, vy: -Math.random() * 13 - 4, s: Math.random() * 7 + 4, r: Math.random() * 6, vr: (Math.random() - .5) * .3, c: cols[Math.floor(Math.random() * cols.length)] }));
  const t0 = performance.now();
  (function frame(t) {
    const el = t - t0; ctx.clearRect(0, 0, innerWidth, innerHeight);
    P.forEach(p => { p.vy += .35; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.globalAlpha = Math.max(0, 1 - el / 2600); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); });
    if (el < 2600) requestAnimationFrame(frame); else ctx.clearRect(0, 0, innerWidth, innerHeight);
  })(t0);
}

/* ── Chrome (nav, chips, theme) ────────────────────────────────────────── */
function totalDue() { let n = 0; for (const m of loadedModules()) n += dueCards(m.allCards).length; return n; }
function renderChrome(route = currentRoute) {
  const due = totalDue();
  const r0 = route ? route[0] : "";
  $("#nav").innerHTML = `
    <a href="#/" class="${!r0 ? "on" : ""}">${icon("home", 16)}<span class="lbl">Home</span></a>
    <a href="#/guides" class="${r0 === "guides" ? "on" : ""}">${icon("book", 16)}<span class="lbl">Guides</span></a>
    <a href="#/games" class="${r0 === "games" ? "on" : ""}">${icon("bolt", 16)}<span class="lbl">Games</span></a>
    <a href="#/review" class="${r0 === "review" ? "on" : ""}">${icon("review", 16)}<span class="lbl">Daily review</span>${due ? `<span class="pill-count">${due}</span>` : ""}</a>`;
  const st = streak(), li = levelInfo();
  $("#chipStreak").innerHTML = `${icon("flame", 15)} ${st}<span class="lbl">&nbsp;day${st === 1 ? "" : "s"}</span>`;
  $("#chipLvl").innerHTML = `${icon("star", 15)} Lv ${li.L}<span class="lbl">&nbsp;· ${S.xp} XP</span>`;
}
function applyTheme() { document.documentElement.setAttribute("data-theme", S.settings.theme); }

/* ── Router ────────────────────────────────────────────────────────────── */
let currentRoute = [];
let view = { onKey: null, cleanup: null };
function go(h) { location.hash = h; }
function route() {
  if (view.cleanup) { try { view.cleanup(); } catch (e) {} }
  view = { onKey: null, cleanup: null };
  const parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean).map(decodeURIComponent);
  currentRoute = parts;
  renderChrome(parts);
  const app = $("#app"); app.innerHTML = ""; app.className = "wrap fade-in"; void app.offsetWidth;
  window.scrollTo({ top: 0 });
  const [a, b, c, d] = parts;
  try {
    if (!a) return viewHome(app);
    if (a === "review") return viewCards(app, null, null, true);
    if (a === "guides") return viewGuides(app);
    if (a === "games") return viewGames(app);
    if (a === "m" && MODS[b]) {
      const m = MODS[b];
      if (!c) return viewModule(app, m);
      if (c === "study") return viewStudy(app, m, d || m.topics[0].id);
      if (c === "cards") return viewCards(app, m, d);
      if (c === "quiz") return viewQuiz(app, m, d);
      if (c === "memory") return viewMemory(app, m, d);
      if (c === "speed") return viewSpeed(app, m, d);
      if (c === "seq") return d ? viewSequence(app, m, d) : viewSeqList(app, m);
      if (c === "drills") return d ? viewDrill(app, m, d) : viewDrillList(app, m);
    }
    viewHome(app);
  } catch (e) { console.error(e); app.innerHTML = `<div class="card pad">Something went wrong: ${esc(e.message)}</div>`; }
}
document.addEventListener("keydown", e => {
  if (e.target.matches("input, select, textarea") && e.key !== "Enter" && e.key !== "Escape") return;
  if ($(".modal-bg")) { if (e.key === "Escape") $(".modal-bg").remove(); return; }
  if (view.onKey) view.onKey(e);
});

const scopeLabel = (m, tid) => tid && tid !== "all" ? (m.topics.find(t => t.id === tid) || {}).title || "Topic" : "All topics";
const scopeTopics = (m, tid) => tid && tid !== "all" ? m.topics.filter(t => t.id === tid) : m.topics;
const backLink = (href, label) => `<a class="back" href="${href}">${icon("arrowL", 16)} ${esc(label)}</a>`;
function ringHTML(p, label, cls = "", color) { return `<div class="ring ${cls}" style="--p:${Math.round(p)};${color ? `--ring:${color}` : ""}"><div><b>${Math.round(p)}%</b><span>${label}</span></div></div>`; }

/* =========================================================================
   VIEWS
   ========================================================================= */

/* ── Landing page ──────────────────────────────────────────────────────── */
const GAMES = [
  { k: "cards", ic: "cards", t: "Flashcards", d: "Spaced repetition that brings back what you forget" },
  { k: "quiz", ic: "quiz", t: "Quiz", d: "Multiple choice, select-all and type-in questions" },
  { k: "memory", ic: "grid", t: "Memory match", d: "Flip tiles to pair terms with meanings" },
  { k: "speed", ic: "bolt", t: "Speed match", d: "Connect pairs against the clock" },
  { k: "seq", ic: "list", t: "Sequences", d: "Put procedures and pipelines in order" },
  { k: "drills", ic: "siren", t: "Incident drills", d: "Solve realistic tickets, one decision at a time" }
];
const sectionHead = (title, sub, extra = "") => `<div class="section-h"><div><h2>${title}</h2><span class="muted">${sub}</span></div>${extra}</div>`;

function guideProgress(g) {
  try { return Math.min((JSON.parse(localStorage.getItem(g.key)).done || []).filter(x => typeof x === "string").length, g.total); }
  catch (e) { return 0; }
}
function guidesHTML() {
  return `<div class="guides">${(window.SZH_GUIDES || []).map(g => {
    const n = guideProgress(g);
    return `<article class="card guide">
      <div class="guide-art" aria-hidden="true"><i></i><i></i><i></i><b>${icon("bolt", 26)}</b></div>
      <div class="guide-body">
        <div class="row wrapflex" style="gap:6px">${g.tags.map(t => `<span class="tag">${esc(t)}</span>`).join("")}</div>
        <h3>${esc(g.title)}</h3><p class="muted">${esc(g.text)}</p>
        <div class="bar"><i style="width:${n / g.total * 100}%"></i></div><span class="muted small">${n} of ${g.total} modules complete</span>
        <div class="row wrapflex" style="margin-top:6px"><a class="btn primary" href="${g.href}">${icon("book", 16)} ${n ? "Continue" : "Start learning"}</a>
        ${MODS[g.subject] ? `<a class="btn" href="#/m/${g.subject}">${icon("cards", 16)} Practise</a>` : ""}</div>
      </div></article>`;
  }).join("")}
  <div class="guide-next"><b>More guides on the way</b><span class="muted">New guides appear here as they are added.</span></div></div>`;
}

const gameCount = (m, k) => k === "cards" ? `${m.allCards.length} cards`
  : k === "quiz" ? `${m.topics.reduce((n, t) => n + t.quizItems.length, 0)} questions`
  : k === "seq" ? `${(m.sequences || []).length} puzzles`
  : k === "drills" ? `${(m.drills || []).length} tickets`
  : `${m.topics.reduce((n, t) => n + (t.pairs || []).length, 0)} pairs`;
function arcadeHTML() {
  return `<div class="subjects" role="group" aria-label="Choose a subject">${loadedModules().map(m => `<button data-subject="${m.id}" style="--c:${m.accent}">${icon(m.icon, 15)} ${esc(m.short)}</button>`).join("")}</div>
  <div class="games" id="games"></div>`;
}
function bindArcade(root) {
  const mods = loadedModules(); if (!mods.length) return;
  const draw = id => {
    const m = MODS[id] || mods[0];
    $$("[data-subject]", root).forEach(b => { const on = b.dataset.subject === m.id; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    $("#games", root).innerHTML = GAMES.map(g => `<a class="game" href="#/m/${m.id}/${g.k}" style="--c:${m.accent}">
      <span class="game-ico">${icon(g.ic, 22)}</span><b>${g.t}</b><span>${g.d}</span><em>${gameCount(m, g.k)}</em></a>`).join("");
  };
  $$("[data-subject]", root).forEach(b => b.addEventListener("click", () => { S.settings.subject = b.dataset.subject; save(); draw(b.dataset.subject); }));
  draw(S.settings.subject);
}

function subjectsHTML() {
  return `<div class="modules">${loadedModules().map(m => {
    const p = moduleMastery(m) * 100, dueN = dueCards(m.allCards).length;
    return `<a class="card mod" href="#/m/${m.id}" style="--c:${m.accent}"><span class="stripe" style="background:${m.accent}"></span>
      <div class="row between"><div class="mod-ico" style="background:${m.accent}22;color:${m.accent}">${icon(m.icon, 22)}</div><span class="tag accent" style="background:${m.accent}22;color:${m.accent}">${m.vlabel || "v" + m.version}</span></div>
      <div><h3>${esc(m.title)}</h3><div class="muted small">${m.topics.length} topics · ${m.allCards.length} cards · ${(m.drills || []).length} drills</div></div>
      <div><div class="row between small" style="margin-bottom:6px"><span class="muted">Mastery</span><b>${Math.round(p)}%</b></div><div class="bar accent"><i style="width:${p}%;background:${m.accent}"></i></div></div>
      <div class="row">${dueN ? `<span class="tag primary">${dueN} due</span>` : `<span class="tag">Nothing due</span>`}</div></a>`;
  }).join("")}</div>`;
}

function viewHome(app) {
  const li = levelInfo(), due = totalDue(), st = streak();
  const today = S.activity[dayKey()] || 0;
  const hr = new Date().getHours();
  const greet = hr < 12 ? "Good morning" : hr < 18 ? "Good afternoon" : "Good evening";
  const mods = loadedModules();
  const totalCards = mods.reduce((a, m) => a + m.allCards.length, 0);
  const mastered = mods.reduce((a, m) => a + m.allCards.filter(c => (S.cards[c.id] || {}).i >= 21).length, 0);
  const newLeft = Math.min(newLeftToday(), mods.reduce((a, m) => a + newCards(m.allCards).length, 0));
  // Heatmap: 18 weeks
  const weeks = 18, end = new Date(); const start = new Date(end); start.setDate(end.getDate() - end.getDay() - (weeks - 1) * 7);
  let heat = ""; const d = new Date(start); const tk = dayKey();
  for (let i = 0; i < weeks * 7 + end.getDay() + 1 && d <= end; i++) {
    const k = dayKey(d), v = S.activity[k] || 0;
    const l = v === 0 ? "" : v < 10 ? "l1" : v < 30 ? "l2" : v < 60 ? "l3" : "l4";
    heat += `<i class="${l} ${k === tk ? "today" : ""}" title="${k}: ${v} answers"></i>`; d.setDate(d.getDate() + 1);
  }
  const weak = mods.flatMap(m => m.topics.map(t => ({ m, t, p: topicMastery(t) }))).sort((a, b) => a.p - b.p).slice(0, 4);

  app.innerHTML = `
  <section class="hero-x">
    <div class="hero-copy">
      <span class="eyebrow">${greet}</span>
      <h1>From zero to <span>Splunk hero</span></h1>
      <p>${due ? `${due} card${due === 1 ? " is" : "s are"} ready to review. Short daily reviews beat long cramming sessions.` : newLeft ? `Learn with a guide, then make it stick with games. ${newLeft} new card${newLeft === 1 ? "" : "s"} waiting today.` : "You're all caught up. Pick a guide or play a game."}</p>
      <div class="row wrapflex">
        <a class="btn lime lg" href="#/guides">${icon("book", 18)} Learning guides</a>
        <a class="btn lg ghost-light" href="#/review">${icon("review", 18)} ${due ? "Start daily review" : "Learn new cards"}</a>
        <a class="btn lg ghost-light" href="#/games">${icon("bolt", 18)} Play</a>
      </div>
    </div>
    <svg class="hero-flow" viewBox="0 0 360 220" aria-hidden="true">
      <path d="M0 40C90 40 100 110 180 110M0 110H180M0 180C90 180 100 110 180 110"/><path d="M180 110C250 110 260 55 360 55M180 110C250 110 260 165 360 165"/>
      <rect x="148" y="82" width="64" height="56" rx="14"/><text x="180" y="116">SPL</text>
      ${calmMotion() ? "" : ["M0 40C90 40 100 110 180 110C250 110 260 55 360 55", "M0 110H180C250 110 260 165 360 165", "M0 180C90 180 100 110 180 110C250 110 260 55 360 55"].map((d, i) => `<circle r="5"><animateMotion dur="3.2s" begin="${i * .9}s" repeatCount="indefinite" path="${d}"/></circle>`).join("")}
    </svg>
    <div class="hero-nums">
      <div><b>${st}</b><span>Day streak</span></div><div><b>${today}</b><span>Answers today</span></div>
      <div><b>${mastered}<small> / ${totalCards}</small></b><span>Cards mastered</span></div>
      <div><b>Lv ${li.L}</b><span>${li.title}</span></div>
    </div>
  </section>

  ${sectionHead("Learning guides", "Start here when a topic is new to you")}
  ${guidesHTML()}
  ${sectionHead("Games and practice", "Pick a subject, then a game")}
  ${arcadeHTML()}
  ${sectionHead("Subjects", "Study notes, topics and mastery", `<span class="muted small">${mods.length} available</span>`)}
  ${subjectsHTML()}
  ${mods.length < MANIFEST.length ? `<div class="card pad row between wrapflex" style="margin-top:16px"><div><b>Have your own course file?</b><div class="muted small">It is loaded into this browser only and is never uploaded.</div></div><button class="btn" data-import>Load courses</button></div>` : ""}
  ${sectionHead("Your progress", "Level, activity and where to focus")}
  <div class="two">
    <div class="card lvl-card">
      <div class="lvl-top"><div class="lvl-badge">${li.L}</div><div><div class="muted small">Level ${li.L}</div><h2>${li.title}</h2></div></div>
      <div><div class="row between small" style="margin-bottom:6px"><span class="muted">${li.into} / ${li.need} XP</span><span class="muted">Next: ${TITLES[Math.min(li.L, TITLES.length - 1)]}</span></div><div class="bar"><i style="width:${li.pct}%"></i></div></div>
      <div><div class="muted small" style="margin-bottom:8px">Activity · last 18 weeks</div><div class="heat">${heat}</div></div>
    </div>
    <div class="card pad">
      <div class="row between" style="margin-bottom:6px"><h2>Focus areas</h2><span class="muted small">Lowest mastery</span></div>
      ${weak.map(({ m, t, p }) => `<div class="weak"><div style="flex:1;min-width:0"><b>${esc(t.title)}</b><div class="bar" style="margin-top:6px"><i style="width:${p * 100}%"></i></div></div>
        <a class="btn sm" href="#/m/${m.id}/study/${t.id}">${icon("book", 14)} Study</a><a class="btn sm" href="#/m/${m.id}/cards/${t.id}">${icon("cards", 14)} Cards</a></div>`).join("") || `<p class="muted">Start learning to see your focus areas.</p>`}
    </div>
  </div>
  <div class="card pad" style="margin-top:16px">
    <div class="row between" style="margin-bottom:12px"><h2>Badges</h2><span class="muted small">${Object.keys(S.badges).length} / ${BADGES.length}</span></div>
    <div class="badges">${BADGES.map(b => `<div class="badge ${S.badges[b.id] ? "got" : ""}"><div class="b-ico">${icon(b.icon, 16)}</div><div><b>${b.name}</b><span>${b.desc}</span></div></div>`).join("")}</div>
  </div>`;
  bindArcade(app);
  view.onKey = e => { if (e.key === "r") go("#/review"); };
}
const calmMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function viewGuides(app) {
  app.innerHTML = `${backLink("#/", "Home")}<h1>Learning guides</h1><p class="muted">In-depth, hands-on walkthroughs. Start here when a topic is new to you.</p>${guidesHTML()}`;
}
function viewGames(app) {
  app.innerHTML = `${backLink("#/", "Home")}<h1>Games and practice</h1><p class="muted" style="margin-bottom:18px">Pick a subject, then a game.</p>${arcadeHTML()}`;
  bindArcade(app);
}

/* ── Search (Ctrl+K) ───────────────────────────────────────────────────── */
function openSearch() {
  if ($(".modal-bg")) return;
  const index = (window.SZH_GUIDES || []).map(g => ({ t: g.title, s: "Learning guide", x: g.text, h: g.href }));
  for (const m of loadedModules()) for (const t of m.topics) index.push({ t: t.title, s: m.short, h: `#/m/${m.id}/study/${t.id}`,
    x: [t.summary, ...t.notes.flatMap(n => [n.h, ...n.b.map(b => typeof b === "string" ? b : b.t)]), ...(t.cards || []).map(c => c.c || `${c.q} ${c.a}`)].join(" ") });
  const bg = document.createElement("div"); bg.className = "modal-bg top-aligned";
  bg.innerHTML = `<div class="card modal search" role="dialog" aria-label="Search"><input type="text" placeholder="Search guides and topics: btool, HEC, partition…" aria-label="Search"><div class="hits"></div></div>`;
  document.body.appendChild(bg);
  const inp = $("input", bg), hits = $(".hits", bg);
  const draw = () => {
    const v = inp.value.trim().toLowerCase();
    const res = index.map(r => ({ r, n: !v ? 1 : r.t.toLowerCase().includes(v) ? 2 : r.x.toLowerCase().includes(v) ? 1 : 0 })).filter(o => o.n).sort((a, b) => b.n - a.n).slice(0, 12);
    hits.innerHTML = res.map(({ r }) => `<a href="${r.h}"><b>${esc(r.t)}</b><small>${esc(r.s)}</small></a>`).join("") || `<p class="muted">Nothing found.</p>`;
  };
  inp.addEventListener("input", draw);
  inp.addEventListener("keydown", e => { if (e.key === "Enter") { const first = $("a", hits); if (first) first.click(); } if (e.key === "Escape") bg.remove(); });
  bg.addEventListener("click", e => { if (e.target === bg || e.target.closest("a")) bg.remove(); });
  draw(); inp.focus();
}
document.addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openSearch(); } });

function courseCard(m) {
  if (!m.course) return "";
  let done = 0;
  try { done = (JSON.parse(localStorage.getItem(m.course.key)).done || []).filter(x => typeof x === "string").length; } catch (e) {}
  const n = Math.min(done, m.course.total);
  return `<div class="card pad" style="margin-top:16px"><div class="row between wrapflex">
    <div style="flex:1;min-width:240px"><h2>${esc(m.course.title)}</h2><p class="muted" style="margin:6px 0 10px">${esc(m.course.text)}</p>
      <div class="bar"><i style="width:${n / m.course.total * 100}%"></i></div><span class="muted" style="font-size:.82rem">${n} of ${m.course.total} course modules complete</span></div>
    <a class="btn primary lg" href="${m.course.href}">${icon("book", 18)} ${n ? "Continue the course" : "Start the course"}</a></div></div>`;
}

/* ── Module ────────────────────────────────────────────────────────────── */
function viewModule(app, m) {
  const p = moduleMastery(m) * 100, due = dueCards(m.allCards).length, nw = newCards(m.allCards).length;
  const studied = m.topics.filter(t => S.studied[t.id]).length;
  const modes = [
    { k: "study", ic: "book", t: "Study notes", d: "Short summaries of each topic", href: `#/m/${m.id}/study/${m.topics[0].id}`, noScope: true },
    { k: "cards", ic: "cards", t: "Flashcards", d: "Spaced repetition: recall the answer, then rate yourself" },
    { k: "quiz", ic: "quiz", t: "Quiz", d: "Mixed questions: multiple choice, select-all and type-in" },
    { k: "memory", ic: "grid", t: "Memory match", d: "Flip tiles to match terms with their meanings" },
    { k: "speed", ic: "bolt", t: "Speed match", d: "Connect pairs against the clock" },
    { k: "seq", ic: "list", t: "Sequences", d: "Put pipelines, priorities and procedures in order", href: `#/m/${m.id}/seq`, noScope: true },
    { k: "drills", ic: "siren", t: "Incident drills", d: "Work through realistic tickets, one decision at a time", href: `#/m/${m.id}/drills`, noScope: true }
  ];
  app.innerHTML = `
  ${backLink("#/", "All courses")}
  <div class="card mod-head">
    <div>
      <div class="row" style="margin-bottom:8px"><span class="tag accent" style="background:${m.accent}22;color:${m.accent}">${icon(m.icon, 13)} ${m.vlabel || "Version " + m.version}</span><span class="tag">${m.topics.length} topics</span></div>
      <h1>${esc(m.title)}</h1>
      <p class="muted" style="margin:8px 0 14px;max-width:640px">${esc(m.blurb)}</p>
      <div class="row wrapflex">
        <a class="btn primary" href="#/m/${m.id}/cards">${icon("cards", 17)} ${due ? `Review ${due} due` : nw ? "Learn new cards" : "Practice cards"}</a>
        <span class="chip">${icon("book", 14)} ${studied}/${m.topics.length} studied</span>
        <span class="chip">${icon("cards", 14)} ${m.allCards.length - nw}/${m.allCards.length} cards seen</span>
      </div>
    </div>
    ${ringHTML(p, "mastery", "", m.accent)}
  </div>

  ${courseCard(m)}

  <div class="row between wrapflex" style="margin-top:22px">
    <h2>Practice modes</h2>
    <div class="scope"><span class="muted" style="font-size:.88rem">Topic</span>
      <select id="scope"><option value="all">All topics</option>${m.topics.map(t => `<option value="${t.id}">${esc(t.title)}</option>`).join("")}</select>
    </div>
  </div>
  <div class="modes">${modes.map(x => `<button class="mode" data-k="${x.k}" ${x.href ? `data-href="${x.href}"` : ""}><div class="m-ico">${icon(x.ic, 19)}</div><b>${x.t}</b><span>${x.d}</span></button>`).join("")}</div>

  <div class="section-h"><h2>Topics</h2><span class="muted" style="font-size:.85rem">Mastery = flashcards 65% · quiz 25% · studied 10%</span></div>
  <div class="topics">
    ${m.topics.map((t, i) => { const tp = topicMastery(t) * 100; const tdue = dueCards(t.cardItems).length; return `
    <div class="card topic">
      <div class="num ${S.studied[t.id] ? "done" : ""}">${S.studied[t.id] ? icon("check", 16, 2.6) : i + 1}</div>
      <div><div class="row" style="gap:8px"><h3>${esc(t.title)}</h3><span class="tag">${esc(t.tag)}</span>${tdue ? `<span class="tag primary">${tdue} due</span>` : ""}</div><p>${esc(t.summary)}</p></div>
      <div class="t-mastery"><div class="row between" style="font-size:.78rem;margin-bottom:5px"><span class="muted">Mastery</span><b>${Math.round(tp)}%</b></div><div class="bar"><i style="width:${tp}%"></i></div></div>
      <div class="t-actions">
        <a class="btn sm" href="#/m/${m.id}/study/${t.id}" title="Study notes">${icon("book", 15)}</a>
        <a class="btn sm" href="#/m/${m.id}/cards/${t.id}" title="Flashcards">${icon("cards", 15)}</a>
        <a class="btn sm" href="#/m/${m.id}/quiz/${t.id}" title="Quiz">${icon("quiz", 15)}</a>
      </div>
    </div>`; }).join("")}
  </div>`;
  const sc = $("#scope");
  $$(".mode", app).forEach(b => b.addEventListener("click", () => {
    if (b.dataset.href) { if (b.dataset.k === "study" && sc.value !== "all") return go(`#/m/${m.id}/study/${sc.value}`); return go(b.dataset.href); }
    go(`#/m/${m.id}/${b.dataset.k}${sc.value !== "all" ? "/" + sc.value : ""}`);
  }));
}

/* ── Study ─────────────────────────────────────────────────────────────── */
function viewStudy(app, m, tid) {
  const t = m.topics.find(x => x.id === tid) || m.topics[0];
  const i = t.index, prev = m.topics[i - 1], next = m.topics[i + 1];
  const done = !!S.studied[t.id];
  app.innerHTML = `
  ${backLink(`#/m/${m.id}`, m.short)}
  <div class="card study-head">
    <div class="row between wrapflex">
      <div class="row"><span class="tag accent" style="background:${m.accent}22;color:${m.accent}">${esc(t.tag)}</span><span class="tag">Topic ${i + 1} of ${m.topics.length}</span></div>
      <select id="jump">${m.topics.map(x => `<option value="${x.id}" ${x.id === t.id ? "selected" : ""}>${x.index + 1}. ${esc(x.title)}</option>`).join("")}</select>
    </div>
    <h1 style="margin-top:12px">${esc(t.title)}</h1>
    <p class="muted" style="margin:6px 0 0">${esc(t.summary)}</p>
  </div>
  ${t.notes.map(n => `<section class="card note fade-in">
    <h3>${esc(n.h)}${n.p ? `<span class="pg">slide ${n.p}</span>` : ""}</h3>
    <ul>${n.b.map(b => typeof b === "string" ? `<li>${fmt(b)}</li>` : `<li class="xbox"><span class="tag x">${icon("info", 12)} Beyond the slides</span><div>${fmt(b.t)}</div></li>`).join("")}</ul>
  </section>`).join("")}
  <div class="card study-foot">
    <div class="row wrapflex">
      ${prev ? `<a class="btn" href="#/m/${m.id}/study/${prev.id}">${icon("arrowL", 16)} Previous</a>` : ""}
      ${next ? `<a class="btn" href="#/m/${m.id}/study/${next.id}">Next ${icon("arrowR", 16)}</a>` : ""}
    </div>
    <div class="row wrapflex">
      <button class="btn ${done ? "" : "primary"}" id="markDone">${icon("check", 16)} ${done ? "Studied" : "Mark as studied (+10 XP)"}</button>
      <a class="btn" href="#/m/${m.id}/cards/${t.id}">${icon("cards", 16)} Flashcards</a>
      <a class="btn" href="#/m/${m.id}/quiz/${t.id}">${icon("quiz", 16)} Quiz</a>
    </div>
  </div>`;
  $("#jump").addEventListener("change", e => go(`#/m/${m.id}/study/${e.target.value}`));
  $("#markDone").addEventListener("click", e => {
    if (S.studied[t.id]) return;
    S.studied[t.id] = Date.now(); bumpActivity(1); save(); addXP(10, "topic studied"); checkBadges();
    e.currentTarget.classList.remove("primary"); e.currentTarget.innerHTML = icon("check", 16) + " Studied";
  });
  view.onKey = e => { if (e.key === "ArrowRight" && next) go(`#/m/${m.id}/study/${next.id}`); if (e.key === "ArrowLeft" && prev) go(`#/m/${m.id}/study/${prev.id}`); if (e.key === "Escape") go(`#/m/${m.id}`); };
}

/* ── Flashcards ────────────────────────────────────────────────────────── */
function viewCards(app, m, tid, global = false) {
  const pool = global ? loadedModules().flatMap(x => x.allCards) : scopeTopics(m, tid).flatMap(t => t.cardItems);
  const backHref = global ? "#/" : `#/m/${m.id}`;
  const title = global ? "Daily review · all courses" : `${m.short} · ${scopeLabel(m, tid)}`;
  let ahead = false;

  function build() {
    const due = shuffle(dueCards(pool)).sort((a, b) => S.cards[a.id].d - S.cards[b.id].d);
    const fresh = newCards(pool).slice(0, newLeftToday());
    // interleave: a new card after every 3 due cards
    const q = []; let ni = 0;
    due.forEach((c, i) => { q.push(c); if ((i + 1) % 3 === 0 && ni < fresh.length) q.push(fresh[ni++]); });
    while (ni < fresh.length) q.push(fresh[ni++]);
    return q;
  }
  let queue = build();
  let idx = 0, flipped = false, stats = { n: 0, again: 0, good: 0, xp: 0 }, startLen = queue.length;

  function practiceAhead() {
    ahead = true;
    queue = pool.filter(c => S.cards[c.id]).sort((a, b) => S.cards[a.id].d - S.cards[b.id].d).slice(0, 15);
    if (!queue.length) queue = sample(pool, 15);
    idx = 0; startLen = queue.length; render();
  }

  function render() {
    if (idx >= queue.length) return renderDone();
    const c = queue[idx], st = S.cards[c.id], t = topicById(c.topicId);
    const isNew = !st;
    flipped = false;
    app.innerHTML = `
      ${backLink(backHref, global ? "Home" : m.short)}
      <div class="session-top">
        <span class="tag primary">${icon("cards", 13)} ${esc(title)}</span>
        <div class="bar"><i style="width:${(idx / Math.max(1, queue.length)) * 100}%"></i></div>
        <span class="muted" style="font-size:.85rem;font-weight:600">${idx + 1} / ${queue.length}</span>
      </div>
      <div class="flip" id="flip">
        <div class="flip-inner">
          <div class="face front">
            <div class="f-meta"><span class="tag">${esc(t ? t.title : "")}</span>${isNew ? `<span class="tag accent">New</span>` : ""}${c.x ? `<span class="tag x">Beyond the slides</span>` : ""}${c.type === "cloze" ? `<span class="tag primary">Fill the blank</span>` : ""}</div>
            <div class="f-body">${c.type === "cloze" ? renderCloze(c.c, false) : fmt(c.q)}</div>
            <div class="f-hint">Think of the answer, then press <span class="kbd">Space</span> or click to flip</div>
          </div>
          <div class="face back">
            <div class="f-meta"><span class="tag">${esc(t ? t.title : "")}</span>${c.x ? `<span class="tag x">Beyond the slides</span>` : ""}</div>
            ${c.type === "cloze" ? `<div class="f-body">${renderCloze(c.c, true)}</div>` : `<div class="f-q">${fmt(c.q)}</div><div class="f-body">${fmt(c.a)}</div>`}
            <div class="f-hint">How well did you remember it?</div>
          </div>
        </div>
      </div>
      ${c.type === "cloze" ? `<div class="typein" id="typein"><input type="text" id="ans" placeholder="Optional: type your answer and press Enter" autocomplete="off" spellcheck="false"><button class="btn" id="chk">Check</button></div>` : ""}
      <div class="grades" id="grades" style="visibility:hidden">
        ${["Again", "Hard", "Good", "Easy"].map((g, i) => `<button class="grade g${i}" data-g="${i}"><b>${g}</b><small>${ivLabel(st, i)}</small></button>`).join("")}
      </div>
      <div class="hint-row"><span><span class="kbd">Space</span> flip</span><span><span class="kbd">1</span>–<span class="kbd">4</span> rate</span><span><span class="kbd">Esc</span> exit</span></div>`;
    $("#flip").addEventListener("click", flip);
    $$(".grade", app).forEach(b => b.addEventListener("click", () => grade(+b.dataset.g)));
    if (c.type === "cloze") {
      const inp = $("#ans");
      const doCheck = () => {
        if (flipped) return;
        const r = checkCloze(c.c, inp.value);
        inp.style.borderColor = r.ok ? "var(--ok)" : "var(--bad)";
        if (!r.ok) inp.parentElement.classList.add("shake");
        flip();
        toast(r.ok ? (r.exact ? "Correct!" : "Close enough, check the spelling") : "Not quite. Compare with the answer");
      };
      inp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); doCheck(); } });
      $("#chk").addEventListener("click", doCheck);
    }
  }
  function flip() {
    if (flipped) return;
    flipped = true; $("#flip").classList.add("flipped"); $("#grades").style.visibility = "visible";
    const inp = $("#ans"); if (inp) inp.blur();
  }
  function grade(g) {
    if (!flipped) return;
    const c = queue[idx]; const wasNew = !S.cards[c.id];
    S.cards[c.id] = nextState(S.cards[c.id], g);
    if (wasNew) { const k = dayKey(); S.newLog[k] = (S.newLog[k] || 0) + 1; }
    S.reviews++; bumpActivity(1); stats.n++;
    const xp = g === 0 ? 1 : g === 1 ? 2 : 3; stats.xp += xp; addXP(xp, "", true);
    if (g === 0) { stats.again++; queue.splice(Math.min(queue.length, idx + 4), 0, c); }
    else stats.good++;
    save(); renderChrome(); checkBadges();
    idx++; render();
  }
  function renderDone() {
    if (!stats.n) {
      app.innerHTML = `${backLink(backHref, global ? "Home" : m.short)}
        <div class="card empty"><div class="e-ico">${icon("check", 30, 2.4)}</div><h2>All caught up!</h2>
        <p class="muted">Nothing is due ${global ? "in any course" : "here"} and you've used today's new-card allowance (${S.settings.newPerDay}/day, changeable in Settings).</p>
        <div class="row" style="justify-content:center;margin-top:16px"><button class="btn primary" id="ahead">${icon("bolt", 16)} Practice ahead (15 cards)</button><a class="btn" href="${backHref}">Back</a></div></div>`;
      $("#ahead").addEventListener("click", practiceAhead);
      view.onKey = e => { if (e.key === "Escape") go(backHref); };
      return;
    }
    const pct = stats.n ? Math.round(stats.good / stats.n * 100) : 0;
    app.innerHTML = `${backLink(backHref, global ? "Home" : m.short)}
      <div class="card result fade-in">
        <span class="tag primary">${icon("trophy", 13)} Session complete</span>
        <div class="ring big-ring" style="--p:${pct}"><div><b>${pct}%</b><span>recalled</span></div></div>
        <h2>${pct >= 85 ? "Excellent recall!" : pct >= 60 ? "Solid session" : "Good effort. These will come back soon"}</h2>
        <p class="muted">${stats.n} reviews · ${stats.again} marked "Again" · +${stats.xp} XP</p>
        <div class="row" style="justify-content:center;margin-top:18px;flex-wrap:wrap">
          <a class="btn primary" href="${global ? "#/" : `#/m/${m.id}/quiz${tid ? "/" + tid : ""}`}">${global ? icon("home", 16) + " Home" : icon("quiz", 16) + " Take a quiz"}</a>
          <button class="btn" id="more">${icon("bolt", 16)} Practice ahead</button>
        </div>
      </div>`;
    toast(`+${stats.xp} XP · flashcards`, "xp");
    if (pct >= 85 && stats.n >= 5) confetti();
    $("#more").addEventListener("click", () => { stats = { n: 0, again: 0, good: 0, xp: 0 }; practiceAhead(); });
    view.onKey = e => { if (e.key === "Escape") go(backHref); };
  }
  view.onKey = e => {
    if (e.key === "Escape") return go(backHref);
    if (idx >= queue.length) return;
    if (e.key === " " && !e.target.matches("input")) { e.preventDefault(); if (!flipped) flip(); return; }
    if (e.key === "Enter" && !e.target.matches("input")) { e.preventDefault(); flipped ? grade(2) : flip(); return; }
    if (["1", "2", "3", "4"].includes(e.key) && !e.target.matches("input")) { if (!flipped) flip(); else grade(+e.key - 1); }
  };
  render();
}

/* ── Quiz ──────────────────────────────────────────────────────────────── */
function viewQuiz(app, m, tid) {
  const topics = scopeTopics(m, tid);
  const backHref = `#/m/${m.id}`;
  const LEN = S.settings.quizLen || 10;

  function buildQuiz(only) {
    if (only) return only.map(q => Object.assign({}, q, { _shuf: q.kind === "mcq" ? shuffleOpts(q) : null }));
    const mcq = topics.flatMap(t => t.quizItems.map(q => ({ kind: "mcq", ...q })));
    const cz = topics.flatMap(t => t.cardItems.filter(c => c.type === "cloze").map(c => ({ kind: "cloze", ...c })));
    const nC = Math.min(cz.length, Math.max(2, Math.round(LEN * 0.3)));
    let picked = sample(mcq, LEN - Math.min(nC, LEN)).concat(sample(cz, nC));
    if (picked.length < LEN) picked = picked.concat(sample(cz.filter(c => !picked.includes(c)), LEN - picked.length));
    return shuffle(picked).slice(0, LEN).map(q => Object.assign({}, q, { _shuf: q.kind === "mcq" ? shuffleOpts(q) : null }));
  }
  function shuffleOpts(q) {
    const idxs = q.o.map((_, i) => i);
    const tf = q.o.length === 2 && /^true$/i.test(q.o[0]);
    return tf ? idxs : shuffle(idxs);
  }
  let Q = buildQuiz(), i = 0, score = 0, combo = 0, bestCombo = 0, missed = [], xpGain = 0, answered = false, sel = new Set();

  function render() {
    if (i >= Q.length) return renderResult();
    const q = Q[i]; answered = false; sel = new Set();
    const t = topicById(q.topicId);
    const multi = q.kind === "mcq" && Array.isArray(q.a);
    app.innerHTML = `
      ${backLink(backHref, m.short)}
      <div class="session-top" style="max-width:800px;margin:0 auto 18px">
        <span class="tag primary">${icon("quiz", 13)} Quiz · ${esc(scopeLabel(m, tid))}</span>
        <div class="bar"><i style="width:${(i / Q.length) * 100}%"></i></div>
        <span class="muted" style="font-size:.85rem;font-weight:600">${i + 1} / ${Q.length}</span>
        ${combo >= 2 ? `<span class="combo">${icon("flame", 14)} ${combo}×</span>` : ""}
      </div>
      <div class="card q-card fade-in">
        <div class="row wrapflex" style="gap:8px"><span class="tag">${esc(t ? t.title : "")}</span>${multi ? `<span class="tag accent">Select all that apply</span>` : ""}${q.kind === "cloze" ? `<span class="tag primary">Type the missing term</span>` : ""}${q.x ? `<span class="tag x">Beyond the slides</span>` : ""}</div>
        ${q.kind === "mcq" ? `
          <div class="q-stem">${fmt(q.q)}</div>
          <div class="opts">${q._shuf.map((oi, k) => `<button class="opt" data-oi="${oi}"><span class="key">${k + 1}</span><span>${fmt(q.o[oi])}</span></button>`).join("")}</div>
          ${multi ? `<div class="row" style="margin-top:16px"><button class="btn primary" id="check">Check answer <span class="kbd" style="color:inherit;background:transparent">Enter</span></button></div>` : ""}
        ` : `
          <div class="q-stem">${renderCloze(q.c, false)}</div>
          <div class="typein" style="margin:0;max-width:none"><input type="text" id="ans" placeholder="Type your answer…" autocomplete="off" spellcheck="false"><button class="btn primary" id="check">Check</button></div>
        `}
        <div id="fb"></div>
      </div>`;
    if (q.kind === "mcq") {
      $$(".opt", app).forEach(b => b.addEventListener("click", () => pick(+b.dataset.oi)));
      if (multi) $("#check").addEventListener("click", submit);
    } else {
      const inp = $("#ans"); inp.focus();
      inp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); answered ? next() : submit(); } });
      $("#check").addEventListener("click", () => answered ? next() : submit());
    }
  }
  function pick(oi) {
    if (answered) return;
    const q = Q[i];
    if (Array.isArray(q.a)) {
      sel.has(oi) ? sel.delete(oi) : sel.add(oi);
      $$(".opt", app).forEach(b => b.classList.toggle("sel", sel.has(+b.dataset.oi)));
    } else { sel = new Set([oi]); submit(); }
  }
  function submit() {
    if (answered) return;
    const q = Q[i]; let ok, html;
    if (q.kind === "mcq") {
      const correct = new Set(Array.isArray(q.a) ? q.a : [q.a]);
      if (!sel.size) { toast("Select at least one option"); return; }
      ok = sel.size === correct.size && [...sel].every(x => correct.has(x));
      $$(".opt", app).forEach(b => {
        const oi = +b.dataset.oi; b.classList.add("locked"); b.classList.remove("sel");
        if (correct.has(oi)) b.classList.add("right"); else if (sel.has(oi)) b.classList.add("wrong");
      });
      html = q.e ? fmt(q.e) : "";
      if (!ok) missed.push({ q: q.q, a: [...correct].map(x => q.o[x]).join(" · "), e: q.e });
    } else {
      const inp = $("#ans"); const r = checkCloze(q.c, inp.value);
      if (!inp.value.trim()) { toast("Type an answer first"); return; }
      ok = r.ok; inp.disabled = true; inp.style.borderColor = ok ? "var(--ok)" : "var(--bad)";
      $(".q-stem", app).innerHTML = renderCloze(q.c, true);
      html = ok ? (r.exact ? "" : "Accepted. Watch the exact spelling.") : `You wrote <code>${esc(inp.value)}</code>.`;
      $("#check").textContent = "Next →";
      if (!ok) missed.push({ q: clozeParts(q.c).s.replace(/\u0001\d+\u0001/g, "____"), a: clozeParts(q.c).answers[0][0], cloze: true });
    }
    answered = true;
    recordQuiz(q.topicId, ok); bumpActivity(1);
    if (ok) { score++; combo++; bestCombo = Math.max(bestCombo, combo); const g = 10 + (combo >= 3 ? 5 : 0); xpGain += g; }
    else { combo = 0; $(".q-card", app).classList.add("shake"); }
    save();
    $("#fb").innerHTML = `<div class="explain ${ok ? "ok" : "no"}"><h4 style="color:${ok ? "var(--ok)" : "var(--bad)"}">${icon(ok ? "check" : "x", 16, 2.6)} ${ok ? (combo >= 3 ? `Correct, ${combo} in a row!` : "Correct") : "Not quite"}</h4>${html ? `<div>${html}</div>` : ""}
      ${q.kind === "mcq" ? `<div class="row" style="margin-top:12px"><button class="btn primary sm" id="nextBtn">Next <span class="kbd" style="color:inherit;background:transparent">Enter</span></button></div>` : ""}</div>`;
    const nb = $("#nextBtn"); if (nb) { nb.addEventListener("click", next); nb.focus(); }
    const cb = $("#check"); if (cb && q.kind === "mcq") cb.remove();
  }
  function next() { i++; render(); }
  function renderResult() {
    const pct = Math.round(score / Q.length * 100);
    addXP(xpGain, "", true);
    if (pct === 100 && Q.length >= 8) award("perfect");
    checkBadges();
    app.innerHTML = `${backLink(backHref, m.short)}
      <div class="card result fade-in">
        <span class="tag primary">${icon("trophy", 13)} Quiz complete</span>
        <div class="ring big-ring" style="--p:${pct};--ring:${pct >= 80 ? "var(--ok)" : pct >= 50 ? "var(--accent)" : "var(--bad)"}"><div><b>${score}/${Q.length}</b><span>${pct}%</span></div></div>
        <h2>${pct === 100 ? "Perfect score!" : pct >= 80 ? "Great work!" : pct >= 50 ? "Getting there" : "Worth another pass"}</h2>
        <p class="muted">Best streak ${bestCombo} · +${xpGain} XP</p>
        ${missed.length ? `<div style="margin-top:18px;text-align:left"><h3 style="margin-bottom:6px">Review your misses</h3>${missed.map(x => `<div class="miss"><div style="font-weight:600">${fmt(x.q)}</div><div style="margin-top:6px;color:var(--ok)">${icon("check", 14, 2.6)} ${fmt(x.a)}</div>${x.e ? `<div class="muted" style="margin-top:4px;font-size:.86rem">${fmt(x.e)}</div>` : ""}</div>`).join("")}</div>` : ""}
        <div class="row" style="justify-content:center;margin-top:20px;flex-wrap:wrap">
          <button class="btn primary" id="again">${icon("review", 16)} New quiz</button>
          ${missed.length ? `<a class="btn" href="#/m/${m.id}/cards${tid ? "/" + tid : ""}">${icon("cards", 16)} Flashcards</a>` : ""}
          <a class="btn" href="${backHref}">Back to course</a>
        </div>
      </div>`;
    if (xpGain) toast(`+${xpGain} XP · quiz`, "xp");
    if (pct >= 80) confetti();
    $("#again").addEventListener("click", () => { Q = buildQuiz(); i = 0; score = 0; combo = 0; bestCombo = 0; missed = []; xpGain = 0; render(); });
  }
  view.onKey = e => {
    if (e.key === "Escape") return go(backHref);
    if (i >= Q.length) return;
    const q = Q[i];
    if (e.target.matches("input")) return;
    if (/^[1-9]$/.test(e.key) && q.kind === "mcq" && !answered) { const k = +e.key - 1; if (q._shuf[k] !== undefined) pick(q._shuf[k]); }
    if (e.key === "Enter") { e.preventDefault(); if (answered) next(); else if (q.kind === "mcq" && Array.isArray(q.a)) submit(); }
  };
  if (!Q.length) { app.innerHTML = `${backLink(backHref, m.short)}<div class="card empty"><h2>No questions here yet</h2></div>`; return; }
  render();
}

/* ── Memory match ──────────────────────────────────────────────────────── */
function viewMemory(app, m, tid) {
  const backHref = `#/m/${m.id}`;
  const pairsPool = scopeTopics(m, tid).flatMap(t => (t.pairs || []).map(p => ({ a: p[0], b: p[1], t: t.id })));
  const N = Math.min(6, pairsPool.length);
  const bestKey = `mem:${m.id}:${tid || "all"}`;
  let tiles, first, lock, moves, matched, t0, timer;

  function start() {
    const chosen = sample(pairsPool, N);
    tiles = shuffle(chosen.flatMap((p, i) => [{ pid: i, text: p.a, kind: "term" }, { pid: i, text: p.b, kind: "def" }]));
    first = null; lock = false; moves = 0; matched = 0; t0 = null; clearInterval(timer);
    const best = S.best[bestKey];
    app.innerHTML = `
      ${backLink(backHref, m.short)}
      <div class="row between wrapflex" style="max-width:860px;margin:0 auto 14px">
        <div><h2>Memory match</h2><div class="muted" style="font-size:.88rem">${esc(scopeLabel(m, tid))} · match each <b style="color:var(--primary2)">term</b> with its <b style="color:var(--accent)">meaning</b></div></div>
        <button class="btn sm" id="restart">${icon("review", 14)} New board</button>
      </div>
      <div class="game-hud">
        <span class="chip">${icon("clock", 14)} <span id="tm">0:00</span></span>
        <span class="chip">${icon("target", 14)} <span id="mv">0</span> moves</span>
        <span class="chip">${icon("check", 14)} <span id="mt">0</span>/${N}</span>
        ${best ? `<span class="chip">${icon("trophy", 14)} Best ${fmtTime(best.t)} · ${best.m} moves</span>` : ""}
      </div>
      <div class="mem-grid">${tiles.map((x, i) => `<div class="tile" data-i="${i}"><div class="tile-in"><div class="t-face t-front"></div><div class="t-face t-back ${x.kind}">${fmt(x.text)}</div></div></div>`).join("")}</div>`;
    $$(".tile", app).forEach(el => el.addEventListener("click", () => flipTile(+el.dataset.i, el)));
    $("#restart").addEventListener("click", start);
  }
  function flipTile(i, el) {
    if (lock || el.classList.contains("up") || el.classList.contains("done")) return;
    if (!t0) { t0 = Date.now(); timer = setInterval(() => { const e = $("#tm"); if (e) e.textContent = fmtTime((Date.now() - t0) / 1000); }, 500); }
    el.classList.add("up");
    if (first === null) { first = { i, el }; return; }
    moves++; $("#mv").textContent = moves;
    const a = tiles[first.i], b = tiles[i];
    if (a.pid === b.pid && a.kind !== b.kind) {
      const f = first.el; first = null;
      setTimeout(() => { f.classList.add("done"); el.classList.add("done"); }, 250);
      matched++; $("#mt").textContent = matched; bumpActivity(1);
      if (matched === N) setTimeout(win, 650);
    } else {
      lock = true; const f = first.el; first = null;
      setTimeout(() => { f.classList.remove("up"); el.classList.remove("up"); lock = false; }, 950);
    }
  }
  function win() {
    clearInterval(timer);
    const secs = (Date.now() - t0) / 1000;
    const prev = S.best[bestKey]; const isBest = !prev || secs < prev.t;
    if (isBest) S.best[bestKey] = { t: Math.round(secs), m: moves };
    const xp = 20 + (moves <= N + 3 ? 10 : 0) + (isBest && prev ? 5 : 0);
    save(); addXP(xp, "memory match");
    if (secs < 60) award("memfast");
    confetti();
    const hud = $(".game-hud");
    hud.insertAdjacentHTML("afterend", `<div class="card pad fade-in" style="max-width:860px;margin:0 auto 16px;text-align:center"><h2>${isBest ? "New best!" : "Board cleared!"}</h2><p class="muted" style="margin:6px 0 12px">${fmtTime(secs)} · ${moves} moves (perfect = ${N})</p><button class="btn primary" id="again2">${icon("review", 16)} Play again</button></div>`);
    $("#again2").addEventListener("click", start);
  }
  view.cleanup = () => clearInterval(timer);
  view.onKey = e => { if (e.key === "Escape") go(backHref); };
  if (N < 2) { app.innerHTML = `${backLink(backHref, m.short)}<div class="card empty"><h2>Not enough pairs for this topic</h2></div>`; return; }
  start();
}

/* ── Speed match ───────────────────────────────────────────────────────── */
function viewSpeed(app, m, tid) {
  const backHref = `#/m/${m.id}`;
  const pool = scopeTopics(m, tid).flatMap(t => (t.pairs || []).map(p => ({ a: p[0], b: p[1] })));
  const TOTAL = Math.min(10, pool.length), ROUND = 5;
  const bestKey = `spd:${m.id}:${tid || "all"}`;
  let all, round, selL, t0, timer, penalty, errors, done;

  function start() {
    all = sample(pool, TOTAL); round = 0; penalty = 0; errors = 0; done = 0; t0 = Date.now(); clearInterval(timer);
    const best = S.best[bestKey];
    app.innerHTML = `
      ${backLink(backHref, m.short)}
      <div class="row between wrapflex" style="max-width:820px;margin:0 auto 14px">
        <div><h2>Speed match</h2><div class="muted" style="font-size:.88rem">${esc(scopeLabel(m, tid))} · click a term, then its meaning. Wrong match = +3 s</div></div>
        <button class="btn sm" id="restart">${icon("review", 14)} Restart</button>
      </div>
      <div class="game-hud">
        <span class="chip">${icon("clock", 14)} <span id="tm">0:00</span></span>
        <span class="chip">${icon("check", 14)} <span id="dn">0</span>/${TOTAL}</span>
        <span class="chip">${icon("x", 14)} <span id="er">0</span> misses</span>
        ${best ? `<span class="chip">${icon("trophy", 14)} Best ${fmtTime(best)}</span>` : ""}
      </div>
      <div id="board"></div>`;
    $("#restart").addEventListener("click", start);
    timer = setInterval(() => { const e = $("#tm"); if (e) e.textContent = fmtTime((Date.now() - t0) / 1000 + penalty); }, 250);
    renderRound();
  }
  function renderRound() {
    const chunk = all.slice(round * ROUND, round * ROUND + ROUND);
    if (!chunk.length) return finish();
    selL = null;
    const L = shuffle(chunk.map((p, i) => ({ i, t: p.a }))), R = shuffle(chunk.map((p, i) => ({ i, t: p.b })));
    $("#board").innerHTML = `<div class="speed fade-in"><div class="col">${L.map(x => `<button class="sp" data-side="L" data-i="${x.i}">${fmt(x.t)}</button>`).join("")}</div><div class="col">${R.map(x => `<button class="sp" data-side="R" data-i="${x.i}">${fmt(x.t)}</button>`).join("")}</div></div>`;
    let left = chunk.length;
    $$(".sp", app).forEach(b => b.addEventListener("click", () => {
      if (b.dataset.side === "L") { $$('.sp[data-side="L"]', app).forEach(x => x.classList.remove("sel")); b.classList.add("sel"); selL = b; return; }
      if (!selL) { b.classList.add("shake"); setTimeout(() => b.classList.remove("shake"), 450); return; }
      if (selL.dataset.i === b.dataset.i) {
        selL.classList.remove("sel"); selL.classList.add("ok"); b.classList.add("ok"); selL = null; done++; left--; $("#dn").textContent = done; bumpActivity(1);
        if (!left) { round++; setTimeout(renderRound, 450); }
      } else {
        errors++; penalty += 3; $("#er").textContent = errors;
        b.classList.add("no", "shake"); const s = selL; s.classList.add("no");
        setTimeout(() => { b.classList.remove("no", "shake"); s.classList.remove("no"); }, 450);
      }
    }));
  }
  function finish() {
    clearInterval(timer);
    const secs = Math.round((Date.now() - t0) / 1000 + penalty);
    const prev = S.best[bestKey]; const isBest = !prev || secs < prev;
    if (isBest) S.best[bestKey] = secs;
    save(); addXP(20 + (errors === 0 ? 10 : 0), "speed match"); confetti();
    $("#board").innerHTML = `<div class="card result fade-in"><span class="tag primary">${icon("bolt", 13)} Finished</span><h1 style="margin:14px 0 4px">${fmtTime(secs)}</h1><p class="muted">${errors} misses (+${errors * 3}s)${isBest ? " · <b style='color:var(--ok)'>New best!</b>" : ""}</p><div class="row" style="justify-content:center;margin-top:16px"><button class="btn primary" id="again3">${icon("review", 16)} Play again</button><a class="btn" href="#/m/${m.id}/memory${tid ? "/" + tid : ""}">${icon("grid", 16)} Memory match</a></div></div>`;
    $("#again3").addEventListener("click", start);
  }
  view.cleanup = () => clearInterval(timer);
  view.onKey = e => { if (e.key === "Escape") go(backHref); };
  if (TOTAL < 3) { app.innerHTML = `${backLink(backHref, m.short)}<div class="card empty"><h2>Not enough pairs for this topic</h2></div>`; return; }
  start();
}

/* ── Sequences ─────────────────────────────────────────────────────────── */
function viewSeqList(app, m) {
  app.innerHTML = `${backLink(`#/m/${m.id}`, m.short)}
    <h1>Sequences</h1><p class="muted" style="margin:6px 0 20px">Drag items, or use the arrows, to put them in the right order.</p>
    <div class="seq-list">${(m.sequences || []).map(s => { const r = S.seq[s.id]; return `<a class="card seq-item" href="#/m/${m.id}/seq/${s.id}">
      <div class="row between"><div class="ico-sq">${icon("list", 18)}</div>${r && r.solved ? `<span class="tag" style="background:var(--ok-soft);color:var(--ok)">${icon("check", 12, 2.6)} Solved</span>` : `<span class="tag">${s.items.length} items</span>`}</div>
      <h3 style="margin-top:10px">${esc(s.title)}</h3><p class="muted" style="margin:4px 0 0;font-size:.86rem">${esc(s.prompt)}</p></a>`; }).join("")}</div>`;
  view.onKey = e => { if (e.key === "Escape") go(`#/m/${m.id}`); };
}
function viewSequence(app, m, sid) {
  const s = (m.sequences || []).find(x => x.id === sid); if (!s) return viewSeqList(app, m);
  const backHref = `#/m/${m.id}/seq`;
  let order, tries = 0, solved = false;
  function reset() { do { order = shuffle(s.items.map((_, i) => i)); } while (s.items.length > 1 && order.every((v, i) => v === i)); tries = 0; solved = false; render(); }
  function render() {
    const list = (m.sequences || []); const ix = list.indexOf(s); const nxt = list[ix + 1];
    app.innerHTML = `${backLink(backHref, "Sequences")}
      <div style="max-width:680px;margin:0 auto">
        <span class="tag primary">${icon("list", 13)} Sequence</span>
        <h1 style="margin:10px 0 4px">${esc(s.title)}</h1>
        <p class="muted" style="margin:0 0 18px">${esc(s.prompt)}</p>
      </div>
      <ul class="seq" id="seq">${order.map((oi, k) => `<li draggable="true" data-oi="${oi}"><span class="grip">${icon("grip", 16)}</span><span class="pos">${k + 1}</span><span class="txt">${fmt(s.items[oi])}</span><span class="mv"><button data-mv="-1" title="Move up">${icon("up", 14)}</button><button data-mv="1" title="Move down">${icon("down", 14)}</button></span></li>`).join("")}</ul>
      <div class="row" style="justify-content:center;margin-top:18px;flex-wrap:wrap" id="seqActions">
        <button class="btn primary" id="check">${icon("check", 16)} Check order</button>
        <button class="btn" id="shuffle">${icon("review", 16)} Shuffle</button>
        ${nxt ? `<a class="btn ghost" href="#/m/${m.id}/seq/${nxt.id}">Next sequence ${icon("arrowR", 16)}</a>` : ""}
      </div>
      <div id="seqFb" style="max-width:680px;margin:14px auto 0"></div>`;
    bindDnD();
    $("#check").addEventListener("click", check);
    $("#shuffle").addEventListener("click", reset);
  }
  function readOrder() { order = $$("#seq li").map(li => +li.dataset.oi); }
  function renumber() { $$("#seq li").forEach((li, k) => { li.querySelector(".pos").textContent = k + 1; li.classList.remove("right", "wrong"); }); }
  function bindDnD() {
    const ul = $("#seq"); let drag = null;
    $$("li", ul).forEach(li => {
      li.addEventListener("dragstart", e => { drag = li; li.classList.add("dragging"); e.dataTransfer.effectAllowed = "move"; try { e.dataTransfer.setData("text/plain", ""); } catch (_) {} });
      li.addEventListener("dragend", () => { li.classList.remove("dragging"); drag = null; readOrder(); renumber(); });
      li.querySelectorAll("[data-mv]").forEach(b => b.addEventListener("click", e => {
        e.stopPropagation(); const dir = +b.dataset.mv;
        if (dir < 0 && li.previousElementSibling) ul.insertBefore(li, li.previousElementSibling);
        if (dir > 0 && li.nextElementSibling) ul.insertBefore(li.nextElementSibling, li);
        readOrder(); renumber();
      }));
    });
    ul.addEventListener("dragover", e => {
      e.preventDefault(); if (!drag) return;
      const after = $$("li:not(.dragging)", ul).find(el => { const r = el.getBoundingClientRect(); return e.clientY < r.top + r.height / 2; });
      if (after) ul.insertBefore(drag, after); else ul.appendChild(drag);
    });
  }
  function check() {
    if (solved) return;
    readOrder(); tries++;
    const lis = $$("#seq li"); let right = 0;
    lis.forEach((li, k) => { const ok = +li.dataset.oi === k; li.classList.toggle("right", ok); li.classList.toggle("wrong", !ok); if (ok) right++; });
    bumpActivity(1);
    if (right === s.items.length) {
      solved = true;
      const firstTime = !(S.seq[s.id] && S.seq[s.id].solved);
      S.seq[s.id] = { solved: true, tries: Math.min(tries, (S.seq[s.id] || {}).tries || 99) };
      save(); addXP(tries === 1 ? 15 : firstTime ? 10 : 5, "sequence"); checkBadges(); confetti();
      $("#seqFb").innerHTML = `<div class="explain ok"><h4 style="color:var(--ok)">${icon("check", 16, 2.6)} Correct order${tries === 1 ? " on the first try!" : ` after ${tries} tries`}</h4></div>`;
    } else {
      save();
      $("#seqFb").innerHTML = `<div class="explain no"><h4 style="color:var(--bad)">${icon("x", 16, 2.6)} ${right} of ${s.items.length} in the right spot</h4><div class="muted">Move the red items and check again.</div>${tries >= 2 ? `<button class="btn sm" id="reveal" style="margin-top:10px">Reveal answer</button>` : ""}</div>`;
      const rv = $("#reveal"); if (rv) rv.addEventListener("click", () => {
        order = s.items.map((_, i) => i); solved = true; render();
        $$("#seq li").forEach(li => li.classList.add("right"));
        $("#check").setAttribute("disabled", "");
        $("#seqFb").innerHTML = `<div class="explain"><h4>${icon("info", 16)} This is the correct order</h4><div class="muted">Shuffle and try it again from memory.</div></div>`;
      });
    }
  }
  view.onKey = e => { if (e.key === "Escape") go(backHref); if (e.key === "Enter") { e.preventDefault(); check(); } };
  reset();
}

/* ── Incident drills ───────────────────────────────────────────────────── */
function viewDrillList(app, m) {
  app.innerHTML = `${backLink(`#/m/${m.id}`, m.short)}
    <h1>Incident drills</h1><p class="muted" style="margin:6px 0 20px">Realistic tickets. Each step is one decision, with an explanation for every answer.</p>
    <div class="drill-list">${(m.drills || []).map((d, k) => { const r = S.drills[d.id]; const t = topicById(d.topic); return `<a class="card drill" href="#/m/${m.id}/drills/${d.id}">
      <div class="row between"><span class="row" style="gap:8px"><span class="sev ${d.sev}">${d.sev}</span><span class="faint" style="font-family:var(--mono);font-size:.8rem">INC-${String(1040 + k)}</span></span>${r ? `<span class="tag" style="background:var(--ok-soft);color:var(--ok)">${icon("check", 12, 2.6)} Best ${r.best}/${d.steps.length}</span>` : `<span class="tag">${d.steps.length} steps</span>`}</div>
      <h3>${esc(d.title)}</h3><p class="muted" style="margin:0;font-size:.86rem;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden">${fmt(d.story)}</p>
      <span class="tag" style="align-self:flex-start">${esc(t ? t.title : "")}</span></a>`; }).join("")}</div>`;
  view.onKey = e => { if (e.key === "Escape") go(`#/m/${m.id}`); };
}
function viewDrill(app, m, did) {
  const list = m.drills || []; const d = list.find(x => x.id === did); if (!d) return viewDrillList(app, m);
  const k = list.indexOf(d); const backHref = `#/m/${m.id}/drills`;
  let step = 0, results = [], answered = false, order;
  function render() {
    if (step >= d.steps.length) return debrief();
    const s = d.steps[step]; answered = false; order = shuffle(s.o.map((_, i) => i));
    app.innerHTML = `${backLink(backHref, "Incident drills")}
      <div class="card ticket fade-in">
        <div class="ticket-head"><span class="sev ${d.sev}">${d.sev}</span><span class="faint" style="font-family:var(--mono);font-size:.85rem">INC-${1040 + k}</span><h2 style="flex:1">${esc(d.title)}</h2>
          <div class="steps-dots">${d.steps.map((_, j) => `<i class="${j < step ? (results[j] ? "ok" : "no") : j === step ? "on" : ""}"></i>`).join("")}</div></div>
        <div class="story">${fmt(d.story)}</div>
        <div style="padding:22px 24px">
          <span class="tag primary">Step ${step + 1} of ${d.steps.length}</span>
          <div class="q-stem">${fmt(s.q)}</div>
          <div class="opts">${order.map((oi, j) => `<button class="opt" data-oi="${oi}"><span class="key">${j + 1}</span><span>${fmt(s.o[oi])}</span></button>`).join("")}</div>
          <div id="fb"></div>
        </div>
      </div>`;
    $$(".opt", app).forEach(b => b.addEventListener("click", () => answer(+b.dataset.oi)));
  }
  function answer(oi) {
    if (answered) return; answered = true;
    const s = d.steps[step], ok = oi === s.a; results.push(ok); bumpActivity(1);
    $$(".opt", app).forEach(b => { const x = +b.dataset.oi; b.classList.add("locked"); if (x === s.a) b.classList.add("right"); else if (x === oi) b.classList.add("wrong"); });
    if (!ok) $(".ticket", app).classList.add("shake");
    $("#fb").innerHTML = `<div class="explain ${ok ? "ok" : "no"}"><h4 style="color:${ok ? "var(--ok)" : "var(--bad)"}">${icon(ok ? "check" : "x", 16, 2.6)} ${ok ? "Good call" : "Not the best move"}</h4><div>${fmt(s.e)}</div><div class="row" style="margin-top:12px"><button class="btn primary sm" id="nextBtn">${step + 1 < d.steps.length ? "Next step" : "See debrief"} <span class="kbd" style="color:inherit;background:transparent">Enter</span></button></div></div>`;
    $("#nextBtn").addEventListener("click", nextStep); $("#nextBtn").focus();
  }
  function nextStep() { step++; render(); }
  function debrief() {
    const sc = results.filter(Boolean).length; const prev = S.drills[d.id];
    S.drills[d.id] = { best: Math.max(sc, prev ? prev.best : 0), runs: (prev ? prev.runs : 0) + 1 };
    save(); addXP(sc * 15 + (sc === d.steps.length ? 10 : 0), "incident drill"); checkBadges();
    if (sc === d.steps.length) confetti();
    const nxt = list[k + 1];
    app.innerHTML = `${backLink(backHref, "Incident drills")}
      <div class="card ticket fade-in">
        <div class="ticket-head"><span class="sev ${d.sev}">${d.sev}</span><span class="faint" style="font-family:var(--mono);font-size:.85rem">INC-${1040 + k}</span><h2 style="flex:1">${esc(d.title)}</h2><span class="tag" style="background:var(--ok-soft);color:var(--ok)">${icon("check", 12, 2.6)} Resolved</span></div>
        <div style="padding:26px;text-align:center">
          <div class="ring big-ring" style="--p:${Math.round(sc / d.steps.length * 100)};--ring:${sc === d.steps.length ? "var(--ok)" : "var(--accent)"}"><div><b>${sc}/${d.steps.length}</b><span>decisions</span></div></div>
          <h2>${sc === d.steps.length ? "Textbook resolution" : sc ? "Resolved, with a detour or two" : "Resolved the hard way"}</h2>
          <div class="explain" style="text-align:left;margin-top:16px"><h4>${icon("info", 16)} Debrief</h4><div>${fmt(d.debrief)}</div></div>
          <div class="row" style="justify-content:center;margin-top:18px;flex-wrap:wrap">
            <button class="btn" id="retry">${icon("review", 16)} Retry</button>
            ${nxt ? `<a class="btn primary" href="#/m/${m.id}/drills/${nxt.id}">Next incident ${icon("arrowR", 16)}</a>` : `<a class="btn primary" href="${backHref}">All drills</a>`}
            <a class="btn" href="#/m/${m.id}/study/${d.topic}">${icon("book", 16)} Study topic</a>
          </div>
        </div>
      </div>`;
    $("#retry").addEventListener("click", () => { step = 0; results = []; render(); });
  }
  view.onKey = e => {
    if (e.key === "Escape") return go(backHref);
    if (step >= d.steps.length) return;
    if (/^[1-9]$/.test(e.key) && !answered) { const oi = order[+e.key - 1]; if (oi !== undefined) answer(oi); }
    if (e.key === "Enter" && answered) { e.preventDefault(); nextStep(); }
  };
  render();
}

/* ── Settings ──────────────────────────────────────────────────────────── */
function openSettings() {
  const bg = document.createElement("div"); bg.className = "modal-bg";
  bg.innerHTML = `<div class="card modal" role="dialog" aria-label="Settings">
    <div class="row between"><h2>Settings</h2><button class="icon-btn" id="sx" aria-label="Close">${icon("x", 16)}</button></div>
    <p class="muted" style="margin:0 0 8px;font-size:.88rem">Everything is stored locally in this browser.</p>
    <div class="set-row"><div><b>Theme</b></div><div class="seg"><button data-th="dark" class="${S.settings.theme === "dark" ? "on" : ""}">${icon("moon", 14)} Dark</button><button data-th="light" class="${S.settings.theme === "light" ? "on" : ""}">${icon("sun", 14)} Light</button></div></div>
    <div class="set-row"><div><b>New cards per day</b><div class="muted" style="font-size:.82rem">How many unseen flashcards to introduce daily</div></div><input type="number" id="npd" min="1" max="200" value="${S.settings.newPerDay}" style="width:90px"></div>
    <div class="set-row"><div><b>Quiz length</b><div class="muted" style="font-size:.82rem">Questions per quiz</div></div><input type="number" id="ql" min="5" max="30" value="${S.settings.quizLen}" style="width:90px"></div>
    <div class="set-row"><div><b>Backup</b><div class="muted" style="font-size:.82rem">Export or restore your progress as JSON</div></div><div class="row"><button class="btn sm" id="exp">Export</button><button class="btn sm" id="imp">Import</button><input type="file" id="impf" accept="application/json,.json" hidden></div></div>
    <div class="set-row"><div><b style="color:var(--bad)">Reset progress</b><div class="muted" style="font-size:.82rem">Deletes all XP, card history and badges</div></div><button class="btn sm" id="rst" style="border-color:var(--bad);color:var(--bad)">Reset</button></div>
  </div>`;
  document.body.appendChild(bg);
  const close = () => { bg.remove(); route(); };
  bg.addEventListener("click", e => { if (e.target === bg) close(); });
  $("#sx", bg).addEventListener("click", close);
  $$("[data-th]", bg).forEach(b => b.addEventListener("click", () => { S.settings.theme = b.dataset.th; applyTheme(); save(); $$("[data-th]", bg).forEach(x => x.classList.toggle("on", x === b)); }));
  $("#npd", bg).addEventListener("change", e => { S.settings.newPerDay = clamp(+e.target.value || 20, 1, 200); save(); });
  $("#ql", bg).addEventListener("change", e => { S.settings.quizLen = clamp(+e.target.value || 10, 5, 30); save(); });
  $("#exp", bg).addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(S, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `splunk-zero-to-hero-progress-${dayKey()}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000); toast("Progress exported");
  });
  $("#imp", bg).addEventListener("click", () => $("#impf", bg).click());
  $("#impf", bg).addEventListener("change", e => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader(); r.onload = () => {
      try { const data = JSON.parse(r.result); if (!data || typeof data !== "object" || !("cards" in data)) throw new Error("bad file");
        if (!confirm("Replace your current progress with the imported file?")) return;
        S = Object.assign(DEFAULT_STATE(), data); S.settings = Object.assign(DEFAULT_STATE().settings, data.settings || {});
        localStorage.setItem(KEY, JSON.stringify(S)); applyTheme(); toast("Progress imported"); close();
      } catch (err) { toast("That file doesn't look like a progress export"); }
    }; r.readAsText(f);
  });
  $("#rst", bg).addEventListener("click", () => {
    if (!confirm("Reset ALL progress? This can't be undone (export a backup first if unsure).")) return;
    const theme = S.settings.theme; S = DEFAULT_STATE(); S.settings.theme = theme; localStorage.setItem(KEY, JSON.stringify(S)); toast("Progress reset"); close();
  });
}

/* ── Private courses ───────────────────────────────────────────────────── */
/* Courses that are not published can be loaded from a JSON file. They stay in this browser's storage only. */
const PRIVATE_KEY = "szh.private.v1";
function loadPrivate() {
  try { for (const [id, m] of Object.entries(JSON.parse(localStorage.getItem(PRIVATE_KEY)) || {})) if (!window.SZH_MODULES[id]) window.SZH_MODULES[id] = m; }
  catch (e) { console.warn("Private courses could not be read", e); }
}
function importCourses() {
  const inp = document.createElement("input"); inp.type = "file"; inp.accept = ".json,application/json";
  inp.addEventListener("change", async () => {
    const f = inp.files[0]; if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      const known = MANIFEST.map(x => x.id);
      const ok = Object.entries(data).filter(([id, m]) => known.includes(id) && m && m.id === id && Array.isArray(m.topics));
      if (!ok.length) throw new Error("no courses");
      localStorage.setItem(PRIVATE_KEY, JSON.stringify(Object.fromEntries(ok)));
      location.reload();
    } catch (e) { toast(e.name === "QuotaExceededError" ? "Not enough browser storage for these courses" : "That file doesn't contain courses"); }
  });
  inp.click();
}
document.addEventListener("click", e => { if (e.target.closest("[data-import]")) importCourses(); });

/* ── Boot ──────────────────────────────────────────────────────────────── */
function loadScript(src) { return new Promise(res => { const s = document.createElement("script"); s.src = src; s.onload = () => res(true); s.onerror = () => res(false); document.head.appendChild(s); }); }
async function boot() {
  load(); applyTheme();
  const search = $("#btnSearch"); // absent if the browser still holds an older index.html
  if (search) {
    search.innerHTML = `${icon("search", 15)}<span class="lbl">Search</span><kbd class="kbd">Ctrl K</kbd>`;
    search.addEventListener("click", openSearch);
  }
  $("#btnSettings").innerHTML = icon("gear", 18);
  $("#btnSettings").addEventListener("click", openSettings);
  window.SZH_MODULES = window.SZH_MODULES || {};
  loadPrivate();
  await Promise.all(MANIFEST.map(x => window.SZH_MODULES[x.id] ? true : loadScript(`modules/${x.id}.js`)));
  for (const x of MANIFEST) if (window.SZH_MODULES[x.id]) prepareModule(window.SZH_MODULES[x.id]);
  checkBadges();
  window.addEventListener("hashchange", route);
  route();
}
boot();
