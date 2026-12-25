/* ==========================================================================
   PITCH XI — SWISS EDITORIAL FANTASY FOOTBALL CLIENT
   ========================================================================== */

const WHEEL_PALETTE = [
  { bg: "#0b6b4a", text: "#ffffff" }, // Forest green
  { bg: "#1d4e89", text: "#ffffff" }, // Royal slate blue
  { bg: "#e5e3da", text: "#111315" }, // Stone
  { bg: "#b47b1b", text: "#ffffff" }, // Burnished brass
  { bg: "#b8293d", text: "#ffffff" }, // Oxblood crimson
  { bg: "#4c3b73", text: "#ffffff" }, // Deep plum
  { bg: "#0f766e", text: "#ffffff" }, // Pitch teal
  { bg: "#111315", text: "#f2d06b" }  // Carbon jackpot
];

const CLUB_COLORS = [
  { hex: "#c8102e", fg: "#ffffff" }, // 1. Liverpool
  { hex: "#509ee3", fg: "#ffffff" }, // 2. Man City
  { hex: "#b88a1e", fg: "#ffffff" }, // 3. Real Madrid
  { hex: "#1b458f", fg: "#ffffff" }, // 4. Barcelona
  { hex: "#db0007", fg: "#ffffff" }, // 5. Arsenal
  { hex: "#cb3524", fg: "#ffffff" }, // 6. Atletico Madrid
  { hex: "#0b2482", fg: "#ffffff" }, // 7. Inter Milan
  { hex: "#991b1b", fg: "#ffffff" }, // 8. AC Milan
  { hex: "#dc052d", fg: "#ffffff" }, // 9. Bayern Munich
  { hex: "#b91c1c", fg: "#ffffff" }, // 10. Bayer Leverkusen
  { hex: "#004170", fg: "#ffffff" }, // 11. PSG
  { hex: "#2897d5", fg: "#ffffff" }, // 12. Marseille
  { hex: "#c99612", fg: "#ffffff" }, // 13. Al-Nassr
  { hex: "#d6457b", fg: "#ffffff" }  // 14. Inter Miami
];

const SQUAD_SIZE = 11;
const DEFAULT_FORMATION = "4-3-3";
const PLANS_STORAGE_KEY = "pitchxi_plans_v2";

// Authentic PES-style horizontal band limits per tactical line (full pitch width left-to-right;
// horizontal top/bottom depth boundaries per line, while GK stays locked in the goal box)
const ROLE_GROUP_LIMITS = {
  FWD: { label: "ATTACK",   minX: 9,  maxX: 91, minY: 10, maxY: 34 },
  MID: { label: "MIDFIELD", minX: 9,  maxX: 91, minY: 26, maxY: 64 },
  DEF: { label: "DEFENSE",  minX: 9,  maxX: 91, minY: 54, maxY: 81 },
  GK:  { label: "GK BOX",   minX: 40, maxX: 60, minY: 87, maxY: 92 }
};

const PES_ROLES = {
  GK:  { code: "GK",  name: "Goalkeeper",           group: "GK",  limits: ROLE_GROUP_LIMITS.GK,  defaultPos: { x: 50, y: 90 } },
  CB:  { code: "CB",  name: "Center Back",          group: "DEF", limits: ROLE_GROUP_LIMITS.DEF, defaultPos: { x: 50, y: 74 } },
  LB:  { code: "LB",  name: "Left Back",            group: "DEF", limits: ROLE_GROUP_LIMITS.DEF, defaultPos: { x: 14, y: 68 } },
  RB:  { code: "RB",  name: "Right Back",           group: "DEF", limits: ROLE_GROUP_LIMITS.DEF, defaultPos: { x: 86, y: 68 } },
  DMF: { code: "DMF", name: "Defensive Midfielder", group: "MID", limits: ROLE_GROUP_LIMITS.MID, defaultPos: { x: 50, y: 55 } },
  CMF: { code: "CMF", name: "Central Midfielder",   group: "MID", limits: ROLE_GROUP_LIMITS.MID, defaultPos: { x: 50, y: 46 } },
  LMF: { code: "LMF", name: "Left Midfielder",      group: "MID", limits: ROLE_GROUP_LIMITS.MID, defaultPos: { x: 14, y: 44 } },
  RMF: { code: "RMF", name: "Right Midfielder",     group: "MID", limits: ROLE_GROUP_LIMITS.MID, defaultPos: { x: 86, y: 44 } },
  AMF: { code: "AMF", name: "Attacking Midfielder", group: "MID", limits: ROLE_GROUP_LIMITS.MID, defaultPos: { x: 50, y: 33 } },
  LWF: { code: "LWF", name: "Left Winger",          group: "FWD", limits: ROLE_GROUP_LIMITS.FWD, defaultPos: { x: 18, y: 21 } },
  RWF: { code: "RWF", name: "Right Winger",         group: "FWD", limits: ROLE_GROUP_LIMITS.FWD, defaultPos: { x: 82, y: 21 } },
  SS:  { code: "SS",  name: "Second Striker",       group: "FWD", limits: ROLE_GROUP_LIMITS.FWD, defaultPos: { x: 50, y: 23 } },
  CF:  { code: "CF",  name: "Center Forward",       group: "FWD", limits: ROLE_GROUP_LIMITS.FWD, defaultPos: { x: 50, y: 14 } }
};

const OUTFIELD_ROLE_GROUPS = [
  { group: "FWD", label: "ATT", roles: ["CF", "SS", "LWF", "RWF"] },
  { group: "MID", label: "MID", roles: ["AMF", "CMF", "LMF", "RMF", "DMF"] },
  { group: "DEF", label: "DEF", roles: ["LB", "CB", "RB"] }
];

// All 11-a-side formations (index 0..9 = outfield, index 10 = GK)
const FORMATIONS = {
  "4-3-3": {
    label: "4-3-3 Attack",
    slots: [
      { role: "LWF", x: 18, y: 21 },
      { role: "CF",  x: 50, y: 14 },
      { role: "RWF", x: 82, y: 21 },
      { role: "CMF", x: 29, y: 44 },
      { role: "DMF", x: 50, y: 54 },
      { role: "CMF", x: 71, y: 44 },
      { role: "LB",  x: 14, y: 68 },
      { role: "CB",  x: 38, y: 74 },
      { role: "CB",  x: 62, y: 74 },
      { role: "RB",  x: 86, y: 68 },
      { role: "GK",  x: 50, y: 90 }
    ]
  },
  "4-4-2": {
    label: "4-4-2 Classic",
    slots: [
      { role: "CF",  x: 37, y: 16 },
      { role: "CF",  x: 63, y: 16 },
      { role: "LMF", x: 14, y: 43 },
      { role: "CMF", x: 38, y: 47 },
      { role: "CMF", x: 62, y: 47 },
      { role: "RMF", x: 86, y: 43 },
      { role: "LB",  x: 14, y: 69 },
      { role: "CB",  x: 38, y: 74 },
      { role: "CB",  x: 62, y: 74 },
      { role: "RB",  x: 86, y: 69 },
      { role: "GK",  x: 50, y: 90 }
    ]
  },
  "4-2-3-1": {
    label: "4-2-3-1 Control",
    slots: [
      { role: "CF",  x: 50, y: 14 },
      { role: "LWF", x: 17, y: 30 },
      { role: "AMF", x: 50, y: 32 },
      { role: "RWF", x: 83, y: 30 },
      { role: "DMF", x: 37, y: 52 },
      { role: "DMF", x: 63, y: 52 },
      { role: "LB",  x: 14, y: 69 },
      { role: "CB",  x: 38, y: 74 },
      { role: "CB",  x: 62, y: 74 },
      { role: "RB",  x: 86, y: 69 },
      { role: "GK",  x: 50, y: 90 }
    ]
  },
  "3-5-2": {
    label: "3-5-2 Wing-Backs",
    slots: [
      { role: "CF",  x: 37, y: 16 },
      { role: "CF",  x: 63, y: 16 },
      { role: "LMF", x: 13, y: 45 },
      { role: "CMF", x: 33, y: 41 },
      { role: "DMF", x: 50, y: 54 },
      { role: "CMF", x: 67, y: 41 },
      { role: "RMF", x: 87, y: 45 },
      { role: "CB",  x: 26, y: 72 },
      { role: "CB",  x: 50, y: 76 },
      { role: "CB",  x: 74, y: 72 },
      { role: "GK",  x: 50, y: 90 }
    ]
  },
  "3-4-3": {
    label: "3-4-3 High Press",
    slots: [
      { role: "LWF", x: 18, y: 21 },
      { role: "CF",  x: 50, y: 14 },
      { role: "RWF", x: 82, y: 21 },
      { role: "LMF", x: 14, y: 46 },
      { role: "CMF", x: 38, y: 48 },
      { role: "CMF", x: 62, y: 48 },
      { role: "RMF", x: 86, y: 46 },
      { role: "CB",  x: 26, y: 72 },
      { role: "CB",  x: 50, y: 76 },
      { role: "CB",  x: 74, y: 72 },
      { role: "GK",  x: 50, y: 90 }
    ]
  },
  "5-3-2": {
    label: "5-3-2 Fortress",
    slots: [
      { role: "CF",  x: 37, y: 17 },
      { role: "CF",  x: 63, y: 17 },
      { role: "CMF", x: 30, y: 44 },
      { role: "DMF", x: 50, y: 52 },
      { role: "CMF", x: 70, y: 44 },
      { role: "LB",  x: 12, y: 65 },
      { role: "CB",  x: 31, y: 73 },
      { role: "CB",  x: 50, y: 76 },
      { role: "CB",  x: 69, y: 73 },
      { role: "RB",  x: 88, y: 65 },
      { role: "GK",  x: 50, y: 90 }
    ]
  },
  "4-3-1-2": {
    label: "4-3-1-2 Diamond",
    slots: [
      { role: "CF",  x: 37, y: 15 },
      { role: "CF",  x: 63, y: 15 },
      { role: "AMF", x: 50, y: 32 },
      { role: "CMF", x: 26, y: 47 },
      { role: "DMF", x: 50, y: 56 },
      { role: "CMF", x: 74, y: 47 },
      { role: "LB",  x: 14, y: 69 },
      { role: "CB",  x: 38, y: 74 },
      { role: "CB",  x: 62, y: 74 },
      { role: "RB",  x: 86, y: 69 },
      { role: "GK",  x: 50, y: 90 }
    ]
  },
  "4-1-4-1": {
    label: "4-1-4-1 Counter",
    slots: [
      { role: "CF",  x: 50, y: 14 },
      { role: "LMF", x: 14, y: 37 },
      { role: "CMF", x: 38, y: 39 },
      { role: "CMF", x: 62, y: 39 },
      { role: "RMF", x: 86, y: 37 },
      { role: "DMF", x: 50, y: 55 },
      { role: "LB",  x: 14, y: 70 },
      { role: "CB",  x: 38, y: 75 },
      { role: "CB",  x: 62, y: 75 },
      { role: "RB",  x: 86, y: 70 },
      { role: "GK",  x: 50, y: 90 }
    ]
  },
  free: {
    label: "Free Plan",
    isFree: true
  }
};

const PRESET_FORMATION_KEYS = Object.keys(FORMATIONS).filter(k => !FORMATIONS[k].isFree);

let appState = null;
let session = { role: "guest", playerId: null };
let activePage = "home";
let selectedLeagueFilter = "all";
let selectedPosFilter = "all";
let marketViewMode = "grid";
let authMode = "login";
let currentTheme = loadStored("pitchxi_theme_v1", "light");
let playerPlans = loadStored(PLANS_STORAGE_KEY, {});
let selectedMove = null;
let selectedFreeSlot = null;
let dragSource = null;
let wheelRotation = 0;
let spinning = false;
let spinHistory = [];
let lastWonPrizeIdx = -1;
let matchGoals = {};
let soundEnabled = true;
let audioCtx = null;
let endConfirmArmed = false;
let endConfirmTimer = null;
let currentSwapContext = null;
let revealObserver = null;

function loadStored(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw !== null ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}
function saveStored(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}
function savePlans() { saveStored(PLANS_STORAGE_KEY, playerPlans); }

function applyTheme(theme) {
  currentTheme = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", currentTheme);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", currentTheme === "dark" ? "#0e1013" : "#f5f4ef");
  document.querySelector(".icon-moon")?.classList.toggle("hidden", currentTheme === "dark");
  document.querySelector(".icon-sun")?.classList.toggle("hidden", currentTheme !== "dark");
  saveStored("pitchxi_theme_v1", currentTheme);
  if (appState) drawWheel(wheelRotation);
}

