import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.HashMap;
import java.util.Iterator;
import java.util.Map;

public class AdminAuth {
    private static final SecureRandom RNG = new SecureRandom();
    private static final long TOKEN_TTL_MS = 12L * 60L * 60L * 1000L; // 12 hours
    private static final Map<String, Long> ACTIVE_TOKENS = new HashMap<>();

    private static final String DEFAULT_ADMIN_USER = "Admin";
    private static final String DEFAULT_ADMIN_PASS = "Admin123";

    private static String adminUser;
    private static String adminPass;
    private static boolean loaded = false;

    private static synchronized void ensureLoaded() {
        if (loaded) return;
        loaded = true;

        Map<String, String> envFile = readDotEnv();
        String u = firstNonEmpty(System.getenv("PITCHXI_ADMIN_USER"), envFile.get("PITCHXI_ADMIN_USER"));
        String p = firstNonEmpty(System.getenv("PITCHXI_ADMIN_PASS"), envFile.get("PITCHXI_ADMIN_PASS"));
        adminUser = (u == null || u.isEmpty()) ? DEFAULT_ADMIN_USER : u;
        adminPass = (p == null || p.isEmpty()) ? DEFAULT_ADMIN_PASS : p;
    }

    public static String getUsername() {
        ensureLoaded();
        return adminUser;
    }

    public static String getPassword() {
        ensureLoaded();
        return adminPass;
    }

    public static boolean verify(String username, String password) {
        ensureLoaded();
        if (adminUser == null || adminPass == null || username == null || password == null) return false;
        boolean userOk = constantTimeEquals(username, adminUser);
        boolean passOk = constantTimeEquals(password, adminPass);
        return userOk && passOk;
    }

    public static boolean isReservedUsername(String username) {
        ensureLoaded();
        if (username == null) return false;
        String trimmed = username.trim();
        if (trimmed.equalsIgnoreCase("admin")) return true;
        return adminUser != null && trimmed.equalsIgnoreCase(adminUser);
    }

    public static synchronized String issueToken() {
        pruneExpired();
        byte[] bytes = new byte[32];
        RNG.nextBytes(bytes);
        StringBuilder hex = new StringBuilder(64);
        for (byte b : bytes) hex.append(String.format("%02x", b));
        String token = hex.toString();
        ACTIVE_TOKENS.put(token, System.currentTimeMillis() + TOKEN_TTL_MS);
        return token;
    }

    public static synchronized boolean isValidToken(String token) {
        if (token == null || token.isEmpty()) return false;
        pruneExpired();
        Long exp = ACTIVE_TOKENS.get(token);
        return exp != null && exp > System.currentTimeMillis();
    }

    public static synchronized void revokeToken(String token) {
        if (token != null) ACTIVE_TOKENS.remove(token);
    }

    private static void pruneExpired() {
        long now = System.currentTimeMillis();
        Iterator<Map.Entry<String, Long>> it = ACTIVE_TOKENS.entrySet().iterator();
        while (it.hasNext()) {
            if (it.next().getValue() <= now) it.remove();
        }
    }

    private static boolean constantTimeEquals(String a, String b) {
        return MessageDigest.isEqual(
            a.getBytes(StandardCharsets.UTF_8),
            b.getBytes(StandardCharsets.UTF_8)
        );
    }

    private static String firstNonEmpty(String a, String b) {
        if (a != null && !a.trim().isEmpty()) return a.trim();
        if (b != null && !b.trim().isEmpty()) return b.trim();
        return null;
    }

    private static Map<String, String> readDotEnv() {
        Map<String, String> map = new HashMap<>();
        Path envPath = Paths.get(".env");
        if (!Files.exists(envPath)) {
            try {
                Path base = Paths.get(AdminAuth.class.getProtectionDomain().getCodeSource().getLocation().toURI());
                if (!Files.isDirectory(base)) base = base.getParent();
                Path candidate = base.resolve(".env");
                if (Files.exists(candidate)) envPath = candidate;
                else if (base.getParent() != null && Files.exists(base.getParent().resolve(".env"))) {
                    envPath = base.getParent().resolve(".env");
                }
            } catch (Exception ignored) { }
        }
        if (!Files.exists(envPath)) return map;

        try {
            for (String rawLine : Files.readAllLines(envPath, StandardCharsets.UTF_8)) {
                String line = rawLine.trim();
                if (line.isEmpty() || line.startsWith("#")) continue;
                int eq = line.indexOf('=');
                if (eq <= 0) continue;
                String k = line.substring(0, eq).trim();
                String v = line.substring(eq + 1).trim();
                if ((v.startsWith("\"") && v.endsWith("\"") && v.length() >= 2)
                        || (v.startsWith("'") && v.endsWith("'") && v.length() >= 2)) {
                    v = v.substring(1, v.length() - 1);
                }
                map.put(k, v);
            }
        } catch (IOException ignored) { }
        return map;
    }
}
