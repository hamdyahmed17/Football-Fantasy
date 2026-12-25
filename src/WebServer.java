import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.awt.Desktop;
import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.Map;
import java.util.Scanner;

public class WebServer {
    private static final Object LOCK = new Object();

    public static void start(int startPort, Scanner cin) {
        HttpServer server = null;
        int port = startPort;
        for (int p = startPort; p <= startPort + 10; p++) {
            try {
                server = HttpServer.create(new InetSocketAddress(p), 0);
                port = p;
                break;
            } catch (IOException ignored) { }
        }
        if (server == null) {
            System.out.println("Could not start Web UI server (ports busy).");
            return;
        }

        registerRoutes(server);
        server.setExecutor(null);
        server.start();

        String url = "http://localhost:" + port;
        System.out.println("\n================================================");
        System.out.println("  Web UI is running at: " + url);
        System.out.println("  Opening in your default browser...");
        System.out.println("  Press ENTER here to stop and return to menu...");
        System.out.println("================================================");
        openBrowser(url);

        if (cin.hasNextLine()) cin.nextLine();
        if (cin.hasNextLine()) cin.nextLine();

        server.stop(0);
        System.out.println("Web UI server stopped.");
    }

    private static void openBrowser(String url) {
        String os = System.getProperty("os.name", "").toLowerCase();
        try {
            if (os.contains("linux")) {
                new ProcessBuilder("xdg-open", url)
                        .redirectOutput(ProcessBuilder.Redirect.DISCARD)
                        .redirectError(ProcessBuilder.Redirect.DISCARD)
                        .start();
                return;
            }
            if (Desktop.isDesktopSupported() && Desktop.getDesktop().isSupported(Desktop.Action.BROWSE)) {
                Desktop.getDesktop().browse(new URI(url));
                return;
            }
            if (os.contains("mac")) {
                new ProcessBuilder("open", url).start();
            } else if (os.contains("win")) {
                new ProcessBuilder("rundll32", "url.dll,FileProtocolHandler", url).start();
            }
        } catch (Exception e) {
            System.out.println("Could not auto-open browser. Open manually: " + url);
        }
    }