function guessPosition(name) {
  const n = String(name || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (/(alisson|ederson|courtois|neuer|ter stegen|donnarumma|oblak|maignan|rulli|martinez|raya|onana|pickford|\bgk\b)/.test(n)) return "GK";
  if (/(van dijk|kounde|saliba|rudiger|dias|militao|araujo|walker|arnold|robertson|carvajal|hakimi|theo|bastoni|gvardiol|\btah\b|laporte)/.test(n)) return "DEF";
  if (/(foden|bellingham|pedri|rodri|de bruyne|valverde|modric|kroos|gavi|odegaard|rice|mac allister|fernandes|wirtz|musiala|palmer|barella|pulisic|xhaka|rabiot|hojbjerg|busquets)/.test(n)) return "MID";
  return "FWD";
}

function guessPreferredRole(name) {
  const n = String(name || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (guessPosition(name) === "GK") return "GK";
  if (/(hakimi|kounde|walker|arnold|carvajal)/.test(n)) return "RB";
  if (/(robertson|theo|gvardiol)/.test(n)) return "LB";
  if (guessPosition(name) === "DEF") return "CB";
  if (/(busquets|xhaka|hojbjerg|rodri|rice)/.test(n)) return "DMF";
  if (/(bellingham|musiala|wirtz|foden|odegaard|palmer|fernandes|de bruyne)/.test(n)) return "AMF";
  if (/(pulisic)/.test(n)) return "LMF";
  if (guessPosition(name) === "MID") return "CMF";
  if (/(salah|yamal|saka|dembele|messi)/.test(n)) return "RWF";
  if (/(leao|mane|mbappe)/.test(n)) return "LWF";
  if (/(griezmann|alvarez)/.test(n)) return "SS";
  return "CF";
}

function getRoleMeta(role) {
  return PES_ROLES[role] || PES_ROLES.CMF;
}

function resolveRoleInGroup(group, x, y) {
  if (group === "GK") return "GK";
  if (group === "DEF") {
    if (x <= 28) return "LB";
    if (x >= 72) return "RB";
    return "CB";
  }
  if (group === "MID") {
    if (x <= 28) return "LMF";
    if (x >= 72) return "RMF";
    if (y <= 38) return "AMF";
    if (y >= 52) return "DMF";
    return "CMF";
  }
  if (x <= 30) return "LWF";
  if (x >= 70) return "RWF";
  return y <= 21 ? "CF" : "SS";
}

function clampToRoleLimits(role, x, y) {
  const meta = getRoleMeta(role);
  const { minX, maxX, minY, maxY } = meta.limits;
  const cx = Math.max(minX, Math.min(maxX, x));
  const cy = Math.max(minY, Math.min(maxY, y));
  const hitLimit = meta.group === "GK"
    ? (x < minX || x > maxX || y < minY || y > maxY)
    : (y < minY || y > maxY);
  return { x: Math.round(cx * 10) / 10, y: Math.round(cy * 10) / 10, hitLimit };
}

function cloneFormationLayout(formationKey) {
  const cfg = FORMATIONS[formationKey] && !FORMATIONS[formationKey].isFree
    ? FORMATIONS[formationKey]
    : FORMATIONS[DEFAULT_FORMATION];
  return cfg.slots.map(s => ({ role: s.role, x: s.x, y: s.y }));
}

function sanitizeFreeLayout(rawLayout, fallbackKey = DEFAULT_FORMATION) {
  const fallback = cloneFormationLayout(fallbackKey);
  if (!Array.isArray(rawLayout) || rawLayout.length !== SQUAD_SIZE) return fallback;
  return rawLayout.map((item, i) => {
    const role = i === SQUAD_SIZE - 1
      ? "GK"
      : (item && PES_ROLES[item.role] && item.role !== "GK" ? item.role : fallback[i].role);
    const rx = Number.isFinite(Number(item?.x)) ? Number(item.x) : fallback[i].x;
    const ry = Number.isFinite(Number(item?.y)) ? Number(item.y) : fallback[i].y;
    const clamped = clampToRoleLimits(role, rx, ry);
    return { role, x: clamped.x, y: clamped.y };
  });
}

function getActiveLayout(plan) {
  if (plan.formation === "free") {
    if (!Array.isArray(plan.freeLayout) || plan.freeLayout.length !== SQUAD_SIZE) {
      plan.freeLayout = cloneFormationLayout(plan.baseFormation || DEFAULT_FORMATION);
    }
    return plan.freeLayout;
  }
  const cfg = FORMATIONS[plan.formation] || FORMATIONS[DEFAULT_FORMATION];
  return cfg.slots;
}

function computeDynamicShape(layout) {
  let def = 0, mid = 0, fwd = 0;
  for (let i = 0; i < SQUAD_SIZE - 1; i++) {
    const grp = getRoleMeta(layout[i]?.role).group;
    if (grp === "DEF") def++;
    else if (grp === "MID") mid++;
    else if (grp === "FWD") fwd++;
  }
  return `${def}-${mid}-${fwd}`;
}

function resolveOverlapInLimits(layout, targetIdx, x, y) {
  const role = layout[targetIdx].role;
  const lim = getRoleMeta(role).limits;
  let cur = clampToRoleLimits(role, x, y);
  const minDx = 12, minDy = 12.5;

  const isClear = (cx, cy) => {
    for (let i = 0; i < layout.length; i++) {
      if (i === targetIdx) continue;
      if (Math.abs(layout[i].x - cx) < minDx && Math.abs(layout[i].y - cy) < minDy) return false;
    }
    return true;
  };

  if (isClear(cur.x, cur.y)) return { x: cur.x, y: cur.y };

  // Spiral search inside the role's PES limits for the nearest clean spot
  const radii = [4, 8, 12, 16, 20];
  const angles = 12;
  for (const r of radii) {
    for (let a = 0; a < angles; a++) {
      const rad = (a * Math.PI * 2) / angles;
      const cand = clampToRoleLimits(role, cur.x + Math.cos(rad) * r, cur.y + Math.sin(rad) * r);
      if (cand.x >= lim.minX && cand.x <= lim.maxX && cand.y >= lim.minY && cand.y <= lim.maxY && isClear(cand.x, cand.y)) {
        return { x: cand.x, y: cand.y };
      }
    }
  }
  return { x: cur.x, y: cur.y };
}

function smartArrange(myFb, layout) {
  const slots = new Array(SQUAD_SIZE).fill(null);
  const remaining = [...myFb];

  // Pass 1: exact PES role match
  for (let i = 0; i < SQUAD_SIZE; i++) {
    const role = layout[i].role;
    const idx = remaining.findIndex(f => guessPreferredRole(f.name) === role);
    if (idx !== -1) { slots[i] = remaining[idx].id; remaining.splice(idx, 1); }
  }
  // Pass 2: broad role group match (GK / DEF / MID / FWD)
  for (let i = 0; i < SQUAD_SIZE; i++) {
    if (slots[i] !== null) continue;
    const grp = getRoleMeta(layout[i].role).group;
    const idx = remaining.findIndex(f => guessPosition(f.name) === grp);
    if (idx !== -1) { slots[i] = remaining[idx].id; remaining.splice(idx, 1); }
  }
  // Pass 3: fill any remaining open slots
  for (let i = 0; i < SQUAD_SIZE; i++) {
    if (slots[i] === null && remaining.length > 0) slots[i] = remaining.shift().id;
  }
  return slots;
}

function getSyncedPlan(me, allFb) {
  const myFb = me.teamIds.map(id => allFb.find(f => f.id === id)).filter(Boolean);
  const ownedSet = new Set(me.teamIds);
  let plan = playerPlans[me.id];

  if (!plan || !FORMATIONS[plan.formation] || !Array.isArray(plan.slots) || plan.slots.length !== SQUAD_SIZE) {
    const initLayout = cloneFormationLayout(DEFAULT_FORMATION);
    plan = {
      formation: DEFAULT_FORMATION,
      baseFormation: DEFAULT_FORMATION,
      slots: smartArrange(myFb, initLayout),
      freeLayout: initLayout,
      knownIds: [...me.teamIds]
    };
    playerPlans[me.id] = plan;
    savePlans();
    return plan;
  }

  let changed = false;
  if (!plan.baseFormation || !FORMATIONS[plan.baseFormation] || FORMATIONS[plan.baseFormation].isFree) {
    plan.baseFormation = !FORMATIONS[plan.formation].isFree ? plan.formation : DEFAULT_FORMATION;
    changed = true;
  }
  if (!Array.isArray(plan.freeLayout) || plan.freeLayout.length !== SQUAD_SIZE) {
    plan.freeLayout = cloneFormationLayout(plan.baseFormation);
    changed = true;
  } else {
    plan.freeLayout = sanitizeFreeLayout(plan.freeLayout, plan.baseFormation);
  }

  for (let i = 0; i < SQUAD_SIZE; i++) {
    if (plan.slots[i] !== null && !ownedSet.has(plan.slots[i])) { plan.slots[i] = null; changed = true; }
  }

  const layout = getActiveLayout(plan);
  const knownSet = new Set(plan.knownIds || []);
  const onPitchSet = new Set(plan.slots.filter(id => id !== null));
  const newIds = me.teamIds.filter(id => !knownSet.has(id) && !onPitchSet.has(id));
  for (const nid of newIds) {
    const fb = allFb.find(f => f.id === nid);
    const prefRole = fb ? guessPreferredRole(fb.name) : "CF";
    const prefGroup = fb ? guessPosition(fb.name) : "FWD";
    let targetIdx = plan.slots.findIndex((v, i) => v === null && layout[i].role === prefRole);
    if (targetIdx === -1) targetIdx = plan.slots.findIndex((v, i) => v === null && getRoleMeta(layout[i].role).group === prefGroup);
    if (targetIdx === -1) targetIdx = plan.slots.indexOf(null);
    if (targetIdx !== -1) { plan.slots[targetIdx] = nid; changed = true; }
  }
  if (me.teamIds.length !== (plan.knownIds || []).length || newIds.length > 0) {
    plan.knownIds = [...me.teamIds];
    changed = true;
  }
  if (changed) savePlans();
  return plan;
}

/* ---------- AUDIO ---------- */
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
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(840, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.032);
  gain.gain.setValueAtTime(0.07, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.036);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(); osc.stop(ctx.currentTime + 0.04);
}
function kickPointer() {
  const ptr = document.getElementById("wheelNeedle");
  if (!ptr) return;
  ptr.classList.add("tick");
  setTimeout(() => ptr.classList.remove("tick"), 60);
}
function playWinChime(isPositive) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const notes = isPositive ? [523.25, 659.25, 783.99] : [311.13, 261.63];
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    const t = ctx.currentTime + idx * 0.09;
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(t); osc.stop(t + 0.34);
  });
}

/* ---------- ACCESS DIRECTORY STATE ---------- */
let activeCredsTab = "admin";

/* ---------- TRANSPORT (JAVA SERVER LOCALLY / BROWSER ENGINE ON STATIC HOSTS) ---------- */
const isStaticHost = window.location.protocol === "file:" || /\.github\.io$/i.test(window.location.hostname);
let backendMode = isStaticHost ? "browser" : "unknown";

function handleUnauthorized(status) {
  if (status === 401 && session.role === "admin") {
    session = { role: "guest", playerId: null };
    switchPage("home");
    renderAll();
  }
}

async function apiPost(url, data = {}) {
  if (backendMode === "browser") {
    const res = window.PitchEngine.dispatch(url, data);
    handleUnauthorized(res.status);
    return res;
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(data).toString()
    });
    const ct = res.headers.get("content-type") || "";
    if (!ct.includes("application/json")) throw new Error("Non-JSON response");
    const json = await res.json();
    handleUnauthorized(res.status);
    return json;
  } catch {
    backendMode = "browser";
    const res = window.PitchEngine.dispatch(url, data);
    handleUnauthorized(res.status);
    return res;
  }
}

async function refreshState() {
  if (backendMode !== "browser") {
    try {
      const res = await fetch("/api/state", { cache: "no-store" });
      const ct = res.headers.get("content-type") || "";
      if (!res.ok || !ct.includes("application/json")) throw new Error("No backend");
      appState = await res.json();
      backendMode = "server";
      renderAll();
      return;
    } catch {
      backendMode = "browser";
    }
  }
  appState = window.PitchEngine.getState();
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
const PLAYER_PHOTOS = {
  salah: "assets/player-salah.jpg",
  "van dijk": "assets/player-vandijk.jpg",
  alisson: "assets/player-alisson.jpg",
  haaland: "assets/player-haaland.jpg",
  foden: "assets/player-foden.jpg",
  ederson: "assets/player-ederson.jpg",
  mbappe: "assets/player-mbappe.jpg",
  bellingham: "assets/player-bellingham.jpg",
  courtois: "assets/player-courtois.jpg",
  yamal: "assets/player-yamal.jpg",
  pedri: "assets/player-pedri.jpg",
  kounde: "assets/player-kounde.jpg",
  saka: "assets/player-saka.jpg",
  odegaard: "assets/player-odegaard.jpg",
  saliba: "assets/player-saliba.jpg",
  griezmann: "assets/player-griezmann.jpg",
  alvarez: "assets/player-alvarez.jpg",
  oblak: "assets/player-oblak.jpg",
  lautaro: "assets/player-lautaro.jpg",
  barella: "assets/player-barella.jpg",
  bastoni: "assets/player-bastoni.jpg",
  leao: "assets/player-leao.jpg",
  pulisic: "assets/player-pulisic.jpg",
  maignan: "assets/player-maignan.jpg",
  kane: "assets/player-kane.jpg",
  musiala: "assets/player-musiala.jpg",
  neuer: "assets/player-neuer.jpg",
  wirtz: "assets/player-wirtz.jpg",
  xhaka: "assets/player-xhaka.jpg",
  tah: "assets/player-tah.jpg",
  dembele: "assets/player-dembele.jpg",
  hakimi: "assets/player-hakimi.jpg",
  donnarumma: "assets/player-donnarumma.jpg",
  rabiot: "assets/player-rabiot.jpg",
  hojbjerg: "assets/player-hojbjerg.jpg",
  rulli: "assets/player-rulli.jpg",
  ronaldo: "assets/player-ronaldo.jpg",
  mane: "assets/player-mane.jpg",
  laporte: "assets/player-laporte.jpg",
  messi: "assets/player-messi.jpg",
  suarez: "assets/player-suarez.jpg",
  busquets: "assets/player-busquets.jpg"
};

function playerPhotoUrl(name) {
  const clean = String(name || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
  if (PLAYER_PHOTOS[clean]) return PLAYER_PHOTOS[clean];
  for (const [key, url] of Object.entries(PLAYER_PHOTOS)) {
    if (clean.includes(key)) return url;
  }
  return null;
}

function playerInitials(name) {
  const parts = String(name || "?").trim().split(/\s+/);
  return parts.length >= 2
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : parts[0].slice(0, 2).toUpperCase();
}

function playerThumbHtml(f, small = false) {
  const photo = playerPhotoUrl(f.name);
  const cls = "player-thumb" + (small ? " sm" : "");
  const borderColor = clubStyle(f.teamId).hex;
  return photo
    ? `<span class="${cls}" style="border-color:${borderColor}"><img src="${photo}" alt="${escHtml(f.name)}" loading="lazy" /></span>`
    : `<span class="${cls}" style="border-color:${borderColor}">${escHtml(playerInitials(f.name))}</span>`;
}

const CLUB_CODES = {
  liverpool: "LIV",
  "man city": "MCI",
  "real madrid": "RMA",
  barcelona: "BAR",
  arsenal: "ARS",
  "atletico madrid": "ATM",
  "inter milan": "INT",
  "ac milan": "ACM",
  "bayern munich": "BAY",
  "bayer leverkusen": "LEV",
  psg: "PSG",
  marseille: "OM",
  "al-nassr": "NAS",
  "inter miami": "MIA"
};

function clubStyle(teamId) { return CLUB_COLORS[Math.abs((teamId || 1) - 1) % CLUB_COLORS.length]; }
function clubCode(name) {
  const key = String(name || "").trim().toLowerCase();
  if (CLUB_CODES[key]) return CLUB_CODES[key];
  const parts = String(name || "").replace(/[^a-zA-Z0-9\s]/g, " ").trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1].slice(0, 2)).toUpperCase();
  return (parts[0] || "FC").slice(0, 3).toUpperCase();
}
function fmt(n) { return Number(n).toLocaleString(); }
function fmtCompact(n) {
  const num = Number(n);
  if (num >= 1000) return `$${(num / 1000).toFixed(num % 1000 === 0 ? 0 : 1)}K`;
  return `$${num}`;
}
function escHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));
}
function pad2(n) { return String(n).padStart(2, "0"); }

function toast(msg, isError = false) {
  const box = document.getElementById("toastContainer");
  if (!box) return;
  while (box.children.length >= 3) box.firstElementChild.remove();

  const el = document.createElement("div");
  el.className = "toast" + (isError ? " error" : "");
  el.textContent = msg;
  el.title = "Dismiss";
  box.appendChild(el);
  requestAnimationFrame(() => el.classList.add("is-visible"));

  const dismiss = () => {
    if (el._dismissed) return;
    el._dismissed = true;
    clearTimeout(el._timer);
    el.classList.remove("is-visible");
    setTimeout(() => el.remove(), 240);
  };
  el.onclick = dismiss;
  el._timer = setTimeout(dismiss, 3200);
}

function observeReveals() {
  if (!revealObserver && "IntersectionObserver" in window) {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06 });
  }
  document.querySelectorAll(".reveal").forEach(el => {
    if (revealObserver) revealObserver.observe(el);
    else el.classList.add("is-visible");
  });
}

function updateNavUnderline() {
  const nav = document.getElementById("desktopNav");
  const bar = document.getElementById("navUnderline");
  const active = nav?.querySelector(".nav-link.active");
  if (!nav || !bar || !active || nav.offsetParent === null) return;
  bar.style.width = `${active.offsetWidth}px`;
  bar.style.transform = `translateX(${active.offsetLeft}px)`;
}

/* ---------- RENDER ALL ---------- */
function renderAll() {
  if (!appState) return;
  renderMasthead();
  renderWinnerBanner();
  renderHome();
  renderMarket();
  renderPitchView();
  renderWheelSection();
  renderRankings();
  renderAdmin();
  if (document.getElementById("credsPopover")?.classList.contains("is-open")) renderCredsPopover();
  requestAnimationFrame(updateNavUnderline);
  observeReveals();
}

function renderMasthead() {
  const me = getCurrentPlayer();

  ["topSquadBadge", "dockSquadBadge"].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.toggle("hidden", !me);
    if (me) el.textContent = `${me.teamIds.length}/${SQUAD_SIZE}`;
  });
  ["topSpinBadge", "dockSpinBadge"].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.toggle("hidden", !(me && me.wheelSpins > 0));
    if (me) el.textContent = String(me.wheelSpins);
  });

  const authSlot = document.getElementById("topAuthSlot");
  if (session.role === "admin") {
    authSlot.innerHTML = `
      <button type="button" class="account-trigger" id="openProfileBtn">
        <span class="account-initial admin">A</span>
        <span class="account-name-text">Admin</span>
      </button>`;
    document.getElementById("openProfileBtn").onclick = openProfileModal;
  } else if (me) {
    authSlot.innerHTML = `
      <button type="button" class="account-trigger" id="openProfileBtn">
        <span class="account-initial">${escHtml(me.username[0].toUpperCase())}</span>
        <span class="account-name-text">${escHtml(me.username)}</span>
        <span class="account-budget">${fmtCompact(me.budget)}</span>
      </button>`;
    document.getElementById("openProfileBtn").onclick = openProfileModal;
  } else {
    authSlot.innerHTML = `<button type="button" class="btn btn-ink btn-sm" id="topSignInBtn">Sign in</button>`;
    document.getElementById("topSignInBtn").onclick = () => openAuthModal("login");
  }
}

function renderWinnerBanner() {
  const banner = document.getElementById("winnerBanner");
  if (!appState.ended) { banner.classList.add("hidden"); return; }
  const top = appState.rankings[0];
  banner.classList.remove("hidden");
  banner.innerHTML = top
    ? `<div><span class="mono-label" style="color:rgba(255,255,255,0.65)">SEASON FINAL</span><h2>${escHtml(top.username)} wins the championship with ${top.points} points</h2></div><span class="mono-pill forest">Champion</span>`
    : `<div><h2>Competition ended</h2></div>`;
}

