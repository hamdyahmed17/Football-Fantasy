import java.util.Scanner;

public class Competition {

    public static void playMatch(Scanner cin) {
        if (GameData.ended) { System.out.println("Competition ended."); return; }
        System.out.print("Enter League ID of the match: ");
        League l = GameData.findLeague(cin.nextInt());
        if (l == null) { System.out.println("League not found."); return; }

        Footballer[] matchList = getLeagueFootballers(l);
        if (matchList.length == 0) { System.out.println("No footballers in this league."); return; }

        int[] goals = new int[matchList.length];
        System.out.println("Footballers in " + l.name + ":");
        for (int i = 0; i < matchList.length; i++) matchList[i].showPlayer();

        int fid;
        do {
            System.out.print("Enter Footballer ID who scored (0 to finish): ");
            fid = cin.nextInt();
            if (fid != 0) {
                int pos = -1;
                for (int i = 0; i < matchList.length; i++)
                    if (matchList[i].id == fid) pos = i;
                if (pos == -1) System.out.println("Not in this league.");
                else {
                    System.out.print("Goals scored: ");
                    int g = cin.nextInt();
                    if (g > 0) goals[pos] += g;
                }
            }
        } while (fid != 0);

        applyMatch(matchList, goals);
        System.out.println("Match updated! Points, prices & Lucky Wheel spins adjusted.");
        showRankings(false);
    }

    public static Footballer[] getLeagueFootballers(League l) {
        int total = 0;
        for (int i = 0; i < l.teams.size(); i++)
            total += l.teams.get(i).footballers.size();

        Footballer[] matchList = new Footballer[total];
        int idx = 0;
        for (int i = 0; i < l.teams.size(); i++) {
            Team t = l.teams.get(i);
            for (int j = 0; j < t.footballers.size(); j++)
                matchList[idx++] = t.footballers.get(j);
        }
        return matchList;
    }

    public static void applyMatch(Footballer[] matchList, int[] goals) {
        for (int i = 0; i < matchList.length; i++) {
            Footballer f = matchList[i];
            if (goals[i] > 0) {
                int addPts = goals[i] * 5;
                f.points += addPts;
                f.price += addPts * 500;
            } else {
                f.price -= 1000;
                if (f.price < 1000) f.price = 1000;
            }
        }

        for (int i = 0; i < GameData.players.size(); i++) {
            Player p = GameData.players.get(i);
            p.wheelSpins++;
            if (p.myTeam.size() >= 11)
                for (int j = 0; j < matchList.length; j++)
                    if (goals[j] > 0 && p.myTeam.contains(matchList[j]))
                        p.points += goals[j] * 5;
        }
    }

    public static Player[] getRankedPlayers() {
        int count = 0;
        for (int i = 0; i < GameData.players.size(); i++)
            if (GameData.players.get(i).myTeam.size() >= 11) count++;

        Player[] arr = new Player[count];
        int idx = 0;
        for (int i = 0; i < GameData.players.size(); i++)
            if (GameData.players.get(i).myTeam.size() >= 11) arr[idx++] = GameData.players.get(i);

        for (int i = 0; i < arr.length - 1; i++) {
            for (int j = 0; j < arr.length - i - 1; j++) {
                if (arr[j].points < arr[j + 1].points) {
                    Player temp = arr[j];
                    arr[j] = arr[j + 1];
                    arr[j + 1] = temp;
                }
            }
        }
        return arr;
    }

    public static void showRankings(boolean top3Only) {
        Player[] arr = getRankedPlayers();
        if (arr.length == 0) { System.out.println("No ranked players yet (need Min 11 footballers)."); return; }

        int limit = (top3Only && arr.length > 3) ? 3 : arr.length;

        System.out.println(top3Only ? "\n=== TOP 3 PLAYERS ===" : "\n=== PLAYER RANKINGS ===");
        for (int i = 0; i < limit; i++)
            System.out.println("#" + (i + 1) + " " + arr[i].username + " - " + arr[i].points + " pts");

        if (GameData.ended) System.out.println("PRIZE WINNER (Top 1): " + arr[0].username + " wins the Competition Prize!");
    }

    public static void endCompetition() {
        GameData.ended = true;
        System.out.println("\n*** COMPETITION ENDED ***");
        showRankings(true);
    }
}
