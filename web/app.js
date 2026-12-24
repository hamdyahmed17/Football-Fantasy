const WHEEL_COLORS = [
  ["#00d67d", "#008750"],
  ["#3b82f6", "#1d4ed8"],
  ["#3f3f46", "#27272a"],
  ["#ffb800", "#b87400"],
  ["#ff3b5c", "#b51734"],
  ["#9333ea", "#6b21a8"],
  ["#06b6d4", "#0e7490"],
  ["#d4ff00", "#82a800"]
];

const CLUB_KITS = [
  ["#dc2626", "#991b1b"], // Liverpool red
  ["#38bdf8", "#0284c7"], // Man City sky
  ["#f8fafc", "#cbd5e1"], // Real Madrid white
  ["#1d4ed8", "#991b1b"], // Barcelona blaugrana
  ["#10b981", "#047857"],
  ["#f59e0b", "#b45309"],
  ["#8b5cf6", "#5b21b6"],
  ["#ec4899", "#9d174d"]
];

const FORMATIONS = {
  "2-1-1": {
    label: "2-1-1 Balanced",
    rows: [
      [{ idx: 0, pos: "FWD" }],
      [{ idx: 1, pos: "MID" }],
      [{ idx: 2, pos: "DEF" }, { idx: 3, pos: "DEF" }],
      [{ idx: 4, pos: "GK" }]
    ]
  },
  "1-2-1": {
    label: "1-2-1 Diamond",
    rows: [
      [{ idx: 0, pos: "FWD" }],
      [{ idx: 1, pos: "MID" }, { idx: 2, pos: "MID" }],
      [{ idx: 3, pos: "DEF" }],
      [{ idx: 4, pos: "GK" }]
    ]
  },
  "1-1-2": {
    label: "1-1-2 Attack",
    rows: [
      [{ idx: 0, pos: "FWD" }, { idx: 1, pos: "FWD" }],
      [{ idx: 2, pos: "MID" }],
      [{ idx: 3, pos: "DEF" }],
      [{ idx: 4, pos: "GK" }]
    ]
  },
  "2-0-2": {
    label: "2-0-2 Direct",
    rows: [
      [{ idx: 0, pos: "FWD" }, { idx: 1, pos: "FWD" }],
      [{ idx: 2, pos: "DEF" }, { idx: 3, pos: "DEF" }],
      [{ idx: 4, pos: "GK" }]
    ]
  }
};

let appState = null;
let session = { role: "guest", playerId: null };
let selectedLeagueFilter = "all";
let authMode = "login";
let playerPlans = loadStoredPlans();
let selectedMove = null;
let dragSource = null;
let wheelRotation = 0;
let spinning = false;
let spinHistory = [];
let matchGoals = {};
let soundEnabled = true;
let audioCtx = null;

function loadStoredPlans() {
  try { return JSON.parse(localStorage.getItem("pitchxi_plans_v1") || "{}"); }
  catch { return {}; }
}

function savePlans() {
  try { localStorage.setItem("pitchxi_plans_v1", JSON.stringify(playerPlans)); }
  catch { /* ignore storage limits */ }
}

function guessPosition(name) {
  const n = String(name || "").toLowerCase();
  if (/(alisson|ederson|courtois|neuer|ter stegen|donnarumma|oblak|martinez|raya|onana|pickford|\bgk\b)/.test(n)) return "GK";
  if (/(van dijk|kounde|saliba|rudiger|dias|militao|araujo|walker|arnold|robertson|carvajal|hakimi|theo|bastoni|gvardiol)/.test(n)) return "DEF";
  if (/(foden|bellingham|pedri|rodri|de bruyne|valverde|modric|kroos|gavi|odegaard|rice|mac allister|fernandes|wirtz|musiala|palmer)/.test(n)) return "MID";
  return "FWD";
}

function formationSlotPositions(formationKey) {
  const f = FORMATIONS[formationKey] || FORMATIONS["2-1-1"];
  const map = new Array(5).fill("FWD");
  for (const row of f.rows) for (const cell of row) map[cell.idx] = cell.pos;
  return map;
}

function smartArrange(myFb, formationKey) {
  const slotPos = formationSlotPositions(formationKey);
  const slots = [null, null, null, null, null];
  const remaining = [...myFb];

  // Pass 1: exact natural position match
  for (let i = 0; i < 5; i++) {
    const idx = remaining.findIndex(f => guessPosition(f.name) === slotPos[i]);
    if (idx !== -1) {
      slots[i] = remaining[idx].id;
      remaining.splice(idx, 1);
    }
  }
  // Pass 2: fill any remaining open slots
  for (let i = 0; i < 5; i++) {
    if (slots[i] === null && remaining.length > 0) {
      slots[i] = remaining.shift().id;
    }
  }
  return slots;
}

function getSyncedPlan(me, allFb) {
  const myFb = me.teamIds.map(id => allFb.find(f => f.id === id)).filter(Boolean);
  const ownedSet = new Set(me.teamIds);
  let plan = playerPlans[me.id];

  if (!plan || !FORMATIONS[plan.formation] || !Array.isArray(plan.slots) || plan.slots.length !== 5) {
    plan = {
      formation: "2-1-1",
      slots: smartArrange(myFb, "2-1-1"),
      knownIds: [...me.teamIds]
    };
    playerPlans[me.id] = plan;
    savePlans();
    return plan;
  }

  let changed = false;
  // Clear sold players from pitch slots
  for (let i = 0; i < 5; i++) {
    if (plan.slots[i] !== null && !ownedSet.has(plan.slots[i])) {
      plan.slots[i] = null;
      changed = true;
    }
  }

  // Place newly signed/swapped players into matching open slots
  const knownSet = new Set(plan.knownIds || []);
  const onPitchSet = new Set(plan.slots.filter(id => id !== null));
  const newIds = me.teamIds.filter(id => !knownSet.has(id) && !onPitchSet.has(id));
  const slotPos = formationSlotPositions(plan.formation);

  for (const nid of newIds) {
    const fb = allFb.find(f => f.id === nid);
    const pref = fb ? guessPosition(fb.name) : "FWD";
    let targetIdx = plan.slots.findIndex((v, i) => v === null && slotPos[i] === pref);
    if (targetIdx === -1) targetIdx = plan.slots.indexOf(null);
    if (targetIdx !== -1) {
      plan.slots[targetIdx] = nid;
      changed = true;
    }
  }

  if (me.teamIds.length !== (plan.knownIds || []).length || newIds.length > 0) {
    plan.knownIds = [...me.teamIds];
    changed = true;
  }
  if (changed) savePlans();
  return plan;
}

function ensureAudio() {
  if (!soundEnabled) return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}

function playTick() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(880, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(240, ctx.currentTime + 0.035);
  gain.gain.setValueAtTime(0.09, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.045);
}

