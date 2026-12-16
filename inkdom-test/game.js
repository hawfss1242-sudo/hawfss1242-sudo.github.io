"use strict";
/* ============================================================
   Inkdom.io — paint the world, conquer territory
   ============================================================ */
const NATIVE = typeof window.Android !== "undefined";
const $ = s => document.querySelector(s);
const rnd = (a, b) => a + Math.random() * (b - a);
const rint = (a, b) => Math.floor(rnd(a, b + 1));
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const pick = a => a[Math.floor(Math.random() * a.length)];

/* ---------------- save ---------------- */
const DEF = { coins: 0, xp: 0, lvl: 1, best: 0, games: 0, kills: 0, name: "", flag: "", skin: 0, owned: [0, 1, 2], noads: false,
  daily: { day: "", streak: 0 }, spin: "", missions: { day: "", list: [] }, sound: true, vib: true, interCount: 0, lang: "", tut: false };
let S;
function load() {
  let s = null;
  try { s = NATIVE ? Android.loadData() : localStorage.getItem("inkdom"); } catch (e) {}
  try { S = Object.assign({}, DEF, s ? JSON.parse(s) : {}); } catch (e) { S = Object.assign({}, DEF); }
}
function save() { const s = JSON.stringify(S); try { if (NATIVE) Android.saveData(s); else localStorage.setItem("inkdom", s); } catch (e) {} }
const today = () => new Date().toISOString().slice(0, 10);

/* ---------------- skins ---------------- */
const SKINS = [
  { c: "#ff4757", p: "solid", price: 0 }, { c: "#1e90ff", p: "solid", price: 0 }, { c: "#2ed573", p: "solid", price: 0 },
  { c: "#ffa502", p: "solid", price: 150 }, { c: "#a55eea", p: "solid", price: 150 }, { c: "#ff6b81", p: "solid", price: 150 },
  { c: "#00d2d3", p: "dots", price: 300 }, { c: "#ff9f43", p: "dots", price: 300 }, { c: "#5f27cd", p: "stripes", price: 400 },
  { c: "#10ac84", p: "stripes", price: 400 }, { c: "#ee5253", p: "checker", price: 500 }, { c: "#0abde3", p: "checker", price: 500 },
  { c: "#f368e0", p: "hearts", price: 700, e: "😍" }, { c: "#feca57", p: "stars", price: 700, e: "🤩" }, { c: "#48dbfb", p: "waves", price: 800, e: "😎" },
  { c: "#ff7f50", p: "fire", price: 1000, e: "🔥" }, { c: "#2f3542", p: "neon", price: 1200, e: "👾", glow: "#00ffd5" },
  { c: "#341f97", p: "galaxy", price: 1500, e: "🪐" }, { c: "#c8d6e5", p: "ice", price: 1500, e: "🥶" },
  { c: "rainbow", p: "rainbow", price: 2500, e: "🦄" }, { c: "#222", p: "gold", price: 3000, e: "👑", glow: "#ffd700" },
  { c: "#e84118", p: "solid", price: -1, e: "🐉", ad: 3 }, { c: "#44bd32", p: "dots", price: -1, e: "🐸", ad: 3 }, { c: "#0097e6", p: "waves", price: -1, e: "🦈", ad: 5 }
];
const BOT_COLORS = ["#e74c3c", "#3498db", "#2ecc71", "#f1c40f", "#9b59b6", "#1abc9c", "#e67e22", "#fd79a8", "#00cec9", "#6c5ce7", "#d63031", "#0984e3", "#00b894", "#fdcb6e", "#e17055", "#a29bfe"];
const BOT_NAMES = [["Ahmet", "🇹🇷"], ["Elif", "🇹🇷"], ["Mehmet", "🇹🇷"], ["Zeynep", "🇹🇷"], ["Lucas", "🇧🇷"], ["Ana", "🇧🇷"], ["Sofia", "🇪🇸"], ["Mateo", "🇲🇽"], ["Emma", "🇫🇷"], ["Louis", "🇫🇷"], ["Lena", "🇩🇪"], ["Jonas", "🇩🇪"], ["Giulia", "🇮🇹"], ["Marco", "🇮🇹"], ["Ivan", "🇷🇺"], ["Olga", "🇷🇺"], ["Aarav", "🇮🇳"], ["Priya", "🇮🇳"], ["Budi", "🇮🇩"], ["Siti", "🇮🇩"], ["Yuki", "🇯🇵"], ["Haruto", "🇯🇵"], ["Minjun", "🇰🇷"], ["Jiwoo", "🇰🇷"], ["Wei", "🇨🇳"], ["Mei", "🇨🇳"], ["Linh", "🇻🇳"], ["Somchai", "🇹🇭"], ["Omar", "🇸🇦"], ["Layla", "🇦🇪"], ["Youssef", "🇪🇬"], ["Amina", "🇳🇬"], ["Jack", "🇺🇸"], ["Olivia", "🇺🇸"], ["Noah", "🇬🇧"], ["Chloe", "🇨🇦"], ["Liam", "🇦🇺"], ["Kofi", "🇬🇭"], ["Zara", "🇵🇰"], ["Nikos", "🇬🇷"], ["Kasia", "🇵🇱"], ["Sven", "🇸🇪"], ["Juan", "🇦🇷"], ["Camila", "🇨🇴"], ["Ali", "🇮🇷"], ["Aigerim", "🇰🇿"], ["Rustam", "🇺🇿"], ["Nour", "🇲🇦"],
  ["ProGamer", "🌍"], ["InkMaster", "🌍"], ["xXSniperXx", "🌍"], ["PaintKing", "🌍"], ["Shadow", "🌍"], ["Ninja", "🌍"], ["Tiger", "🌍"], ["Pixel", "🌍"], ["Blaze", "🌍"], ["Luna", "🌍"]];
const FLAGS = ["🇹🇷", "🇺🇸", "🇬🇧", "🇩🇪", "🇫🇷", "🇪🇸", "🇮🇹", "🇧🇷", "🇲🇽", "🇷🇺", "🇮🇳", "🇮🇩", "🇯🇵", "🇰🇷", "🇨🇳", "🇻🇳", "🇹🇭", "🇸🇦", "🇦🇪", "🇪🇬", "🇳🇬", "🇵🇰", "🇨🇦", "🇦🇺", "🇦🇷", "🇨🇴", "🇵🇱", "🇳🇱", "🇸🇪", "🇬🇷", "🇺🇦", "🇰🇿", "🇦🇿", "🇵🇭", "🇲🇾", "🌍"];