/* ---------- PAGE 1: OVERVIEW ---------- */
function renderHome() {
  const allFb = getAllFootballers();
  const me = getCurrentPlayer();
  const marketCap = allFb.reduce((s, f) => s + f.price, 0);

  document.getElementById("heroSeasonTag").textContent = appState.ended
    ? "SEASON 2026 — FINAL STANDINGS LOCKED"
    : "SEASON 2026 — TRANSFER WINDOW OPEN";

  const secBtn = document.getElementById("heroSecondaryBtn");
  if (me) {
    secBtn.innerHTML = `<span>Manage lineup (${me.teamIds.length}/${SQUAD_SIZE})</span>`;
    secBtn.onclick = () => switchPage("pitch");
  } else if (session.role === "admin") {
    secBtn.innerHTML = `<span>Open admin studio</span>`;
    secBtn.onclick = () => switchPage("admin");
  } else {
    secBtn.innerHTML = `<span>Create manager account</span>`;
    secBtn.onclick = () => openAuthModal("register");
  }

  const allTeams = getAllTeams();
  document.getElementById("heroStatsStrip").innerHTML = `
    <div class="ledger-cell"><small>Footballers</small><strong>${allFb.length}</strong></div>
    <div class="ledger-cell"><small>Leagues</small><strong>${appState.leagues.length}</strong></div>
    <div class="ledger-cell"><small>Clubs</small><strong>${allTeams.length}</strong></div>
    <div class="ledger-cell"><small>Market Pool</small><strong>${fmtCompact(marketCap)}</strong></div>
  `;

  // Hero Photo Caption Card (Live Leader & Top Valued)
  const leader = appState.rankings[0];
  const topValued = [...allFb].sort((a, b) => (b.price - a.price) || (b.points - a.points))[0];
  document.getElementById("heroLiveCaption").innerHTML = `
    <div class="caption-col">
      <small>Table Leader</small>
      <strong>${leader ? escHtml(leader.username) : "No leader yet"}</strong>
      <span>${leader ? `${leader.points} pts · ${fmtCompact(leader.budget)} left` : `Sign ${SQUAD_SIZE}+ players to qualify`}</span>
    </div>
    <div class="caption-col">
      <small>Highest Valuation</small>
      <strong>${topValued ? escHtml(topValued.name) : "—"}</strong>
      <span>${topValued ? `$${fmt(topValued.price)} · ${escHtml(topValued.teamName)}` : ""}</span>
    </div>
  `;

  // Left: Numbered Editorial Market Index (Top 6)
  const ownedSet = new Set(me ? me.teamIds : []);
  const topSix = [...allFb].sort((a, b) => (b.points - a.points) || (b.price - a.price)).slice(0, 6);
  const allLink = document.getElementById("homeAllPlayersLink");
  if (allLink) allLink.innerHTML = `All ${allFb.length} footballers &rarr;`;
  const footMeta = document.getElementById("homeIndexFootMeta");
  if (footMeta) footMeta.textContent = `Showing top ${topSix.length} of ${allFb.length} footballers across ${appState.leagues.length} leagues`;
  const indexEl = document.getElementById("homeMarketIndex");
  indexEl.innerHTML = topSix.map((f, idx) => {
    const pos = guessPosition(f.name);
    const isOwned = ownedSet.has(f.id);
    let actHtml = `<button type="button" class="btn btn-outline btn-sm idx-sign-in">Sign in</button>`;
    if (me) {
      actHtml = isOwned
        ? `<span class="squad-pill">In squad</span>`
        : `<button type="button" class="btn btn-ink btn-sm idx-buy" data-fid="${f.id}" ${appState.ended || me.budget < f.price ? "disabled" : ""}>${me.budget < f.price ? "Over" : "Sign"}</button>`;
    }
    return `
      <div class="index-row" data-inspect-fid="${f.id}">
        <span class="index-num">${pad2(idx + 1)}</span>
        <span class="club-bar" style="background:${clubStyle(f.teamId).hex}"></span>
        ${playerThumbHtml(f)}
        <div class="index-player">
          <strong>${escHtml(f.name)}</strong>
          <small>${escHtml(f.teamName)} &middot; ${escHtml(f.leagueName)}</small>
        </div>
        <span class="pos-tag-flat">${pos}</span>
        <span class="index-pts">${f.points} pts</span>
        <span class="index-price">$${fmt(f.price)}</span>
        <div class="index-action">${actHtml}</div>
      </div>`;
  }).join("");

  indexEl.querySelectorAll(".index-row").forEach(row => {
    row.onclick = (e) => {
      if (e.target.closest("button")) return;
      openPlayerDrawer(Number(row.dataset.inspectFid));
    };
  });
  indexEl.querySelectorAll(".idx-buy").forEach(btn => {
    btn.onclick = async (e) => {
      e.stopPropagation();
      const res = await apiPost("/api/player/buy", { playerId: me.id, footballerId: btn.dataset.fid });
      toast(res.message, !res.ok);
      await refreshState();
    };
  });
  indexEl.querySelectorAll(".idx-sign-in").forEach(btn => {
    btn.onclick = (e) => { e.stopPropagation(); openAuthModal("login"); };
  });

  // Right Card 1: Standings Snapshot
  const top3 = appState.rankings.slice(0, 3);
  const maxPts = Math.max(1, ...top3.map(r => r.points));
  const standingsEl = document.getElementById("homeStandingsPreview");
  if (top3.length === 0) {
    const emptyAction = me
      ? `<button type="button" class="btn btn-outline btn-sm" id="homeQualifyBtn">Sign players</button>`
      : `<button type="button" class="btn btn-ink btn-sm" id="homeQualifyBtn">Register</button>`;
    standingsEl.innerHTML = `
      <div class="empty-callout">
        <p>No managers have qualified yet. Sign at least <strong>${SQUAD_SIZE} footballers</strong> to enter the championship table.</p>
        ${emptyAction}
      </div>`;
    document.getElementById("homeQualifyBtn").onclick = () => me ? switchPage("market") : openAuthModal("register");
  } else {
    standingsEl.innerHTML = `<div class="standing-mini">${top3.map(r => {
      const pct = r.points > 0 ? Math.max(8, Math.round((r.points / maxPts) * 100)) : 0;
      const isMe = me && me.id === r.id;
      return `
        <div class="standing-mini-row ${r.rank === 1 ? "first" : ""}">
          <div class="standing-mini-top">
            <span><span class="mono-label" style="margin-right:8px">${pad2(r.rank)}</span><strong>${escHtml(r.username)}</strong>${isMe ? `<span class="you-badge">You</span>` : ""}</span>
            <span style="font-family:var(--font-mono);font-size:0.84rem;font-weight:600">${r.points} pts</span>
          </div>
          <div class="standing-bar-track"><div class="standing-bar-fill" style="width:${pct}%"></div></div>
        </div>`;
    }).join("")}</div>`;
  }

  // Right Card 2: Active Leagues Directory
  const lgCountEl = document.getElementById("homeLeagueCountStamp");
  if (lgCountEl) lgCountEl.textContent = `${appState.leagues.length} ${appState.leagues.length === 1 ? "league" : "leagues"}`;
  const lgGrid = document.getElementById("homeLeaguesGrid");
  if (lgGrid) {
    const items = appState.leagues.map(l => {
      const pCount = l.teams.reduce((sum, t) => sum + t.footballers.length, 0);
      return `
        <button type="button" class="league-mini-item" data-jump-league="${l.id}">
          <span class="league-mini-name">${escHtml(l.name)}</span>
          <span class="league-mini-count">${pCount}</span>
        </button>`;
    });
    if (items.length % 2 === 1) {
      items.push(`
        <button type="button" class="league-mini-item league-mini-all" data-jump-league="all">
          <span class="league-mini-name">All leagues &rarr;</span>
          <span class="league-mini-count">${allFb.length}</span>
        </button>`);
    }
    lgGrid.innerHTML = items.join("");
    lgGrid.querySelectorAll("[data-jump-league]").forEach(btn => {
      btn.onclick = () => {
        selectedLeagueFilter = btn.dataset.jumpLeague;
        selectedPosFilter = "all";
        switchPage("market");
        renderMarket();
      };
    });
  }

  // Right Card 3: Spin stamp
  document.getElementById("homeSpinStamp").textContent = me
    ? `${me.wheelSpins} ${me.wheelSpins === 1 ? "spin" : "spins"}`
    : "1 free spin";
}

/* ---------- PAGE 2: TRANSFERS ---------- */
function renderMarket() {
  const allFb = getAllFootballers();
  const leader = appState.rankings[0];
  const avg = allFb.length ? Math.round(allFb.reduce((s, f) => s + f.price, 0) / allFb.length) : 0;

  document.getElementById("marketHeroMetrics").innerHTML = `
    <div class="head-stat"><small>Players</small><strong>${allFb.length}</strong></div>
    <div class="head-stat"><small>Avg Value</small><strong>${fmtCompact(avg)}</strong></div>
    <div class="head-stat"><small>Leader</small><strong>${leader ? escHtml(leader.username) : "—"}</strong></div>
  `;

  const me = getCurrentPlayer();
  const strip = document.getElementById("marketManagerBar");
  if (me) {
    strip.classList.remove("hidden");
    strip.innerHTML = `
      <div class="manager-kpis">
        <div class="manager-kpi"><small>Available Budget</small><strong class="forest-text">$${fmt(me.budget)}</strong></div>
        <div class="manager-kpi"><small>Squad Size</small><strong>${me.teamIds.length} / ${SQUAD_SIZE}+</strong></div>
        <div class="manager-kpi"><small>Points</small><strong>${me.points} pts</strong></div>
      </div>
      <button type="button" class="btn btn-outline btn-sm" id="marketGoPitchBtn">Manage lineup &rarr;</button>
    `;
    document.getElementById("marketGoPitchBtn").onclick = () => switchPage("pitch");
  } else {
    strip.classList.add("hidden");
  }

  const q = document.getElementById("searchInput").value.trim().toLowerCase();
  document.getElementById("clearSearchBtn").classList.toggle("hidden", !q);

  const lBox = document.getElementById("leagueFilters");
  lBox.innerHTML = `<button type="button" class="chip-btn ${selectedLeagueFilter === "all" ? "active" : ""}" data-lid="all">All leagues</button>`
    + appState.leagues.map(l =>
      `<button type="button" class="chip-btn ${String(selectedLeagueFilter) === String(l.id) ? "active" : ""}" data-lid="${l.id}">${escHtml(l.name)}</button>`
    ).join("");
  lBox.querySelectorAll("button").forEach(btn => {
    btn.onclick = () => { selectedLeagueFilter = btn.dataset.lid; renderMarket(); };
  });

  const pBox = document.getElementById("positionFilters");
  pBox.innerHTML = ["all", "FWD", "MID", "DEF", "GK"].map(pos =>
    `<button type="button" class="chip-btn ${selectedPosFilter === pos ? "active" : ""}" data-pos="${pos}">${pos === "all" ? "All positions" : pos}</button>`
  ).join("");
  pBox.querySelectorAll("button").forEach(btn => {
    btn.onclick = () => { selectedPosFilter = btn.dataset.pos; renderMarket(); };
  });

  let list = allFb.filter(f => {
    if (selectedLeagueFilter !== "all" && String(f.leagueId) !== String(selectedLeagueFilter)) return false;
    if (selectedPosFilter !== "all" && guessPosition(f.name) !== selectedPosFilter) return false;
    if (q && !f.name.toLowerCase().includes(q) && !f.teamName.toLowerCase().includes(q) && !f.leagueName.toLowerCase().includes(q)) return false;
    return true;
  });

  const sortBy = document.getElementById("sortSelect").value;
  if (sortBy === "price-desc") list.sort((a, b) => b.price - a.price);
  else if (sortBy === "price-asc") list.sort((a, b) => a.price - b.price);
  else if (sortBy === "pts-desc") list.sort((a, b) => b.points - a.points);
  else if (sortBy === "name-asc") list.sort((a, b) => a.name.localeCompare(b.name));

  document.getElementById("marketMetaRow").innerHTML = `
    <span>Showing <strong style="color:var(--ink)">${list.length}</strong> of ${allFb.length} footballers</span>
    <span class="hide-mobile">Select a player to view profile</span>
  `;

  const ownedSet = new Set(me ? me.teamIds : []);
  const wrap = document.getElementById("marketContent");
  if (list.length === 0) {
    wrap.innerHTML = `
      <div class="surface-box" style="text-align:center;padding:40px 20px">
        <h3>No matching footballers</h3>
        <p class="body-muted" style="margin:6px 0 16px">Adjust your search or filters to see available players.</p>
        <button type="button" class="btn btn-outline btn-sm" id="resetMarketFiltersBtn">Reset filters</button>
      </div>`;
    document.getElementById("resetMarketFiltersBtn").onclick = () => {
      selectedLeagueFilter = "all"; selectedPosFilter = "all";
      document.getElementById("searchInput").value = "";
      renderMarket();
    };
    return;
  }

  if (marketViewMode === "list") {
    wrap.innerHTML = `
      <div class="surface-box table-card">
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Player</th>
                <th>Pos</th>
                <th>Club</th>
                <th>Points</th>
                <th>Value</th>
                <th class="right">Action</th>
              </tr>
            </thead>
            <tbody>
              ${list.map(f => {
                const isOwned = ownedSet.has(f.id);
                const pos = guessPosition(f.name);
                let act = `<button type="button" class="btn btn-outline btn-sm sign-in-trigger">Sign in</button>`;
                if (me) {
                  act = isOwned
                    ? `<span class="squad-pill">In squad</span>`
                    : `<button type="button" class="btn btn-ink btn-sm buy-btn" data-fid="${f.id}" ${appState.ended || me.budget < f.price ? "disabled" : ""}>${me.budget < f.price ? "Over budget" : "Sign"}</button>`;
                }
                return `
                  <tr data-inspect-fid="${f.id}" style="cursor:pointer">
                    <td style="font-family:var(--font-mono);color:var(--muted)">${pad2(f.id)}</td>
                    <td><div style="display:flex;align-items:center;gap:10px">${playerThumbHtml(f, true)}<strong>${escHtml(f.name)}</strong></div></td>
                    <td><span class="pos-tag-flat">${pos}</span></td>
                    <td style="color:var(--muted)">${escHtml(f.teamName)} &middot; ${escHtml(f.leagueName)}</td>
                    <td style="font-family:var(--font-mono);font-weight:600">${f.points} pts</td>
                    <td style="font-family:var(--font-mono);font-weight:600;color:var(--forest)">$${fmt(f.price)}</td>
                    <td class="right">${act}</td>
                  </tr>`;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>`;
  } else {
    wrap.innerHTML = `<div class="player-cards-grid">${list.map((f, idx) => {
      const isOwned = ownedSet.has(f.id);
      const pos = guessPosition(f.name);
      const club = clubStyle(f.teamId);

      let act = `<button type="button" class="btn btn-outline btn-sm sign-in-trigger">Sign in</button>`;
      if (me) {
        act = isOwned
          ? `<span class="squad-pill">In squad</span>`
          : `<button type="button" class="btn btn-ink btn-sm buy-btn" data-fid="${f.id}" ${appState.ended || me.budget < f.price ? "disabled" : ""}>${me.budget < f.price ? "Over budget" : "Sign"}</button>`;
      }

      const photo = playerPhotoUrl(f.name);
      return `
        <article class="player-card ${isOwned ? "is-owned" : ""}" style="--i:${idx}" data-inspect-fid="${f.id}">
          <div class="card-club-stripe" style="background:${club.hex}"></div>
          <div class="card-plate">
            ${photo
              ? `<img class="card-photo" src="${photo}" alt="${escHtml(f.name)}" loading="lazy" /><div class="card-photo-scrim" aria-hidden="true"></div>`
              : `<div class="card-plate-fallback">${pad2(f.id)}</div>`}
            <div class="plate-overlay-top">
              <span class="photo-pill">${pos}</span>
              <span class="photo-pts-badge">${f.points} PTS</span>
            </div>
            <div class="plate-overlay-bottom">
              <span class="club-monogram-badge">
                <span class="club-swatch" style="background:${club.hex}"></span>
                <span>${escHtml(clubCode(f.teamName))}</span>
              </span>
            </div>
          </div>
          <div class="card-body">
            <div>
              <div class="card-name">${escHtml(f.name)}</div>
              <div class="card-club-sub">${escHtml(f.teamName)} &middot; ${escHtml(f.leagueName)}</div>
            </div>
            <div class="card-foot">
              <div class="card-price">
                <small>VALUE</small>
                <strong>$${fmt(f.price)}</strong>
              </div>
              ${act}
            </div>
          </div>
        </article>`;
    }).join("")}</div>`;
  }

  wrap.querySelectorAll("[data-inspect-fid]").forEach(el => {
    el.onclick = (e) => {
      if (e.target.closest("button")) return;
      openPlayerDrawer(Number(el.dataset.inspectFid));
    };
  });
  wrap.querySelectorAll(".buy-btn").forEach(btn => {
    btn.onclick = async (e) => {
      e.stopPropagation();
      const res = await apiPost("/api/player/buy", { playerId: me.id, footballerId: btn.dataset.fid });
      toast(res.message, !res.ok);
      await refreshState();
    };
  });
  wrap.querySelectorAll(".sign-in-trigger").forEach(btn => {
    btn.onclick = (e) => { e.stopPropagation(); openAuthModal("login"); };
  });
}