function playWinChime(isPositive) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const notes = isPositive ? [523.25, 659.25, 783.99, 1046.5] : [329.63, 277.18];
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t = ctx.currentTime + idx * 0.09;
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.11, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.36);
  });
}

async function apiPost(url, data = {}) {
  const body = new URLSearchParams(data).toString();
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body
  });
  return res.json();
}

async function refreshState() {
  const res = await fetch("/api/state");
  appState = await res.json();
  renderAll();
}

function getCurrentPlayer() {
  if (session.role !== "player" || !appState) return null;
  return appState.players.find(p => p.id === session.playerId) || null;
}

function getAllFootballers() {
  const list = [];
  for (const l of appState.leagues)
    for (const t of l.teams)
      for (const f of t.footballers) list.push({ ...f, leagueId: l.id, leagueName: l.name });
  return list;
}

function getAllTeams() {
  const list = [];
  for (const l of appState.leagues)
    for (const t of l.teams) list.push({ ...t, leagueName: l.name });
  return list;
}

function clubKit(teamId) {
  return CLUB_KITS[Math.abs((teamId || 1) - 1) % CLUB_KITS.length];
}

function clubCode(name) {
  const parts = String(name || "").trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1].slice(0, 2)).toUpperCase();
  return String(name || "FC").slice(0, 3).toUpperCase();
}

function jerseySvg(teamId, number, size = 62) {
  const [primary, secondary] = clubKit(teamId);
  const darkText = primary === "#f8fafc" || primary === "#d4ff00";
  const numColor = darkText ? "#0f172a" : "#ffffff";
  return `
    <svg class="jersey-svg" viewBox="0 0 80 76" width="${size}" height="${Math.round(size * 0.95)}" aria-hidden="true">
      <path d="M24 8 L32 14 Q40 19 48 14 L56 8 L74 20 L66 36 L58 31 L58 70 L22 70 L22 31 L14 36 L6 20 Z"
            fill="${primary}" stroke="${secondary}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M32 14 Q40 21 48 14" fill="none" stroke="${secondary}" stroke-width="3.5"/>
      <text x="40" y="51" text-anchor="middle" fill="${numColor}" font-weight="900" font-size="22" font-family="system-ui, sans-serif">${number}</text>
    </svg>`;
}

function toast(msg, isError = false) {
  const box = document.getElementById("toastContainer");
  const el = document.createElement("div");
  el.className = "toast" + (isError ? " error" : "");
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => el.remove(), 3400);
}

function fmt(n) { return Number(n).toLocaleString(); }

function escHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));
}

/* ---------- RENDER ALL ---------- */
function renderAll() {
  if (!appState) return;
  renderSidebar();
  renderWinnerBanner();
  renderMarket();
  renderPitchView();
  renderWheelSection();
  renderRankings();
  renderAdmin();
}

function renderSidebar() {
  const badge = document.getElementById("seasonBadge");
  badge.className = "season-chip " + (appState.ended ? "ended" : "live");
  badge.innerHTML = appState.ended
    ? `<span>SEASON ENDED</span>`
    : `<span class="live-dot"></span><span>SEASON LIVE</span>`;

  const me = getCurrentPlayer();
  const navSquad = document.getElementById("navSquadCount");
  const navSpin = document.getElementById("navSpinCount");
  if (me) {
    navSquad.classList.remove("hidden");
    navSquad.textContent = `${me.teamIds.length}/5+`;
    navSpin.classList.toggle("hidden", me.wheelSpins <= 0);
    navSpin.textContent = String(me.wheelSpins);
  } else {
    navSquad.classList.add("hidden");
    navSpin.classList.add("hidden");
  }

  const card = document.getElementById("authCard");
  if (session.role === "admin") {
    card.innerHTML = `
      <div class="auth-card">
        <div class="profile-row">
          <div class="avatar-sq admin">A</div>
          <div>
            <div style="font-weight:800;font-size:0.92rem">Administrator</div>
            <div class="subtext" style="font-size:0.74rem">Full Control</div>
          </div>
        </div>
        <button class="outline-btn sm-btn full-btn" id="logoutBtn" type="button">Sign Out</button>
      </div>`;
  } else if (me) {
    card.innerHTML = `
      <div class="auth-card">
        <div class="profile-row">
          <div class="avatar-sq">${escHtml(me.username[0].toUpperCase())}</div>
          <div style="min-width:0">
            <div style="font-weight:800;font-size:0.94rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escHtml(me.username)}</div>
            <div class="subtext" style="font-size:0.74rem">${me.teamIds.length >= 5 ? "Ranked Manager" : `Need ${5 - me.teamIds.length} more`}</div>
          </div>
        </div>
        <div class="profile-stats">
          <div class="mini-stat"><small>Budget</small><strong class="gold-text">$${fmt(me.budget)}</strong></div>
          <div class="mini-stat"><small>Points</small><strong class="volt-text">${me.points}</strong></div>
        </div>
        <button class="outline-btn sm-btn full-btn" id="logoutBtn" type="button">Sign Out</button>
      </div>`;
  } else {
    card.innerHTML = `
      <div class="auth-card">
        <div style="font-weight:800;font-size:0.9rem">Join the League</div>
        <p class="subtext" style="font-size:0.78rem">Register with $100,000 budget or sign in to manage your squad.</p>
        <button class="volt-btn sm-btn full-btn" id="openLoginBtn" type="button">Sign In</button>
        <button class="outline-btn sm-btn full-btn" id="openRegisterBtn" type="button">Create Account</button>
      </div>`;
  }

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) logoutBtn.onclick = () => {
    session = { role: "guest", playerId: null };
    selectedMove = null;
    dragSource = null;
    toast("Signed out.");
    renderAll();
  };
  const openLoginBtn = document.getElementById("openLoginBtn");
  if (openLoginBtn) openLoginBtn.onclick = () => openAuthModal("login");
  const openRegisterBtn = document.getElementById("openRegisterBtn");
  if (openRegisterBtn) openRegisterBtn.onclick = () => openAuthModal("register");
}

function renderWinnerBanner() {
  const banner = document.getElementById("winnerBanner");
  if (!appState.ended) { banner.classList.add("hidden"); return; }
  const top = appState.rankings[0];
  banner.classList.remove("hidden");
  banner.innerHTML = top
    ? `<div><div class="eyebrow" style="color:var(--gold)">OFFICIAL CHAMPION</div><h2>${escHtml(top.username)} wins the Competition Prize &mdash; ${top.points} pts</h2></div><span class="volt-badge">1ST PLACE</span>`
    : `<div><h2>Competition Ended</h2><p class="subtext">No qualified managers (minimum 5 footballers).</p></div>`;
}