    private static void registerRoutes(HttpServer server) {
        server.createContext("/", ex -> serveFile(ex, "web/index.html", "text/html; charset=UTF-8"));
        server.createContext("/style.css", ex -> serveFile(ex, "web/style.css", "text/css; charset=UTF-8"));
        server.createContext("/engine.js", ex -> serveFile(ex, "web/engine.js", "application/javascript; charset=UTF-8"));
        server.createContext("/app.js", ex -> serveFile(ex, "web/app.js", "application/javascript; charset=UTF-8"));
        server.createContext("/assets/", ex -> {
            String reqPath = ex.getRequestURI().getPath();
            String fileName = reqPath.substring("/assets/".length());
            if (fileName.isEmpty() || fileName.contains("..") || fileName.contains("/") || fileName.contains("\\")) {
                ex.sendResponseHeaders(400, -1);
                ex.close();
                return;
            }
            String lower = fileName.toLowerCase();
            String mime = lower.endsWith(".png") ? "image/png"
                    : (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) ? "image/jpeg"
                    : lower.endsWith(".webp") ? "image/webp"
                    : lower.endsWith(".svg") ? "image/svg+xml"
                    : "application/octet-stream";
            serveFile(ex, "web/assets/" + fileName, mime);
        });

        server.createContext("/api/state", ex -> {
            synchronized (LOCK) { sendJson(ex, 200, buildStateJson()); }
        });

        server.createContext("/api/register", ex -> {
            Map<String, String> p = readForm(ex);
            synchronized (LOCK) {
                if (GameData.ended) { sendMsg(ex, false, "Competition ended."); return; }
                String u = p.getOrDefault("username", "").trim();
                String pw = p.getOrDefault("password", "").trim();
                if (u.isEmpty() || pw.isEmpty() || u.contains(" ") || pw.contains(" ")) {
                    sendMsg(ex, false, "Username & password required (no spaces)."); return;
                }
                if (AdminAuth.isReservedUsername(u)) { sendMsg(ex, false, "Username already exists."); return; }
                for (int i = 0; i < GameData.players.size(); i++)
                    if (GameData.players.get(i).username.equals(u)) { sendMsg(ex, false, "Username already exists."); return; }

                Player pl = new Player(GameData.nextPlayerId++, u, pw);
                GameData.players.addLast(pl);
                sendJson(ex, 200, "{\"ok\":true,\"message\":\"Registered! Startup Budget: 100,000\",\"player\":" + playerJson(pl) + "}");
            }
        });

        server.createContext("/api/login", ex -> {
            Map<String, String> p = readForm(ex);
            synchronized (LOCK) {
                String u = p.getOrDefault("username", "").trim();
                String pw = p.getOrDefault("password", "").trim();
                if (AdminAuth.verify(u, pw)) {
                    String token = AdminAuth.issueToken();
                    ex.getResponseHeaders().add("Set-Cookie",
                            "pitchxi_admin=" + token + "; Path=/; HttpOnly; SameSite=Strict");
                    sendJson(ex, 200, "{\"ok\":true,\"role\":\"admin\",\"message\":\"Welcome Admin!\"}");
                    return;
                }
                for (int i = 0; i < GameData.players.size(); i++) {
                    Player pl = GameData.players.get(i);
                    if (pl.username.equals(u) && pl.password.equals(pw)) {
                        sendJson(ex, 200, "{\"ok\":true,\"role\":\"player\",\"message\":\"Welcome back, " + esc(pl.username) + "!\",\"player\":" + playerJson(pl) + "}");
                        return;
                    }
                }
                sendMsg(ex, false, "Wrong username or password.");
            }
        });

        server.createContext("/api/logout", ex -> {
            synchronized (LOCK) {
                String token = extractAdminToken(ex);
                AdminAuth.revokeToken(token);
                ex.getResponseHeaders().add("Set-Cookie",
                        "pitchxi_admin=; Path=/; Max-Age=0; HttpOnly; SameSite=Strict");
                sendMsg(ex, true, "Signed out.");
            }
        });

        server.createContext("/api/player/account/update", ex -> {
            Map<String, String> p = readForm(ex);
            synchronized (LOCK) {
                Player pl = findPlayer(toInt(p.get("playerId")));
                if (pl == null) { sendMsg(ex, false, "Player not found."); return; }
                String curPw = p.getOrDefault("currentPassword", "").trim();
                String newU = p.getOrDefault("newUsername", "").trim();
                String newPw = p.getOrDefault("newPassword", "").trim();
                if (!pl.password.equals(curPw)) { sendMsg(ex, false, "Current password is incorrect."); return; }

                boolean changeUser = !newU.isEmpty() && !newU.equals(pl.username);
                boolean changePass = !newPw.isEmpty() && !newPw.equals(pl.password);
                if (!changeUser && !changePass) { sendMsg(ex, false, "Enter a new username or password."); return; }

                if (changeUser) {
                    if (newU.contains(" ")) { sendMsg(ex, false, "Username cannot contain spaces."); return; }
                    if (AdminAuth.isReservedUsername(newU)) { sendMsg(ex, false, "Username already exists."); return; }
                    for (int i = 0; i < GameData.players.size(); i++) {
                        Player other = GameData.players.get(i);
                        if (other.id != pl.id && other.username.equals(newU)) {
                            sendMsg(ex, false, "Username already exists."); return;
                        }
                    }
                }
                if (changePass && newPw.contains(" ")) {
                    sendMsg(ex, false, "Password cannot contain spaces."); return;
                }

                if (changeUser) pl.username = newU;
                if (changePass) pl.password = newPw;
                sendJson(ex, 200, "{\"ok\":true,\"message\":\"Account updated!\",\"player\":" + playerJson(pl) + "}");
            }
        });

        server.createContext("/api/player/account/delete", ex -> {
            Map<String, String> p = readForm(ex);
            synchronized (LOCK) {
                Player pl = findPlayer(toInt(p.get("playerId")));
                if (pl == null) { sendMsg(ex, false, "Player not found."); return; }
                String pw = p.getOrDefault("password", "").trim();
                if (!pl.password.equals(pw)) { sendMsg(ex, false, "Incorrect password."); return; }
                GameData.removePlayerById(pl.id);
                sendMsg(ex, true, "Account deleted.");
            }
        });

        server.createContext("/api/player/buy", ex -> {
            Map<String, String> p = readForm(ex);
            synchronized (LOCK) {
                if (GameData.ended) { sendMsg(ex, false, "Competition ended."); return; }
                Player pl = findPlayer(toInt(p.get("playerId")));
                Footballer f = GameData.findFootballer(toInt(p.get("footballerId")));
                if (pl == null || f == null) { sendMsg(ex, false, "Player or footballer not found."); return; }
                if (pl.myTeam.contains(f)) { sendMsg(ex, false, "Already in your squad."); return; }
                if (pl.budget < f.price) { sendMsg(ex, false, "Not enough budget."); return; }
                pl.buy(f);
                sendMsg(ex, true, "Bought " + f.name + "! Budget: " + pl.budget);
            }
        });

        server.createContext("/api/player/sell", ex -> {
            Map<String, String> p = readForm(ex);
            synchronized (LOCK) {
                if (GameData.ended) { sendMsg(ex, false, "Competition ended."); return; }
                Player pl = findPlayer(toInt(p.get("playerId")));
                Footballer f = GameData.findFootballer(toInt(p.get("footballerId")));
                if (pl == null || f == null || !pl.myTeam.contains(f)) { sendMsg(ex, false, "Not in your squad."); return; }
                pl.sell(f);
                sendMsg(ex, true, "Sold " + f.name + "! Budget: " + pl.budget);
            }
        });

        server.createContext("/api/player/replace", ex -> {
            Map<String, String> p = readForm(ex);
            synchronized (LOCK) {
                if (GameData.ended) { sendMsg(ex, false, "Competition ended."); return; }
                Player pl = findPlayer(toInt(p.get("playerId")));
                Footballer oldF = GameData.findFootballer(toInt(p.get("oldId")));
                Footballer newF = GameData.findFootballer(toInt(p.get("newId")));
                if (pl == null || oldF == null || newF == null || !pl.myTeam.contains(oldF)) { sendMsg(ex, false, "Invalid footballer IDs."); return; }
                if (pl.myTeam.contains(newF)) { sendMsg(ex, false, "You already own " + newF.name + "."); return; }
                if (pl.budget + oldF.price < newF.price) { sendMsg(ex, false, "Not enough budget for this swap."); return; }
                pl.replace(oldF, newF);
                sendMsg(ex, true, "Replaced " + oldF.name + " with " + newF.name + "!");
            }
        });

        server.createContext("/api/player/wheel", ex -> {
            Map<String, String> p = readForm(ex);
            synchronized (LOCK) {
                Player pl = findPlayer(toInt(p.get("playerId")));
                if (pl == null) { sendMsg(ex, false, "Please log in as a player first."); return; }
                int idx = LuckyWheel.spin(pl);
                if (idx == -1) { sendMsg(ex, false, "Competition ended."); return; }
                if (idx == -2) { sendMsg(ex, false, "No spins left! Play a league match to earn another spin."); return; }
                String json = "{\"ok\":true,\"index\":" + idx
                        + ",\"prize\":\"" + esc(LuckyWheel.PRIZES[idx]) + "\""
                        + ",\"budgetChange\":" + LuckyWheel.BUDGET_CHANGE[idx]
                        + ",\"pointsChange\":" + LuckyWheel.POINTS_CHANGE[idx]
                        + ",\"player\":" + playerJson(pl) + "}";
                sendJson(ex, 200, json);
            }
        });

        server.createContext("/api/admin/league/add", ex -> {
            if (!requireAdmin(ex)) return;
            Map<String, String> p = readForm(ex);
            synchronized (LOCK) {
                if (GameData.ended) { sendMsg(ex, false, "Competition ended."); return; }
                String name = p.getOrDefault("name", "").trim();
                if (name.isEmpty()) { sendMsg(ex, false, "League name required."); return; }
                League l = new League(GameData.nextLeagueId++, name);
                GameData.leagues.addLast(l);
                sendMsg(ex, true, "Added league: " + l.name + " (ID " + l.id + ")");
            }
        });

        server.createContext("/api/admin/team/add", ex -> {
            if (!requireAdmin(ex)) return;
            Map<String, String> p = readForm(ex);
            synchronized (LOCK) {
                if (GameData.ended) { sendMsg(ex, false, "Competition ended."); return; }
                League l = GameData.findLeague(toInt(p.get("leagueId")));
                String name = p.getOrDefault("name", "").trim();
                if (l == null || name.isEmpty()) { sendMsg(ex, false, "Valid league and team name required."); return; }
                Team t = GameData.addTeamInternal(name, l);
                sendMsg(ex, true, "Added team: " + t.name + " (ID " + t.id + ")");
            }
        });

        server.createContext("/api/admin/team/update", ex -> {
            if (!requireAdmin(ex)) return;
            Map<String, String> p = readForm(ex);
            synchronized (LOCK) {
                if (GameData.ended) { sendMsg(ex, false, "Competition ended."); return; }
                Team t = GameData.findTeam(toInt(p.get("teamId")));
                String name = p.getOrDefault("name", "").trim();
                if (t == null || name.isEmpty()) { sendMsg(ex, false, "Team not found or empty name."); return; }
                t.name = name;
                for (int i = 0; i < t.footballers.size(); i++) t.footballers.get(i).teamName = t.name;
                sendMsg(ex, true, "Updated team to " + t.name);
            }
        });

        server.createContext("/api/admin/team/delete", ex -> {
            if (!requireAdmin(ex)) return;
            Map<String, String> p = readForm(ex);
            synchronized (LOCK) {
                if (GameData.ended) { sendMsg(ex, false, "Competition ended."); return; }
                int tid = toInt(p.get("teamId"));
                if (GameData.findTeam(tid) == null) { sendMsg(ex, false, "Team not found."); return; }
                Admin.deleteTeam(tid);
                sendMsg(ex, true, "Team removed (owners refunded).");
            }
        });

        server.createContext("/api/admin/footballer/add", ex -> {
            if (!requireAdmin(ex)) return;
            Map<String, String> p = readForm(ex);
            synchronized (LOCK) {
                if (GameData.ended) { sendMsg(ex, false, "Competition ended."); return; }
                Team t = GameData.findTeam(toInt(p.get("teamId")));
                String name = p.getOrDefault("name", "").trim();
                int price = toInt(p.get("price"));
                if (t == null || name.isEmpty()) { sendMsg(ex, false, "Valid team and footballer name required."); return; }
                if (price <= 0) { sendMsg(ex, false, "Price must be positive."); return; }
                Footballer f = GameData.addFootballerInternal(name, t, price);
                sendMsg(ex, true, "Added " + f.name + " (ID " + f.id + ")");
            }
        });

        server.createContext("/api/admin/footballer/update", ex -> {
            if (!requireAdmin(ex)) return;
            Map<String, String> p = readForm(ex);
            synchronized (LOCK) {
                if (GameData.ended) { sendMsg(ex, false, "Competition ended."); return; }
                Footballer f = GameData.findFootballer(toInt(p.get("footballerId")));
                String name = p.getOrDefault("name", "").trim();
                int price = toInt(p.get("price"));
                if (f == null || name.isEmpty()) { sendMsg(ex, false, "Footballer not found or empty name."); return; }
                if (price <= 0) { sendMsg(ex, false, "Price must be positive."); return; }
                f.name = name;
                f.price = price;
                sendMsg(ex, true, "Updated " + f.name + " ($" + f.price + ")");
            }
        });

        server.createContext("/api/admin/footballer/delete", ex -> {
            if (!requireAdmin(ex)) return;
            Map<String, String> p = readForm(ex);
            synchronized (LOCK) {
                if (GameData.ended) { sendMsg(ex, false, "Competition ended."); return; }
                int fid = toInt(p.get("footballerId"));
                if (GameData.findFootballer(fid) == null) { sendMsg(ex, false, "Footballer not found."); return; }
                Admin.deleteFootballer(fid);
                sendMsg(ex, true, "Footballer removed (owners refunded).");
            }
        });

        server.createContext("/api/admin/match/play", ex -> {
            if (!requireAdmin(ex)) return;
            Map<String, String> p = readForm(ex);
            synchronized (LOCK) {
                if (GameData.ended) { sendMsg(ex, false, "Competition ended."); return; }
                League l = GameData.findLeague(toInt(p.get("leagueId")));
                if (l == null) { sendMsg(ex, false, "League not found."); return; }
                Footballer[] matchList = Competition.getLeagueFootballers(l);
                if (matchList.length == 0) { sendMsg(ex, false, "No footballers in this league."); return; }

                int[] goals = new int[matchList.length];
                String scorers = p.getOrDefault("scorers", "").trim();
                if (!scorers.isEmpty()) {
                    String[] pairs = scorers.split(",");
                    for (String pair : pairs) {
                        String[] kv = pair.split(":");
                        if (kv.length == 2) {
                            int fid = toInt(kv[0]), g = toInt(kv[1]);
                            if (g > 0) {
                                for (int i = 0; i < matchList.length; i++)
                                    if (matchList[i].id == fid) goals[i] += g;
                            }
                        }
                    }
                }
                Competition.applyMatch(matchList, goals);
                sendMsg(ex, true, l.name + " match completed! Points, prices & +1 Wheel Spin awarded.");
            }
        });

        server.createContext("/api/admin/end", ex -> {
            if (!requireAdmin(ex)) return;
            synchronized (LOCK) {
                Competition.endCompetition();
                sendMsg(ex, true, "Competition ended! Top 3 & Prize Winner finalized.");
            }
        });
    }