/* ---------- RIGHT-SIDE PLAYER PROFILE DRAWER ---------- */
function openPlayerDrawer(fid) {
  const allFb = getAllFootballers();
  const f = allFb.find(x => x.id === fid);
  if (!f) return;

  const me = getCurrentPlayer();
  const isOwned = Boolean(me && me.teamIds.includes(f.id));
  const pos = guessPosition(f.name);
  const club = clubStyle(f.teamId);
  const maxPrice = Math.max(1, ...allFb.map(x => x.price));
  const maxPts = Math.max(10, ...allFb.map(x => x.points));
  const valPct = Math.round((f.price / maxPrice) * 100);
  const ptsPct = Math.min(100, Math.round((f.points / maxPts) * 100));

  let actionHtml = `<button type="button" class="btn btn-ink full-w" id="drawerSignInBtn">Sign in to transfer ${escHtml(f.name)}</button>`;
  if (me) {
    if (isOwned) {
      actionHtml = `
        <div class="btn-row-2">
          <button type="button" class="btn btn-outline full-w" id="drawerSwapBtn" ${appState.ended ? "disabled" : ""}>Market swap</button>
          <button type="button" class="btn btn-danger full-w" id="drawerSellBtn" ${appState.ended ? "disabled" : ""}>Sell (+$${fmt(f.price)})</button>
        </div>`;
    } else {
      const cantAfford = me.budget < f.price;
      actionHtml = `
        <button type="button" class="btn btn-ink full-w" id="drawerBuyBtn" ${appState.ended || cantAfford ? "disabled" : ""}>
          ${cantAfford ? `Over budget by $${fmt(f.price - me.budget)}` : `Sign ${escHtml(f.name)} for $${fmt(f.price)}`}
        </button>`;
    }
  }

  const photo = playerPhotoUrl(f.name);
  document.getElementById("playerModalBody").innerHTML = `
    <div class="dialog-top">
      <span class="mono-label">PLAYER PROFILE &mdash; #${pad2(f.id)}</span>
      <button type="button" class="close-btn" data-close="playerModal" aria-label="Close">&times;</button>
    </div>
    <div class="drawer-scroll-body">
      <div class="dossier-banner">
        <div class="card-club-stripe" style="background:${club.hex}"></div>
        <div class="dossier-photo-head">
          ${photo
            ? `<img src="${photo}" alt="${escHtml(f.name)}" /><div class="dossier-photo-scrim" aria-hidden="true"></div>`
            : `<div class="card-plate-fallback">${pad2(f.id)}</div>`}
          <div class="dossier-photo-caption">
            <span class="photo-pill" style="margin-bottom:7px;display:inline-block">${pos}</span>
            <h2 id="playerModalTitle">${escHtml(f.name)}</h2>
            <p>${escHtml(f.teamName)} &middot; ${escHtml(f.leagueName)}</p>
          </div>
        </div>
        <div class="dossier-metrics">
          <div class="dossier-metric"><small>Market Value</small><strong class="forest-text">$${fmt(f.price)}</strong></div>
          <div class="dossier-metric"><small>Season Points</small><strong>${f.points} pts</strong></div>
        </div>
      </div>

      <div class="meter-list">
        <div class="meter-row">
          <small><span>Valuation relative to market peak</span><strong>${valPct}%</strong></small>
          <div class="meter-track"><div class="meter-fill" style="width:${valPct}%"></div></div>
        </div>
        <div class="meter-row">
          <small><span>Season scoring output</span><strong>${f.points} pts</strong></small>
          <div class="meter-track"><div class="meter-fill" style="width:${ptsPct}%"></div></div>
        </div>
      </div>

      ${actionHtml}
    </div>
  `;

  document.getElementById("playerModalBody").querySelector("[data-close='playerModal']").onclick = () => closeModal("playerModal");
  document.getElementById("drawerSignInBtn")?.addEventListener("click", () => { closeModal("playerModal"); openAuthModal("login"); });
  document.getElementById("drawerBuyBtn")?.addEventListener("click", async () => {
    const res = await apiPost("/api/player/buy", { playerId: me.id, footballerId: f.id });
    toast(res.message, !res.ok);
    closeModal("playerModal");
    await refreshState();
  });
  document.getElementById("drawerSellBtn")?.addEventListener("click", async () => {
    const res = await apiPost("/api/player/sell", { playerId: me.id, footballerId: f.id });
    toast(res.message, !res.ok);
    closeModal("playerModal");
    await refreshState();
  });
  document.getElementById("drawerSwapBtn")?.addEventListener("click", () => {
    closeModal("playerModal");
    openReplaceModal(f.id);
  });

  openOverlay("playerModal");
}

/* ---------- PAGE 3: LINEUP (PHOTOGRAPHIC TURF PITCH + PES FREE PLAN) ---------- */
function executeMove(me, plan, source, target, allFb) {
  if (!source || !target) return;
  const layout = getActiveLayout(plan);
  const roleAt = (i) => layout[i]?.role || "SLOT";
  const nameOf = (fid) => { const f = allFb.find(x => x.id === fid); return f ? f.name : "Player"; };

  if (source.type === "slot" && target.type === "slot") {
    if (source.index === target.index) return;
    const a = plan.slots[source.index], b = plan.slots[target.index];
    plan.slots[source.index] = b; plan.slots[target.index] = a;
    if (a !== null && b !== null) toast(`Swapped ${nameOf(a)} (${roleAt(target.index)}) and ${nameOf(b)} (${roleAt(source.index)})`);
    else if (a !== null) toast(`Moved ${nameOf(a)} to ${roleAt(target.index)}`);
  } else if (source.type === "bench" && target.type === "slot") {
    const prev = plan.slots[target.index];
    plan.slots[target.index] = source.fid;
    toast(prev !== null ? `Substituted ${nameOf(source.fid)} for ${nameOf(prev)}` : `Placed ${nameOf(source.fid)} at ${roleAt(target.index)}`);
  } else if (source.type === "slot" && target.type === "bench") {
    const prev = plan.slots[source.index];
    if (target.fid) {
      plan.slots[source.index] = target.fid;
      toast(`Substituted ${nameOf(target.fid)} for ${nameOf(prev)}`);
    } else if (prev !== null) {
      plan.slots[source.index] = null;
      toast(`Moved ${nameOf(prev)} to bench`);
    }
  }
  savePlans();
  selectedMove = null; dragSource = null;
  renderPitchView();
}

function updateRoleLimitZoneEl(zoneEl, labelEl, role, atLimit = false) {
  if (!zoneEl || !labelEl) return;
  if (!role) {
    zoneEl.classList.add("hidden");
    zoneEl.classList.remove("at-limit");
    return;
  }
  const meta = getRoleMeta(role);
  const lim = meta.limits;
  const isBand = meta.group !== "GK";
  if (isBand) {
    zoneEl.style.left = "";
    zoneEl.style.width = "";
  } else {
    zoneEl.style.left = `${lim.minX}%`;
    zoneEl.style.width = `${lim.maxX - lim.minX}%`;
  }
  zoneEl.style.top = `${lim.minY}%`;
  zoneEl.style.height = `${lim.maxY - lim.minY}%`;
  zoneEl.className = `role-limit-zone${isBand ? " horizontal-band" : ""} group-${meta.group.toLowerCase()}${atLimit ? " at-limit" : ""}`;
  labelEl.textContent = atLimit ? `${lim.label} LIMIT` : `${lim.label} LINE`;
}

function togglePlanDropdown(forceOpen) {
  const menu = document.getElementById("planDropdownMenu");
  const trigger = document.getElementById("planDropdownBtn");
  if (!menu || !trigger) return;
  const currentlyOpen = !menu.classList.contains("hidden") && menu.classList.contains("is-open");
  const shouldOpen = typeof forceOpen === "boolean" ? forceOpen : !currentlyOpen;

  clearTimeout(menu._closeTimer);
  if (menu._openRaf) { cancelAnimationFrame(menu._openRaf); menu._openRaf = null; }

  trigger.setAttribute("aria-expanded", String(shouldOpen));
  if (shouldOpen) {
    menu.classList.remove("hidden");
    void menu.offsetHeight;
    menu._openRaf = requestAnimationFrame(() => {
      menu._openRaf = null;
      menu.classList.add("is-open");
    });
  } else if (!menu.classList.contains("hidden")) {
    menu.classList.remove("is-open");
    menu._closeTimer = setTimeout(() => {
      menu._closeTimer = null;
      if (!menu.classList.contains("is-open")) menu.classList.add("hidden");
    }, 180);
  }
}

function setPitchFloatingDock(html) {
  const dock = document.getElementById("pitchFloatingDock");
  if (!dock) return;
  if (dock._raf) { cancelAnimationFrame(dock._raf); dock._raf = null; }
  if (!html || activePage !== "pitch") {
    dock.classList.remove("is-open");
    dock.classList.add("hidden");
    dock.innerHTML = "";
    return;
  }
  const wasOpen = !dock.classList.contains("hidden") && dock.classList.contains("is-open");
  dock.innerHTML = html;
  if (!wasOpen) {
    dock.classList.remove("hidden");
    void dock.offsetHeight;
    dock._raf = requestAnimationFrame(() => {
      dock._raf = null;
      dock.classList.add("is-open");
    });
  }
}