/* ---------- TAB 1: TRANSFER MARKET ---------- */
function renderMarket() {
  const allFb = getAllFootballers();
  const leader = appState.rankings[0];
  document.getElementById("heroMetrics").innerHTML = `
    <div class="metric-pill"><span>Footballers</span><strong>${allFb.length}</strong></div>
    <div class="metric-pill"><span>Leagues</span><strong>${appState.leagues.length}</strong></div>
    <div class="metric-pill"><span>Leader</span><strong class="volt-text">${leader ? escHtml(leader.username) : "—"}</strong></div>
  `;

  const me = getCurrentPlayer();
  const dock = document.getElementById("marketManagerBar");
  if (me) {
    dock.classList.remove("hidden");
    dock.innerHTML = `
      <div class="dock-stats">
        <div class="dock-kpi"><small>Transfer Budget</small><strong class="gold-text">$${fmt(me.budget)}</strong></div>
        <div class="dock-kpi"><small>Squad Size</small><strong class="${me.teamIds.length >= 5 ? "turf-text" : "volt-text"}">${me.teamIds.length} / 5+</strong></div>
        <div class="dock-kpi"><small>Season Points</small><strong class="volt-text">${me.points} pts</strong></div>
      </div>
      <button class="outline-btn sm-btn" id="goToPitchBtn" type="button">Open Tactical Pitch &rarr;</button>
    `;
    document.getElementById("goToPitchBtn").onclick = () => switchTab("pitch");
  } else {
    dock.classList.add("hidden");
  }

  const q = document.getElementById("searchInput").value.trim().toLowerCase();
  document.getElementById("clearSearchBtn").classList.toggle("hidden", !q);

  const filterEl = document.getElementById("leagueFilters");
  filterEl.innerHTML = `<button class="filter-chip ${selectedLeagueFilter === "all" ? "active" : ""}" data-lid="all">All Leagues</button>`
    + appState.leagues.map(l =>
      `<button class="filter-chip ${String(selectedLeagueFilter) === String(l.id) ? "active" : ""}" data-lid="${l.id}">${escHtml(l.name)}</button>`
    ).join("");
  filterEl.querySelectorAll("button").forEach(btn => {
    btn.onclick = () => { selectedLeagueFilter = btn.dataset.lid; renderMarket(); };
  });

  let list = allFb.filter(f => {
    if (selectedLeagueFilter !== "all" && String(f.leagueId) !== String(selectedLeagueFilter)) return false;
    if (q && !f.name.toLowerCase().includes(q) && !f.teamName.toLowerCase().includes(q)) return false;
    return true;
  });

  const sortBy = document.getElementById("sortSelect").value;
  if (sortBy === "price-desc") list.sort((a, b) => b.price - a.price);
  else if (sortBy === "price-asc") list.sort((a, b) => a.price - b.price);
  else if (sortBy === "pts-desc") list.sort((a, b) => b.points - a.points);
  else if (sortBy === "name-asc") list.sort((a, b) => a.name.localeCompare(b.name));

  const ownedSet = new Set(me ? me.teamIds : []);
  const wrap = document.getElementById("marketContent");
  if (list.length === 0) {
    wrap.innerHTML = `<div class="panel"><p class="subtext">No footballers match your search.</p></div>`;
    return;
  }

  wrap.innerHTML = `<div class="cards-grid">${list.map(f => {
    const isOwned = ownedSet.has(f.id);
    const isGold = f.price >= 20000;
    const [clubBg] = clubKit(f.teamId);
    const tagTextColor = clubBg === "#f8fafc" ? "#09090b" : "#ffffff";

    let btnHtml = "";
    if (me) {
      if (isOwned) {
        btnHtml = `<button class="outline-btn sm-btn" disabled>ON PITCH</button>`;
      } else {
        const disabled = appState.ended || me.budget < f.price;
        btnHtml = `<button class="volt-btn sm-btn buy-btn" data-fid="${f.id}" ${disabled ? "disabled" : ""}>${me.budget < f.price ? "OVER" : "SIGN"}</button>`;
      }
    } else {
      btnHtml = `<button class="outline-btn sm-btn sign-prompt-btn">SIGN IN</button>`;
    }

    return `
      <article class="foil-card ${isGold ? "tier-gold" : ""} ${isOwned ? "is-owned" : ""}">
        <div class="foil-top">
          <div class="rating-col">
            <span class="rating-num">${f.points}</span>
            <span class="rating-lbl">PTS</span>
            <span class="club-tag" style="background:${clubBg};color:${tagTextColor}">${escHtml(clubCode(f.teamName))}</span>
          </div>
          <span class="id-chip">#${f.id}</span>
        </div>

        <div class="jersey-stage">${jerseySvg(f.teamId, f.id, 66)}</div>

        <div class="foil-identity">
          <div class="foil-name">${escHtml(f.name)}</div>
          <div class="foil-meta">${escHtml(f.teamName)} &bull; ${escHtml(f.leagueName)}</div>
        </div>

        <div class="foil-footer">
          <span class="foil-price">$${fmt(f.price)}</span>
          ${btnHtml}
        </div>
      </article>`;
  }).join("")}</div>`;

  wrap.querySelectorAll(".buy-btn").forEach(btn => {
    btn.onclick = async () => {
      const res = await apiPost("/api/player/buy", { playerId: me.id, footballerId: btn.dataset.fid });
      toast(res.message, !res.ok);
      await refreshState();
    };
  });
  wrap.querySelectorAll(".sign-prompt-btn").forEach(btn => {
    btn.onclick = () => openAuthModal("login");
  });
}

/* ---------- TAB 2: MY TACTICAL PITCH ---------- */
function executeMove(me, plan, source, target, allFb) {
  if (!source || !target) return;
  const slotPos = formationSlotPositions(plan.formation);
  const nameOf = (fid) => {
    const f = allFb.find(x => x.id === fid);
    return f ? f.name : "Player";
  };

  if (source.type === "slot" && target.type === "slot") {
    if (source.index === target.index) return;
    const a = plan.slots[source.index];
    const b = plan.slots[target.index];
    plan.slots[source.index] = b;
    plan.slots[target.index] = a;
    if (a !== null && b !== null) toast(`Swapped ${nameOf(a)} (${slotPos[target.index]}) ↔ ${nameOf(b)} (${slotPos[source.index]})`);
    else if (a !== null) toast(`Moved ${nameOf(a)} to ${slotPos[target.index]}`);
  } else if (source.type === "bench" && target.type === "slot") {
    const prev = plan.slots[target.index];
    plan.slots[target.index] = source.fid;
    toast(prev !== null
      ? `Subbed ${nameOf(source.fid)} in at ${slotPos[target.index]} (${nameOf(prev)} → Bench)`
      : `Placed ${nameOf(source.fid)} at ${slotPos[target.index]}`);
  } else if (source.type === "slot" && target.type === "bench") {
    const prev = plan.slots[source.index];
    if (target.fid) {
      plan.slots[source.index] = target.fid;
      toast(`Subbed ${nameOf(target.fid)} in at ${slotPos[source.index]} (${nameOf(prev)} → Bench)`);
    } else if (prev !== null) {
      plan.slots[source.index] = null;
      toast(`Moved ${nameOf(prev)} to Bench`);
    }
  }
  savePlans();
  selectedMove = null;
  dragSource = null;
  renderPitchView();
}

