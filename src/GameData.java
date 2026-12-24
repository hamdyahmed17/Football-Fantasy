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
        leagues.addLast(l1);
        leagues.addLast(l2);

        Team t1 = addTeamInternal("Liverpool", l1);
        Team t2 = addTeamInternal("Man City", l1);
        Team t3 = addTeamInternal("Real Madrid", l2);
        Team t4 = addTeamInternal("Barcelona", l2);

        Footballer[] f = {
            addFootballerInternal("Salah", t1, 22000), addFootballerInternal("Van Dijk", t1, 18000), addFootballerInternal("Alisson", t1, 15000),
            addFootballerInternal("Haaland", t2, 24000), addFootballerInternal("Foden", t2, 19000), addFootballerInternal("Ederson", t2, 15000),
            addFootballerInternal("Mbappe", t3, 24000), addFootballerInternal("Bellingham", t3, 21000), addFootballerInternal("Courtois", t3, 16000),
            addFootballerInternal("Yamal", t4, 21000), addFootballerInternal("Pedri", t4, 18000), addFootballerInternal("Kounde", t4, 15000)
        };

        Player p1 = new Player(nextPlayerId++, "hamdy", "111");
        Player p2 = new Player(nextPlayerId++, "omar", "222");
        Player p3 = new Player(nextPlayerId++, "ahmed", "333");
        players.addLast(p1);
        players.addLast(p2);
        players.addLast(p3);

        Footballer[] s1 = {f[0], f[1], f[2], f[4], f[11]};
        Footballer[] s2 = {f[3], f[5], f[7], f[10], f[2]};
        Footballer[] s3 = {f[6], f[8], f[9], f[1], f[5]};
        for (int i = 0; i < 5; i++) {
            p1.myTeam.addLast(s1[i]); p1.budget -= s1[i].price;
            p2.myTeam.addLast(s2[i]); p2.budget -= s2[i].price;
            p3.myTeam.addLast(s3[i]); p3.budget -= s3[i].price;
        }
    }
}