function renderPitchView() {
  const me = getCurrentPlayer();
  const actionsEl = document.getElementById("pitchHeaderActions");
  const contentEl = document.getElementById("pitchViewContent");

  if (!me) {
    setPitchFloatingDock("");
    actionsEl.innerHTML = "";
    contentEl.innerHTML = `
      <div class="surface-box" style="max-width:520px;margin:28px auto;text-align:center;padding:42px 26px">
        <span class="mono-pill">Manager required</span>
        <h2 style="margin-top:12px">Sign in to manage your lineup</h2>
        <p class="body-muted" style="margin:8px 0 22px">Register with a $220,000 budget or sign in to choose your game plan and arrange your starting eleven on the pitch.</p>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
          <button type="button" class="btn btn-ink" id="pitchLoginBtn">Sign in</button>
          <button type="button" class="btn btn-outline" id="pitchRegBtn">Create account</button>
        </div>
      </div>`;
    document.getElementById("pitchLoginBtn").onclick = () => openAuthModal("login");
    document.getElementById("pitchRegBtn").onclick = () => openAuthModal("register");
    return;
  }

  actionsEl.innerHTML = `
    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
      <span class="mono-pill ${me.teamIds.length >= SQUAD_SIZE ? "forest" : ""}">${me.teamIds.length >= SQUAD_SIZE ? "Qualified XI" : `Need ${SQUAD_SIZE - me.teamIds.length} more`}</span>
      <button type="button" class="btn btn-ink btn-sm" id="pitchBuyMoreBtn">+ Sign players</button>
    </div>`;
  document.getElementById("pitchBuyMoreBtn").onclick = () => switchPage("market");

  const allFb = getAllFootballers();
  const myFb = me.teamIds.map(id => allFb.find(f => f.id === id)).filter(Boolean);
  const squadVal = myFb.reduce((s, f) => s + f.price, 0);
  const plan = getSyncedPlan(me, allFb);
  const isFree = plan.formation === "free";
  if (!isFree) selectedFreeSlot = null;
  if (selectedFreeSlot !== null && (selectedFreeSlot < 0 || selectedFreeSlot >= SQUAD_SIZE)) {
    selectedFreeSlot = null;
  }

  const layout = getActiveLayout(plan);
  const dynamicShape = computeDynamicShape(layout);
  const onPitchIds = new Set(plan.slots.filter(id => id !== null));
  const benchFb = myFb.filter(f => !onPitchIds.has(f.id));
  const getPosLabel = (fid) => { const idx = plan.slots.indexOf(fid); return idx !== -1 ? layout[idx].role : "BENCH"; };
  const getPosGroupClass = (fid) => {
    const idx = plan.slots.indexOf(fid);
    return idx !== -1 ? `role-${getRoleMeta(layout[idx].role).group.toLowerCase()}` : "";
  };

  // Constant-height hint above pitch in Free Plan (never replaced, so pitch never shifts!)
  const hintHtml = isFree ? `
    <div class="free-plan-hint">
      <span class="mono-pill forest">Free Plan</span>
      <span>Hold a player to drag across their line (left-right freely, limited up-down), or tap for controls.</span>
    </div>` : "";

  // Interactive controls render in the viewport-fixed floating bottom dock (0px pitch shift!)
  let dockHtml = "";
  if (selectedMove) {
    const movingId = selectedMove.type === "slot" ? plan.slots[selectedMove.index] : selectedMove.fid;
    const movingFb = allFb.find(f => f.id === movingId);
    if (movingFb) {
      dockHtml = `
        <div class="move-notice">
          <span>Swapping <strong>${escHtml(movingFb.name)}</strong> &mdash; tap any slot or bench.</span>
          <button type="button" class="btn btn-outline btn-sm" id="cancelMoveBtn">Cancel</button>
        </div>`;
    } else selectedMove = null;
  } else if (isFree && selectedFreeSlot !== null) {
    const slotMeta = layout[selectedFreeSlot];
    const roleMeta = getRoleMeta(slotMeta.role);
    const fid = plan.slots[selectedFreeSlot];
    const slotPlayer = fid !== null ? allFb.find(x => x.id === fid) : null;
    const isGkSlot = selectedFreeSlot === SQUAD_SIZE - 1;
    dockHtml = `
      <div class="free-inspector-bar">
        <div class="free-inspector-top">
          <div class="free-inspector-id">
            <span class="role-badge role-${roleMeta.group.toLowerCase()}">${roleMeta.code}</span>
            <div>
              <strong>${slotPlayer ? escHtml(slotPlayer.name) : `Open ${roleMeta.code} slot`}</strong>
              <span class="free-inspector-sub">${escHtml(roleMeta.name)}</span>
            </div>
          </div>
          <div class="free-inspector-actions">
            ${slotPlayer ? `<button type="button" class="btn btn-outline btn-sm" id="freeSwapSlotBtn">Swap</button>` : `<button type="button" class="btn btn-outline btn-sm" id="freeSignSlotBtn">Sign</button>`}
            ${slotPlayer ? `<button type="button" class="btn btn-outline btn-sm" id="freeBenchSlotBtn">Bench</button>` : ""}
            <button type="button" class="close-btn sm" id="freeDoneSlotBtn" aria-label="Close controls">&times;</button>
          </div>
        </div>
        ${isGkSlot
          ? `<p class="free-gk-note">Goalkeeper is restricted to the goal box. Hold to adjust inside the gold zone.</p>`
          : `<div class="free-role-groups">
              ${OUTFIELD_ROLE_GROUPS.map(g => `
                <div class="free-role-group">
                  <span class="free-role-group-label group-${g.group.toLowerCase()}">${g.label}</span>
                  <div class="free-role-pills">
                    ${g.roles.map(r => `
                      <button type="button" class="role-pick-btn group-${g.group.toLowerCase()} ${slotMeta.role === r ? "active" : ""}" data-set-role="${r}" title="${escHtml(PES_ROLES[r].name)}">${r}</button>
                    `).join("")}
                  </div>
                </div>
              `).join("")}
            </div>`}
      </div>`;
  }

  const renderSlot = (slotDef, idx) => {
    const fid = plan.slots[idx];
    const f = fid !== null ? allFb.find(x => x.id === fid) : null;
    const roleMeta = getRoleMeta(slotDef.role);
    const roleClass = `role-${roleMeta.group.toLowerCase()}`;
    const isMoveSelected = selectedMove && selectedMove.type === "slot" && selectedMove.index === idx;
    const isFreeSelected = isFree && selectedFreeSlot === idx && !selectedMove;
    const posStyle = `left:${slotDef.x}%;top:${slotDef.y}%`;

    if (!f) {
      return `
        <div class="pitch-token empty-slot ${isFreeSelected ? "free-selected" : ""}" style="${posStyle}" draggable="false" data-slot-idx="${idx}" data-role="${slotDef.role}">
          <div class="token-disc empty">
            <span>${selectedMove ? "↓" : "+"}</span>
            <span class="token-pos-pill ${roleClass}">${slotDef.role}</span>
          </div>
          <div class="token-label">
            <div class="token-name">${selectedMove ? `Place ${slotDef.role}` : `Open ${slotDef.role}`}</div>
            <div class="token-sub">${isFree ? "Hold / Tap" : (selectedMove ? "Tap to move" : "Sign or drop")}</div>
          </div>
        </div>`;
    }

    const club = clubStyle(f.teamId);
    const photo = playerPhotoUrl(f.name);
    return `
      <div class="pitch-token filled-slot ${isMoveSelected ? "selected" : ""} ${isFreeSelected ? "free-selected" : ""}" style="${posStyle}" draggable="${isFree ? "false" : "true"}" data-slot-idx="${idx}" data-fid="${f.id}" data-role="${slotDef.role}">
        <div class="token-disc" style="background:${club.hex};color:${club.fg};border-color:${club.hex};box-shadow:0 0 0 2px #ffffff, 0 6px 16px rgba(0,0,0,0.42)">
          ${photo ? `<img class="token-photo" src="${photo}" alt="${escHtml(f.name)}" draggable="false" />` : `<span>${f.id}</span>`}
          <span class="token-pos-pill ${roleClass}">${slotDef.role}</span>
        </div>
        <div class="token-label">
          <div class="token-name">${escHtml(f.name)}</div>
          <div class="token-sub">${f.points} pts</div>
        </div>
      </div>`;
  };

  const tokensHtml = layout.map((slotDef, idx) => renderSlot(slotDef, idx)).join("");
  const orderedRoster = [
    ...plan.slots.map((id, i) => ({ id, slotIdx: i })).filter(x => x.id !== null),
    ...benchFb.map(f => ({ id: f.id, slotIdx: -1 }))
  ];
  const activePlanLabel = isFree ? "Free Plan" : (FORMATIONS[plan.formation]?.label || FORMATIONS[DEFAULT_FORMATION].label);

  contentEl.innerHTML = `
    <div class="kpi-quad">
      <div class="kpi-quad-cell"><small>Budget Left</small><strong class="forest-text">$${fmt(me.budget)}</strong></div>
      <div class="kpi-quad-cell"><small>Squad Value</small><strong>$${fmt(squadVal)}</strong></div>
      <div class="kpi-quad-cell"><small>Season Points</small><strong>${me.points} pts</strong></div>
      <div class="kpi-quad-cell"><small>On Pitch</small><strong>${onPitchIds.size} / ${SQUAD_SIZE}</strong></div>
    </div>

    <div class="formation-toolbar">
      <span class="mono-label toolbar-label">GAME PLAN</span>
      <div class="plan-dropdown" id="planDropdown">
        <button type="button" class="plan-trigger" id="planDropdownBtn" aria-haspopup="listbox" aria-expanded="false" aria-label="Select tactical game plan">
          <span class="plan-trigger-text">${escHtml(activePlanLabel)}</span>
          <svg class="plan-chevron" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        <div class="plan-menu hidden" id="planDropdownMenu" role="listbox" aria-label="Game plans">
          <div class="plan-menu-section">Formations</div>
          ${PRESET_FORMATION_KEYS.map(key => {
            const active = plan.formation === key;
            const [code, ...rest] = FORMATIONS[key].label.split(" ");
            return `
              <button type="button" class="plan-option ${active ? "active" : ""}" role="option" aria-selected="${active}" data-plan-key="${key}">
                <span class="plan-opt-main">
                  <span class="plan-opt-code">${escHtml(code)}</span>
                  <span class="plan-opt-name">${escHtml(rest.join(" "))}</span>
                </span>
                ${active ? `<svg class="plan-opt-check" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>` : ""}
              </button>`;
          }).join("")}
          <div class="plan-menu-section">Custom</div>
          <button type="button" class="plan-option plan-option-free ${isFree ? "active" : ""}" role="option" aria-selected="${isFree}" data-plan-key="free">
            <span class="plan-opt-main">
              <span class="plan-opt-free-dot" aria-hidden="true"></span>
              <span class="plan-opt-stack">
                <strong>Free Plan</strong>
                <small>Move players freely within role limits</small>
              </span>
            </span>
            ${isFree ? `<svg class="plan-opt-check" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>` : ""}
          </button>
        </div>
      </div>
      ${isFree
        ? `<span class="mono-pill forest toolbar-shape">FREE &middot; ${dynamicShape}</span>`
        : `<span class="mono-pill toolbar-shape">${plan.formation}</span>`}
      <button type="button" class="btn btn-outline btn-sm toolbar-auto" id="autoArrangeBtn">Auto-arrange</button>
    </div>

    ${hintHtml}

    <div class="pitch-split">
      <div class="pitch-field ${isFree ? "free-mode" : ""}" id="tacticalPitch">
        <div class="field-lines"></div>
        <div class="field-spot"></div>
        <div class="box-top"></div>
        <div class="box-bottom"></div>
        <div id="roleLimitZone" class="role-limit-zone hidden" aria-hidden="true">
          <span id="roleLimitLabel" class="role-limit-label"></span>
        </div>
        ${tokensHtml}
      </div>

      <div class="surface-box roster-panel">
        <div class="section-bar compact">
          <div>
            <span class="mono-label">SQUAD LIST</span>
            <h3>Starters &amp; bench</h3>
          </div>
          <span class="mono-pill">${myFb.length} players</span>
        </div>
        <p class="body-muted" style="font-size:0.82rem">${isFree ? "Drag or tap a squad player to swap onto any custom slot on the pitch." : "Drag or tap any player to change position on the pitch."}</p>
        <div class="roster-list">
          ${orderedRoster.length === 0 ? `<p class="body-muted">No players signed yet.</p>` : orderedRoster.map(item => {
            const f = allFb.find(x => x.id === item.id);
            if (!f) return "";
            const posLbl = getPosLabel(f.id);
            const posCls = getPosGroupClass(f.id);
            const isSel = selectedMove && ((selectedMove.type === "slot" && selectedMove.index === item.slotIdx) || (selectedMove.type === "bench" && selectedMove.fid === f.id));
            return `
              <div class="roster-item ${isSel ? "active" : ""}" draggable="true" data-slot-idx="${item.slotIdx}" data-fid="${f.id}">
                <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1">
                  ${playerThumbHtml(f, true)}
                  <div class="roster-meta">
                    <div class="roster-top-row">
                      <span class="pos-tag-flat ${posCls}">${posLbl}</span>
                      <strong>${escHtml(f.name)}</strong>
                    </div>
                    <div class="body-muted" style="font-size:0.76rem;margin-top:2px">${escHtml(f.teamName)} &middot; ${f.points} pts &middot; $${fmt(f.price)}</div>
                  </div>
                </div>
                <div class="roster-btns">
                  <button type="button" class="btn btn-outline btn-sm swap-btn" data-fid="${f.id}" ${appState.ended ? "disabled" : ""}>Swap</button>
                  <button type="button" class="btn btn-danger btn-sm sell-btn" data-fid="${f.id}" ${appState.ended ? "disabled" : ""}>Sell</button>
                </div>
              </div>`;
          }).join("")}
        </div>
        <div id="benchDropzone" class="drop-bench ${selectedMove && selectedMove.type === "slot" ? "ready" : ""}">
          ${selectedMove && selectedMove.type === "slot" ? "Tap or drop here to move to bench" : "Drop a pitch player here to bench"}
        </div>
      </div>
    </div>`;

  setPitchFloatingDock(dockHtml);

  const pitchEl = document.getElementById("tacticalPitch");
  const zoneEl = document.getElementById("roleLimitZone");
  const labelEl = document.getElementById("roleLimitLabel");
  const dockEl = document.getElementById("pitchFloatingDock");

  if (isFree && selectedFreeSlot !== null && !selectedMove) {
    updateRoleLimitZoneEl(zoneEl, labelEl, layout[selectedFreeSlot].role, false);
  }

  // Custom editorial Game Plan dropdown
  const selectGamePlan = (nextKey) => {
    togglePlanDropdown(false);
    if (!FORMATIONS[nextKey] || plan.formation === nextKey) return;
    if (nextKey === "free") {
      if (plan.formation !== "free") {
        plan.baseFormation = plan.formation;
        if (!plan.freeCustomized) {
          plan.freeLayout = cloneFormationLayout(plan.baseFormation);
        }
      }
      plan.formation = "free";
      selectedMove = null;
      selectedFreeSlot = null;
      savePlans();
      toast("Free Plan active — hold players to drag within role limits or tap to change roles.");
    } else {
      const currentStarters = plan.slots
        .filter(id => id !== null)
        .map(id => allFb.find(f => f.id === id))
        .filter(Boolean);
      plan.formation = nextKey;
      plan.baseFormation = nextKey;
      if (currentStarters.length > 0) {
        plan.slots = smartArrange(currentStarters, FORMATIONS[nextKey].slots);
      }
      selectedMove = null;
      selectedFreeSlot = null;
      savePlans();
      toast(`Game plan set to ${FORMATIONS[nextKey].label}`);
    }
    renderPitchView();
  };

  const planTriggerBtn = document.getElementById("planDropdownBtn");
  const planMenuEl = document.getElementById("planDropdownMenu");
  planTriggerBtn.onclick = (e) => {
    e.stopPropagation();
    togglePlanDropdown();
  };
  planTriggerBtn.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      togglePlanDropdown(true);
      const opts = [...planMenuEl.querySelectorAll(".plan-option")];
      const activeOpt = planMenuEl.querySelector(".plan-option.active") || opts[0];
      activeOpt?.focus();
    }
  });
  planMenuEl.querySelectorAll(".plan-option").forEach((opt, idx, allOpts) => {
    opt.onclick = () => selectGamePlan(opt.dataset.planKey);
    opt.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        allOpts[(idx + 1) % allOpts.length]?.focus();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        allOpts[(idx - 1 + allOpts.length) % allOpts.length]?.focus();
      } else if (e.key === "Escape") {
        e.preventDefault();
        togglePlanDropdown(false);
        planTriggerBtn.focus();
      }
    });
  });

  document.getElementById("autoArrangeBtn").onclick = () => {
    plan.slots = smartArrange(myFb, getActiveLayout(plan));
    savePlans();
    selectedMove = null;
    toast("Starting XI auto-arranged by natural positions.");
    renderPitchView();
  };

  dockEl?.querySelector("#cancelMoveBtn")?.addEventListener("click", () => { selectedMove = null; renderPitchView(); });

  // Free Plan Floating Dock actions
  dockEl?.querySelector("#freeDoneSlotBtn")?.addEventListener("click", () => {
    selectedFreeSlot = null;
    renderPitchView();
  });
  dockEl?.querySelector("#freeSignSlotBtn")?.addEventListener("click", () => switchPage("market"));
  dockEl?.querySelector("#freeSwapSlotBtn")?.addEventListener("click", () => {
    if (selectedFreeSlot !== null && plan.slots[selectedFreeSlot] !== null) {
      selectedMove = { type: "slot", index: selectedFreeSlot };
      renderPitchView();
    }
  });
  dockEl?.querySelector("#freeBenchSlotBtn")?.addEventListener("click", () => {
    if (selectedFreeSlot !== null && plan.slots[selectedFreeSlot] !== null) {
      executeMove(me, plan, { type: "slot", index: selectedFreeSlot }, { type: "bench", fid: null }, allFb);
    }
  });

  dockEl?.querySelectorAll("[data-set-role]").forEach(btn => {
    btn.onclick = () => {
      if (!isFree || selectedFreeSlot === null || selectedFreeSlot === SQUAD_SIZE - 1) return;
      const newRole = btn.dataset.setRole;
      if (!PES_ROLES[newRole] || newRole === "GK") return;
      const slot = plan.freeLayout[selectedFreeSlot];
      if (slot.role === newRole) return;

      const lim = PES_ROLES[newRole].limits;
      const insideNew = slot.x >= lim.minX && slot.x <= lim.maxX && slot.y >= lim.minY && slot.y <= lim.maxY;
      const seedX = insideNew ? slot.x : PES_ROLES[newRole].defaultPos.x;
      const seedY = insideNew ? slot.y : PES_ROLES[newRole].defaultPos.y;
      slot.role = newRole;
      const placed = resolveOverlapInLimits(plan.freeLayout, selectedFreeSlot, seedX, seedY);
      slot.x = placed.x;
      slot.y = placed.y;
      plan.freeCustomized = true;
      savePlans();

      const fid = plan.slots[selectedFreeSlot];
      const f = fid !== null ? allFb.find(x => x.id === fid) : null;
      toast(`${f ? f.name : "Slot"} role set to ${newRole} (${PES_ROLES[newRole].name})`);
      renderPitchView();
    };
  });

  if (isFree) {
    pitchEl.addEventListener("click", (e) => {
      if (e.target.closest(".pitch-token")) return;
      if (selectedFreeSlot !== null) {
        selectedFreeSlot = null;
        renderPitchView();
      }
    });
  }

  contentEl.querySelectorAll(".pitch-token").forEach(el => {
    const idx = Number(el.dataset.slotIdx);
    const hasPlayer = plan.slots[idx] !== null;

    if (isFree) {
      // Prevent browser image/text context menu during long-press on mobile
      el.addEventListener("contextmenu", (e) => e.preventDefault());

      const handleFreeTap = () => {
        if (selectedMove) {
          if (selectedMove.type === "slot" && selectedMove.index === idx) {
            selectedMove = null;
            renderPitchView();
          } else {
            executeMove(me, plan, selectedMove, { type: "slot", index: idx }, allFb);
          }
        } else {
          selectedFreeSlot = selectedFreeSlot === idx ? null : idx;
          renderPitchView();
        }
      };

      const commitFreeDrop = (slotDef, finalX, finalY) => {
        const placed = resolveOverlapInLimits(plan.freeLayout, idx, finalX, finalY);
        slotDef.x = placed.x;
        slotDef.y = placed.y;
        plan.freeCustomized = true;
        if (selectedFreeSlot !== null && selectedFreeSlot !== idx) selectedFreeSlot = null;
        savePlans();
        renderPitchView();
      };

      // Touch devices: require a 280ms long-press before dragging so page scrolling never moves players
      el.addEventListener("touchstart", (e) => {
        if (e.touches.length !== 1) return;
        const touch = e.touches[0];
        const slotDef = plan.freeLayout[idx];
        const origX = slotDef.x;
        const origY = slotDef.y;
        const startClientX = touch.clientX;
        const startClientY = touch.clientY;
        let curClientX = startClientX;
        let curClientY = startClientY;
        let rect = pitchEl.getBoundingClientRect();
        let offsetX = 0;
        let offsetY = 0;
        let curX = origX;
        let curY = origY;
        let dragArmed = false;
        let scrolled = false;

        const armDrag = () => {
          if (scrolled) return;
          rect = pitchEl.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          dragArmed = true;
          const ptrX = ((curClientX - rect.left) / rect.width) * 100;
          const ptrY = ((curClientY - rect.top) / rect.height) * 100;
          offsetX = origX - ptrX;
          offsetY = origY - ptrY;
          el.classList.add("is-repositioning");
          pitchEl.classList.add("is-dragging-free");
          updateRoleLimitZoneEl(zoneEl, labelEl, slotDef.role, false);
          try { navigator.vibrate?.(18); } catch {}
        };

        const longPressTimer = setTimeout(armDrag, 280);

        const cleanup = () => {
          clearTimeout(longPressTimer);
          window.removeEventListener("touchmove", onTouchMove);
          window.removeEventListener("touchend", onTouchEnd);
          window.removeEventListener("touchcancel", onTouchCancel);
          el.classList.remove("is-repositioning");
          pitchEl.classList.remove("is-dragging-free");
        };

        const onTouchMove = (ev) => {
          const t = ev.touches[0];
          if (!t) return;
          curClientX = t.clientX;
          curClientY = t.clientY;

          if (!dragArmed) {
            if (Math.hypot(curClientX - startClientX, curClientY - startClientY) > 8) {
              scrolled = true;
              cleanup();
            }
            return;
          }

          if (ev.cancelable) ev.preventDefault();
          const rawX = ((curClientX - rect.left) / rect.width) * 100 + offsetX;
          const rawY = ((curClientY - rect.top) / rect.height) * 100 + offsetY;
          const clamped = clampToRoleLimits(slotDef.role, rawX, rawY);
          curX = clamped.x;
          curY = clamped.y;
          el.style.left = `${curX}%`;
          el.style.top = `${curY}%`;
          updateRoleLimitZoneEl(zoneEl, labelEl, slotDef.role, clamped.hitLimit);
        };

        const onTouchEnd = (ev) => {
          cleanup();
          if (dragArmed) {
            if (ev.cancelable) ev.preventDefault();
            commitFreeDrop(slotDef, curX, curY);
          } else if (!scrolled) {
            if (ev.cancelable) ev.preventDefault();
            handleFreeTap();
          }
        };

        const onTouchCancel = () => {
          const wasArmed = dragArmed;
          cleanup();
          if (wasArmed) {
            el.style.left = `${origX}%`;
            el.style.top = `${origY}%`;
            updateRoleLimitZoneEl(zoneEl, labelEl, selectedFreeSlot !== null ? layout[selectedFreeSlot].role : null, false);
          }
        };

        window.addEventListener("touchmove", onTouchMove, { passive: false });
        window.addEventListener("touchend", onTouchEnd, { passive: false });
        window.addEventListener("touchcancel", onTouchCancel);
      }, { passive: true });

      // Desktop mouse / pen: direct smooth drag on pointer move
      el.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "touch") return;
        if (e.pointerType === "mouse" && e.button !== 0) return;
        e.preventDefault();
        const rect = pitchEl.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const slotDef = plan.freeLayout[idx];
        const origX = slotDef.x;
        const origY = slotDef.y;
        const startClientX = e.clientX;
        const startClientY = e.clientY;
        const ptrX0 = ((e.clientX - rect.left) / rect.width) * 100;
        const ptrY0 = ((e.clientY - rect.top) / rect.height) * 100;
        const offsetX = origX - ptrX0;
        const offsetY = origY - ptrY0;
        let moved = false;
        let curX = origX;
        let curY = origY;

        try { el.setPointerCapture(e.pointerId); } catch {}

        const onMove = (ev) => {
          const dist = Math.hypot(ev.clientX - startClientX, ev.clientY - startClientY);
          if (!moved && dist < 5) return;
          if (!moved) {
            moved = true;
            el.classList.add("is-repositioning");
            pitchEl.classList.add("is-dragging-free");
          }
          const rawX = ((ev.clientX - rect.left) / rect.width) * 100 + offsetX;
          const rawY = ((ev.clientY - rect.top) / rect.height) * 100 + offsetY;
          const clamped = clampToRoleLimits(slotDef.role, rawX, rawY);
          curX = clamped.x;
          curY = clamped.y;
          el.style.left = `${curX}%`;
          el.style.top = `${curY}%`;
          updateRoleLimitZoneEl(zoneEl, labelEl, slotDef.role, clamped.hitLimit);
        };

        const finish = () => {
          el.removeEventListener("pointermove", onMove);
          el.removeEventListener("pointerup", onUp);
          el.removeEventListener("pointercancel", onCancel);
          el.classList.remove("is-repositioning");
          pitchEl.classList.remove("is-dragging-free");
          try { if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId); } catch {}
        };

        const onUp = () => {
          finish();
          if (moved) commitFreeDrop(slotDef, curX, curY);
          else handleFreeTap();
        };

        const onCancel = () => {
          finish();
          el.style.left = `${origX}%`;
          el.style.top = `${origY}%`;
          updateRoleLimitZoneEl(zoneEl, labelEl, selectedFreeSlot !== null ? layout[selectedFreeSlot].role : null, false);
        };

        el.addEventListener("pointermove", onMove);
        el.addEventListener("pointerup", onUp);
        el.addEventListener("pointercancel", onCancel);
      });
    } else {
      el.onclick = () => {
        if (selectedMove) {
          if (selectedMove.type === "slot" && selectedMove.index === idx) { selectedMove = null; renderPitchView(); }
          else executeMove(me, plan, selectedMove, { type: "slot", index: idx }, allFb);
        } else if (hasPlayer) { selectedMove = { type: "slot", index: idx }; renderPitchView(); }
        else switchPage("market");
      };
      if (hasPlayer) {
        el.addEventListener("dragstart", (e) => { dragSource = { type: "slot", index: idx }; el.classList.add("dragging"); e.dataTransfer.setData("text/plain", String(idx)); });
        el.addEventListener("dragend", () => { el.classList.remove("dragging"); dragSource = null; });
      }
    }

    // Drop target works in BOTH preset formations and Free Plan (for dragging from Starters & Bench)
    el.addEventListener("dragover", (e) => { e.preventDefault(); el.classList.add("drag-over"); });
    el.addEventListener("dragleave", () => el.classList.remove("drag-over"));
    el.addEventListener("drop", (e) => { e.preventDefault(); el.classList.remove("drag-over"); if (dragSource) executeMove(me, plan, dragSource, { type: "slot", index: idx }, allFb); });
  });

  contentEl.querySelectorAll(".roster-item").forEach(row => {
    const slotIdx = Number(row.dataset.slotIdx);
    const fid = Number(row.dataset.fid);
    const itemRef = slotIdx !== -1 ? { type: "slot", index: slotIdx } : { type: "bench", fid };
    row.onclick = () => {
      if (selectedMove) {
        const same = (selectedMove.type === "slot" && itemRef.type === "slot" && selectedMove.index === itemRef.index)
          || (selectedMove.type === "bench" && itemRef.type === "bench" && selectedMove.fid === itemRef.fid);
        if (same) { selectedMove = null; renderPitchView(); }
        else executeMove(me, plan, selectedMove, itemRef, allFb);
      } else { selectedMove = itemRef; renderPitchView(); }
    };
    row.addEventListener("dragstart", (e) => { dragSource = itemRef; e.dataTransfer.setData("text/plain", String(fid)); });
    row.addEventListener("dragend", () => { dragSource = null; });
    row.addEventListener("dragover", (e) => { e.preventDefault(); row.classList.add("drag-over"); });
    row.addEventListener("dragleave", () => row.classList.remove("drag-over"));
    row.addEventListener("drop", (e) => { e.preventDefault(); row.classList.remove("drag-over"); if (dragSource) executeMove(me, plan, dragSource, itemRef, allFb); });
  });

  const benchZone = document.getElementById("benchDropzone");
  benchZone.onclick = () => { if (selectedMove && selectedMove.type === "slot") executeMove(me, plan, selectedMove, { type: "bench", fid: null }, allFb); };
  benchZone.addEventListener("dragover", (e) => { e.preventDefault(); benchZone.classList.add("drag-over"); });
  benchZone.addEventListener("dragleave", () => benchZone.classList.remove("drag-over"));
  benchZone.addEventListener("drop", (e) => { e.preventDefault(); benchZone.classList.remove("drag-over"); if (dragSource && dragSource.type === "slot") executeMove(me, plan, dragSource, { type: "bench", fid: null }, allFb); });

  contentEl.querySelectorAll(".sell-btn").forEach(btn => {
    btn.onclick = async (e) => {
      e.stopPropagation();
      const res = await apiPost("/api/player/sell", { playerId: me.id, footballerId: btn.dataset.fid });
      toast(res.message, !res.ok);
      await refreshState();
    };
  });
  contentEl.querySelectorAll(".swap-btn").forEach(btn => {
    btn.onclick = (e) => { e.stopPropagation(); openReplaceModal(Number(btn.dataset.fid)); };
  });
}