function renderPitchView() {
  const me = getCurrentPlayer();
  const actionsEl = document.getElementById("pitchHeaderActions");
  const contentEl = document.getElementById("pitchViewContent");

  if (!me) {
    actionsEl.innerHTML = "";
    contentEl.innerHTML = `
      <div class="panel" style="max-width:520px;margin:20px auto;text-align:center;padding:36px">
        <h2>Your Tactical Pitch Awaits</h2>
        <p class="subtext" style="margin:10px 0 20px">Sign in or create a manager account with $100,000 budget to line up your squad on the field.</p>
        <div style="display:flex;gap:10px;justify-content:center">
          <button class="volt-btn" id="pitchLoginBtn">Sign In</button>
          <button class="outline-btn" id="pitchRegBtn">Create Account</button>
        </div>
      </div>`;
    document.getElementById("pitchLoginBtn").onclick = () => openAuthModal("login");
    document.getElementById("pitchRegBtn").onclick = () => openAuthModal("register");
    return;
  }

  actionsEl.innerHTML = `
    <div style="display:flex;gap:10px;align-items:center">
      <span class="volt-badge">${me.teamIds.length >= 5 ? "QUALIFIED SQUAD" : `SIGN ${5 - me.teamIds.length} MORE`}</span>
      <button class="volt-btn sm-btn" id="pitchBuyMoreBtn" type="button">+ Sign Players</button>
    </div>`;
  document.getElementById("pitchBuyMoreBtn").onclick = () => switchTab("market");

  const allFb = getAllFootballers();
  const myFb = me.teamIds.map(id => allFb.find(f => f.id === id)).filter(Boolean);
  const plan = getSyncedPlan(me, allFb);
  const formation = FORMATIONS[plan.formation] || FORMATIONS["2-1-1"];
  const slotPos = formationSlotPositions(plan.formation);
  const onPitchIds = new Set(plan.slots.filter(id => id !== null));
  const benchFb = myFb.filter(f => !onPitchIds.has(f.id));

  const getPlayerPosLabel = (fid) => {
    const idx = plan.slots.indexOf(fid);
    return idx !== -1 ? slotPos[idx] : "BENCH";
  };

  let moveBannerHtml = "";
  if (selectedMove) {
    const movingId = selectedMove.type === "slot" ? plan.slots[selectedMove.index] : selectedMove.fid;
    const movingFb = allFb.find(f => f.id === movingId);
    if (movingFb) {
      moveBannerHtml = `
        <div class="move-banner">
          <span>Moving <strong class="volt-text">${escHtml(movingFb.name)}</strong> — click any position on the pitch or bench to swap/place (or drag &amp; drop).</span>
          <button type="button" class="outline-btn sm-btn" id="cancelMoveBtn">Cancel</button>
        </div>`;
    } else {
      selectedMove = null;
    }
  }

  const renderSlot = (cell) => {
    const fid = plan.slots[cell.idx];
    const f = fid !== null ? allFb.find(x => x.id === fid) : null;
    const isGk = cell.pos === "GK";

    if (!f) {
      const targetClass = selectedMove ? "can-move-target" : "";
      return `
        <div class="pitch-slot empty-slot ${targetClass}" data-slot-idx="${cell.idx}" title="${selectedMove ? "Click to move here" : "Click to sign player or drag someone here"}">
          <span class="pos-tag ${isGk ? "gk" : ""}">${cell.pos}</span>
          <div class="empty-slot-circle">${selectedMove ? "↓" : "+"}</div>
          <div class="pitch-plate">
            <div class="pitch-plate-name">${selectedMove ? `Move to ${cell.pos}` : `Open ${cell.pos}`}</div>
            <div class="pitch-plate-sub">${selectedMove ? "Click to place" : "Sign or Drop"}</div>
          </div>
        </div>`;
    }

    const isSelected = selectedMove && selectedMove.type === "slot" && selectedMove.index === cell.idx;
    return `
      <div class="pitch-slot filled-slot ${isSelected ? "selected" : ""}" draggable="true" data-slot-idx="${cell.idx}" data-fid="${f.id}" title="Drag or click to move ${escHtml(f.name)}">
        <span class="pos-tag ${isGk ? "gk" : ""}">${cell.pos}</span>
        ${jerseySvg(f.teamId, f.id, 60)}
        <div class="pitch-plate">
          <div class="pitch-plate-name">${escHtml(f.name)}</div>
          <div class="pitch-plate-sub">${f.points} pts &bull; $${fmt(f.price)}</div>
        </div>
      </div>`;
  };

  const rowsHtml = formation.rows.map(row =>
    `<div class="pitch-row">${row.map(renderSlot).join("")}</div>`
  ).join("");

  const orderedRoster = [
    ...plan.slots.map((id, i) => ({ id, slotIdx: i })).filter(x => x.id !== null),
    ...benchFb.map(f => ({ id: f.id, slotIdx: -1 }))
  ];

  contentEl.innerHTML = `
    <div class="pitch-controls-bar">
      <div class="formation-pills">
        <span class="micro-tag">FORMATION</span>
        ${Object.entries(FORMATIONS).map(([key, cfg]) =>
          `<button type="button" class="formation-btn ${plan.formation === key ? "active" : ""}" data-formation="${key}">${cfg.label}</button>`
        ).join("")}
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
        <span class="subtext" style="font-size:0.78rem">Drag or click any player to reposition</span>
        <button type="button" class="outline-btn sm-btn" id="autoArrangeBtn">Auto-Arrange</button>
      </div>
    </div>

    ${moveBannerHtml}

    <div class="pitch-layout">
      <div class="pitch-board">
        <div class="pitch-lines"></div>
        <div class="penalty-top"></div>
        <div class="penalty-bottom"></div>
        ${rowsHtml}
      </div>

      <div class="pitch-sidebar">
        <div class="panel">
          <div class="panel-head">
            <h3>Squad &amp; Bench</h3>
            <span class="micro-tag">${myFb.length} PLAYERS</span>
          </div>
          <div class="profile-stats">
            <div class="mini-stat"><small>Budget</small><strong class="gold-text">$${fmt(me.budget)}</strong></div>
            <div class="mini-stat"><small>Total Points</small><strong class="volt-text">${me.points} pts</strong></div>
          </div>
          <div class="bench-list">
            ${orderedRoster.length === 0 ? `<p class="subtext">No players signed yet.</p>` : orderedRoster.map(item => {
              const f = allFb.find(x => x.id === item.id);
              if (!f) return "";
              const posLbl = getPlayerPosLabel(f.id);
              const isBench = item.slotIdx === -1;
              const isSel = selectedMove && (
                (selectedMove.type === "slot" && selectedMove.index === item.slotIdx) ||
                (selectedMove.type === "bench" && selectedMove.fid === f.id)
              );
              return `
                <div class="roster-row ${isSel ? "active" : ""}" draggable="true" data-slot-idx="${item.slotIdx}" data-fid="${f.id}">
                  <div>
                    <div style="font-weight:800;font-size:0.88rem">
                      <span class="micro-tag" style="margin-right:5px;${posLbl === "GK" ? "background:var(--gold);color:#08080b" : ""}">${posLbl}</span>${escHtml(f.name)}
                    </div>
                    <div class="subtext" style="font-size:0.75rem">${escHtml(f.teamName)} &bull; $${fmt(f.price)}${isBench ? " &bull; Drag onto pitch" : ""}</div>
                  </div>
                  <div class="roster-actions">
                    <button class="outline-btn sm-btn swap-btn" data-fid="${f.id}" ${appState.ended ? "disabled" : ""}>Market Swap</button>
                    <button class="danger-btn sm-btn sell-btn" data-fid="${f.id}" ${appState.ended ? "disabled" : ""}>Sell</button>
                  </div>
                </div>`;
            }).join("")}
          </div>
          <div id="benchDropzone" class="bench-dropzone">
            ${selectedMove && selectedMove.type === "slot" ? "Click or drop here to move player to Bench" : "Drop a pitch player here to move them to Bench"}
          </div>
        </div>
      </div>
    </div>`;

  // Formation buttons
  contentEl.querySelectorAll(".formation-btn").forEach(btn => {
    btn.onclick = () => {
      plan.formation = btn.dataset.formation;
      savePlans();
      selectedMove = null;
      toast(`Formation switched to ${FORMATIONS[plan.formation].label}`);
      renderPitchView();
    };
  });

  // Auto-Arrange button
  document.getElementById("autoArrangeBtn").onclick = () => {
    plan.slots = smartArrange(myFb, plan.formation);
    savePlans();
    selectedMove = null;
    toast("Squad auto-arranged by natural positions.");
    renderPitchView();
  };

  const cancelBtn = document.getElementById("cancelMoveBtn");
  if (cancelBtn) cancelBtn.onclick = () => { selectedMove = null; renderPitchView(); };

  // Pitch slots: Click + Drag & Drop
  contentEl.querySelectorAll(".pitch-slot").forEach(el => {
    const idx = Number(el.dataset.slotIdx);
    const hasPlayer = plan.slots[idx] !== null;

    el.onclick = () => {
      if (selectedMove) {
        if (selectedMove.type === "slot" && selectedMove.index === idx) {
          selectedMove = null;
          renderPitchView();
        } else {
          executeMove(me, plan, selectedMove, { type: "slot", index: idx }, allFb);
        }
      } else if (hasPlayer) {
        selectedMove = { type: "slot", index: idx };
        renderPitchView();
      } else {
        switchTab("market");
      }
    };

    if (hasPlayer) {
      el.addEventListener("dragstart", (e) => {
        dragSource = { type: "slot", index: idx };
        el.classList.add("dragging");
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", String(idx));
      });
      el.addEventListener("dragend", () => {
        el.classList.remove("dragging");
        dragSource = null;
      });
    }

    el.addEventListener("dragover", (e) => {
      e.preventDefault();
      el.classList.add("drag-over");
    });
    el.addEventListener("dragleave", () => el.classList.remove("drag-over"));
    el.addEventListener("drop", (e) => {
      e.preventDefault();
      el.classList.remove("drag-over");
      if (dragSource) executeMove(me, plan, dragSource, { type: "slot", index: idx }, allFb);
    });
  });

  // Roster / Bench rows: Click + Drag & Drop
  contentEl.querySelectorAll(".roster-row").forEach(row => {
    const slotIdx = Number(row.dataset.slotIdx);
    const fid = Number(row.dataset.fid);
    const itemRef = slotIdx !== -1 ? { type: "slot", index: slotIdx } : { type: "bench", fid };

    row.onclick = () => {
      if (selectedMove) {
        const same = (selectedMove.type === "slot" && itemRef.type === "slot" && selectedMove.index === itemRef.index)
          || (selectedMove.type === "bench" && itemRef.type === "bench" && selectedMove.fid === itemRef.fid);
        if (same) {
          selectedMove = null;
          renderPitchView();
        } else {
          executeMove(me, plan, selectedMove, itemRef, allFb);
        }
      } else {
        selectedMove = itemRef;
        renderPitchView();
      }
    };

    row.addEventListener("dragstart", (e) => {
      dragSource = itemRef;
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", String(fid));
    });
    row.addEventListener("dragend", () => { dragSource = null; });
    row.addEventListener("dragover", (e) => { e.preventDefault(); row.classList.add("drag-over"); });
    row.addEventListener("dragleave", () => row.classList.remove("drag-over"));
    row.addEventListener("drop", (e) => {
      e.preventDefault();
      row.classList.remove("drag-over");
      if (dragSource) executeMove(me, plan, dragSource, itemRef, allFb);
    });
  });

  // Bench dropzone
  const benchZone = document.getElementById("benchDropzone");
  benchZone.onclick = () => {
    if (selectedMove && selectedMove.type === "slot") {
      executeMove(me, plan, selectedMove, { type: "bench", fid: null }, allFb);
    }
  };
  benchZone.addEventListener("dragover", (e) => { e.preventDefault(); benchZone.classList.add("drag-over"); });
  benchZone.addEventListener("dragleave", () => benchZone.classList.remove("drag-over"));
  benchZone.addEventListener("drop", (e) => {
    e.preventDefault();
    benchZone.classList.remove("drag-over");
    if (dragSource && dragSource.type === "slot") {
      executeMove(me, plan, dragSource, { type: "bench", fid: null }, allFb);
    }
  });

  // Market Swap & Sell buttons (stop propagation so they don't toggle move mode)
  contentEl.querySelectorAll(".sell-btn").forEach(btn => {
    btn.onclick = async (e) => {
      e.stopPropagation();
      const res = await apiPost("/api/player/sell", { playerId: me.id, footballerId: btn.dataset.fid });
      toast(res.message, !res.ok);
      await refreshState();
    };
  });
  contentEl.querySelectorAll(".swap-btn").forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      openReplaceModal(Number(btn.dataset.fid));
    };
  });
}