/* ---------------- audio ---------------- */
let AC = null;
function snd(type) {
  if (!S.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
    o.connect(g); g.connect(AC.destination);
    const P = { cap: [[523, .0], [659, .06], [784, .12], [1047, .18]], kill: [[200, 0], [120, .08]], die: [[300, 0], [200, .12], [110, .25]], coin: [[988, 0], [1319, .07]], tap: [[660, 0]], lvl: [[523, 0], [659, .1], [784, .2], [1047, .3], [1319, .4]] }[type] || [[440, 0]];
    o.type = type === "kill" || type === "die" ? "sawtooth" : "triangle";
    P.forEach(([f, d]) => o.frequency.setValueAtTime(f, t + d));
    const len = P[P.length - 1][1] + .14;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(type === "die" ? .25 : .18, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.start(t); o.stop(t + len + .02);
  } catch (e) {}
}
function vib(ms) { if (!S.vib) return; try { if (NATIVE) Android.vibrate(ms); else if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }

/* ---------------- world ---------------- */
const N = 112;            // grid size
const CELL = 20;          // world px per cell
let own, trail;           // Uint8Array N*N
let players = [], me = null, cam = { x: 0, y: 0, z: 1 }, parts = [], floats = [], shake = 0;
let roundId = 0, follow = 0;
let running = false, paused = false, lastT = 0, roundT = 0, revived = false, roundKills = 0, maxPct = 0, milestone = 0, killStreak = 0, streakT = 0;
const idx = (x, y) => y * N + x;
let cv, cx, W = 0, H = 0, DPR = 1;

function newPlayer(id, isBot, color, name, flag, skin) {
  return { id, bot: isBot, color, name, flag, skin, x: 0, y: 0, a: 0, ta: 0, cx: -1, cy: -1, trail: [], alive: true, area: 0, kills: 0, speed: isBot ? rnd(6.2, 7.2) : 7.4,
    ai: { mode: "home", t: 0, out: 0, turn: 1, target: null, aggro: Math.random() }, spawnT: 0, hist: [] };
}
function freeSpot(r, m) {
  m = m || 3;
  for (let k = 0; k < 200; k++) {
    const x = rint(r + m, N - r - m - 1), y = rint(r + m, N - r - m - 1);
    let ok = true;
    for (let j = y - r - 2; j <= y + r + 2 && ok; j++) for (let i = x - r - 2; i <= x + r + 2; i++) { if (own[idx(i, j)] || trail[idx(i, j)]) { ok = false; break; } }
    if (ok) return [x, y];
  }
  return [rint(10, N - 10), rint(10, N - 10)];
}
function spawn(p) {
  const r = 3, [x, y] = freeSpot(r, p.bot ? 4 : 18);
  for (let j = y - r; j <= y + r; j++) for (let i = x - r; i <= x + r; i++) { const k = idx(i, j); const o = own[k]; if (o && o !== p.id) { const q = byId(o); if (q) q.area--; } own[k] = p.id; } ownVer++;
  p.area = (2 * r + 1) ** 2; p.x = x + .5; p.y = y + .5; p.cx = x; p.cy = y; p.trail = []; p.alive = true; p.a = p.ta = rnd(0, Math.PI * 2); p.spawnT = 1.2;
  p.ai.mode = "home"; p.ai.t = rnd(.3, 1.2);
}
const byId = id => players[id - 1];

function startRound() {
  roundId++; ownVer++; own = new Uint8Array(N * N); trail = new Uint8Array(N * N);
  players = []; parts = []; floats = [];
  const sk = SKINS[S.skin] || SKINS[0];
  me = newPlayer(1, false, sk.c, S.name || t("you"), S.flag || "🌍", S.skin);
  players.push(me); spawn(me);
  const nb = 11 + Math.min(4, Math.floor(S.lvl / 4));
  const used = new Set();
  for (let i = 0; i < nb; i++) addBot(used);
  roundT = 0; revived = false; roundKills = 0; maxPct = 0; milestone = 0; killStreak = 0; running = true; paused = false;
  cam.x = me.x * CELL; cam.y = me.y * CELL; cam.z = 1;
  showScreen("hud"); vib(20);
  try { NET.start(); } catch (e) {}
}
function addBot(used, slotId) {
  let nm; do { nm = pick(BOT_NAMES); } while (used && used.has(nm[0]) && used.size < BOT_NAMES.length - 2); used && used.add(nm[0]);
  const id = slotId || players.length + 1;
  const col = BOT_COLORS[(id * 5) % BOT_COLORS.length];
  const skinId = Math.random() < .25 ? rint(6, SKINS.length - 4) : -1;
  const p = newPlayer(id, true, skinId >= 0 && SKINS[skinId].c !== "rainbow" ? SKINS[skinId].c : col, nm[0] + (Math.random() < .2 ? rint(1, 99) : ""), nm[1], skinId);
  p.ai.skill = clamp(.35 + S.lvl * .03 + rnd(-.2, .2), .2, .95);
  if (slotId) players[slotId - 1] = p; else players.push(p);
  spawn(p); return p;
}

/* ---------------- core rules ---------------- */
function kill(victim, killer) {
  if (!victim.alive) return;
  victim.alive = false;
  for (const k of victim.trail) if (trail[k] === victim.id) trail[k] = 0;
  victim.trail = [];
  // territory fades to nothing
  const fade = [];
  for (let k = 0; k < N * N; k++) if (own[k] === victim.id) { own[k] = 0; ownVer++; if (Math.random() < .06) fade.push(k); }
  victim.area = 0;
  burst(victim.x, victim.y, victim.color, 40, 9);
  for (const k of fade.slice(0, 60)) burst((k % N) + .5, Math.floor(k / N) + .5, victim.color, 1, 3);
  if (killer && killer !== victim) {
    killer.kills++;
    if (killer === me) {
      roundKills++; S.kills++; killStreak = streakT > 0 ? killStreak + 1 : 1; streakT = 4;
      const msg = killStreak >= 3 ? t("rampage") : killStreak === 2 ? t("double") : t("kill");
      floatText(me.x, me.y - 1.5, msg + " " + victim.flag, "#fff", 1.4); snd("kill"); vib(60); shake = 10;
      mission("kill", 1);
    }
  }
  if (killer === me && victim.remote) NET.killed(victim);
  if (victim === me) { if (running) NET.died(killer); snd("die"); vib(300); shake = 18; setTimeout(onDeath, 900); }
  else if (victim.remote) { /* uzak oyuncu kendi cihazında yeniden doğar */ }
  else if (victim.retire) { victim.gone = true; }
  else { const tok = roundId, slot = victim.id; setTimeout(() => { if (tok === roundId && !victim.retire) addBot(null, slot); else if (tok === roundId) victim.gone = true; }, rint(1500, 4000)); }
}
function capture(p) {
  for (const k of p.trail) { trail[k] = 0; setOwn(k, p); }
  p.trail = [];
  // flood fill outside region within bbox of player's land
  let x0 = N, y0 = N, x1 = 0, y1 = 0;
  for (let k = 0; k < N * N; k++) if (own[k] === p.id) { const x = k % N, y = (k / N) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(N - 1, x1 + 1); y1 = Math.min(N - 1, y1 + 1);
  const w = x1 - x0 + 1, h = y1 - y0 + 1, seen = new Uint8Array(w * h), st = [];
  const push = (x, y) => { const l = (y - y0) * w + (x - x0); if (seen[l] || own[idx(x, y)] === p.id) return; seen[l] = 1; st.push(x, y); };
  for (let x = x0; x <= x1; x++) { push(x, y0); push(x, y1); }
  for (let y = y0; y <= y1; y++) { push(x0, y); push(x1, y); }
  while (st.length) { const y = st.pop(), x = st.pop(); if (x > x0) push(x - 1, y); if (x < x1) push(x + 1, y); if (y > y0) push(x, y - 1); if (y < y1) push(x, y + 1); }
  let gained = 0; const victims = new Set();
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (!seen[(y - y0) * w + (x - x0)]) { const k = idx(x, y); if (own[k] !== p.id) { gained++; setOwn(k, p); } const tr = trail[k]; if (tr && tr !== p.id) victims.add(tr); }
  }
  for (const v of victims) { const q = byId(v); if (q && q.alive && (!q.remote || p === me)) kill(q, p); }
  return gained;
}
function setOwn(k, p) { const o = own[k]; if (o === p.id) return; if (o) { const q = byId(o); if (q) { q.area--; if (q.area <= 0 && q.alive && q !== p && (!q.remote || p === me)) kill(q, p); } } own[k] = p.id; p.area++; ownVer++; if (p === me) NET.ownChanged(); }

function step(p, dt) {
  if (!p.alive || p.remote) return;
  if (p.spawnT > 0) p.spawnT -= dt;
  // steer
  let d = p.ta - p.a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
  const turn = (p.bot ? 6 : 13) * dt; p.a += clamp(d, -turn, turn);
  const sp = p.speed * (p === me && boostT > 0 ? 1.35 : 1);
  p.x += Math.cos(p.a) * sp * dt; p.y += Math.sin(p.a) * sp * dt;
  if (p.x < 0 || p.y < 0 || p.x >= N || p.y >= N) { p.x = clamp(p.x, .01, N - .01); p.y = clamp(p.y, .01, N - .01); kill(p, null); return; }
  const cxn = Math.floor(p.x), cyn = Math.floor(p.y);
  if (cxn === p.cx && cyn === p.cy) return;
  // fill skipped cell (diagonal) to keep trail connected
  const cells = [];
  if (cxn !== p.cx && cyn !== p.cy) cells.push([cxn, p.cy]);
  cells.push([cxn, cyn]);
  for (const [x, y] of cells) { if (!enter(p, x, y)) return; }
}
function enter(p, x, y) {
  p.cx = x; p.cy = y; const k = idx(x, y);
  const tr = trail[k];
  if (tr) {
    if (tr === p.id) { /* kendi izine değmek artık öldürmez */ }
    else { const q = byId(tr); if (q && q.alive && q.spawnT <= 0 && (!q.remote || p === me)) kill(q, p); }
  }
  // head-on
  for (const q of players) if (q !== p && q.alive && !q.remote && q.cx === x && q.cy === y) {
    const pin = own[k] === p.id, qin = own[k] === q.id;
    if (pin && !qin) kill(q, p); else if (qin && !pin) { kill(p, q); return false; } else { if (p.area >= q.area) kill(q, p); else { kill(p, q); return false; } }
  }
  if (own[k] === p.id) {
    if (p.trail.length) {
      const before = p.area; const g = capture(p) + 0;
      if (p === me) {
        const gained = p.area - before; const pct = gained / (N * N) * 100;
        if (gained > 0) { if (pct >= .1) floatText(p.x, p.y - 1.6, "+" + pct.toFixed(1) + "%", "#fff", 1 + Math.min(1, pct / 4)); snd("cap"); vib(25); burst(p.x, p.y, p.color, 14, 5); if (pct > 3) shake = 6; }
      }
    }
  } else {
    if (!tr || tr !== p.id) { trail[k] = p.id; p.trail.push(k); }
  }
  return true;
}

/* ---------------- bots ---------------- */
function nearestOwn(p, maxR) {
  for (let r = 1; r <= maxR; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    if (Math.abs(i) !== r && Math.abs(j) !== r) continue;
    const x = p.cx + i, y = p.cy + j; if (x < 0 || y < 0 || x >= N || y >= N) continue;
    if (own[idx(x, y)] === p.id) return [x + .5, y + .5];
  }
  return null;
}
function dangerAhead(p, ang, dist) {
  for (let s = 1; s <= dist; s++) {
    const x = Math.floor(p.x + Math.cos(ang) * s), y = Math.floor(p.y + Math.sin(ang) * s);
    if (x < 1 || y < 1 || x >= N - 1 || y >= N - 1) return s;
    if (trail[idx(x, y)] === p.id) return s;
  }
  return 0;
}
function botThink(p, dt) {
  const A = p.ai; A.t -= dt;
  const inHome = own[idx(p.cx, p.cy)] === p.id;
  const L = p.trail.length;
  // threat: enemy close to my trail -> go home
  let threat = false;
  if (L) for (const q of players) if (q !== p && q.alive) { const dx = q.x - p.x, dy = q.y - p.y; if (dx * dx + dy * dy < (8 + 8 * A.skill) ** 2) { threat = true; break; } }
  // attack: enemy trail close
  if (A.aggro > .45 && Math.random() < A.skill * dt * 3) {
    let best = null, bd = 1e9;
    for (const q of players) if (q !== p && q.alive && q.trail.length > 3) {
      const k = q.trail[(q.trail.length * .5) | 0], tx = k % N + .5, ty = (k / N | 0) + .5, d = (tx - p.x) ** 2 + (ty - p.y) ** 2;
      if (d < bd && d < 400) { bd = d; best = [tx, ty]; }
    }
    if (best) { A.mode = "attack"; A.target = best; A.t = 1.5; }
  }
  if (A.mode === "attack") { if (A.t <= 0 || !A.target) A.mode = L ? "back" : "home"; else p.ta = Math.atan2(A.target[1] - p.y, A.target[0] - p.x); }
  if (A.mode !== "attack") {
    const maxOut = 6 + A.skill * 16 + (p.area > 400 ? 8 : 0);
    if (inHome && !L) {
      if (A.mode !== "home") A.mode = "home";
      if (A.t <= 0) { A.mode = "out"; A.out = rnd(maxOut * .4, maxOut); A.turn = Math.random() < .5 ? 1 : -1; A.t = A.out / p.speed; A.legs = 0; p.ta = p.a + rnd(-1, 1); }
      else if (Math.random() < dt * 2) p.ta += rnd(-1.2, 1.2);
    } else if (A.mode === "out") {
      if (threat || L > maxOut * 3) A.mode = "back";
      else if (A.t <= 0) { A.legs++; p.ta += A.turn * Math.PI / 2; A.t = A.out / p.speed * (A.legs === 1 ? 1 : .9); if (A.legs >= 3) A.mode = "back"; }
    }
    if (A.mode === "back" || (!inHome && A.mode === "home")) {
      const h = nearestOwn(p, 40); if (h) p.ta = Math.atan2(h[1] - p.y, h[0] - p.x); if (inHome && !L) { A.mode = "home"; A.t = rnd(.2, 1.4 - A.skill); }
    }
  }
  // avoid border & own trail
  const look = 3 + A.skill * 3;
  if (dangerAhead(p, p.ta, look)) {
    for (const off of [.6, -.6, 1.2, -1.2, 1.8, -1.8, 2.6, -2.6]) if (!dangerAhead(p, p.ta + off, look)) { p.ta += off; break; }
  }
}

/* ---------------- input ---------------- */
let touch = null, boostT = 0, joy = null;
function setDirFromVec(dx, dy) { if (me && dx * dx + dy * dy > 36) me.ta = Math.atan2(dy, dx); }
function bindInput() {
  const R = 70; // joystick radius (px)
  cv.addEventListener("pointerdown", e => {
    if (touch) return;
    touch = { x: e.clientX, y: e.clientY, id: e.pointerId };
    joy = { bx: e.clientX, by: e.clientY, kx: e.clientX, ky: e.clientY };
    try { cv.setPointerCapture(e.pointerId); } catch (_) {}
  });
  cv.addEventListener("pointermove", e => {
    if (!touch || e.pointerId !== touch.id || !me || !running) return;
    let dx = e.clientX - joy.bx, dy = e.clientY - joy.by; const d = Math.hypot(dx, dy);
    if (d > R) { joy.bx = e.clientX - dx / d * R; joy.by = e.clientY - dy / d * R; dx = e.clientX - joy.bx; dy = e.clientY - joy.by; }
    joy.kx = e.clientX; joy.ky = e.clientY;
    setDirFromVec(dx, dy);
  });
  const up = e => { if (touch && (!e || e.pointerId === touch.id)) { touch = null; joy = null; } };
  addEventListener("pointerup", up); addEventListener("pointercancel", up);
  addEventListener("keydown", e => {
    if (!me || !running) return;
    const m = { ArrowUp: -Math.PI / 2, ArrowDown: Math.PI / 2, ArrowLeft: Math.PI, ArrowRight: 0, w: -Math.PI / 2, s: Math.PI / 2, a: Math.PI, d: 0 }[e.key];
    if (m !== undefined) me.ta = m;
  });
}
function drawJoystick(g) {
  if (!joy || !running) return;
  g.save(); g.setTransform(DPR, 0, 0, DPR, 0, 0);
  g.globalAlpha = .22; g.fillStyle = "#2d3436"; g.beginPath(); g.arc(joy.bx, joy.by, 70, 0, 7); g.fill();
  g.globalAlpha = .55; g.strokeStyle = "#fff"; g.lineWidth = 3; g.stroke();
  g.globalAlpha = .85; g.fillStyle = "#fff"; g.beginPath(); g.arc(joy.kx, joy.ky, 26, 0, 7); g.fill();
  g.restore();
}
function drawCompass(g, p, X, Y, R, time) {
  // küçük yön pusulası: karakterin üstünde, gittiği yönü gösterir
  const cx = X, cy = Y - R - 36, r = 13;
  g.save();
  g.globalAlpha = .9; g.fillStyle = "rgba(255,255,255,.92)"; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
  g.strokeStyle = "rgba(0,0,0,.18)"; g.lineWidth = 2; g.stroke();
  g.translate(cx, cy); g.rotate(p.ta);
  g.fillStyle = p.color === "rainbow" ? rainbow(time / 1000, 0) : p.color;
  g.beginPath(); g.moveTo(r - 2, 0); g.lineTo(-r * .45, -r * .55); g.lineTo(-r * .15, 0); g.lineTo(-r * .45, r * .55); g.closePath(); g.fill();
  g.restore();
}

/* ---------------- fx ---------------- */
function burst(x, y, c, n, sp) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(1, sp); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: rnd(.4, 1), c, s: rnd(.15, .45) }); } }
function floatText(x, y, s, c, big) { floats.push({ x, y, s, c, l: 1.4, big: big || 1 }); }