/* ---------- SWAP MODAL ---------- */
function renderSwapOptionsList() {
  if (!currentSwapContext) return;
  const { me, oldF, candidates } = currentSwapContext;
  const q = document.getElementById("swapSearchInput").value.trim().toLowerCase();
  document.getElementById("swapClearBtn")?.classList.toggle("hidden", !q);
  const filtered = candidates.filter(f => !q || f.name.toLowerCase().includes(q) || f.teamName.toLowerCase().includes(q));
  const avail = me.budget + oldF.price;
  const list = document.getElementById("replaceOptions");

  list.innerHTML = filtered.map(f => {
    const canAfford = avail >= f.price;
    const net = oldF.price - f.price;
    const netTxt = net === 0 ? "Even" : (net > 0 ? `+$${fmt(net)} back` : `-$${fmt(Math.abs(net))}`);
    return `
      <div class="swap-row">
        <div style="display:flex;align-items:center;gap:10px;min-width:0">
          ${playerThumbHtml(f, true)}
          <div style="min-width:0">
            <div style="font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escHtml(f.name)}</div>
            <div class="body-muted" style="font-size:0.76rem">${escHtml(f.teamName)} &middot; ${f.points} pts &middot; $${fmt(f.price)} (${netTxt})</div>
          </div>
        </div>
        <button type="button" class="btn btn-ink btn-sm do-swap-btn" data-newid="${f.id}" ${canAfford ? "" : "disabled"}>
          ${canAfford ? "Swap in" : "Over budget"}
        </button>
      </div>`;
  }).join("") || `<p class="body-muted" style="padding:8px 0">No replacements found.</p>`;

  list.querySelectorAll(".do-swap-btn").forEach(btn => {
    btn.onclick = async () => {
      const res = await apiPost("/api/player/replace", { playerId: me.id, oldId: oldF.id, newId: btn.dataset.newid });
      toast(res.message, !res.ok);
      closeModal("replaceModal");
      await refreshState();
    };
  });
}

function openReplaceModal(oldId) {
  const me = getCurrentPlayer();
  const allFb = getAllFootballers();
  const oldF = allFb.find(f => f.id === oldId);
  if (!me || !oldF) return;
  const ownedSet = new Set(me.teamIds);
  currentSwapContext = { me, oldF, candidates: allFb.filter(f => !ownedSet.has(f.id)) };
  document.getElementById("replaceSummary").textContent =
    `Swapping out ${oldF.name} ($${fmt(oldF.price)}). Combined transfer budget: $${fmt(me.budget + oldF.price)}.`;
  document.getElementById("swapSearchInput").value = "";
  renderSwapOptionsList();
  openOverlay("replaceModal");
}

/* ---------- PAGE 4: WHEEL (MATTE EDITORIAL WHEEL) ---------- */
function renderWheelSection() {
  const me = getCurrentPlayer();
  const badge = document.getElementById("spinsBadge");
  const spinBtn = document.getElementById("spinBtn");
  const hubBtn = document.getElementById("wheelHubBtn");

  if (me) {
    badge.textContent = `${me.wheelSpins} ${me.wheelSpins === 1 ? "spin" : "spins"}`;
    const blocked = spinning || appState.ended || me.wheelSpins <= 0;
    spinBtn.disabled = blocked; hubBtn.disabled = blocked;
    spinBtn.textContent = appState.ended ? "Competition ended" : (me.wheelSpins > 0 ? "Spin the wheel" : "No spins left — play a match");
  } else {
    badge.textContent = "Sign in required";
    spinBtn.disabled = false; hubBtn.disabled = false;
    spinBtn.textContent = "Sign in to spin";
  }

  document.getElementById("prizeLegend").innerHTML = appState.wheelPrizes.map((p, i) => `
    <div class="prize-item ${i === lastWonPrizeIdx ? "won" : ""}">
      <span class="prize-dot" style="background:${WHEEL_PALETTE[i % WHEEL_PALETTE.length].bg}"></span>
      <span>${escHtml(p.label)}</span>
    </div>`).join("");

  document.getElementById("spinHistory").innerHTML = spinHistory.length === 0
    ? `<p class="body-muted">No spins recorded this session.</p>`
    : spinHistory.map(h => `<div class="log-item"><strong>${escHtml(h.user)}</strong><span class="${h.isNegative ? "danger-text" : "forest-text"}" style="font-family:var(--font-mono);font-weight:600">${escHtml(h.prize)}</span></div>`).join("");

  drawWheel(wheelRotation);
}

function drawWheel(rotation) {
  const canvas = document.getElementById("wheelCanvas");
  if (!canvas || !appState) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const size = 480;
  if (canvas.width !== size * dpr) { canvas.width = size * dpr; canvas.height = size * dpr; }

  const ctx = canvas.getContext("2d");
  ctx.save(); ctx.scale(dpr, dpr);

  const prizes = appState.wheelPrizes;
  const n = prizes.length;
  const cx = size / 2, cy = size / 2, radius = cx - 18;
  const slice = (Math.PI * 2) / n;

  ctx.clearRect(0, 0, size, size);

  // Outer matte architectural rim
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 14, 0, Math.PI * 2);
  ctx.fillStyle = currentTheme === "dark" ? "#1d2128" : "#111315";
  ctx.fill();

  for (let i = 0; i < n; i++) {
    const start = rotation + i * slice, end = start + slice;
    const sw = WHEEL_PALETTE[i % WHEEL_PALETTE.length];
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, start, end);
    ctx.closePath();
    ctx.fillStyle = sw.bg;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = currentTheme === "dark" ? "#0e1013" : "#f5f4ef";
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(start + slice / 2);
    ctx.textAlign = "right";
    ctx.fillStyle = sw.text;
    ctx.font = "600 14px 'Inter Tight', system-ui, sans-serif";
    ctx.fillText(prizes[i].label, radius - 18, 5);
    ctx.restore();
  }

  // Subtle brass index pins along outer bezel
  for (let i = 0; i < n * 2; i++) {
    const a = (i * Math.PI * 2) / (n * 2);
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * (radius + 7), cy + Math.sin(a) * (radius + 7), 2.5, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 === 0 ? "#d9a441" : "rgba(255,255,255,0.45)";
    ctx.fill();
  }
  ctx.restore();
}

function burstConfetti() {
  const canvas = document.getElementById("confettiCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height;
  const colors = ["#0b6b4a", "#d9a441", "#111315", "#1d4e89", "#e5e3da"];
  const pieces = Array.from({ length: 70 }, () => {
    const a = Math.random() * Math.PI * 2, sp = 2.5 + Math.random() * 6;
    return { x: w / 2, y: h / 2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2.5, size: 4 + Math.random() * 5, color: colors[Math.floor(Math.random() * colors.length)], rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.24, life: 1 };
  });
  function step() {
    ctx.clearRect(0, 0, w, h);
    let alive = false;
    for (const p of pieces) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.14; p.rot += p.vr; p.life -= 0.015;
      if (p.life > 0) {
        alive = true;
        ctx.save(); ctx.globalAlpha = p.life; ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.color; ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.55); ctx.restore();
      }
    }
    if (alive) requestAnimationFrame(step); else ctx.clearRect(0, 0, w, h);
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

  spinning = true; lastWonPrizeIdx = -1;
  document.getElementById("spinBtn").disabled = true;
  document.getElementById("wheelHubBtn").disabled = true;
  document.getElementById("wheelResult").classList.add("hidden");

  const n = appState.wheelPrizes.length, slice = (Math.PI * 2) / n, twoPi = Math.PI * 2;
  const desiredMod = ((-Math.PI / 2 - (res.index + 0.5) * slice) % twoPi + twoPi) % twoPi;
  const currentMod = ((wheelRotation % twoPi) + twoPi) % twoPi;
  let delta = desiredMod - currentMod;
  if (delta < 0) delta += twoPi;
  const startRot = wheelRotation;
  const targetRot = startRot + twoPi * 5 + delta + (Math.random() - 0.5) * slice * 0.35;
  const duration = 4100, t0 = performance.now();
  let lastWedge = Math.floor((wheelRotation + Math.PI / 2) / slice);

  function frame(now) {
    const p = Math.min((now - t0) / duration, 1);
    const ease = 1 - Math.pow(1 - p, 4);
    wheelRotation = startRot + (targetRot - startRot) * ease;
    const curWedge = Math.floor((wheelRotation + Math.PI / 2) / slice);
    if (curWedge !== lastWedge) { lastWedge = curWedge; playTick(); kickPointer(); }
    drawWheel(wheelRotation);
    if (p < 1) requestAnimationFrame(frame);
    else {
      spinning = false; lastWonPrizeIdx = res.index;
      const won = res.budgetChange > 0 || res.pointsChange > 0;
      const isNeg = res.budgetChange < 0 || res.pointsChange < 0;
      const box = document.getElementById("wheelResult");
      box.className = "wheel-result" + (isNeg ? " negative" : "");
      box.textContent = `Result: ${res.prize} — Budget $${fmt(res.player.budget)} · ${res.player.points} pts`;
      spinHistory.unshift({ user: me.username, prize: res.prize, isNegative: isNeg });
      playWinChime(won);
      if (won) burstConfetti();
      toast(`Lucky wheel: ${res.prize}`, isNeg);
      refreshState();
    }
  }
  requestAnimationFrame(frame);
}

/* ---------- PAGE 5: STANDINGS ---------- */
function renderRankings() {
  const rankings = appState.rankings;
  const me = getCurrentPlayer();
  const podium = document.getElementById("podiumGrid");
  const q = (document.getElementById("rankingSearchInput")?.value || "").trim().toLowerCase();

  if (rankings.length === 0) {
    podium.innerHTML = `<div class="surface-box" style="grid-column:1/-1;text-align:center;padding:34px"><p class="body-muted">No qualified managers yet (minimum ${SQUAD_SIZE} footballers required).</p></div>`;
    document.getElementById("rankingsBody").innerHTML = "";
    return;
  }

  podium.innerHTML = rankings.slice(0, 3).map((r, i) => `
    <div class="podium-card pos-${i + 1}">
      <span class="podium-pos">${pad2(r.rank)} / ${appState.ended && i === 0 ? "CHAMPION" : ["FIRST", "SECOND", "THIRD"][i]}</span>
      <div class="podium-name">${escHtml(r.username)}</div>
      <div class="podium-pts">${r.points} pts</div>
      <div class="body-muted" style="font-size:0.82rem">${r.squadSize} players &middot; $${fmt(r.budget)} remaining</div>
    </div>`).join("");

  const maxPts = Math.max(1, ...rankings.map(r => r.points));
  const rows = rankings.filter(r => !q || r.username.toLowerCase().includes(q));
  document.getElementById("rankingsBody").innerHTML = rows.map(r => {
    const isMe = me && me.id === r.id;
    const pct = r.points > 0 ? Math.max(8, Math.round((r.points / maxPts) * 100)) : 0;
    return `
      <tr class="${isMe ? "is-me" : ""}">
        <td style="font-family:var(--font-mono);font-weight:600">${pad2(r.rank)}</td>
        <td><strong>${escHtml(r.username)}</strong>${isMe ? `<span class="you-badge">You</span>` : ""}</td>
        <td>${r.squadSize} players</td>
        <td style="font-family:var(--font-mono)">$${fmt(r.budget)}</td>
        <td class="right">
          <div class="pts-inline">
            <div class="pts-track"><span style="width:${pct}%"></span></div>
            <strong style="font-family:var(--font-mono);min-width:56px">${r.points} pts</strong>
          </div>
        </td>
      </tr>`;
  }).join("") || `<tr><td colspan="5" class="body-muted" style="text-align:center;padding:24px">No managers match "${escHtml(q)}".</td></tr>`;
}

/* ---------- PAGE 6: ADMIN ---------- */
function renderAdmin() {
  const isAdmin = session.role === "admin";
  document.getElementById("adminLoginGate")?.classList.toggle("hidden", isAdmin);
  document.getElementById("adminDashboard").classList.toggle("hidden", !isAdmin);
  document.getElementById("adminHeaderStatus").innerHTML = isAdmin
    ? `<span class="mono-pill forest">Operator active</span>`
    : `<span class="mono-pill">Admin sign-in</span>`;
  if (!isAdmin) return;

  const leagues = appState.leagues, teams = getAllTeams(), fbs = getAllFootballers();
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

  const endBtn = document.getElementById("endCompBtn");
  if (appState.ended) { endBtn.disabled = true; endBtn.textContent = "Competition already finalized"; }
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
  if (!league) {
    document.getElementById("matchGoalsBadge").textContent = "0 goals";
    sb.innerHTML = "";
    box.innerHTML = "";
    return;
  }

  const fbs = [];
  for (const t of league.teams) for (const f of t.footballers) fbs.push(f);
  const totalGoals = fbs.reduce((sum, f) => sum + (matchGoals[f.id] || 0), 0);
  document.getElementById("matchGoalsBadge").textContent = `${totalGoals} ${totalGoals === 1 ? "goal" : "goals"}`;

  sb.innerHTML = league.teams.map(t => {
    const tg = t.footballers.reduce((sum, f) => sum + (matchGoals[f.id] || 0), 0);
    return `<div class="sb-club"><span class="club-swatch" style="background:${clubStyle(t.id).hex}"></span><span>${escHtml(t.name)}</span><span class="sb-num">${tg}</span></div>`;
  }).join("") || `<span class="body-muted">No clubs in league</span>`;

  box.innerHTML = fbs.map(f => {
    const g = matchGoals[f.id] || 0;
    return `
      <div class="scorer-item ${g > 0 ? "scored" : ""}">
        <div style="display:flex;align-items:center;gap:10px;min-width:0">
          ${playerThumbHtml(f, true)}
          <div style="min-width:0">
            <div style="font-weight:700;font-size:0.88rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escHtml(f.name)}</div>
            <div class="body-muted" style="font-size:0.75rem">${escHtml(f.teamName)} &middot; $${fmt(f.price)}</div>
          </div>
        </div>
        <div class="stepper">
          <button type="button" class="step-btn" data-fid="${f.id}" data-delta="-1">&minus;</button>
          <span class="step-val">${g}</span>
          <button type="button" class="step-btn" data-fid="${f.id}" data-delta="1">+</button>
        </div>
      </div>`;
  }).join("") || `<p class="body-muted">No footballers registered in this league.</p>`;

  box.querySelectorAll(".step-btn").forEach(btn => {
    btn.onclick = () => {
      const fid = Number(btn.dataset.fid);
      matchGoals[fid] = Math.max(0, (matchGoals[fid] || 0) + Number(btn.dataset.delta));
      renderMatchScorers();
    };
  });
}