function openReplaceModal(oldId) {
  const me = getCurrentPlayer();
  const allFb = getAllFootballers();
  const oldF = allFb.find(f => f.id === oldId);
  if (!me || !oldF) return;

  const ownedSet = new Set(me.teamIds);
  const candidates = allFb.filter(f => !ownedSet.has(f.id));
  document.getElementById("replaceSummary").textContent =
    `Swapping out ${oldF.name} ($${fmt(oldF.price)}). Available budget: $${fmt(me.budget + oldF.price)}.`;

  const list = document.getElementById("replaceOptions");
  list.innerHTML = candidates.map(f => {
    const canAfford = me.budget + oldF.price >= f.price;
    return `
      <div class="swap-item">
        <div style="display:flex;align-items:center;gap:10px">
          ${jerseySvg(f.teamId, f.id, 36)}
          <div>
            <div style="font-weight:800">${escHtml(f.name)}</div>
            <div class="subtext" style="font-size:0.78rem">${escHtml(f.teamName)} &bull; ${f.points} pts &bull; $${fmt(f.price)}</div>
          </div>
        </div>
        <button class="volt-btn sm-btn do-swap-btn" data-newid="${f.id}" ${canAfford ? "" : "disabled"}>
          ${canAfford ? "Swap In" : "Over Budget"}
        </button>
      </div>`;
  }).join("") || `<p class="subtext">No available replacements.</p>`;

  list.querySelectorAll(".do-swap-btn").forEach(btn => {
    btn.onclick = async () => {
      const res = await apiPost("/api/player/replace", { playerId: me.id, oldId, newId: btn.dataset.newid });
      toast(res.message, !res.ok);
      document.getElementById("replaceModal").classList.add("hidden");
      await refreshState();
    };
  });
  document.getElementById("replaceModal").classList.remove("hidden");
}