    private static boolean requireAdmin(HttpExchange ex) throws IOException {
        String token = extractAdminToken(ex);
        if (!AdminAuth.isValidToken(token)) {
            sendJson(ex, 401, "{\"ok\":false,\"message\":\"Unauthorized: Admin sign-in required.\"}");
            return false;
        }
        return true;
    }

    private static String extractAdminToken(HttpExchange ex) {
        String headerToken = ex.getRequestHeaders().getFirst("X-Admin-Token");
        if (headerToken != null && !headerToken.trim().isEmpty()) return headerToken.trim();
        String cookieHeader = ex.getRequestHeaders().getFirst("Cookie");
        if (cookieHeader != null) {
            for (String part : cookieHeader.split(";")) {
                String trimmed = part.trim();
                if (trimmed.startsWith("pitchxi_admin=")) {
                    return trimmed.substring("pitchxi_admin=".length()).trim();
                }
            }
        }
        return null;
    }

    private static Player findPlayer(int id) {
        for (int i = 0; i < GameData.players.size(); i++)
            if (GameData.players.get(i).id == id) return GameData.players.get(i);
        return null;
    }

    private static String buildStateJson() {
        StringBuilder sb = new StringBuilder();
        sb.append("{\"ended\":").append(GameData.ended).append(",\"leagues\":[");
        for (int i = 0; i < GameData.leagues.size(); i++) {
            League l = GameData.leagues.get(i);
            if (i > 0) sb.append(",");
            sb.append("{\"id\":").append(l.id).append(",\"name\":\"").append(esc(l.name)).append("\",\"teams\":[");
            for (int j = 0; j < l.teams.size(); j++) {
                Team t = l.teams.get(j);
                if (j > 0) sb.append(",");
                sb.append("{\"id\":").append(t.id).append(",\"name\":\"").append(esc(t.name))
                  .append("\",\"leagueId\":").append(t.leagueId).append(",\"footballers\":[");
                for (int k = 0; k < t.footballers.size(); k++) {
                    Footballer f = t.footballers.get(k);
                    if (k > 0) sb.append(",");
                    sb.append("{\"id\":").append(f.id).append(",\"name\":\"").append(esc(f.name))
                      .append("\",\"teamId\":").append(f.teamId).append(",\"teamName\":\"").append(esc(f.teamName))
                      .append("\",\"price\":").append(f.price).append(",\"points\":").append(f.points).append("}");
                }
                sb.append("]}");
            }
            sb.append("]}");
        }
        sb.append("],\"players\":[");
        for (int i = 0; i < GameData.players.size(); i++) {
            if (i > 0) sb.append(",");
            sb.append(playerJson(GameData.players.get(i)));
        }
        sb.append("],\"rankings\":[");
        Player[] ranked = Competition.getRankedPlayers();
        for (int i = 0; i < ranked.length; i++) {
            if (i > 0) sb.append(",");
            sb.append("{\"rank\":").append(i + 1).append(",\"id\":").append(ranked[i].id)
              .append(",\"username\":\"").append(esc(ranked[i].username))
              .append("\",\"points\":").append(ranked[i].points)
              .append(",\"budget\":").append(ranked[i].budget)
              .append(",\"squadSize\":").append(ranked[i].myTeam.size()).append("}");
        }
        sb.append("],\"wheelPrizes\":[");
        for (int i = 0; i < LuckyWheel.PRIZES.length; i++) {
            if (i > 0) sb.append(",");
            sb.append("{\"label\":\"").append(esc(LuckyWheel.PRIZES[i]))
              .append("\",\"budgetChange\":").append(LuckyWheel.BUDGET_CHANGE[i])
              .append(",\"pointsChange\":").append(LuckyWheel.POINTS_CHANGE[i]).append("}");
        }
        sb.append("],\"credentials\":{\"admin\":[{\"username\":\"").append(esc(AdminAuth.getUsername()))
          .append("\",\"password\":\"").append(esc(AdminAuth.getPassword()))
          .append("\",\"role\":\"admin\"}],\"managers\":[");
        for (int i = 0; i < GameData.players.size(); i++) {
            Player pl = GameData.players.get(i);
            if (i > 0) sb.append(",");
            sb.append("{\"username\":\"").append(esc(pl.username))
              .append("\",\"password\":\"").append(esc(pl.password))
              .append("\",\"role\":\"player\"}");
        }
        sb.append("]}}");
        return sb.toString();
    }