/* ---------- SEARCH PALETTE ---------- */
let cmdActiveIndex = -1;

function setCmdActiveRow(index) {
  const rows = [...document.querySelectorAll("#cmdResults .cmd-row")];
  if (rows.length === 0) { cmdActiveIndex = -1; return; }
  cmdActiveIndex = ((index % rows.length) + rows.length) % rows.length;
  rows.forEach((row, i) => row.classList.toggle("is-active", i === cmdActiveIndex));
  rows[cmdActiveIndex].scrollIntoView({ block: "nearest" });
}

function openCmdModal() {
  document.getElementById("cmdSearchInput").value = "";
  renderCmdResults("");
  openOverlay("cmdModal");
  if (window.innerWidth >= 768) {
    setTimeout(() => document.getElementById("cmdSearchInput").focus(), 40);
  }
}

function renderCmdResults(query) {
  const q = query.trim().toLowerCase();
  document.getElementById("cmdClearBtn")?.classList.toggle("hidden", !q);
  const pages = [
    { key: "home", title: "Overview", sub: "Editorial hub, market index, live standings" },
    { key: "market", title: "Transfer market", sub: "Browse, filter, and sign footballers" },
    { key: "pitch", title: "Tactical lineup", sub: "Arrange formations on the pitch" },
    { key: "wheel", title: "Lucky wheel", sub: "Spin for bonus funds or points" },
    { key: "rankings", title: "Standings", sub: "Championship table & top three" },
    { key: "admin", title: "Admin studio", sub: "Simulate matchdays and manage leagues" }
  ].filter(p => !q || p.title.toLowerCase().includes(q) || p.sub.toLowerCase().includes(q));

  const players = (appState ? getAllFootballers() : [])
    .filter(f => !q || f.name.toLowerCase().includes(q) || f.teamName.toLowerCase().includes(q) || f.leagueName.toLowerCase().includes(q));

  const box = document.getElementById("cmdResults");
  box.scrollTop = 0;
  box.innerHTML = [
    ...players.map(f => `
      <button type="button" class="cmd-row" data-cmd-fid="${f.id}">
        <div style="display:flex;align-items:center;gap:10px">
          ${playerThumbHtml(f, true)}
          <div><strong>${escHtml(f.name)}</strong><div class="body-muted" style="font-size:0.76rem">${escHtml(f.teamName)} &middot; ${escHtml(f.leagueName)}</div></div>
        </div>
        <span style="font-family:var(--font-mono);font-size:0.82rem;color:var(--forest);font-weight:600">$${fmt(f.price)}</span>
      </button>`),
    ...pages.map(p => `
      <button type="button" class="cmd-row" data-cmd-page="${p.key}">
        <div><strong>${p.title}</strong><div class="body-muted" style="font-size:0.76rem">${p.sub}</div></div>
        <span class="mono-pill">Page</span>
      </button>`)
  ].join("") || `<p class="body-muted" style="padding:12px">No matches.</p>`;

  const rows = [...box.querySelectorAll(".cmd-row")];
  cmdActiveIndex = q && rows.length > 0 ? 0 : -1;
  rows.forEach((row, i) => {
    row.classList.toggle("is-active", i === cmdActiveIndex);
    row.onmouseenter = () => {
      cmdActiveIndex = i;
      rows.forEach((r, idx) => r.classList.toggle("is-active", idx === i));
    };
  });

  box.querySelectorAll("[data-cmd-fid]").forEach(btn => {
    btn.onclick = () => { closeModal("cmdModal"); openPlayerDrawer(Number(btn.dataset.cmdFid)); };
  });
  box.querySelectorAll("[data-cmd-page]").forEach(btn => {
    btn.onclick = () => { closeModal("cmdModal"); switchPage(btn.dataset.cmdPage); };
  });
}

/* ---------- ACCESS CREDENTIALS POPOVER (SYNCED WITH LIVE STATE) ---------- */
function renderCredsPopover() {
  const list = document.getElementById("credsList");
  if (!list) return;
  const creds = appState?.credentials || { admin: [], managers: [] };
  const mgrTab = document.querySelector("[data-creds-tab='managers']");
  if (mgrTab) mgrTab.textContent = `Managers (${(creds.managers || []).length})`;

  document.querySelectorAll("[data-creds-tab]").forEach(btn => {
    const active = btn.dataset.credsTab === activeCredsTab;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", String(active));
  });
  const rows = creds[activeCredsTab] || [];
  list.innerHTML = rows.length === 0
    ? `<p class="body-muted" style="padding:14px 16px;font-size:0.82rem">No accounts yet.</p>`
    : rows.map(acc => `
      <button type="button" class="creds-row" data-fill-user="${escHtml(acc.username)}" data-fill-pass="${escHtml(acc.password)}">
        <span class="creds-user">
          <span class="creds-role-dot ${acc.role === "admin" ? "admin" : ""}"></span>
          <strong>${escHtml(acc.username)}</strong>
        </span>
        <span class="creds-pass">${escHtml(acc.password)}</span>
      </button>`).join("");

  list.querySelectorAll(".creds-row").forEach(btn => {
    btn.onclick = () => {
      toggleCredsPopover(false);
      openAuthModal("login");
      document.getElementById("authUsername").value = btn.dataset.fillUser;
      document.getElementById("authPassword").value = btn.dataset.fillPass;
      if (window.innerWidth >= 768) document.getElementById("authSubmitBtn").focus();
    };
  });
}

function toggleCredsPopover(forceOpen) {
  const pop = document.getElementById("credsPopover");
  const trigger = document.getElementById("credsInfoBtn");
  if (!pop || !trigger) return;
  const isCurrentlyOpen = !pop.classList.contains("hidden") && !pop.classList.contains("is-closing");
  const shouldOpen = typeof forceOpen === "boolean" ? forceOpen : !isCurrentlyOpen;

  clearTimeout(pop._closeTimer);
  if (pop._openRaf) { cancelAnimationFrame(pop._openRaf); pop._openRaf = null; }

  trigger.setAttribute("aria-expanded", String(shouldOpen));
  if (shouldOpen) {
    renderCredsPopover();
    pop.classList.remove("is-closing", "hidden");
    void pop.offsetHeight;
    pop._openRaf = requestAnimationFrame(() => {
      pop._openRaf = null;
      if (!pop.classList.contains("hidden") && !pop.classList.contains("is-closing")) {
        pop.classList.add("is-open");
      }
    });
  } else if (!pop.classList.contains("hidden")) {
    pop.classList.remove("is-open");
    pop.classList.add("is-closing");
    pop._closeTimer = setTimeout(() => {
      pop._closeTimer = null;
      if (!pop.classList.contains("is-closing")) return;
      pop.classList.add("hidden");
      pop.classList.remove("is-closing");
    }, 220);
  }
}

/* ---------- ACCOUNT, AUTH & NAVIGATION ---------- */
const OVERLAY_IDS = ["authModal", "replaceModal", "profileModal", "playerModal", "cmdModal"];
const MOBILE_TOP_GAP = 12;
let baseViewportWidth = window.innerWidth;
let baseViewportHeight = Math.round(window.visualViewport ? window.visualViewport.height : window.innerHeight);
let vvKeyboardOpen = false;
let kbdDismissedWhileFocused = false;
let modalFocusTimer = null;
let modalPointerActive = false;
let modalPendingFocusLayer = null;

function isTextEntryField(el) {
  if (!el) return false;
  if (el.tagName === "TEXTAREA") return true;
  if (el.tagName !== "INPUT") return false;
  return !/^(button|submit|reset|checkbox|radio|range|color|file|hidden|image)$/i.test(el.type || "text");
}

function getModalCard(layer) {
  return layer?.querySelector(".dialog-box, .drawer-panel") || null;
}

function syncViewportMetrics() {
  const vv = window.visualViewport;
  const curW = window.innerWidth;
  const curH = Math.round(vv ? vv.height : window.innerHeight);
  const curTop = Math.round(vv ? vv.offsetTop : 0);

  if (curW >= 768) {
    document.documentElement.style.removeProperty("--vvh");
    document.documentElement.style.removeProperty("--vvt");
  }

  if (Math.abs(curW - baseViewportWidth) > 40) {
    baseViewportWidth = curW;
    baseViewportHeight = curH;
    vvKeyboardOpen = false;
    kbdDismissedWhileFocused = false;
  } else {
    if (curH > baseViewportHeight) baseViewportHeight = curH;
    const heightDrop = baseViewportHeight - curH;
    if (heightDrop > 110) {
      vvKeyboardOpen = true;
      kbdDismissedWhileFocused = false;
    } else if (vvKeyboardOpen && heightDrop <= 80) {
      vvKeyboardOpen = false;
      kbdDismissedWhileFocused = true;
    }
  }

  return { width: curW, height: curH, offsetTop: curTop };
}

function isKeyboardActive(layer) {
  if (vvKeyboardOpen) return true;
  if (kbdDismissedWhileFocused) return false;
  const activeEl = document.activeElement;
  return Boolean(layer && activeEl && layer.contains(activeEl) && isTextEntryField(activeEl));
}

function getNaturalCardHeight(card) {
  const container = card.querySelector("#playerModalBody") || card;
  let total = Math.max(0, card.offsetHeight - card.clientHeight);
  for (const child of container.children) {
    const style = window.getComputedStyle(child);
    if (style.display === "none") continue;
    const isScrollable = child.classList.contains("dialog-body")
      || child.classList.contains("cmd-list")
      || child.classList.contains("swap-list")
      || child.classList.contains("drawer-scroll-body");
    if (isScrollable) {
      total += child.scrollHeight + Math.max(0, child.offsetHeight - child.clientHeight);
    } else {
      total += child.offsetHeight;
    }
  }
  return total > 0 ? Math.ceil(total) : card.offsetHeight;
}

function positionMobileModal(layer, immediate = false) {
  if (!layer || layer.classList.contains("hidden") || layer.classList.contains("is-closing")) return;
  const card = getModalCard(layer);
  if (!card) return;

  const vp = syncViewportMetrics();
  if (vp.width >= 768) {
    card.style.removeProperty("--modal-y");
    card.style.removeProperty("--modal-max-h");
    return;
  }

  document.documentElement.style.setProperty("--vvh", `${vp.height}px`);
  document.documentElement.style.setProperty("--vvt", `${vp.offsetTop}px`);

  const kbdOpen = isKeyboardActive(layer);
  const compactViewport = vvKeyboardOpen || vp.height <= 560;
  const maxH = compactViewport
    ? Math.max(180, vp.height - MOBILE_TOP_GAP * 2)
    : Math.min(Math.round(vp.height * 0.84), vp.height - MOBILE_TOP_GAP * 2);

  if (immediate) card.style.transition = "none";
  card.style.setProperty("--modal-max-h", `${maxH}px`);

  const naturalH = getNaturalCardHeight(card);
  const finalCardH = Math.min(naturalH || maxH, maxH);
  const targetY = kbdOpen ? 0 : Math.max(0, Math.round((vp.height - MOBILE_TOP_GAP * 2 - finalCardH) / 2));
  card.style.setProperty("--modal-y", `${targetY}px`);

  if (immediate) {
    void card.offsetHeight;
    card.style.transition = "";
  }
}

function positionAllOpenModals(immediate = false) {
  syncViewportMetrics();
  OVERLAY_IDS.forEach(id => positionMobileModal(document.getElementById(id), immediate));
}

function getActiveOverlay() {
  return OVERLAY_IDS
    .map(id => document.getElementById(id))
    .find(el => el && !el.classList.contains("hidden") && !el.classList.contains("is-closing")) || null;
}

function syncModalScrollLock() {
  const anyOpen = Boolean(getActiveOverlay());
  document.documentElement.classList.toggle("modal-open", anyOpen);
  document.body.classList.toggle("modal-open", anyOpen);
}

function openOverlay(id) {
  const el = document.getElementById(id);
  if (!el) return;
  toggleCredsPopover(false);
  const card = getModalCard(el);
  const wasHidden = el.classList.contains("hidden");
  const wasClosing = el.classList.contains("is-closing");
  const needsEnter = wasHidden || wasClosing || !el.classList.contains("is-open");

  clearTimeout(el._closeTimer);
  el._closeTimer = null;
  if (el._closeEndHandler && card) {
    card.removeEventListener("transitionend", el._closeEndHandler);
    el._closeEndHandler = null;
  }
  if (el._openRaf) {
    cancelAnimationFrame(el._openRaf);
    el._openRaf = null;
  }

  kbdDismissedWhileFocused = false;
  if (wasHidden && document.activeElement && !el.contains(document.activeElement)) {
    el._prevFocus = document.activeElement;
  }
  el.classList.remove("is-closing", "hidden");

  if (wasHidden) {
    el.querySelectorAll(".dialog-body, .cmd-list, .swap-list, .drawer-scroll-body").forEach(sc => { sc.scrollTop = 0; });
    el.classList.remove("is-open");
    positionMobileModal(el, true);
    void el.offsetHeight;
  } else {
    positionMobileModal(el, false);
  }

  if (needsEnter) {
    el._openRaf = requestAnimationFrame(() => {
      el._openRaf = null;
      if (el.classList.contains("hidden") || el.classList.contains("is-closing")) return;
      el.classList.add("is-open");
      syncModalScrollLock();
    });
  }
  syncModalScrollLock();
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (!el || el.classList.contains("hidden") || el.classList.contains("is-closing")) return;

  const card = getModalCard(el);
  if (el._openRaf) {
    cancelAnimationFrame(el._openRaf);
    el._openRaf = null;
  }
  clearTimeout(el._closeTimer);
  if (el._closeEndHandler && card) {
    card.removeEventListener("transitionend", el._closeEndHandler);
    el._closeEndHandler = null;
  }

  const activeEl = document.activeElement;
  if (activeEl && el.contains(activeEl) && typeof activeEl.blur === "function") {
    activeEl.blur();
  }
  clearTimeout(modalFocusTimer);
  if (modalPendingFocusLayer === el) modalPendingFocusLayer = null;

  el.classList.remove("is-open");
  el.classList.add("is-closing");
  syncModalScrollLock();

  const prevFocus = el._prevFocus;
  el._prevFocus = null;

  const finishClose = () => {
    clearTimeout(el._closeTimer);
    el._closeTimer = null;
    if (el._closeEndHandler && card) {
      card.removeEventListener("transitionend", el._closeEndHandler);
      el._closeEndHandler = null;
    }
    if (!el.classList.contains("is-closing")) return;
    el.classList.add("hidden");
    el.classList.remove("is-closing");
    syncModalScrollLock();
    if (window.innerWidth >= 768 && !getActiveOverlay() && prevFocus && document.contains(prevFocus) && typeof prevFocus.focus === "function") {
      prevFocus.focus({ preventScroll: true });
    }
  };

  el._closeTimer = setTimeout(finishClose, 280);
  if (card) {
    el._closeEndHandler = (e) => {
      if (e.target !== card || e.propertyName !== "transform") return;
      finishClose();
    };
    card.addEventListener("transitionend", el._closeEndHandler);
  }
}

async function signOut() {
  if (session.role === "admin") {
    try { await apiPost("/api/logout"); } catch {}
  }
  session = { role: "guest", playerId: null };
  selectedMove = null; selectedFreeSlot = null; dragSource = null;
  closeModal("profileModal");
  toast("Signed out.");
  renderAll();
}