/* ---------- TAB 3: LUCKY WHEEL ---------- */
function renderWheelSection() {
  const me = getCurrentPlayer();
  const spinsBadge = document.getElementById("spinsBadge");
  const spinBtn = document.getElementById("spinBtn");
  const hubBtn = document.getElementById("wheelHubBtn");

  if (me) {
    spinsBadge.textContent = `${me.wheelSpins} ${me.wheelSpins === 1 ? "Spin" : "Spins"}`;
    const blocked = spinning || appState.ended || me.wheelSpins <= 0;
    spinBtn.disabled = blocked;
    hubBtn.disabled = blocked;
    spinBtn.textContent = appState.ended
      ? "COMPETITION ENDED"
      : (me.wheelSpins > 0 ? "SPIN THE WHEEL" : "NO SPINS LEFT — PLAY A MATCH");
  } else {
    spinsBadge.textContent = "Sign In Needed";
    spinBtn.disabled = false;
    hubBtn.disabled = false;
    spinBtn.textContent = "SIGN IN TO SPIN";
  }

  document.getElementById("prizeLegend").innerHTML = appState.wheelPrizes.map((p, i) => `
    <div class="prize-tile">
      <span class="prize-swatch" style="background:${WHEEL_COLORS[i % WHEEL_COLORS.length][0]}"></span>
      <span>${escHtml(p.label)}</span>
    </div>`).join("");

  const histEl = document.getElementById("spinHistory");
  histEl.innerHTML = spinHistory.length === 0
    ? `<p class="subtext">No spins yet.</p>`
    : spinHistory.map(h => `<div class="log-row"><span>${escHtml(h.user)}</span><strong class="volt-text">${escHtml(h.prize)}</strong></div>`).join("");

  drawWheel(wheelRotation);
}

function drawWheel(rotation) {
  const canvas = document.getElementById("wheelCanvas");
  if (!canvas || !appState) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const size = 460;
  if (canvas.width !== size * dpr) {
    canvas.width = size * dpr;
    canvas.height = size * dpr;
  }

  const ctx = canvas.getContext("2d");
  ctx.save();
  ctx.scale(dpr, dpr);

  const prizes = appState.wheelPrizes;
  const n = prizes.length;
  const cx = size / 2, cy = size / 2;
  const radius = cx - 18;
  const slice = (Math.PI * 2) / n;

  ctx.clearRect(0, 0, size, size);

  // Carbon bezel
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 14, 0, Math.PI * 2);
  ctx.fillStyle = "#121218";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#d4ff00";
  ctx.stroke();

  // Wedges
  for (let i = 0; i < n; i++) {
    const start = rotation + i * slice;
    const end = start + slice;
    const [c1, c2] = WHEEL_COLORS[i % WHEEL_COLORS.length];
    const g = ctx.createRadialGradient(cx, cy, 32, cx, cy, radius);
    g.addColorStop(0, c2);
    g.addColorStop(1, c1);

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, start, end);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#08080b";
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(start + slice / 2);
    ctx.textAlign = "right";
    ctx.fillStyle = c1 === "#d4ff00" ? "#08080b" : "#ffffff";
    ctx.font = "800 14px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText(prizes[i].label, radius - 18, 5);
    ctx.restore();
  }

  // Perimeter LEDs
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI * 2) / 24;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * (radius + 7), cy + Math.sin(a) * (radius + 7), 3, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 === 0 ? "#d4ff00" : "#ffffff";
    ctx.fill();
  }

  ctx.restore();
}

function burstConfetti() {
  const canvas = document.getElementById("confettiCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height;
  const colors = ["#d4ff00", "#00d67d", "#ffb800", "#ffffff", "#38bdf8"];
  const pieces = Array.from({ length: 70 }, () => {
    const a = Math.random() * Math.PI * 2;
    const sp = 2.5 + Math.random() * 6;
    return {
      x: w / 2, y: h / 2,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2.5,
      size: 4 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.25,
      life: 1
    };
  });

  function step() {
    ctx.clearRect(0, 0, w, h);
    let alive = false;
    for (const p of pieces) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.14; p.rot += p.vr; p.life -= 0.015;
      if (p.life > 0) {
        alive = true;
        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      }
    }
    if (alive) requestAnimationFrame(step);
    else ctx.clearRect(0, 0, w, h);
  }
  requestAnimationFrame(step);
}

