/* ==========================================================================
   PITCH XI — BROWSER GAME ENGINE
   Mirrors Java backend classes (GameData, Player, Admin, Competition,
   LuckyWheel, AdminAuth) so the app runs fully interactively on static hosts
   such as GitHub Pages while keeping local Java WebServer parity.
   ========================================================================== */

(function (global) {
  "use strict";

  const STORAGE_KEY = "pitchxi_browser_db_v2";
  const STARTING_BUDGET = 220000;
  const MIN_SQUAD_SIZE = 11;
  const ADMIN_USER = "Admin";
  const ADMIN_PASS = "Admin123";

  const WHEEL_PRIZES = [
    { label: "+5,000 Budget", budgetChange: 5000, pointsChange: 0 },
    { label: "+5 Points", budgetChange: 0, pointsChange: 5 },
    { label: "Try Again", budgetChange: 0, pointsChange: 0 },
    { label: "+10,000 Budget", budgetChange: 10000, pointsChange: 0 },
    { label: "-2,000 Tax", budgetChange: -2000, pointsChange: 0 },
    { label: "+10 Points", budgetChange: 0, pointsChange: 10 },
    { label: "+3,000 Budget", budgetChange: 3000, pointsChange: 0 },
    { label: "JACKPOT +15K", budgetChange: 15000, pointsChange: 0 }
  ];

  const SEED_LEAGUE_NAMES = [
    "Premier League", "La Liga", "Serie A", "Bundesliga", "Ligue 1", "Saudi Pro League", "MLS"
  ];

  // Preserves exact team & footballer ID order with GameData.java
  const SEED_CLUBS = [
    [1, "Liverpool",        [["Salah", 22000, 15], ["Van Dijk", 18000, 0], ["Alisson", 15000, 0]]],
    [1, "Man City",         [["Haaland", 24000, 15], ["Foden", 19000, 0], ["Ederson", 15000, 0]]],
    [2, "Real Madrid",      [["Mbappe", 24000, 10], ["Bellingham", 21000, 10], ["Courtois", 16000, 0]]],
    [2, "Barcelona",        [["Yamal", 21000, 0], ["Pedri", 18000, 5], ["Kounde", 15000, 0]]],
    [1, "Arsenal",          [["Saka", 22000, 0], ["Odegaard", 20000, 0], ["Saliba", 19000, 0]]],
    [2, "Atletico Madrid",  [["Griezmann", 19000, 0], ["Alvarez", 20000, 0], ["Oblak", 16000, 0]]],
    [3, "Inter Milan",      [["Lautaro", 22000, 0], ["Barella", 19000, 0], ["Bastoni", 17000, 0]]],
    [3, "AC Milan",         [["Leao", 20000, 0], ["Pulisic", 18000, 5], ["Maignan", 16000, 0]]],
    [4, "Bayern Munich",    [["Kane", 23000, 5], ["Musiala", 21000, 5], ["Neuer", 15000, 0]]],
    [4, "Bayer Leverkusen", [["Wirtz", 21000, 5], ["Xhaka", 17000, 0], ["Tah", 16000, 0]]],
    [5, "PSG",              [["Dembele", 21000, 0], ["Hakimi", 18000, 5], ["Donnarumma", 16000, 0]]],
    [5, "Marseille",        [["Rabiot", 16000, 0], ["Hojbjerg", 15000, 0], ["Rulli", 14000, 0]]],
    [6, "Al-Nassr",         [["Ronaldo", 22000, 0], ["Mane", 17000, 0], ["Laporte", 16000, 0]]],
    [7, "Inter Miami",      [["Messi", 23000, 10], ["Suarez", 17000, 0], ["Busquets", 15000, 0]]]
  ];

  const SEED_MANAGERS = [
    ["Hamdy",     "1234", [1, 10, 38, 8, 11, 42, 2, 32, 12, 39, 3]],
    ["Eljaghawy", "1234", [4, 22, 16, 26, 23, 35, 21, 15, 30, 12, 33]],
    ["Ahmed",     "1234", [7, 31, 41, 28, 11, 34, 39, 2, 21, 30, 9]],
    ["Omar",      "1234", [40, 25, 38, 29, 20, 42, 30, 15, 12, 39, 27]]
  ];

  function buildSeedDatabase() {
    const leagues = SEED_LEAGUE_NAMES.map((name, i) => ({ id: i + 1, name, teams: [] }));
    const allFbById = new Map();
    let nextTeamId = 1;
    let nextFbId = 1;

    for (const [leagueId, teamName, roster] of SEED_CLUBS) {
      const team = { id: nextTeamId++, name: teamName, leagueId, footballers: [] };
      for (const [name, price, points] of roster) {
        const fb = { id: nextFbId++, name, teamId: team.id, teamName, price, points };
        team.footballers.push(fb);
        allFbById.set(fb.id, fb);
      }
      leagues[leagueId - 1].teams.push(team);
    }

    const players = SEED_MANAGERS.map(([username, password, ids], idx) => {
      let budget = STARTING_BUDGET;
      let points = 0;
      const teamIds = [];
      for (const fid of ids) {
        const fb = allFbById.get(fid);
        if (fb && budget >= fb.price) {
          budget -= fb.price;
          points += fb.points;
          teamIds.push(fid);
        }
      }
      return { id: idx + 1, username, password, budget, points, wheelSpins: 1, teamIds };
    });

    return {
      ended: false,
      nextLeagueId: leagues.length + 1,
      nextTeamId,
      nextFootballerId: nextFbId,
      nextPlayerId: players.length + 1,
      leagues,
      players
    };
  }

  let db = loadDatabase();
  let adminAuthed = false;

  function loadDatabase() {
    try {
      const raw = global.localStorage?.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.leagues) && Array.isArray(parsed.players)) {
          return parsed;
        }
      }
    } catch {}
    return buildSeedDatabase();
  }

  function saveDatabase() {
    try {
      global.localStorage?.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch {}
  }

  function toInt(val) {
    const n = Number.parseInt(String(val ?? "").trim(), 10);
    return Number.isNaN(n) ? -1 : n;
  }

  function publicPlayer(pl) {
    return {
      id: pl.id,
      username: pl.username,
      budget: pl.budget,
      points: pl.points,
      wheelSpins: pl.wheelSpins,
      teamIds: [...pl.teamIds]
    };
  }

  function findLeague(id) {
    return db.leagues.find(l => l.id === id) || null;
  }

  function findTeam(id) {
    for (const l of db.leagues) {
      const t = l.teams.find(x => x.id === id);
      if (t) return { league: l, team: t };
    }
    return null;
  }

  function findFootballer(id) {
    for (const l of db.leagues) {
      for (const t of l.teams) {
        const f = t.footballers.find(x => x.id === id);
        if (f) return { league: l, team: t, footballer: f };
      }
    }
    return null;
  }

  function findPlayer(id) {
    return db.players.find(p => p.id === id) || null;
  }

  function removeFootballerInternal(fid) {
    const found = findFootballer(fid);
    if (!found) return false;
    const { team, footballer } = found;
    team.footballers = team.footballers.filter(f => f.id !== fid);
    for (const pl of db.players) {
      const idx = pl.teamIds.indexOf(fid);
      if (idx !== -1) {
        pl.teamIds.splice(idx, 1);
        pl.budget += footballer.price;
      }
    }
    return true;
  }

  function buildRankings() {
    return db.players
      .filter(p => p.teamIds.length >= MIN_SQUAD_SIZE)
      .slice()
      .sort((a, b) => b.points - a.points)
      .map((p, idx) => ({
        rank: idx + 1,
        id: p.id,
        username: p.username,
        points: p.points,
        budget: p.budget,
        squadSize: p.teamIds.length
      }));
  }

  function getState() {
    return {
      ended: db.ended,
      leagues: db.leagues.map(l => ({
        id: l.id,
        name: l.name,
        teams: l.teams.map(t => ({
          id: t.id,
          name: t.name,
          leagueId: t.leagueId,
          footballers: t.footballers.map(f => ({ ...f }))
        }))
      })),
      players: db.players.map(publicPlayer),
      rankings: buildRankings(),
      wheelPrizes: WHEEL_PRIZES.map(p => ({ ...p })),
      credentials: {
        admin: [{ username: ADMIN_USER, password: ADMIN_PASS, role: "admin" }],
        managers: db.players.map(p => ({ username: p.username, password: p.password, role: "player" }))
      }
    };
  }

  function ok(message, extra = {}) {
    return { ok: true, message, ...extra };
  }

  function fail(message, extra = {}) {
    return { ok: false, message, ...extra };
  }

  function requireAdmin() {
    return adminAuthed ? null : fail("Unauthorized: Admin sign-in required.", { status: 401 });
  }

  function dispatch(url, params = {}) {
    const p = params || {};

    switch (url) {
      case "/api/register": {
        if (db.ended) return fail("Competition ended.");
        const u = String(p.username ?? "").trim();
        const pw = String(p.password ?? "").trim();
        if (!u || !pw || u.includes(" ") || pw.includes(" ")) {
          return fail("Username & password required (no spaces).");
        }
        if (u.toLowerCase() === "admin" || u.toLowerCase() === ADMIN_USER.toLowerCase()) {
          return fail("Username already exists.");
        }
        if (db.players.some(pl => pl.username === u)) {
          return fail("Username already exists.");
        }
        const pl = { id: db.nextPlayerId++, username: u, password: pw, budget: STARTING_BUDGET, points: 0, wheelSpins: 1, teamIds: [] };
        db.players.push(pl);
        saveDatabase();
        return ok("Registered! Startup Budget: 220,000", { player: publicPlayer(pl) });
      }

      case "/api/login": {
        const u = String(p.username ?? "").trim();
        const pw = String(p.password ?? "").trim();
        if (u === ADMIN_USER && pw === ADMIN_PASS) {
          adminAuthed = true;
          return ok("Welcome Admin!", { role: "admin" });
        }
        const pl = db.players.find(x => x.username === u && x.password === pw);
        if (pl) {
          return ok(`Welcome back, ${pl.username}!`, { role: "player", player: publicPlayer(pl) });
        }
        return fail("Wrong username or password.");
      }

      case "/api/logout": {
        adminAuthed = false;
        return ok("Signed out.");
      }

      case "/api/player/account/update": {
        const pl = findPlayer(toInt(p.playerId));
        if (!pl) return fail("Player not found.");
        const curPw = String(p.currentPassword ?? "").trim();
        const newU = String(p.newUsername ?? "").trim();
        const newPw = String(p.newPassword ?? "").trim();
        if (pl.password !== curPw) return fail("Current password is incorrect.");

        const changeUser = Boolean(newU) && newU !== pl.username;
        const changePass = Boolean(newPw) && newPw !== pl.password;
        if (!changeUser && !changePass) return fail("Enter a new username or password.");

        if (changeUser) {
          if (newU.includes(" ")) return fail("Username cannot contain spaces.");
          if (newU.toLowerCase() === "admin" || newU.toLowerCase() === ADMIN_USER.toLowerCase()) {
            return fail("Username already exists.");
          }
          if (db.players.some(other => other.id !== pl.id && other.username === newU)) {
            return fail("Username already exists.");
          }
        }
        if (changePass && newPw.includes(" ")) return fail("Password cannot contain spaces.");

        if (changeUser) pl.username = newU;
        if (changePass) pl.password = newPw;
        saveDatabase();
        return ok("Account updated!", { player: publicPlayer(pl) });
      }

      case "/api/player/account/delete": {
        const pl = findPlayer(toInt(p.playerId));
        if (!pl) return fail("Player not found.");
        const pw = String(p.password ?? "").trim();
        if (pl.password !== pw) return fail("Incorrect password.");
        db.players = db.players.filter(x => x.id !== pl.id);
        saveDatabase();
        return ok("Account deleted.");
      }

      case "/api/player/buy": {
        if (db.ended) return fail("Competition ended.");
        const pl = findPlayer(toInt(p.playerId));
        const fb = findFootballer(toInt(p.footballerId))?.footballer;
        if (!pl || !fb) return fail("Player or footballer not found.");
        if (pl.teamIds.includes(fb.id)) return fail("Already in your squad.");
        if (pl.budget < fb.price) return fail("Not enough budget.");
        pl.budget -= fb.price;
        pl.teamIds.push(fb.id);
        saveDatabase();
        return ok(`Bought ${fb.name}! Budget: ${pl.budget}`);
      }

      case "/api/player/sell": {
        if (db.ended) return fail("Competition ended.");
        const pl = findPlayer(toInt(p.playerId));
        const fb = findFootballer(toInt(p.footballerId))?.footballer;
        if (!pl || !fb || !pl.teamIds.includes(fb.id)) return fail("Not in your squad.");
        pl.teamIds = pl.teamIds.filter(id => id !== fb.id);
        pl.budget += fb.price;
        saveDatabase();
        return ok(`Sold ${fb.name}! Budget: ${pl.budget}`);
      }

      case "/api/player/replace": {
        if (db.ended) return fail("Competition ended.");
        const pl = findPlayer(toInt(p.playerId));
        const oldF = findFootballer(toInt(p.oldId))?.footballer;
        const newF = findFootballer(toInt(p.newId))?.footballer;
        if (!pl || !oldF || !newF || !pl.teamIds.includes(oldF.id)) return fail("Invalid footballer IDs.");
        if (pl.teamIds.includes(newF.id)) return fail(`You already own ${newF.name}.`);
        if (pl.budget + oldF.price < newF.price) return fail("Not enough budget for this swap.");
        pl.budget = pl.budget + oldF.price - newF.price;
        pl.teamIds = pl.teamIds.map(id => (id === oldF.id ? newF.id : id));
        saveDatabase();
        return ok(`Replaced ${oldF.name} with ${newF.name}!`);
      }

      case "/api/player/wheel": {
        const pl = findPlayer(toInt(p.playerId));
        if (!pl) return fail("Please log in as a player first.");
        if (db.ended) return fail("Competition ended.");
        if (pl.wheelSpins <= 0) return fail("No spins left! Play a league match to earn another spin.");
        const idx = Math.floor(Math.random() * WHEEL_PRIZES.length);
        const prize = WHEEL_PRIZES[idx];
        pl.wheelSpins -= 1;
        pl.budget = Math.max(0, pl.budget + prize.budgetChange);
        pl.points += prize.pointsChange;
        saveDatabase();
        return {
          ok: true,
          index: idx,
          prize: prize.label,
          budgetChange: prize.budgetChange,
          pointsChange: prize.pointsChange,
          player: publicPlayer(pl)
        };
      }

      case "/api/admin/league/add": {
        const denied = requireAdmin();
        if (denied) return denied;
        if (db.ended) return fail("Competition ended.");
        const name = String(p.name ?? "").trim();
        if (!name) return fail("League name required.");
        const l = { id: db.nextLeagueId++, name, teams: [] };
        db.leagues.push(l);
        saveDatabase();
        return ok(`Added league: ${l.name} (ID ${l.id})`);
      }

      case "/api/admin/team/add": {
        const denied = requireAdmin();
        if (denied) return denied;
        if (db.ended) return fail("Competition ended.");
        const l = findLeague(toInt(p.leagueId));
        const name = String(p.name ?? "").trim();
        if (!l || !name) return fail("Valid league and team name required.");
        const t = { id: db.nextTeamId++, name, leagueId: l.id, footballers: [] };
        l.teams.push(t);
        saveDatabase();
        return ok(`Added team: ${t.name} (ID ${t.id})`);
      }

      case "/api/admin/team/update": {
        const denied = requireAdmin();
        if (denied) return denied;
        if (db.ended) return fail("Competition ended.");
        const found = findTeam(toInt(p.teamId));
        const name = String(p.name ?? "").trim();
        if (!found || !name) return fail("Team not found or empty name.");
        found.team.name = name;
        for (const f of found.team.footballers) f.teamName = name;
        saveDatabase();
        return ok(`Updated team to ${name}`);
      }

      case "/api/admin/team/delete": {
        const denied = requireAdmin();
        if (denied) return denied;
        if (db.ended) return fail("Competition ended.");
        const tid = toInt(p.teamId);
        const found = findTeam(tid);
        if (!found) return fail("Team not found.");
        for (const fid of found.team.footballers.map(f => f.id)) {
          removeFootballerInternal(fid);
        }
        found.league.teams = found.league.teams.filter(t => t.id !== tid);
        saveDatabase();
        return ok("Team removed (owners refunded).");
      }

      case "/api/admin/footballer/add": {
        const denied = requireAdmin();
        if (denied) return denied;
        if (db.ended) return fail("Competition ended.");
        const found = findTeam(toInt(p.teamId));
        const name = String(p.name ?? "").trim();
        const price = toInt(p.price);
        if (!found || !name) return fail("Valid team and footballer name required.");
        if (price <= 0) return fail("Price must be positive.");
        const fb = { id: db.nextFootballerId++, name, teamId: found.team.id, teamName: found.team.name, price, points: 0 };
        found.team.footballers.push(fb);
        saveDatabase();
        return ok(`Added ${fb.name} (ID ${fb.id})`);
      }

      case "/api/admin/footballer/update": {
        const denied = requireAdmin();
        if (denied) return denied;
        if (db.ended) return fail("Competition ended.");
        const found = findFootballer(toInt(p.footballerId));
        const name = String(p.name ?? "").trim();
        const price = toInt(p.price);
        if (!found || !name) return fail("Footballer not found or empty name.");
        if (price <= 0) return fail("Price must be positive.");
        found.footballer.name = name;
        found.footballer.price = price;
        saveDatabase();
        return ok(`Updated ${found.footballer.name} ($${found.footballer.price})`);
      }

      case "/api/admin/footballer/delete": {
        const denied = requireAdmin();
        if (denied) return denied;
        if (db.ended) return fail("Competition ended.");
        const fid = toInt(p.footballerId);
        if (!removeFootballerInternal(fid)) return fail("Footballer not found.");
        saveDatabase();
        return ok("Footballer removed (owners refunded).");
      }

      case "/api/admin/match/play": {
        const denied = requireAdmin();
        if (denied) return denied;
        if (db.ended) return fail("Competition ended.");
        const l = findLeague(toInt(p.leagueId));
        if (!l) return fail("League not found.");
        const matchList = [];
        for (const t of l.teams) for (const f of t.footballers) matchList.push(f);
        if (matchList.length === 0) return fail("No footballers in this league.");

        const goalsMap = new Map();
        const rawScorers = String(p.scorers ?? "").trim();
        if (rawScorers) {
          for (const pair of rawScorers.split(",")) {
            const [fidStr, gStr] = pair.split(":");
            const fid = toInt(fidStr);
            const g = toInt(gStr);
            if (g > 0) goalsMap.set(fid, (goalsMap.get(fid) || 0) + g);
          }
        }

        for (const f of matchList) {
          const g = goalsMap.get(f.id) || 0;
          if (g > 0) {
            const addPts = g * 5;
            f.points += addPts;
            f.price += addPts * 500;
          } else {
            f.price = Math.max(1000, f.price - 1000);
          }
        }

        for (const pl of db.players) {
          pl.wheelSpins += 1;
          if (pl.teamIds.length >= MIN_SQUAD_SIZE) {
            for (const f of matchList) {
              const g = goalsMap.get(f.id) || 0;
              if (g > 0 && pl.teamIds.includes(f.id)) {
                pl.points += g * 5;
              }
            }
          }
        }

        saveDatabase();
        return ok(`${l.name} match completed! Points, prices & +1 Wheel Spin awarded.`);
      }

      case "/api/admin/end": {
        const denied = requireAdmin();
        if (denied) return denied;
        db.ended = true;
        saveDatabase();
        return ok("Competition ended! Top 3 & Prize Winner finalized.");
      }

      default:
        return fail("Unknown endpoint.");
    }
  }

  function reset() {
    db = buildSeedDatabase();
    adminAuthed = false;
    saveDatabase();
  }

  global.PitchEngine = { getState, dispatch, reset };
})(window);