/* ---------- smooth (HD) territory outlines ---------- */
let ownVer = 0, shapeVer = -1, shapeT = 0, shapes = {};
function chaikin(pts, it) {
  for (let r = 0; r < it; r++) {
    const o = [], n = pts.length;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; o.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); }
    pts = o;
  }
  return pts;
}
function buildShapes() {
  const E = {}; // owner -> Map(startKey -> [ends])
  const W1 = N + 1, key = (x, y) => y * W1 + x;
  const add = (o, x0, y0, x1, y1) => { let m = E[o]; if (!m) m = E[o] = new Map(); const k = key(x0, y0); let l = m.get(k); if (!l) m.set(k, l = []); l.push(key(x1, y1)); };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const o = own[y * N + x]; if (!o) continue;
    if (y === 0 || own[(y - 1) * N + x] !== o) add(o, x, y, x + 1, y);
    if (x === N - 1 || own[y * N + x + 1] !== o) add(o, x + 1, y, x + 1, y + 1);
    if (y === N - 1 || own[(y + 1) * N + x] !== o) add(o, x + 1, y + 1, x, y + 1);
    if (x === 0 || own[y * N + x - 1] !== o) add(o, x, y + 1, x, y);
  }
  const out = {};
  for (const o in E) {
    const m = E[o], path = new Path2D();
    for (const [sk0, l0] of m) {
      while (l0.length) {
        let cur = sk0, pts = [], guard = 0;
        do {
          const l = m.get(cur); if (!l || !l.length) break;
          const nx = l.pop(); pts.push([cur % W1, (cur / W1) | 0]); cur = nx;
        } while (cur !== sk0 && ++guard < 100000);
        // edge midpoints (turns 1-cell stairs into clean diagonals), then drop collinear points
        const mid = [];
        for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; mid.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); }
        const c = [];
        for (let i = 0; i < mid.length; i++) { const a = mid[(i + mid.length - 1) % mid.length], b = mid[i], d = mid[(i + 1) % mid.length]; if (Math.abs((a[0] - b[0]) * (d[1] - b[1]) - (a[1] - b[1]) * (d[0] - b[0])) > 1e-9) c.push(b); }
        if (c.length < 3) continue;
        const sm = chaikin(c, 2);
        path.moveTo(sm[0][0] * CELL, sm[0][1] * CELL);
        for (let i = 1; i < sm.length; i++) path.lineTo(sm[i][0] * CELL, sm[i][1] * CELL);
        path.closePath();
      }
    }
    out[o] = path;
  }
  shapes = out;
}
/* ---------------- render ---------------- */
const patCache = {};
function rainbow(t, i) { return `hsl(${(t * 60 + i * 7) % 360},85%,58%)`; }
function shade(hex, f) { if (hex[0] !== "#") return hex; let n = parseInt(hex.slice(1).length === 3 ? hex.slice(1).split("").map(c => c + c).join("") : hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; r = clamp(Math.round(r * f), 0, 255); g = clamp(Math.round(g * f), 0, 255); b = clamp(Math.round(b * f), 0, 255); return `rgb(${r},${g},${b})`; }
function resize() { DPR = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + "px"; cv.style.height = H + "px"; }
function draw(time) {
  const g = cx; g.setTransform(DPR, 0, 0, DPR, 0, 0);
  g.fillStyle = "#eef2f7"; g.fillRect(0, 0, W, H);
  if (!own) return;
  const z = cam.z * Math.min(W, H) / 560;
  let sx = 0, sy = 0; if (shake > 0) { sx = rnd(-shake, shake); sy = rnd(-shake, shake); }
  g.save(); g.translate(W / 2 + sx, H / 2 + sy); g.scale(z, z); g.translate(-cam.x, -cam.y);
  const vx0 = Math.max(0, Math.floor((cam.x - W / 2 / z) / CELL) - 1), vx1 = Math.min(N - 1, Math.ceil((cam.x + W / 2 / z) / CELL) + 1);
  const vy0 = Math.max(0, Math.floor((cam.y - H / 2 / z) / CELL) - 1), vy1 = Math.min(N - 1, Math.ceil((cam.y + H / 2 / z) / CELL) + 1);
  // board
  g.fillStyle = "#fff"; g.fillRect(0, 0, N * CELL, N * CELL);
  g.strokeStyle = "rgba(30,50,90,.05)"; g.lineWidth = 1; g.beginPath();
  for (let x = vx0; x <= vx1 + 1; x++) { g.moveTo(x * CELL, vy0 * CELL); g.lineTo(x * CELL, (vy1 + 1) * CELL); }
  for (let y = vy0; y <= vy1 + 1; y++) { g.moveTo(vx0 * CELL, y * CELL); g.lineTo((vx1 + 1) * CELL, y * CELL); }
  g.stroke();
  g.strokeStyle = "#ff4757"; g.lineWidth = 6; g.setLineDash([18, 12]); g.strokeRect(-3, -3, N * CELL + 6, N * CELL + 6); g.setLineDash([]);
  // territory: smooth HD outlines with 3D bottom edge
  if (shapeVer !== ownVer && (time - shapeT > 40 || shapeVer < 0)) { buildShapes(); shapeVer = ownVer; shapeT = time; }
  for (const p of players) {
    const path = shapes[p.id]; if (!path) continue;
    const c = p.color === "rainbow" ? rainbow(time / 1000, 0) : p.color;
    g.save(); g.translate(0, 6); g.fillStyle = shade(c, .72); g.fill(path); g.restore();
    g.fillStyle = c; g.fill(path);
    const sk = p.skin >= 0 ? SKINS[p.skin] : null;
    if (sk && sk.p !== "solid" && sk.p !== "rainbow") { g.save(); g.clip(path); if (sk.p === "stripes") { g.globalAlpha = .28; g.lineWidth = 8; g.strokeStyle = "#fff"; g.beginPath(); for (let d = (vx0 - (vy1 - vy0) - 2) * CELL; d < (vx1 + 2) * CELL; d += 34) { g.moveTo(d, vy0 * CELL); g.lineTo(d + (vy1 - vy0 + 2) * CELL, (vy1 + 2) * CELL); } g.stroke(); g.globalAlpha = 1; } else drawPattern(g, p, sk, vx0, vx1, vy0, vy1, time); g.restore(); }
    g.lineWidth = 2.5; g.strokeStyle = "rgba(255,255,255,.35)"; g.stroke(path);
  }
  // trails: smooth thick line
  g.lineCap = "round"; g.lineJoin = "round";
  for (const p of players) if (p.alive && p.trail.length) {
    const c = p.color === "rainbow" ? rainbow(time / 1000, 0) : p.color;
    let tp = p.trail.filter((k, i) => i % 3 === 0).map(k => [(k % N + .5), (((k / N) | 0) + .5)]); tp.push([p.x, p.y]);
    for (let r = 0; r < 3 && tp.length > 2; r++) { const o = [tp[0]]; for (let i = 0; i < tp.length - 1; i++) { const a = tp[i], b = tp[i + 1]; o.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } o.push(tp[tp.length - 1]); tp = o; }
    g.beginPath(); g.moveTo(tp[0][0] * CELL, tp[0][1] * CELL);
    for (let i = 1; i < tp.length; i++) g.lineTo(tp[i][0] * CELL, tp[i][1] * CELL);
    g.strokeStyle = shade(c, .8); g.lineWidth = CELL * .78; g.globalAlpha = .35; g.save(); g.translate(0, 3); g.stroke(); g.restore();
    g.globalAlpha = .75; g.strokeStyle = c; g.lineWidth = CELL * .7; g.stroke();
    g.globalAlpha = 1;
  }
  // heads
  for (const p of players) if (p.alive) drawHead(g, p, time);
  // particles
  for (const q of parts) { g.globalAlpha = clamp(q.l, 0, 1); g.fillStyle = q.c === "rainbow" ? rainbow(time / 1000, 0) : q.c; g.beginPath(); g.arc(q.x * CELL, q.y * CELL, q.s * CELL / 2, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  // floats
  for (const f of floats) {
    g.globalAlpha = clamp(f.l, 0, 1); g.font = `900 ${Math.round(22 * f.big)}px system-ui,sans-serif`; g.textAlign = "center";
    g.lineWidth = 6; g.strokeStyle = "rgba(0,0,0,.45)"; g.strokeText(f.s, f.x * CELL, f.y * CELL); g.fillStyle = f.c; g.fillText(f.s, f.x * CELL, f.y * CELL);
  }
  g.globalAlpha = 1; g.restore();
  if (running) drawMinimap(g);
  drawJoystick(g);
}
function drawPattern(g, p, sk, vx0, vx1, vy0, vy1, time) {
  g.save(); g.globalAlpha = .28; g.fillStyle = "#fff";
  for (let y = vy0; y <= vy1; y++) for (let x = vx0; x <= vx1; x++) {
    if (own[idx(x, y)] !== p.id) continue;
    const X = x * CELL, Y = y * CELL;
    switch (sk.p) {
      case "dots": if ((x + y) % 2 === 0) { g.beginPath(); g.arc(X + CELL / 2, Y + CELL / 2, 3.5, 0, 7); g.fill(); } break;
      case "stripes": break;
      case "checker": if ((x + y) % 2) { g.beginPath(); g.roundRect(X + 3, Y + 3, CELL - 6, CELL - 6, 5); g.fill(); } break;
      case "waves": g.fillRect(X, Y + CELL / 2 + Math.sin(x * .8 + time / 400) * 5, CELL, 3); break;
      case "hearts": case "stars": if (x % 3 === 0 && y % 3 === 0) { g.font = "13px sans-serif"; g.fillText(sk.p === "hearts" ? "♥" : "★", X + 3, Y + 15); } break;
      case "fire": if ((x * 7 + y * 3 + ((time / 150) | 0)) % 5 === 0) { g.fillStyle = "#ffd32a"; g.fillRect(X + 4, Y + 4, 12, 12); g.fillStyle = "#fff"; } break;
      case "neon": g.strokeStyle = sk.glow; g.globalAlpha = .5; g.strokeRect(X + 2, Y + 2, CELL - 4, CELL - 4); g.globalAlpha = .28; break;
      case "galaxy": if ((x * 13 + y * 7) % 9 === 0) { g.globalAlpha = .5 + .5 * Math.sin(time / 300 + x); g.fillRect(X + 8, Y + 8, 3, 3); g.globalAlpha = .28; } break;
      case "ice": if ((x + 2 * y) % 5 === 0) g.fillRect(X, Y, CELL, 4); break;
      case "gold": g.fillStyle = (x + y + ((time / 200) | 0)) % 7 === 0 ? "#ffd700" : "#b8860b"; g.globalAlpha = .55; g.fillRect(X + 1, Y + 1, CELL - 2, CELL - 2); g.fillStyle = "#fff"; g.globalAlpha = .28; break;
    }
  }
  g.restore();
}
function drawHead(g, p, time) {
  const X = p.x * CELL, Y = p.y * CELL, R = CELL * .75;
  const c = p.color === "rainbow" ? rainbow(time / 1000, 0) : p.color;
  if (p.spawnT > 0 && Math.floor(time / 100) % 2) g.globalAlpha = .5;
  g.fillStyle = "rgba(0,0,0,.18)"; g.beginPath(); g.ellipse(X, Y + R * .7, R, R * .45, 0, 0, 7); g.fill();
  const sk = p.skin >= 0 ? SKINS[p.skin] : null;
  if (sk && sk.glow) { g.shadowColor = sk.glow; g.shadowBlur = 18; }
  const rr = R * .45;
  g.fillStyle = shade(c, .72); g.beginPath(); g.roundRect(X - R, Y - R + 6, R * 2, R * 2, rr); g.fill();
  g.fillStyle = c; g.beginPath(); g.roundRect(X - R, Y - R, R * 2, R * 2, rr); g.fill();
  g.shadowBlur = 0;
  const hg = g.createLinearGradient(X, Y - R, X, Y + R); hg.addColorStop(0, "rgba(255,255,255,.35)"); hg.addColorStop(.5, "rgba(255,255,255,0)");
  g.fillStyle = hg; g.beginPath(); g.roundRect(X - R, Y - R, R * 2, R * 2, rr); g.fill();
  g.strokeStyle = "#fff"; g.lineWidth = 3; g.beginPath(); g.roundRect(X - R, Y - R, R * 2, R * 2, rr); g.stroke();
  if (sk && sk.e) { g.font = `${R * 1.4}px sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(sk.e, X, Y + 1); g.textBaseline = "alphabetic"; }
  else { // eyes looking at direction
    const ex = Math.cos(p.a) * 3, ey = Math.sin(p.a) * 3;
    for (const s of [-1, 1]) { const ox = X + s * R * .38, oy = Y - R * .15; g.fillStyle = "#fff"; g.beginPath(); g.arc(ox, oy, R * .28, 0, 7); g.fill(); g.fillStyle = "#222"; g.beginPath(); g.arc(ox + ex, oy + ey, R * .13, 0, 7); g.fill(); }
  }
  g.globalAlpha = 1;
  // name
  g.font = "800 13px system-ui,sans-serif"; g.textAlign = "center"; g.lineWidth = 4; g.strokeStyle = "rgba(255,255,255,.9)";
  const nm = p.flag + " " + p.name; g.strokeText(nm, X, Y - R - 8); g.fillStyle = "#2d3436"; g.fillText(nm, X, Y - R - 8);
  if (p === me && running) drawCompass(g, p, X, Y, R, time);
}
function drawMinimap(g) {
  const s = Math.min(110, W * .26), x0 = W - s - 12, y0 = 12 + (window.SAT || 0) + 44;
  g.globalAlpha = .85; g.fillStyle = "#fff"; g.fillRect(x0 - 3, y0 - 3, s + 6, s + 6); g.globalAlpha = 1;
  const k = s / N;
  if (!drawMinimap.c || drawMinimap.t++ % 10 === 0) {
    const c = drawMinimap.c || (drawMinimap.c = document.createElement("canvas")); c.width = N; c.height = N; const cc = c.getContext("2d"), im = cc.createImageData(N, N);
    const col = {}; for (const p of players) { const h = p.color === "rainbow" ? "#ff00ff" : p.color; const n = h[0] === "#" ? parseInt(h.slice(1), 16) : 0x888888; col[p.id] = [n >> 16, (n >> 8) & 255, n & 255]; }
    for (let i = 0; i < N * N; i++) { const o = own[i]; const q = i * 4; if (o && col[o]) { im.data[q] = col[o][0]; im.data[q + 1] = col[o][1]; im.data[q + 2] = col[o][2]; im.data[q + 3] = o === 1 ? 255 : 150; } else { im.data[q + 3] = 0; } }
    cc.putImageData(im, 0, 0); drawMinimap.t = drawMinimap.t || 1;
  }
  g.imageSmoothingEnabled = true; g.drawImage(drawMinimap.c, x0, y0, s, s);
  g.strokeStyle = "#2d3436"; g.lineWidth = 1.5; g.strokeRect(x0, y0, s, s);
  if (me && me.alive) { g.fillStyle = "#000"; g.beginPath(); g.arc(x0 + me.x * k, y0 + me.y * k, 3, 0, 7); g.fill(); }
}

/* ---------------- loop ---------------- */
function loop(time) {
  requestAnimationFrame(loop);
  const dt = Math.min(.05, (time - lastT) / 1000 || 0); lastT = time;
  if (running && !paused) {
    roundT += dt; if (boostT > 0) boostT -= dt; if (streakT > 0) streakT -= dt;
    for (const p of players) if (p.alive && p.bot) botThink(p, dt);
    const sub = 2; for (let i = 0; i < sub; i++) for (const p of players) step(p, dt / sub);
    try { NET.tick(dt); } catch (e) {}
    if (me.alive) {
      const pct = me.area / (N * N) * 100; if (pct > maxPct) maxPct = pct;
      const mls = [5, 10, 25, 50, 75, 100]; if (milestone < mls.length && pct >= mls[milestone]) { const m = mls[milestone]; milestone++; if (m > 5) { floatText(me.x, me.y - 3, "🏆 " + m + "%!", "#ffd32a", 1.8); snd("lvl"); } }
      if (pct >= 99.9) { running = false; setTimeout(() => gameOver(true), 600); }
      const tz = clamp(1.25 - Math.sqrt(me.area) / 160 - (me.trail.length > 30 ? .1 : 0), .62, 1.15);
      cam.z += (tz - cam.z) * dt * 1.5;
      cam.x += (me.x * CELL - cam.x) * Math.min(1, dt * 6); cam.y += (me.y * CELL - cam.y) * Math.min(1, dt * 6);
    }
    hud();
  }
  for (const q of parts) { q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= .94; q.vy *= .94; q.l -= dt * 1.3; }
  parts = parts.filter(q => q.l > 0);
  for (const f of floats) { f.y -= dt * 1.2; f.l -= dt * .8; } floats = floats.filter(f => f.l > 0);
  if (shake > 0) shake = Math.max(0, shake - dt * 40);
  draw(time);
}
let hudT = 0;
function hud() {
  if (performance.now() - hudT < 120) return; hudT = performance.now();
  const pct = me.area / (N * N) * 100;
  $("#pct").textContent = pct.toFixed(2) + "%";
  $("#kills").textContent = "⚔️ " + me.kills;
  const on = $("#onl"); if (on) on.textContent = NET.online ? "🌐 " + Math.max(1, NET.count) : "🌐 …";
  const alive = players.filter(p => p.alive).sort((a, b) => b.area - a.area);
  const rank = alive.indexOf(me) + 1;
  $("#rank").textContent = "#" + (rank || "-");
  $("#lb").innerHTML = alive.slice(0, 5).map((p, i) => `<div class="${p === me ? "me" : ""}"><span>${i + 1}. ${p.flag} ${esc(p.name)}</span><b style="color:${p.color === "rainbow" ? "#e84393" : p.color}">${(p.area / (N * N) * 100).toFixed(1)}%</b></div>`).join("") +
    (rank > 5 ? `<div class="me"><span>${rank}. ${me.flag} ${esc(me.name)}</span><b>${pct.toFixed(1)}%</b></div>` : "");
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ---------------- death / game over ---------------- */
function onDeath() {
  running = false;
  if (!revived && maxPct >= 1) { showContinue(); return; }
  gameOver(false);
}
let contTimer = null;
function showContinue() {
  showScreen("cont"); let n = 5; $("#contN").textContent = n;
  clearInterval(contTimer); contTimer = setInterval(() => { n--; $("#contN").textContent = n; if (n <= 0) { clearInterval(contTimer); gameOver(false); } }, 1000);
}
function doRevive() {
  clearInterval(contTimer);
  ad("revive", ok => { if (!ok) { gameOver(false); return; } revived = true; spawn(me); me.area = 0; for (let j = me.cy - 3; j <= me.cy + 3; j++) for (let i = me.cx - 3; i <= me.cx + 3; i++) if (i >= 0 && j >= 0 && i < N && j < N) setOwn(idx(i, j), me); running = true; showScreen("hud"); boostT = 2; try { NET.respawned(); } catch (e) {} floatText(me.x, me.y - 2, t("again"), "#fff", 1.5); });
}
let lastResult = null;
function gameOver(won) {
  clearInterval(contTimer); running = false; try { NET.stop(); } catch (e) {}
  const pct = maxPct, rankList = players.filter(p => p.alive || p === me).sort((a, b) => b.area - a.area);
  const coins = Math.round(pct * 6 + roundKills * 25 + (won ? 500 : 0) + Math.min(roundT, 300) / 6);
  const xp = Math.round(pct * 10 + roundKills * 30 + 20);
  S.games++; if (pct > S.best) S.best = +pct.toFixed(2);
  mission("play", 1); mission("pct", pct); mission("time", roundT);
  lastResult = { pct, coins, xp, won, kills: roundKills, doubled: false };
  addCoins(coins, false); addXp(xp);
  save();
  $("#goTitle").textContent = won ? t("win") : t("gameover");
  $("#goPct").textContent = pct.toFixed(2) + "%";
  $("#goKills").textContent = roundKills; $("#goTime").textContent = fmtTime(roundT); $("#goBest").textContent = S.best.toFixed(2) + "%";
  $("#goCoins").textContent = "+" + coins; $("#goX2").style.display = "";
  $("#goNew").style.display = pct >= S.best && pct > 0.5 ? "" : "none";
  showScreen("over");
  S.interCount++; save();
  if (!S.noads && S.games > 1 && S.interCount % 2 === 0) setTimeout(() => { try { if (NATIVE) Android.showInterstitial(); } catch (e) {} }, 700);
}
function fmtTime(s) { s = Math.floor(s); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
function doubleCoins() { if (!lastResult || lastResult.doubled) return; ad("x2", ok => { if (!ok) return; lastResult.doubled = true; addCoins(lastResult.coins, true); $("#goCoins").textContent = "+" + lastResult.coins * 2; $("#goX2").style.display = "none"; save(); }); }

/* ---------------- economy ---------------- */
function addCoins(n, fx) { S.coins += n; updCoins(); if (fx) { snd("coin"); toast("🪙 +" + n); } }
function addXp(n) {
  S.xp += n; let up = false;
  while (S.xp >= need(S.lvl)) { S.xp -= need(S.lvl); S.lvl++; up = true; }
  if (up) { setTimeout(() => { snd("lvl"); toast("⭐ " + t("levelup") + " " + S.lvl + "!  🪙 +" + S.lvl * 20); S.coins += S.lvl * 20; updCoins(); save(); }, 900); }
}
const need = l => 100 + l * 60;
function updCoins() { document.querySelectorAll(".coins").forEach(e => e.textContent = fmtN(S.coins)); }
const fmtN = n => n >= 10000 ? (n / 1000).toFixed(1) + "K" : String(n);

/* ---------------- missions / daily ---------------- */
const MISSIONS = [{ k: "kill", n: 3, r: 120 }, { k: "kill", n: 8, r: 300 }, { k: "pct", n: 10, r: 150 }, { k: "pct", n: 25, r: 350 }, { k: "play", n: 3, r: 100 }, { k: "play", n: 8, r: 250 }, { k: "time", n: 120, r: 150 }];
function ensureMissions() {
  if (S.missions.day === today()) return;
  const pool = MISSIONS.slice().sort(() => Math.random() - .5); const ks = new Set(); const list = [];
  for (const m of pool) { if (ks.has(m.k)) continue; ks.add(m.k); list.push({ k: m.k, n: m.n, r: m.r, v: 0, done: false, got: false }); if (list.length === 3) break; }
  S.missions = { day: today(), list }; save();
}
function mission(k, v) {
  ensureMissions();
  for (const m of S.missions.list) { if (m.k !== k || m.done) continue; if (k === "pct" || k === "time") m.v = Math.max(m.v, v); else m.v += v; if (m.v >= m.n) { m.done = true; setTimeout(() => toast("✅ " + t("missiondone")), 1200); } }
  save(); badge();
}
function missionText(m) { return { kill: t("m_kill"), pct: t("m_pct"), play: t("m_play"), time: t("m_time") }[m.k].replace("{n}", m.k === "time" ? Math.round(m.n / 60) : m.n); }
const DAILY = [50, 80, 120, 160, 220, 300, 600];
function canDaily() { return S.daily.day !== today(); }
function claimDaily(x2) {
  if (!canDaily()) return;
  const yest = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  S.daily.streak = S.daily.day === yest ? (S.daily.streak % 7) + 1 : 1; S.daily.day = today();
  const r = DAILY[S.daily.streak - 1] * (x2 ? 2 : 1); addCoins(r, true); save(); closeModal(); badge();
}
function badge() { ensureMissions(); const n = (canDaily() ? 1 : 0) + S.missions.list.filter(m => m.done && !m.got).length + (S.spin !== today() ? 1 : 0); $("#bdg").textContent = n; $("#bdg").style.display = n ? "" : "none"; }

/* ---------------- ads / store bridge ---------------- */
const adCb = {};
function ad(tag, cb) {
  if (!NATIVE) { // browser fallback: simulate
    toast("▶️ (ad)"); setTimeout(() => cb(true), 600); return;
  }
  adCb[tag] = cb; try { Android.showRewarded(tag); } catch (e) { cb(false); }
}
window.onRewarded = (tag, ok) => { const cb = adCb[tag]; delete adCb[tag]; if (cb) cb(!!ok); if (!ok) toast(t("noad")); };
window.onStoreState = st => { try { if (st && st.owned && st.owned.includes("noads")) { S.noads = true; save(); try { Android.setVip(true); } catch (e) {} } $("#noadsPrice").textContent = (st && st.prices && st.prices.noads) || ""; } catch (e) {} };
window.onPurchase = id => { if (id === "noads") { S.noads = true; save(); try { Android.setVip(true); } catch (e) {} toast("✅ " + t("thanks")); renderShop && renderShop(); } if (id === "coins") { addCoins(5000, true); save(); } };
window.onOwned = ids => { if (ids && ids.includes("noads")) { S.noads = true; save(); } };
window.appPause = () => { if (running) { paused = true; showScreen("pause"); } };
window.appBack = () => { const m = $("#modal"); if (m.classList.contains("on")) { closeModal(); return true; } if (running) { paused = true; showScreen("pause"); return true; } if (cur !== "home") { home(); return true; } return false; };
window.setInsets = (t2, b) => { window.SAT = t2; document.documentElement.style.setProperty("--sat", t2 + "px"); document.documentElement.style.setProperty("--sab", b + "px"); };

/* ---------------- UI ---------------- */
let cur = "home";
function showScreen(id) { cur = id; document.querySelectorAll(".scr").forEach(e => e.classList.toggle("on", e.id === id)); }
function toast(m) { const e = $("#toast"); e.textContent = m; e.classList.add("on"); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove("on"), 1800); }
function openModal(html) { $("#mbody").innerHTML = html; $("#modal").classList.add("on"); }
function closeModal() { $("#modal").classList.remove("on"); }
function home() {
  running = false; try { NET.stop(); } catch (e) {} showScreen("home"); if (!attractOn) attract(); ensureMissions(); badge(); updCoins();
  $("#lvl").textContent = S.lvl; $("#xpb").style.width = (S.xp / need(S.lvl) * 100) + "%";
  $("#best").textContent = S.best.toFixed(2) + "%";
  $("#nm").value = S.name; $("#flagBtn").textContent = S.flag || "🌍";
  drawPreview();
  if (!S.tut) { S.tut = true; save(); setTimeout(() => openModal(`<h2>${t("howto")}</h2><div class="howto"><p>👆 ${t("h1")}</p><p>🟥 ${t("h2")}</p><p>✂️ ${t("h3")}</p><p>⚠️ ${t("h4")}</p></div><button class="big" onclick="closeModal()">${t("ok")}</button>`), 400); }
  else if (canDaily()) setTimeout(openDaily, 500);
}
function drawPreview() {
  const c = $("#prev"), sk = SKINS[S.skin] || SKINS[0], D = 2; if (c.width !== 200 * D) { c.width = 200 * D; c.height = 90 * D; }
  const g = c.getContext("2d"); g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, 200, 90);
  const col = sk.c === "rainbow" ? "#fd79a8" : sk.c, dk = sk.c === "rainbow" ? "#e84393" : shade(sk.c, .72);
  let fill = col; if (sk.c === "rainbow") { fill = g.createLinearGradient(30, 0, 170, 0); ["#ff4757", "#ffa502", "#2ed573", "#1e90ff", "#a55eea"].forEach((h, i) => fill.addColorStop(i / 4, h)); }
  g.fillStyle = dk; g.beginPath(); g.ellipse(100, 48, 70, 30, 0, 0, 7); g.fill();
  g.fillStyle = fill; g.beginPath(); g.ellipse(100, 42, 70, 30, 0, 0, 7); g.fill();
  g.strokeStyle = "rgba(255,255,255,.4)"; g.lineWidth = 2; g.stroke();
  const X = 100, Y = 40, R = 17, rr = 8;
  g.fillStyle = "rgba(0,0,0,.15)"; g.beginPath(); g.ellipse(X, Y + R + 4, R, 5, 0, 0, 7); g.fill();
  g.fillStyle = dk; g.beginPath(); g.roundRect(X - R, Y - R + 5, R * 2, R * 2, rr); g.fill();
  g.fillStyle = col; g.beginPath(); g.roundRect(X - R, Y - R, R * 2, R * 2, rr); g.fill();
  g.strokeStyle = "#fff"; g.lineWidth = 3; g.stroke();
  if (sk.e) { g.font = "24px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(sk.e, X, Y + 1); g.textBaseline = "alphabetic"; }
  else { g.fillStyle = "#fff"; g.beginPath(); g.arc(X - 7, Y - 3, 5, 0, 7); g.arc(X + 7, Y - 3, 5, 0, 7); g.fill(); g.fillStyle = "#222"; g.beginPath(); g.arc(X - 6, Y - 3, 2.4, 0, 7); g.arc(X + 8, Y - 3, 2.4, 0, 7); g.fill(); }
}
function play() { const n = $("#nm").value.trim().slice(0, 14); S.name = n; save(); snd("tap"); startRound(); }
function openDaily() {
  const st = canDaily() ? (S.daily.day === new Date(Date.now() - 864e5).toISOString().slice(0, 10) ? (S.daily.streak % 7) + 1 : 1) : S.daily.streak;
  openModal(`<h2>🎁 ${t("daily")}</h2><div class="days">${DAILY.map((r, i) => `<div class="${i + 1 < st || (!canDaily() && i + 1 <= st) ? "got" : i + 1 === st && canDaily() ? "now" : ""}"><small>${t("day")} ${i + 1}</small><b>🪙${r}</b></div>`).join("")}</div>
   ${canDaily() ? `<button class="big" onclick="claimDaily(false)">${t("claim")}</button><button class="big ad" onclick="ad('daily2',ok=>ok&&claimDaily(true))">▶️ ${t("claim")} x2</button>` : `<p class="mut">${t("tomorrow")}</p><button class="big" onclick="closeModal()">${t("ok")}</button>`}`);
}
function openMissions() {
  ensureMissions();
  openModal(`<h2>🎯 ${t("missions")}</h2>${S.missions.list.map((m, i) => `<div class="mis"><div><b>${missionText(m)}</b><div class="bar"><i style="width:${Math.min(100, m.v / m.n * 100)}%"></i></div></div>${m.got ? "✅" : m.done ? `<button onclick="claimMission(${i})">🪙 ${m.r}</button>` : `<span class="mut">🪙 ${m.r}</span>`}</div>`).join("")}<p class="mut">${t("newmissions")}</p><button class="big" onclick="closeModal()">${t("ok")}</button>`);
}
function claimMission(i) { const m = S.missions.list[i]; if (!m.done || m.got) return; m.got = true; addCoins(m.r, true); save(); badge(); openMissions(); }
const WHEEL = [50, 100, 30, 250, 75, 500, 40, 150];
function openSpin() {
  const free = S.spin !== today();
  openModal(`<h2>🎡 ${t("spin")}</h2><div class="wheelw"><canvas id="wheel" width="260" height="260"></canvas><div class="ptr">▼</div></div>
   <button class="big ${free ? "" : "ad"}" id="spinBtn" onclick="doSpin(${free})">${free ? t("spinfree") : "▶️ " + t("spinad")}</button><button class="big ghost" onclick="closeModal()">${t("close")}</button>`);
  drawWheel(0);
}
function drawWheel(rot) {
  const c = $("#wheel"); if (!c) return; const g = c.getContext("2d"), R = 125, n = WHEEL.length;
  g.clearRect(0, 0, 260, 260); g.save(); g.translate(130, 130); g.rotate(rot);
  for (let i = 0; i < n; i++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, i * 2 * Math.PI / n, (i + 1) * 2 * Math.PI / n); g.fillStyle = BOT_COLORS[i * 2 % BOT_COLORS.length]; g.fill(); g.save(); g.rotate((i + .5) * 2 * Math.PI / n); g.fillStyle = "#fff"; g.font = "900 18px system-ui"; g.textAlign = "right"; g.fillText("🪙" + WHEEL[i], R - 10, 6); g.restore(); }
  g.restore(); g.beginPath(); g.arc(130, 130, 18, 0, 7); g.fillStyle = "#fff"; g.fill();
}
function doSpin(free) {
  const go = () => {
    if (free) { S.spin = today(); save(); badge(); }
    const n = WHEEL.length, win = rint(0, n - 1), target = Math.PI * 2 * 6 - (win + .5) * 2 * Math.PI / n - Math.PI / 2; let st = null; $("#spinBtn").disabled = true;
    const anim = ts => { st = st || ts; const k = Math.min(1, (ts - st) / 3200), e = 1 - Math.pow(1 - k, 3); drawWheel(target * e); if (k < 1) requestAnimationFrame(anim); else { addCoins(WHEEL[win], true); save(); setTimeout(openSpin, 900); } };
    requestAnimationFrame(anim); snd("tap");
  };
  if (free) go(); else ad("spin", ok => ok && go());
}
let renderShop = null;
function openShop() {
  renderShop = () => openModal(`<h2>🎨 ${t("skins")} <span class="cbox">🪙 <span class="coins"></span></span></h2><div class="skins">${SKINS.map((s, i) => {
    const has = S.owned.includes(i), sel = S.skin === i;
    const prog = s.ad ? (S["ad_" + i] || 0) : 0;
    return `<div class="sk ${sel ? "sel" : ""}" onclick="skinTap(${i})"><div class="sw" style="background:${s.c === "rainbow" ? "linear-gradient(135deg,#ff4757,#ffa502,#2ed573,#1e90ff,#a55eea)" : s.c}${s.glow ? ";box-shadow:0 0 12px " + s.glow : ""}">${s.e || ""}</div>
     <small>${has ? (sel ? "✔" : t("use")) : s.ad ? `▶️ ${prog}/${s.ad}` : "🪙" + s.price}</small></div>`;
  }).join("")}</div>
  ${S.noads ? "" : `<button class="big gold" onclick="buyNoAds()">🚫 ${t("noads")} <span id="noadsPrice"></span></button>`}
  <button class="big ghost" onclick="closeModal()">${t("close")}</button>`) || updCoins();
  renderShop(); updCoins();
  try { if (NATIVE) window.onStoreState(JSON.parse(Android.storeState())); } catch (e) {}
}
function skinTap(i) {
  const s = SKINS[i];
  if (S.owned.includes(i)) { S.skin = i; save(); drawPreview(); renderShop(); updCoins(); return; }
  if (s.ad) { ad("skin" + i, ok => { if (!ok) return; S["ad_" + i] = (S["ad_" + i] || 0) + 1; if (S["ad_" + i] >= s.ad) { S.owned.push(i); S.skin = i; toast("🎉 " + t("unlocked")); } save(); drawPreview(); renderShop(); updCoins(); }); return; }
  if (S.coins < s.price) { toast(t("nocoins")); vib(40); return; }
  S.coins -= s.price; S.owned.push(i); S.skin = i; save(); snd("coin"); toast("🎉 " + t("unlocked")); drawPreview(); renderShop(); updCoins();
}
function buyNoAds() { try { if (NATIVE) Android.buy("noads"); else toast("Play Store"); } catch (e) {} }
function openFlags() { openModal(`<h2>${t("country")}</h2><div class="flags">${FLAGS.map(f => `<button onclick="S.flag='${f}';save();$('#flagBtn').textContent='${f}';closeModal()">${f}</button>`).join("")}</div>`); }
function openSettings() {
  openModal(`<h2>⚙️ ${t("settings")}</h2>
   <label class="row"><span>🔊 ${t("sound")}</span><input type="checkbox" ${S.sound ? "checked" : ""} onchange="S.sound=this.checked;save()"></label>
   <label class="row"><span>📳 ${t("vibration")}</span><input type="checkbox" ${S.vib ? "checked" : ""} onchange="S.vib=this.checked;save()"></label>
   <label class="row"><span>🌐 ${t("language")}</span><select onchange="S.lang=this.value;save();applyLang();closeModal();home()">${LANGS.map(([c, n]) => `<option value="${c}" ${c === LANG ? "selected" : ""}>${n}</option>`).join("")}</select></label>
   <button class="big ghost" onclick="openHow()">❓ ${t("howto")}</button>
   ${NATIVE ? `<button class="big ghost" onclick="try{Android.privacyOptions()}catch(e){}">🛡️ ${t("privacy")}</button><button class="big ghost" onclick="try{Android.restorePurchases()}catch(e){}">♻️ ${t("restore")}</button>` : ""}
   <button class="big ghost" onclick="try{Android.openUrl('https://hawfss1242-sudo.github.io/inkdom-privacy.html')}catch(e){open('https://hawfss1242-sudo.github.io/inkdom-privacy.html')}">📄 ${t("policy")}</button>
   <button class="big" onclick="closeModal()">${t("close")}</button>`);
}
function share() { const m = t("sharemsg").replace("{p}", S.best.toFixed(2) + "%") + " https://play.google.com/store/apps/details?id=com.bulabula.inkdom"; try { if (NATIVE) Android.shareText(m); else if (navigator.share) navigator.share({ text: m }); } catch (e) {} }
function rate() { try { if (NATIVE) Android.rateApp(); } catch (e) {} }

/* ---------------- boot ---------------- */
function boot() {
  load(); applyLang();
  if (!S.flag) { const r = ((navigator.language || "").split("-")[1] || "").toUpperCase(); S.flag = r.length === 2 ? String.fromCodePoint(...[...r].map(c => 0x1F1E6 + c.charCodeAt(0) - 65)) : "🌍"; save(); }
  cv = $("#cv"); cx = cv.getContext("2d"); resize(); addEventListener("resize", resize); bindInput();
  // attract mode background
  roundId++; ownVer++; own = new Uint8Array(N * N); trail = new Uint8Array(N * N); players = []; me = null;
  for (let i = 0; i < 12; i++) addBot(new Set());
  cam.x = players[0].x * CELL; cam.y = players[0].y * CELL; cam.z = .7;
  attract();
  home(); requestAnimationFrame(loop);
  try { if (NATIVE) window.onStoreState(JSON.parse(Android.storeState())); } catch (e) {}
}
let attractOn = false;
function attract() {
  if (running) { attractOn = false; return; } attractOn = true;
  for (const p of players) if (p.alive && p.bot) { botThink(p, 1 / 30); step(p, 1 / 30); }
  let f = players[follow]; if (!f || !f.alive) { follow = players.findIndex(p => p.alive); f = players[follow]; }
  if (f) { cam.x += (f.x * CELL - cam.x) * .05; cam.y += (f.y * CELL - cam.y) * .05; }
  setTimeout(attract, 33);
}
window.addEventListener("load", boot);