async function handleSpinClick() {
  const me = getCurrentPlayer();
  if (!me) { openAuthModal("login"); return; }
  if (spinning) return;

  ensureAudio();
  const res = await apiPost("/api/player/wheel", { playerId: me.id });
  if (!res.ok) { toast(res.message, true); return; }

  spinning = true;
  document.getElementById("spinBtn").disabled = true;
  document.getElementById("wheelHubBtn").disabled = true;
  document.getElementById("wheelResult").classList.add("hidden");

  const n = appState.wheelPrizes.length;
  const slice = (Math.PI * 2) / n;
  const twoPi = Math.PI * 2;
  const desiredMod = ((-Math.PI / 2 - (res.index + 0.5) * slice) % twoPi + twoPi) % twoPi;
  const currentMod = ((wheelRotation % twoPi) + twoPi) % twoPi;
  let delta = desiredMod - currentMod;
  if (delta < 0) delta += twoPi;
  const jitter = (Math.random() - 0.5) * slice * 0.4;
  const startRot = wheelRotation;
  const targetRot = startRot + twoPi * 6 + delta + jitter;
  const duration = 4300;
  const t0 = performance.now();
  let lastWedge = Math.floor((wheelRotation + Math.PI / 2) / slice);

  function frame(now) {
    const p = Math.min((now - t0) / duration, 1);
    const ease = 1 - Math.pow(1 - p, 4);
    wheelRotation = startRot + (targetRot - startRot) * ease;
    const curWedge = Math.floor((wheelRotation + Math.PI / 2) / slice);
    if (curWedge !== lastWedge) {
      lastWedge = curWedge;
      playTick();
    }
    drawWheel(wheelRotation);
    if (p < 1) {
      requestAnimationFrame(frame);
    } else {
      spinning = false;
      const box = document.getElementById("wheelResult");
      box.classList.remove("hidden");
      box.innerHTML = `Landed on <span class="volt-text">${escHtml(res.prize)}</span> &mdash; Budget: $${fmt(res.player.budget)} &bull; Points: ${res.player.points}`;
      spinHistory.unshift({ user: me.username, prize: res.prize });
      const won = res.budgetChange > 0 || res.pointsChange > 0;
      playWinChime(won);
      if (won) burstConfetti();
      toast(`Lucky Wheel: ${res.prize}`);
      refreshState();
    }
  }
  requestAnimationFrame(frame);
}

/* ---------- TAB 4: LEADERBOARD ---------- */
function renderRankings() {
  const rankings = appState.rankings;
  const podium = document.getElementById("podiumGrid");

  if (rankings.length === 0) {
    podium.innerHTML = `<div class="panel" style="grid-column:1/-1"><p class="subtext">No qualified managers yet (minimum 5 footballers required).</p></div>`;
    document.getElementById("rankingsBody").innerHTML = "";
    return;
  }

  podium.innerHTML = rankings.slice(0, 3).map((r, i) => `
    <div class="podium-box pos-${i + 1}">
      <div class="podium-rank">#${r.rank}</div>
      <div class="eyebrow" style="color:${i === 0 ? "var(--volt)" : "var(--muted)"}">${appState.ended && i === 0 ? "CHAMPION" : ["1ST PLACE", "2ND PLACE", "3RD PLACE"][i]}</div>
      <div class="podium-user">${escHtml(r.username)}</div>
      <div class="podium-score">${r.points} pts</div>
      <div class="subtext">${r.squadSize} Players &bull; $${fmt(r.budget)} left</div>
    </div>`).join("");

  document.getElementById("rankingsBody").innerHTML = rankings.map(r => `
    <tr>
      <td><strong>#${r.rank}</strong></td>
      <td><strong>${escHtml(r.username)}</strong></td>
      <td>${r.squadSize} players</td>
      <td class="gold-text"><strong>$${fmt(r.budget)}</strong></td>
      <td class="right volt-text"><strong>${r.points} pts</strong></td>
    </tr>`).join("");
}

/* ---------- TAB 5: ADMIN STUDIO ---------- */
function renderAdmin() {
  const isAdmin = session.role === "admin";
  document.getElementById("adminLocked").classList.toggle("hidden", isAdmin);
  document.getElementById("adminDashboard").classList.toggle("hidden", !isAdmin);
  if (!isAdmin) return;

  const leagues = appState.leagues;
  const teams = getAllTeams();
  const fbs = getAllFootballers();

  const matchSel = document.getElementById("matchLeagueSelect");
  const prevMatchLeague = matchSel.value;
  matchSel.innerHTML = leagues.map(l => `<option value="${l.id}">#${l.id} ${escHtml(l.name)}</option>`).join("");
  if (prevMatchLeague && leagues.some(l => String(l.id) === prevMatchLeague)) matchSel.value = prevMatchLeague;
  document.getElementById("addTeamLeagueSelect").innerHTML = matchSel.innerHTML;

  const teamOpts = teams.map(t => `<option value="${t.id}">#${t.id} ${escHtml(t.name)} (${escHtml(t.leagueName)})</option>`).join("");
  const manageTeamSel = document.getElementById("manageTeamSelect");
  const prevTeam = manageTeamSel.value;
  manageTeamSel.innerHTML = teamOpts;
  if (prevTeam && teams.some(t => String(t.id) === prevTeam)) manageTeamSel.value = prevTeam;
  document.getElementById("addFbTeamSelect").innerHTML = teamOpts;

  const manageFbSel = document.getElementById("manageFbSelect");
  const prevFb = manageFbSel.value;
  manageFbSel.innerHTML = fbs.map(f => `<option value="${f.id}">#${f.id} ${escHtml(f.name)} — ${escHtml(f.teamName)} ($${fmt(f.price)})</option>`).join("");
  if (prevFb && fbs.some(f => String(f.id) === prevFb)) manageFbSel.value = prevFb;
  syncEditFootballerFields();
  renderMatchScorers();
}

function syncEditFootballerFields() {
  const fid = Number(document.getElementById("manageFbSelect").value);
  const f = getAllFootballers().find(x => x.id === fid);
  if (f) {
    document.getElementById("editFbName").value = f.name;
    document.getElementById("editFbPrice").value = f.price;
  }
}

function renderMatchScorers() {
  const lid = Number(document.getElementById("matchLeagueSelect").value);
  const league = appState.leagues.find(l => l.id === lid);
  const sb = document.getElementById("liveScoreboard");
  const box = document.getElementById("matchScorersList");
  const totalGoals = Object.values(matchGoals).reduce((a, b) => a + b, 0);
  document.getElementById("matchGoalsBadge").textContent = `${totalGoals} ${totalGoals === 1 ? "Goal" : "Goals"}`;

  if (!league) { sb.innerHTML = ""; box.innerHTML = ""; return; }

  // Live per-club scoreboard
  sb.innerHTML = league.teams.map(t => {
    const tg = t.footballers.reduce((sum, f) => sum + (matchGoals[f.id] || 0), 0);
    return `<div class="sb-team"><span>${escHtml(t.name)}</span><span class="sb-goals">${tg}</span></div>`;
  }).join("") || `<span class="subtext">No clubs in league</span>`;

  const fbs = [];
  for (const t of league.teams) for (const f of t.footballers) fbs.push(f);
  if (fbs.length === 0) { box.innerHTML = `<p class="subtext">No footballers registered in this league.</p>`; return; }

  box.innerHTML = fbs.map(f => {
    const g = matchGoals[f.id] || 0;
    return `
      <div class="scorer-card ${g > 0 ? "scored" : ""}">
        <div>
          <div style="font-weight:800;font-size:0.88rem">${escHtml(f.name)}</div>
          <div class="subtext" style="font-size:0.75rem">${escHtml(f.teamName)} &bull; $${fmt(f.price)}</div>
        </div>
        <div class="stepper">
          <button type="button" class="step-btn" data-fid="${f.id}" data-delta="-1">&minus;</button>
          <span class="step-num">${g}</span>
          <button type="button" class="step-btn" data-fid="${f.id}" data-delta="1">+</button>
        </div>
      </div>`;
  }).join("");

  box.querySelectorAll(".step-btn").forEach(btn => {
    btn.onclick = () => {
      const fid = Number(btn.dataset.fid);
      matchGoals[fid] = Math.max(0, (matchGoals[fid] || 0) + Number(btn.dataset.delta));
      renderMatchScorers();
    };
  });
}