    private static String playerJson(Player pl) {
        StringBuilder sb = new StringBuilder();
        sb.append("{\"id\":").append(pl.id)
          .append(",\"username\":\"").append(esc(pl.username))
          .append("\",\"budget\":").append(pl.budget)
          .append(",\"points\":").append(pl.points)
          .append(",\"wheelSpins\":").append(pl.wheelSpins)
          .append(",\"teamIds\":[");
        for (int i = 0; i < pl.myTeam.size(); i++) {
            if (i > 0) sb.append(",");
            sb.append(pl.myTeam.get(i).id);
        }
        sb.append("]}");
        return sb.toString();
    }

    private static Map<String, String> readForm(HttpExchange ex) throws IOException {
        String body = new String(ex.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
        Map<String, String> map = new HashMap<>();
        if (body.isEmpty()) return map;
        for (String pair : body.split("&")) {
            int eq = pair.indexOf('=');
            if (eq > 0) {
                String k = URLDecoder.decode(pair.substring(0, eq), StandardCharsets.UTF_8);
                String v = URLDecoder.decode(pair.substring(eq + 1), StandardCharsets.UTF_8);
                map.put(k, v);
            }
        }
        return map;
    }

    private static void serveFile(HttpExchange ex, String filePath, String contentType) throws IOException {
        Path p = Paths.get(filePath);
        if (!Files.exists(p)) {
            try {
                Path base = Paths.get(WebServer.class.getProtectionDomain().getCodeSource().getLocation().toURI());
                if (!Files.isDirectory(base)) base = base.getParent();
                p = base.resolve(filePath);
                if (!Files.exists(p) && base.getParent() != null) {
                    p = base.getParent().resolve(filePath);
                }
            } catch (Exception ignored) { }
        }
        if (!Files.exists(p)) {
            byte[] err = ("Missing file: " + filePath).getBytes(StandardCharsets.UTF_8);
            ex.sendResponseHeaders(404, err.length);
            try (OutputStream os = ex.getResponseBody()) { os.write(err); }
            return;
        }
        byte[] bytes = Files.readAllBytes(p);
        ex.getResponseHeaders().set("Content-Type", contentType);
        ex.getResponseHeaders().set("Cache-Control", "no-store");
        ex.sendResponseHeaders(200, bytes.length);
        try (OutputStream os = ex.getResponseBody()) { os.write(bytes); }
    }

    private static void sendMsg(HttpExchange ex, boolean ok, String msg) throws IOException {
        sendJson(ex, 200, "{\"ok\":" + ok + ",\"message\":\"" + esc(msg) + "\"}");
    }

    private static void sendJson(HttpExchange ex, int status, String json) throws IOException {
        byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
        ex.getResponseHeaders().set("Content-Type", "application/json; charset=UTF-8");
        ex.getResponseHeaders().set("Cache-Control", "no-store");
        ex.sendResponseHeaders(status, bytes.length);
        try (OutputStream os = ex.getResponseBody()) { os.write(bytes); }
    }

    private static int toInt(String s) {
        if (s == null) return -1;
        try { return Integer.parseInt(s.trim()); }
        catch (NumberFormatException e) { return -1; }
    }

    private static String esc(String s) {
        if (s == null) return "";
        return s.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n").replace("\r", "");
    }
}