function openProfileModal(initialTab = "overview") {
  const me = getCurrentPlayer();
  const body = document.getElementById("profileModalBody");
  if (session.role === "admin") {
    body.innerHTML = `
      <div style="margin-bottom:18px">
        <span class="mono-pill forest">Operator</span>
        <h3 style="margin-top:8px">Administrator</h3>
        <p class="body-muted">Full access to matchday simulation and competition controls.</p>
      </div>
      <div class="btn-row-2">
        <button type="button" class="btn btn-ink full-w" id="profGoAdminBtn">Admin studio</button>
        <button type="button" class="btn btn-outline full-w" id="profLogoutBtn">Sign out</button>
      </div>`;
    document.getElementById("profGoAdminBtn").onclick = () => { closeModal("profileModal"); switchPage("admin"); };
    document.getElementById("profLogoutBtn").onclick = signOut;
  } else if (me) {
    let tab = initialTab === "settings" ? "settings" : "overview";
    let deleteOpen = false;

    const renderBody = () => {
      const freshMe = getCurrentPlayer() || me;
      body.innerHTML = `
        <div class="acct-head-row">
          <div>
            <span class="mono-pill ${freshMe.teamIds.length >= SQUAD_SIZE ? "forest" : ""}">${freshMe.teamIds.length >= SQUAD_SIZE ? "Qualified manager" : `Need ${SQUAD_SIZE - freshMe.teamIds.length} more`}</span>
            <h3 style="margin-top:8px">${escHtml(freshMe.username)}</h3>
          </div>
          <div class="segmented-ctrl" role="tablist">
            <button type="button" class="seg-btn ${tab === "overview" ? "active" : ""}" data-acct-tab="overview">Overview</button>
            <button type="button" class="seg-btn ${tab === "settings" ? "active" : ""}" data-acct-tab="settings">Settings</button>
          </div>
        </div>
        ${tab === "overview" ? `
          <div class="acct-grid">
            <div class="acct-stat"><small>Budget</small><strong class="forest-text">$${fmt(freshMe.budget)}</strong></div>
            <div class="acct-stat"><small>Points</small><strong>${freshMe.points} pts</strong></div>
            <div class="acct-stat"><small>Squad</small><strong>${freshMe.teamIds.length} / ${SQUAD_SIZE}+</strong></div>
            <div class="acct-stat"><small>Wheel Spins</small><strong>${freshMe.wheelSpins}</strong></div>
          </div>
          <div class="btn-row-2">
            <button type="button" class="btn btn-ink full-w" id="profGoPitchBtn">Open lineup</button>
            <button type="button" class="btn btn-outline full-w" id="profLogoutBtn">Sign out</button>
          </div>
        ` : `
          <form id="acctUpdateForm" class="form-stack" style="margin-top:16px">
            <label class="field">
              <span>Username</span>
              <input id="acctNewUsername" class="input-ctrl" value="${escHtml(freshMe.username)}" autocomplete="username" required />
            </label>
            <label class="field">
              <span>New password (optional)</span>
              <input id="acctNewPassword" type="password" class="input-ctrl" placeholder="Leave blank to keep current" autocomplete="new-password" />
            </label>
            <label class="field">
              <span>Current password</span>
              <input id="acctCurrentPassword" type="password" class="input-ctrl" placeholder="Required to save changes" autocomplete="current-password" required />
            </label>
            <button type="submit" class="btn btn-ink full-w">Save changes</button>
          </form>

          <hr class="hairline" />

          <div class="acct-danger-zone">
            <div class="acct-danger-head">
              <div>
                <strong>Delete account</strong>
                <p class="body-muted" style="font-size:0.8rem;margin-top:2px">Permanently remove your manager profile and squad.</p>
              </div>
              ${deleteOpen ? "" : `<button type="button" class="btn btn-danger btn-sm" id="acctOpenDeleteBtn">Delete</button>`}
            </div>
            ${deleteOpen ? `
              <form id="acctDeleteForm" class="form-stack" style="margin-top:12px">
                <label class="field">
                  <span>Confirm password</span>
                  <input id="acctDeletePassword" type="password" class="input-ctrl" placeholder="Enter your password to delete" autocomplete="current-password" required />
                </label>
                <div class="btn-row-2">
                  <button type="button" class="btn btn-outline full-w" id="acctCancelDeleteBtn">Cancel</button>
                  <button type="submit" class="btn btn-danger full-w">Confirm delete</button>
                </div>
              </form>
            ` : ""}
          </div>
        `}`;

      body.querySelectorAll("[data-acct-tab]").forEach(btn => {
        btn.onclick = () => {
          tab = btn.dataset.acctTab;
          deleteOpen = false;
          renderBody();
          positionMobileModal(document.getElementById("profileModal"), false);
        };
      });
      document.getElementById("profGoPitchBtn")?.addEventListener("click", () => { closeModal("profileModal"); switchPage("pitch"); });
      document.getElementById("profLogoutBtn")?.addEventListener("click", signOut);

      document.getElementById("acctUpdateForm")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const newUsername = document.getElementById("acctNewUsername").value.trim();
        const newPassword = document.getElementById("acctNewPassword").value.trim();
        const currentPassword = document.getElementById("acctCurrentPassword").value.trim();
        const res = await apiPost("/api/player/account/update", {
          playerId: freshMe.id,
          newUsername,
          newPassword,
          currentPassword
        });
        toast(res.message, !res.ok);
        if (res.ok) {
          await refreshState();
          tab = "overview";
          renderBody();
          positionMobileModal(document.getElementById("profileModal"), false);
        }
      });

      document.getElementById("acctOpenDeleteBtn")?.addEventListener("click", () => {
        deleteOpen = true;
        renderBody();
        positionMobileModal(document.getElementById("profileModal"), false);
      });
      document.getElementById("acctCancelDeleteBtn")?.addEventListener("click", () => {
        deleteOpen = false;
        renderBody();
        positionMobileModal(document.getElementById("profileModal"), false);
      });
      document.getElementById("acctDeleteForm")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const password = document.getElementById("acctDeletePassword").value.trim();
        const res = await apiPost("/api/player/account/delete", { playerId: freshMe.id, password });
        toast(res.message, !res.ok);
        if (res.ok) {
          delete playerPlans[freshMe.id];
          savePlans();
          session = { role: "guest", playerId: null };
          selectedMove = null;
          selectedFreeSlot = null;
          dragSource = null;
          closeModal("profileModal");
          await refreshState();
        }
      });
    };

    renderBody();
  } else { openAuthModal("login"); return; }
  openOverlay("profileModal");
}

function openAuthModal(mode = "login") {
  authMode = mode;
  document.querySelectorAll("[data-auth-mode]").forEach(t => t.classList.toggle("active", t.dataset.authMode === mode));
  document.getElementById("authModalTitle").textContent = mode === "login" ? "Sign in to PITCH XI" : "Create manager account";
  document.getElementById("authSubtitle").textContent = mode === "login"
    ? "Enter your username and password to continue."
    : "Start with a $220,000 transfer budget and 1 free wheel spin.";
  document.getElementById("authSubmitBtn").textContent = mode === "login" ? "Sign in" : "Create account";
  document.getElementById("authPassword")?.setAttribute("autocomplete", mode === "login" ? "current-password" : "new-password");
  openOverlay("authModal");
  if (window.innerWidth >= 768) {
    setTimeout(() => document.getElementById("authUsername").focus(), 40);
  }
}

async function performLogin(username, password) {
  const res = await apiPost("/api/login", { username, password });
  if (!res.ok) { toast(res.message, true); return false; }
  selectedMove = null;
  selectedFreeSlot = null;
  if (res.role === "admin") {
    session = { role: "admin", playerId: null };
    switchPage("admin");
  } else {
    session = { role: "player", playerId: res.player.id };
  }
  closeModal("authModal");
  toast(res.message);
  await refreshState();
  return true;
}

function switchPage(pageName) {
  const samePage = activePage === pageName;
  activePage = pageName;
  document.querySelectorAll(".nav-link, .tabbar-btn, .mobile-admin-shortcut").forEach(b => b.classList.toggle("active", b.dataset.page === pageName));
  document.querySelectorAll(".page").forEach(p => p.classList.toggle("active", p.id === `page-${pageName}`));
  if (pageName !== "pitch") {
    togglePlanDropdown(false);
    setPitchFloatingDock("");
  } else if (appState) {
    renderPitchView();
  }
  window.scrollTo({ top: 0, behavior: samePage ? "smooth" : "auto" });
  requestAnimationFrame(updateNavUnderline);
  if (pageName === "wheel") drawWheel(wheelRotation);
  observeReveals();
}

function switchAdminPane(pane) {
  document.querySelectorAll(".subtab").forEach(b => b.classList.toggle("active", b.dataset.adminPane === pane));
  document.querySelectorAll(".admin-pane").forEach(p => p.classList.toggle("active", p.id === `admin-pane-${pane}`));
}

/* ---------- EVENTS ---------- */
document.addEventListener("DOMContentLoaded", () => {
  applyTheme(currentTheme);

  window.addEventListener("resize", () => { updateNavUnderline(); positionAllOpenModals(false); });
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", () => positionAllOpenModals(false));
    window.visualViewport.addEventListener("scroll", () => positionAllOpenModals(false));
  }
  const scheduleFocusoutReposition = (layer) => {
    clearTimeout(modalFocusTimer);
    if (modalPointerActive) {
      modalPendingFocusLayer = layer;
      return;
    }
    modalFocusTimer = setTimeout(() => {
      modalFocusTimer = null;
      if (modalPointerActive) {
        modalPendingFocusLayer = layer;
        return;
      }
      positionMobileModal(layer, false);
    }, 140);
  };

  const releaseModalPointer = () => {
    if (!modalPointerActive) return;
    modalPointerActive = false;
    const pending = modalPendingFocusLayer;
    modalPendingFocusLayer = null;
    if (pending) scheduleFocusoutReposition(pending);
  };
  window.addEventListener("pointerup", releaseModalPointer);
  window.addEventListener("pointercancel", releaseModalPointer);

  OVERLAY_IDS.forEach(id => {
    const layer = document.getElementById(id);
    if (!layer) return;
    layer.addEventListener("pointerdown", (e) => {
      if (isTextEntryField(e.target)) {
        clearTimeout(modalFocusTimer);
        modalPendingFocusLayer = null;
        kbdDismissedWhileFocused = false;
        positionMobileModal(layer, false);
      } else {
        modalPointerActive = true;
        clearTimeout(modalFocusTimer);
      }
    });
    layer.addEventListener("focusin", (e) => {
      if (isTextEntryField(e.target)) {
        clearTimeout(modalFocusTimer);
        modalPendingFocusLayer = null;
        kbdDismissedWhileFocused = false;
        positionMobileModal(layer, false);
      }
    });
    layer.addEventListener("focusout", () => {
      scheduleFocusoutReposition(layer);
    });
  });
  document.getElementById("themeToggleBtn").onclick = () => applyTheme(currentTheme === "light" ? "dark" : "light");

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-page]");
    if (trigger) switchPage(trigger.dataset.page);
  });

  document.getElementById("backToTopBtn").onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });
  document.getElementById("openCmdBtn").onclick = openCmdModal;
  const cmdInput = document.getElementById("cmdSearchInput");
  cmdInput.oninput = (e) => {
    renderCmdResults(e.target.value);
    positionMobileModal(document.getElementById("cmdModal"), false);
  };
  cmdInput.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setCmdActiveRow(cmdActiveIndex + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setCmdActiveRow(cmdActiveIndex <= 0 ? -1 : cmdActiveIndex - 1);
    } else if (e.key === "Enter") {
      const rows = [...document.querySelectorAll("#cmdResults .cmd-row")];
      const target = rows[cmdActiveIndex >= 0 ? cmdActiveIndex : 0];
      if (target) {
        e.preventDefault();
        target.click();
      }
    }
  });
  document.getElementById("cmdClearBtn")?.addEventListener("click", () => {
    cmdInput.value = "";
    renderCmdResults("");
    positionMobileModal(document.getElementById("cmdModal"), false);
  });

  document.getElementById("searchInput").oninput = renderMarket;
  document.getElementById("sortSelect").onchange = renderMarket;
  document.getElementById("clearSearchBtn").onclick = () => { document.getElementById("searchInput").value = ""; renderMarket(); };
  document.querySelectorAll("[data-market-view]").forEach(btn => {
    btn.onclick = () => {
      marketViewMode = btn.dataset.marketView;
      document.querySelectorAll("[data-market-view]").forEach(b => b.classList.toggle("active", b === btn));
      renderMarket();
    };
  });

  document.getElementById("rankingSearchInput").oninput = renderRankings;
  const swapInput = document.getElementById("swapSearchInput");
  swapInput.oninput = () => {
    document.getElementById("replaceOptions").scrollTop = 0;
    renderSwapOptionsList();
    positionMobileModal(document.getElementById("replaceModal"), false);
  };
  document.getElementById("swapClearBtn")?.addEventListener("click", () => {
    swapInput.value = "";
    document.getElementById("replaceOptions").scrollTop = 0;
    renderSwapOptionsList();
    positionMobileModal(document.getElementById("replaceModal"), false);
  });

  document.getElementById("spinBtn").onclick = handleSpinClick;
  document.getElementById("wheelHubBtn").onclick = handleSpinClick;
  document.getElementById("soundToggleBtn").onclick = (e) => {
    soundEnabled = !soundEnabled;
    e.currentTarget.textContent = soundEnabled ? "Sound: ON" : "Sound: OFF";
  };

  document.querySelectorAll("[data-admin-pane]").forEach(btn => {
    btn.onclick = () => switchAdminPane(btn.dataset.adminPane);
  });

  document.querySelectorAll("[data-close]").forEach(el => {
    el.onclick = () => closeModal(el.dataset.close);
  });

  document.getElementById("credsInfoBtn")?.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleCredsPopover();
  });
  document.getElementById("credsCloseBtn")?.addEventListener("click", () => toggleCredsPopover(false));
  document.querySelectorAll("[data-creds-tab]").forEach(btn => {
    btn.onclick = () => { activeCredsTab = btn.dataset.credsTab; renderCredsPopover(); };
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#credsPopoverWrap")) toggleCredsPopover(false);
    if (!e.target.closest("#planDropdown")) togglePlanDropdown(false);
  });
  document.addEventListener("touchstart", (e) => {
    if (!e.target.closest("#planDropdown")) togglePlanDropdown(false);
  }, { passive: true });

  document.getElementById("adminGateForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const u = document.getElementById("adminGateUser").value.trim();
    const p = document.getElementById("adminGatePass").value.trim();
    const ok = await performLogin(u, p);
    if (ok) e.target.reset();
  });

  document.addEventListener("keydown", (e) => {
    const activeLayer = getActiveOverlay();
    const inField = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "");
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (activeLayer?.id === "cmdModal") closeModal("cmdModal");
      else openCmdModal();
      return;
    }
    if (e.key === "/" && !inField && !activeLayer) {
      e.preventDefault();
      openCmdModal();
      return;
    }
    if (e.key === "Escape") {
      toggleCredsPopover(false);
      togglePlanDropdown(false);
      OVERLAY_IDS.forEach(closeModal);
      if (activePage === "pitch" && (selectedMove !== null || selectedFreeSlot !== null)) {
        selectedMove = null;
        selectedFreeSlot = null;
        renderPitchView();
      }
      return;
    }
    if (e.key === "Tab" && activeLayer) {
      const focusables = [...activeLayer.querySelectorAll(
        'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
      )].filter(el => el.offsetParent !== null);
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && (document.activeElement === first || !activeLayer.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !activeLayer.contains(document.activeElement))) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  document.querySelectorAll("[data-auth-mode]").forEach(tab => { tab.onclick = () => openAuthModal(tab.dataset.authMode); });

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
      closeModal("authModal");
      toast(res.message);
      e.target.reset();
      await refreshState();
    }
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
  document.getElementById("endCompBtn").onclick = async (e) => {
    const btn = e.currentTarget;
    if (!endConfirmArmed) {
      endConfirmArmed = true;
      btn.textContent = "Click again to confirm ending season";
      clearTimeout(endConfirmTimer);
      endConfirmTimer = setTimeout(() => {
        endConfirmArmed = false;
        if (!appState || !appState.ended) btn.textContent = "End competition & crown winner";
      }, 5000);
      return;
    }
    endConfirmArmed = false; clearTimeout(endConfirmTimer);
    const res = await apiPost("/api/admin/end");
    toast(res.message, !res.ok);
    await refreshState();
    switchPage("rankings");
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
    const res = await apiPost("/api/admin/team/delete", { teamId: document.getElementById("manageTeamSelect").value });
    toast(res.message, !res.ok);
    await refreshState();
  };
  document.getElementById("addFootballerForm").onsubmit = async (e) => {
    e.preventDefault();
    const res = await apiPost("/api/admin/footballer/add", { teamId: e.target.teamId.value, name: e.target.name.value, price: e.target.price.value });
    toast(res.message, !res.ok);
    if (res.ok) { e.target.name.value = ""; e.target.price.value = ""; }
    await refreshState();
  };
  document.getElementById("updateFootballerForm").onsubmit = async (e) => {
    e.preventDefault();
    const res = await apiPost("/api/admin/footballer/update", { footballerId: e.target.footballerId.value, name: e.target.name.value, price: e.target.price.value });
    toast(res.message, !res.ok);
    await refreshState();
  };
  document.getElementById("deleteFbBtn").onclick = async () => {
    const res = await apiPost("/api/admin/footballer/delete", { footballerId: document.getElementById("manageFbSelect").value });
    toast(res.message, !res.ok);
    await refreshState();
  };

  refreshState();
});
