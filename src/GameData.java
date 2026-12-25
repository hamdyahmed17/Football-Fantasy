import java.util.LinkedList;
import java.util.Scanner;

public class GameData {
    static LinkedList<League> leagues = new LinkedList<>();
    static LinkedList<Team> teams = new LinkedList<>();
    static LinkedList<Footballer> footballers = new LinkedList<>();
    static LinkedList<Player> players = new LinkedList<>();

    static int nextLeagueId = 1, nextTeamId = 1, nextFootballerId = 1, nextPlayerId = 1;
    static boolean ended = false;

    public static String readLine(Scanner cin) {
        cin.nextLine();
        return cin.nextLine();
    }

    public static League findLeague(int id) {
        for (int i = 0; i < leagues.size(); i++)
            if (leagues.get(i).id == id) return leagues.get(i);
        return null;
    }

    public static Team findTeam(int id) {
        for (int i = 0; i < teams.size(); i++)
            if (teams.get(i).id == id) return teams.get(i);
        return null;
    }

    public static Footballer findFootballer(int id) {
        for (int i = 0; i < footballers.size(); i++)
            if (footballers.get(i).id == id) return footballers.get(i);
        return null;
    }

    public static void removePlayerById(int pid) {
        int n = players.size();
        for (int i = 0; i < n; i++) {
            Player curr = players.removeFirst();
            if (curr.id != pid) players.addLast(curr);
        }
    }

    public static void showAllData() {
        for (int i = 0; i < leagues.size(); i++)
            leagues.get(i).showLeague();
    }

    public static Team addTeamInternal(String name, League l) {
        Team t = new Team(nextTeamId++, name, l.id);
        teams.addLast(t);
        l.teams.addLast(t);
        return t;
    }

    public static Footballer addFootballerInternal(String name, Team t, int price) {
        Footballer f = new Footballer(nextFootballerId++, name, t.id, t.name, price);
        footballers.addLast(f);
        t.footballers.addLast(f);
        return f;
    }

