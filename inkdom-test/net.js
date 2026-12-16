/* Inkdom.io – online katmanı (Supabase Realtime broadcast + presence)
   Her istemci kendi oyuncusunu yönetir; konum/iz 8 Hz, bölge değişince tam bölge gönderilir.
   Boş yerleri yerel botlar doldurur. */
const NET = (() => {
  const KEY = "sb_publishable_96Bq_Y4mqLkbm3H_tPZL2w_cXTBQILo";
  const URL = "wss://jrvmltnuzorstnfqukdt.supabase.co/realtime/v1/websocket?apikey=" + KEY + "&vsn=1.0.0";
  const ROOM_MAX = 8, ROOMS = 30, TARGET = 12;
  const myId = Math.random().toString(36).slice(2, 10);
  let ws = null, ref = 1, topic = null, joinRef = null, room = 0, hb = null, wantOn = false, online = false;
  let lastSt = 0, lastOwn = 0, lastFull = 0, sentTrail = 0, trailEp = 0, lastTrailLen = 0, ownDirty = false, retry = 0;
  const remotes = new Map(); // netId -> player
  let presence = {};

  function send(obj) { if (ws && ws.readyState === 1) try { ws.send(JSON.stringify(obj)); } catch (e) {} }
  function bc(ev, payload) { if (!topic || !online) return; send({ topic, event: "broadcast", payload: { type: "broadcast", event: ev, payload }, ref: String(ref++), join_ref: joinRef }); }

  function connect() {
    if (ws) return;
    try { ws = new WebSocket(URL); } catch (e) { ws = null; return; }
    ws.onopen = () => { retry = 0; hb = setInterval(() => send({ topic: "phoenix", event: "heartbeat", payload: {}, ref: String(ref++) }), 25000); room = 1; join(); };
    ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (_) { return; } onMsg(m); };
    ws.onclose = () => { clearInterval(hb); ws = null; online = false; topic = null; dropAll(); if (wantOn && retry < 6) { retry++; setTimeout(connect, 1500 * retry); } };
    ws.onerror = () => {};
  }
  function join() {
    topic = "realtime:inkdom-" + room; joinRef = String(ref++); presence = {}; online = false;
    send({ topic, event: "phx_join", payload: { config: { broadcast: { self: false }, presence: { key: myId }, private: false } }, ref: joinRef, join_ref: joinRef });
  }
  function leave() { if (topic) send({ topic, event: "phx_leave", payload: {}, ref: String(ref++), join_ref: joinRef }); topic = null; online = false; }

  function onMsg(m) {
    if (m.topic !== topic) return;
    if (m.event === "phx_reply" && m.ref === joinRef) {
      if (m.payload && m.payload.status === "ok") {
        send({ topic, event: "presence", payload: { type: "presence", event: "track", payload: { n: S.name || "?" } }, ref: String(ref++), join_ref: joinRef });
      }
      return;
    }
    if (m.event === "presence_state") {
      presence = m.payload || {};
      const others = Object.keys(presence).filter(k => k !== myId).length;
      if (others >= ROOM_MAX && room < ROOMS) { leave(); room++; join(); return; } // oda dolu → sonraki oda
      online = true; bc("hello", {}); pushFull(true); return;
    }
    if (m.event === "presence_diff") {
      const p = m.payload || {};
      for (const k in (p.joins || {})) presence[k] = p.joins[k];
      for (const k in (p.leaves || {})) { delete presence[k]; removeRemote(k); }
      return;
    }
    if (m.event === "broadcast" && m.payload) onBroadcast(m.payload.event, m.payload.payload || {});
  }

  /* ---------- yerel dünyaya uygulama ---------- */
  function slotFor() {
    for (let i = 0; i < players.length; i++) { const p = players[i]; if (p && p.gone && !p.alive) return i + 1; }
    return players.length + 1 <= 250 ? players.length + 1 : 0;
  }
  function getRemote(id, d) {
    let p = remotes.get(id);
    if (p) return p;
    if (!running || !d || d.c === undefined) return null;
    const slot = slotFor(); if (!slot) return null;
    p = newPlayer(slot, false, d.c, d.n || "?", d.f || "🌍", d.s == null ? -1 : d.s);
    p.remote = true; p.netId = id; p.alive = false; p.gone = false; p.rt = 0; p.ep = -1;
    players[slot - 1] = p; remotes.set(id, p);
    retireBot();
    return p;
  }
  function retireBot() {
    const real = remotes.size + 1, bots = players.filter(q => q.bot && q.alive && !q.retire);
    if (real + bots.length > TARGET && bots.length > 3) { const b = bots.sort((a, c) => a.area - c.area)[0]; b.retire = true; }
  }
  function removeRemote(id) {
    const p = remotes.get(id); if (!p) return;
    if (p.alive) kill(p, null);
    p.gone = true; remotes.delete(id);
  }
  function dropAll() { for (const id of [...remotes.keys()]) removeRemote(id); }

  function decodeRuns(r) { const out = []; for (let i = 0; i + 2 < r.length; i += 3) { const y = r[i], x0 = r[i + 1], n = r[i + 2]; for (let x = x0; x < x0 + n; x++) out.push(y * N + x); } return out; }
  function encodeRuns(pid) {
    const r = [];
    for (let y = 0; y < N; y++) { let x = 0; while (x < N) { if (own[y * N + x] === pid) { const x0 = x; while (x < N && own[y * N + x] === pid) x++; r.push(y, x0, x - x0); } else x++; } }
    return r;
  }
  function applyOwn(p, runs) {
    const set = new Uint8Array(N * N); for (const k of decodeRuns(runs)) if (k >= 0 && k < N * N) set[k] = 1;
    for (let k = 0; k < N * N; k++) {
      if (own[k] === p.id && !set[k]) { own[k] = 0; p.area--; ownVer++; }
      else if (set[k] && own[k] !== p.id) {
        const o = own[k], q = o ? byId(o) : null;
        if (q === me && me.alive) { setOwn(k, p); } else { if (q) q.area--; own[k] = p.id; p.area++; ownVer++; if (q && q.bot && q.area <= 0 && q.alive) kill(q, null); }
      }
    }
    if (me && me.alive && me.area <= 0) kill(me, p);
  }
  function applyTrail(p, d) {
    if (d.te !== p.ep || d.tf) { for (const k of p.trail) if (trail[k] === p.id) trail[k] = 0; p.trail = []; p.ep = d.te; }
    const start = d.ts | 0, cells = d.tn || [];
    if (start > p.trail.length) return; // eksik paket: tam iz gelince düzelir
    for (let j = 0; j < cells.length; j++) {
      const k = cells[j]; if (start + j < p.trail.length) continue;
      if (!(k >= 0 && k < N * N)) continue;
      p.trail.push(k); if (own[k] !== p.id) trail[k] = p.id;
    }
  }

  function onBroadcast(ev, d) {
    if (!running) return;
    if (ev === "hello") { pushFull(true); return; }
    const p = getRemote(d.i, d); if (!p) return;
    if (ev === "st") {
      p.name = d.n || p.name; p.flag = d.f || p.flag; p.color = d.c || p.color; p.skin = d.s == null ? p.skin : d.s;
      if (d.al && !p.alive) { p.alive = true; p.x = d.x; p.y = d.y; p.trail = []; p.spawnT = .5; p.kills = 0; }
      if (!d.al && p.alive) { kill(p, null); return; }
      p.rx = d.x; p.ry = d.y; p.a = p.ta = d.a; p.rt = performance.now(); p.speed = d.v || p.speed; p.kills = d.k || 0;
      if (p.alive) applyTrail(p, d);
    } else if (ev === "own") {
      if (!p.alive && d.al) { p.alive = true; p.x = p.rx = d.x; p.y = p.ry = d.y; p.rt = performance.now(); }
      applyOwn(p, d.r || []);
    } else if (ev === "kill") {
      if (d.v === myId && me && me.alive) kill(me, p);
      else { const v = remotes.get(d.v); if (v && v.alive) kill(v, p); }
    } else if (ev === "die") {
      const killer = d.k === myId ? me : remotes.get(d.k) || null;
      if (p.alive) kill(p, killer);
    }
  }

  /* ---------- gönderim ---------- */
  function meta() { return { i: myId, n: me.name, f: me.flag, c: me.color, s: me.skin }; }
  function pushFull(force) {
    if (!me || !online) return;
    const m = meta(); m.al = me.alive ? 1 : 0; m.x = +me.x.toFixed(2); m.y = +me.y.toFixed(2);
    m.r = me.alive ? encodeRuns(me.id) : [];
    bc("own", m); lastOwn = performance.now(); ownDirty = false;
    sendSt(true);
  }
  function sendSt(full) {
    if (!me || !online) return;
    const m = meta(); m.al = me.alive ? 1 : 0; m.x = +me.x.toFixed(2); m.y = +me.y.toFixed(2); m.a = +me.ta.toFixed(2); m.v = me.speed * (boostT > 0 ? 1.35 : 1); m.k = me.kills;
    if (me.trail.length < lastTrailLen) { trailEp++; sentTrail = 0; }
    lastTrailLen = me.trail.length;
    m.te = trailEp;
    if (full) { m.tf = 1; m.ts = 0; m.tn = me.trail.slice(0, 400); sentTrail = m.tn.length; lastFull = performance.now(); }
    else { m.ts = sentTrail; m.tn = me.trail.slice(sentTrail, sentTrail + 60); sentTrail += m.tn.length; }
    bc("st", m); lastSt = performance.now();
  }

  return {
    id: myId,
    get online() { return online; },
    get count() { return Object.keys(presence).length; },
    start() { wantOn = true; remotes.clear(); trailEp++; sentTrail = 0; lastTrailLen = 0; if (!ws) connect(); else if (!topic) { room = 1; join(); } else { online && (bc("hello", {}), pushFull(true)); } },
    stop() { wantOn = false; if (me) { bc("die", { i: myId }); } leave(); dropAll(); },
    isRemote: p => !!(p && p.remote),
    tick(dt) {
      const now = performance.now();
      // uzak oyuncuları yumuşak hareket ettir
      for (const p of remotes.values()) {
        if (!p.alive || p.rx == null) continue;
        const age = Math.min(.35, (now - p.rt) / 1000);
        const tx = p.rx + Math.cos(p.a) * p.speed * age, ty = p.ry + Math.sin(p.a) * p.speed * age;
        const f = Math.min(1, dt * 12); p.x += (tx - p.x) * f; p.y += (ty - p.y) * f;
        p.x = clamp(p.x, .01, N - .01); p.y = clamp(p.y, .01, N - .01); p.cx = Math.floor(p.x); p.cy = Math.floor(p.y);
        if (p.spawnT > 0) p.spawnT -= dt;
      }
      if (!online || !me) return;
      if (now - lastSt > 125) sendSt(now - lastFull > 1500);
      if (ownDirty && now - lastOwn > 150) pushFull(false);
      else if (now - lastOwn > 4000) pushFull(false);
    },
    ownChanged() { ownDirty = true; },
    killed(victim) { if (victim && victim.remote) bc("kill", { i: myId, v: victim.netId }); },
    died(killer) { bc("die", { i: myId, k: killer && killer.remote ? killer.netId : killer === me ? myId : null }); sendSt(true); },
    respawned() { trailEp++; sentTrail = 0; pushFull(true); },
  };
})();