/* ---------- AUTH & NAVIGATION ---------- */
function openAuthModal(mode = "login") {
  authMode = mode;
  document.querySelectorAll(".seg-tab").forEach(t => t.classList.toggle("active", t.dataset.authMode === mode));
  document.getElementById("authSubtitle").textContent = mode === "login"
    ? "Sign in with your manager or administrator credentials."
    : "Create a new manager account with a $100,000 starting budget.";
  document.getElementById("authSubmitBtn").textContent = mode === "login" ? "Sign In" : "Create Account";
  document.getElementById("authModal").classList.remove("hidden");
  document.getElementById("authUsername").focus();
}

async function performLogin(username, password) {
  const res = await apiPost("/api/login", { username, password });
  if (!res.ok) { toast(res.message, true); return false; }
  if (res.role === "admin") {
    session = { role: "admin", playerId: null };
    switchTab("admin");
  } else {
    session = { role: "player", playerId: res.player.id };
  }
  document.getElementById("authModal").classList.add("hidden");
  toast(res.message);
  await refreshState();
  return true;
}

function switchTab(tabName) {
  document.querySelectorAll(".nav-item").forEach(b => b.classList.toggle("active", b.dataset.tab === tabName));
  document.querySelectorAll(".view").forEach(v => v.classList.toggle("active", v.id === `tab-${tabName}`));
  if (tabName === "wheel") drawWheel(wheelRotation);
}

/* ---------- EVENTS ---------- */
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".nav-item").forEach(btn => {
    btn.onclick = () => switchTab(btn.dataset.tab);
  });

  document.getElementById("searchInput").oninput = renderMarket;
  document.getElementById("sortSelect").onchange = renderMarket;
  document.getElementById("clearSearchBtn").onclick = () => {
    document.getElementById("searchInput").value = "";
    renderMarket();
  };

  document.getElementById("spinBtn").onclick = handleSpinClick;
  document.getElementById("wheelHubBtn").onclick = handleSpinClick;
  document.getElementById("soundToggleBtn").onclick = (e) => {
    soundEnabled = !soundEnabled;
    e.target.textContent = soundEnabled ? "Sound: ON" : "Sound: OFF";
  };

  document.querySelectorAll("[data-close]").forEach(el => {
    el.onclick = () => document.getElementById(el.dataset.close).classList.add("hidden");
  });

  document.querySelectorAll(".seg-tab").forEach(tab => {
    tab.onclick = () => openAuthModal(tab.dataset.authMode);
  });

  document.getElementById("authForm").onsubmit = async (e) => {
    e.preventDefault();
    const u = document.getElementById("authUsername").value.trim();
    const p = document.getElementById("authPassword").value.trim();
    if (authMode === "login") {
      const ok = await performLogin(u, p);
      if (ok) e.target.reset();
    } else {
      const res = await apiPost("/api/register", { username: u, password: p });
      if (!res.ok) { toast(res.message, true); return; }
      session = { role: "player", playerId: res.player.id };
      document.getElementById("authModal").classList.add("hidden");
      toast(res.message);
      e.target.reset();
      await refreshState();
    }
  };

  document.getElementById("adminInlineLoginForm").onsubmit = async (e) => {
    e.preventDefault();
    const u = document.getElementById("adminUserInput").value.trim();
    const p = document.getElementById("adminPassInput").value.trim();
    const ok = await performLogin(u, p);
    if (ok) e.target.reset();
  };

  document.getElementById("matchLeagueSelect").onchange = () => { matchGoals = {}; renderMatchScorers(); };
  document.getElementById("manageFbSelect").onchange = syncEditFootballerFields;

  document.getElementById("playMatchBtn").onclick = async () => {
    const leagueId = document.getElementById("matchLeagueSelect").value;
    const scorers = Object.entries(matchGoals).filter(([, g]) => g > 0).map(([id, g]) => `${id}:${g}`).join(",");
    const res = await apiPost("/api/admin/match/play", { leagueId, scorers });
    toast(res.message, !res.ok);
    if (res.ok) matchGoals = {};
    await refreshState();
  };

  document.getElementById("endCompBtn").onclick = async () => {
    const res = await apiPost("/api/admin/end");
    toast(res.message, !res.ok);
    await refreshState();
    switchTab("rankings");
  };

  document.getElementById("addLeagueForm").onsubmit = async (e) => {
    e.preventDefault();
    const res = await apiPost("/api/admin/league/add", { name: e.target.name.value });
    toast(res.message, !res.ok);
    if (res.ok) e.target.reset();
    await refreshState();
  };

  document.getElementById("addTeamForm").onsubmit = async (e) => {
    e.preventDefault();
    const res = await apiPost("/api/admin/team/add", { leagueId: e.target.leagueId.value, name: e.target.name.value });
    toast(res.message, !res.ok);
    if (res.ok) e.target.name.value = "";
    await refreshState();
  };

  document.getElementById("updateTeamForm").onsubmit = async (e) => {
    e.preventDefault();
    const res = await apiPost("/api/admin/team/update", { teamId: e.target.teamId.value, name: e.target.name.value });
    toast(res.message, !res.ok);
    if (res.ok) e.target.name.value = "";
    await refreshState();
  };

  document.getElementById("deleteTeamBtn").onclick = async () => {
    const teamId = document.getElementById("manageTeamSelect").value;
    const res = await apiPost("/api/admin/team/delete", { teamId });
    toast(res.message, !res.ok);
    await refreshState();
  };

  document.getElementById("addFootballerForm").onsubmit = async (e) => {
    e.preventDefault();
    const res = await apiPost("/api/admin/footballer/add", {
      teamId: e.target.teamId.value,
      name: e.target.name.value,
      price: e.target.price.value
    });
    toast(res.message, !res.ok);
    if (res.ok) { e.target.name.value = ""; e.target.price.value = ""; }
    await refreshState();
  };

  document.getElementById("updateFootballerForm").onsubmit = async (e) => {
    e.preventDefault();
    const res = await apiPost("/api/admin/footballer/update", {
      footballerId: e.target.footballerId.value,
      name: e.target.name.value,
      price: e.target.price.value
    });
    toast(res.message, !res.ok);
    await refreshState();
  };

  document.getElementById("deleteFbBtn").onclick = async () => {
    const footballerId = document.getElementById("manageFbSelect").value;
    const res = await apiPost("/api/admin/footballer/delete", { footballerId });
    toast(res.message, !res.ok);
    await refreshState();
  };

  refreshState();
});