    public static void loadSampleData() {
        League l1 = new League(nextLeagueId++, "Premier League");
        League l2 = new League(nextLeagueId++, "La Liga");
        League l3 = new League(nextLeagueId++, "Serie A");
        League l4 = new League(nextLeagueId++, "Bundesliga");
        League l5 = new League(nextLeagueId++, "Ligue 1");
        League l6 = new League(nextLeagueId++, "Saudi Pro League");
        League l7 = new League(nextLeagueId++, "MLS");
        leagues.addLast(l1);
        leagues.addLast(l2);
        leagues.addLast(l3);
        leagues.addLast(l4);
        leagues.addLast(l5);
        leagues.addLast(l6);
        leagues.addLast(l7);

        Team t1 = addTeamInternal("Liverpool", l1);
        Team t2 = addTeamInternal("Man City", l1);
        Team t3 = addTeamInternal("Real Madrid", l2);
        Team t4 = addTeamInternal("Barcelona", l2);
        Team t5 = addTeamInternal("Arsenal", l1);
        Team t6 = addTeamInternal("Atletico Madrid", l2);
        Team t7 = addTeamInternal("Inter Milan", l3);
        Team t8 = addTeamInternal("AC Milan", l3);
        Team t9 = addTeamInternal("Bayern Munich", l4);
        Team t10 = addTeamInternal("Bayer Leverkusen", l4);
        Team t11 = addTeamInternal("PSG", l5);
        Team t12 = addTeamInternal("Marseille", l5);
        Team t13 = addTeamInternal("Al-Nassr", l6);
        Team t14 = addTeamInternal("Inter Miami", l7);

        // Premier League
        addFootballerInternal("Salah", t1, 22000); addFootballerInternal("Van Dijk", t1, 18000); addFootballerInternal("Alisson", t1, 15000);
        addFootballerInternal("Haaland", t2, 24000); addFootballerInternal("Foden", t2, 19000); addFootballerInternal("Ederson", t2, 15000);
        // La Liga
        addFootballerInternal("Mbappe", t3, 24000); addFootballerInternal("Bellingham", t3, 21000); addFootballerInternal("Courtois", t3, 16000);
        addFootballerInternal("Yamal", t4, 21000); addFootballerInternal("Pedri", t4, 18000); addFootballerInternal("Kounde", t4, 15000);
        // Premier League & La Liga expansions
        addFootballerInternal("Saka", t5, 22000); addFootballerInternal("Odegaard", t5, 20000); addFootballerInternal("Saliba", t5, 19000);
        addFootballerInternal("Griezmann", t6, 19000); addFootballerInternal("Alvarez", t6, 20000); addFootballerInternal("Oblak", t6, 16000);
        // Serie A
        addFootballerInternal("Lautaro", t7, 22000); addFootballerInternal("Barella", t7, 19000); addFootballerInternal("Bastoni", t7, 17000);
        addFootballerInternal("Leao", t8, 20000); addFootballerInternal("Pulisic", t8, 18000); addFootballerInternal("Maignan", t8, 16000);
        // Bundesliga
        addFootballerInternal("Kane", t9, 23000); addFootballerInternal("Musiala", t9, 21000); addFootballerInternal("Neuer", t9, 15000);
        addFootballerInternal("Wirtz", t10, 21000); addFootballerInternal("Xhaka", t10, 17000); addFootballerInternal("Tah", t10, 16000);
        // Ligue 1
        addFootballerInternal("Dembele", t11, 21000); addFootballerInternal("Hakimi", t11, 18000); addFootballerInternal("Donnarumma", t11, 16000);
        addFootballerInternal("Rabiot", t12, 16000); addFootballerInternal("Hojbjerg", t12, 15000); addFootballerInternal("Rulli", t12, 14000);
        // Saudi Pro League
        addFootballerInternal("Ronaldo", t13, 22000); addFootballerInternal("Mane", t13, 17000); addFootballerInternal("Laporte", t13, 16000);
        // MLS
        addFootballerInternal("Messi", t14, 23000); addFootballerInternal("Suarez", t14, 17000); addFootballerInternal("Busquets", t14, 15000);

        // Demo season scoring baseline
        findFootballer(1).points = 15;   // Salah
        findFootballer(4).points = 15;   // Haaland
        findFootballer(7).points = 10;   // Mbappe
        findFootballer(8).points = 10;   // Bellingham
        findFootballer(11).points = 5;   // Pedri
        findFootballer(23).points = 5;   // Pulisic
        findFootballer(25).points = 5;   // Kane
        findFootballer(26).points = 5;   // Musiala
        findFootballer(28).points = 5;   // Wirtz
        findFootballer(32).points = 5;   // Hakimi
        findFootballer(40).points = 10;  // Messi

        // Preloaded demo manager accounts (password: 1234) — full 11-player squads
        seedDemoManager("Hamdy", "1234", new int[]{1, 10, 38, 8, 11, 42, 2, 32, 12, 39, 3});
        seedDemoManager("Eljaghawy", "1234", new int[]{4, 22, 16, 26, 23, 35, 21, 15, 30, 12, 33});
        seedDemoManager("Ahmed", "1234", new int[]{7, 31, 41, 28, 11, 34, 39, 2, 21, 30, 9});
        seedDemoManager("Omar", "1234", new int[]{40, 25, 38, 29, 20, 42, 30, 15, 12, 39, 27});
    }

    private static void seedDemoManager(String username, String password, int[] footballerIds) {
        Player p = new Player(nextPlayerId++, username, password);
        for (int fid : footballerIds) {
            Footballer f = findFootballer(fid);
            if (f != null && p.budget >= f.price) {
                p.budget -= f.price;
                p.myTeam.addLast(f);
                p.points += f.points;
            }
        }
        players.addLast(p);
    }
}
