import java.util.Scanner;

public class Admin {

    public static void adminMenu(Scanner cin) {
        int ch;
        do {
            System.out.println("\n--- ADMIN MENU ---");
            System.out.println("1. Add League  2. Add Team  3. Update Team  4. Remove Team");
            System.out.println("5. Add Footballer  6. Update Footballer  7. Remove Footballer");
            System.out.println("8. Show All  9. Play League Match  10. End Competition (Top 3 & Prize)  0. Back");
            System.out.print("Choice: ");
            ch = cin.nextInt();

            if (GameData.ended && ch >= 1 && ch <= 7) {
                System.out.println("Competition ended.");
                continue;
            }

            switch (ch) {
                case 1: addLeague(cin); break;
                case 2: addTeam(cin); break;
                case 3: updateTeam(cin); break;
                case 4: System.out.print("Team ID to remove: "); deleteTeam(cin.nextInt()); break;
                case 5: addFootballer(cin); break;
                case 6: updateFootballer(cin); break;
                case 7: System.out.print("Footballer ID to remove: "); deleteFootballer(cin.nextInt()); break;
                case 8: GameData.showAllData(); break;
                case 9: Competition.playMatch(cin); break;
                case 10: Competition.endCompetition(); break;
                case 0: break;
                default: System.out.println("Invalid choice.");
            }
        } while (ch != 0);
    }

    public static void addLeague(Scanner cin) {
        System.out.print("League Name: ");
        GameData.leagues.addLast(new League(GameData.nextLeagueId++, GameData.readLine(cin)));
        System.out.println("League added.");
    }

    public static void addTeam(Scanner cin) {
        System.out.print("League ID: ");
        League l = GameData.findLeague(cin.nextInt());
        if (l == null) { System.out.println("League not found."); return; }
        System.out.print("Team Name: ");
        Team nt = GameData.addTeamInternal(GameData.readLine(cin), l);
        System.out.println("Team added with ID " + nt.id);
    }

    public static void updateTeam(Scanner cin) {
        System.out.print("Team ID to update: ");
        Team ut = GameData.findTeam(cin.nextInt());
        if (ut == null) { System.out.println("Team not found."); return; }
        System.out.print("New Team Name: ");
        ut.name = GameData.readLine(cin);
        for (int i = 0; i < ut.footballers.size(); i++)
            ut.footballers.get(i).teamName = ut.name;
        System.out.println("Team updated.");
    }

    public static void addFootballer(Scanner cin) {
        System.out.print("Team ID: ");
        Team tf = GameData.findTeam(cin.nextInt());
        if (tf == null) { System.out.println("Team not found."); return; }
        System.out.print("Footballer Name: ");
        String fn = GameData.readLine(cin);
        System.out.print("Price: ");
        int price = cin.nextInt();
        if (price <= 0) { System.out.println("Price must be positive."); return; }
        GameData.addFootballerInternal(fn, tf, price);
        System.out.println("Footballer added.");
    }

    public static void updateFootballer(Scanner cin) {
        System.out.print("Footballer ID to update: ");
        Footballer uf = GameData.findFootballer(cin.nextInt());
        if (uf == null) { System.out.println("Not found."); return; }
        System.out.print("New Name: ");
        String newName = GameData.readLine(cin);
        System.out.print("New Price: ");
        int newPrice = cin.nextInt();
        if (newPrice <= 0) { System.out.println("Price must be positive."); return; }
        uf.name = newName;
        uf.price = newPrice;
        System.out.println("Footballer updated.");
    }

    public static void searchFootballer(Scanner cin) {
        System.out.print("Enter Footballer Name: ");
        String target = GameData.readLine(cin);
        boolean found = false;
        for (int i = 0; i < GameData.footballers.size(); i++) {
            Footballer f = GameData.footballers.get(i);
            if (f.name.equalsIgnoreCase(target)) {
                System.out.println("Found -> ID: " + f.id + " | Name: " + f.name
                        + " | Team: " + f.teamName + " | Points: " + f.points + " | Price: " + f.price);
                found = true;
            }
        }
        if (!found) System.out.println("Footballer not found.");
    }

    public static void deleteFootballer(int id) {
        Footballer f = GameData.findFootballer(id);
        if (f == null) { System.out.println("Not found."); return; }

        int fn = GameData.footballers.size();
        for (int i = 0; i < fn; i++) {
            Footballer curr = GameData.footballers.removeFirst();
            if (curr.id != id) GameData.footballers.addLast(curr);
        }
        Team t = GameData.findTeam(f.teamId);
        if (t != null) t.removeFootballer(id);

        for (int i = 0; i < GameData.players.size(); i++) {
            Player p = GameData.players.get(i);
            if (p.myTeam.contains(f)) {
                p.removeFromMyTeam(id);
                p.budget += f.price;
            }
        }
        System.out.println("Footballer removed.");
    }

    public static void deleteTeam(int tid) {
        Team t = GameData.findTeam(tid);
        if (t == null) { System.out.println("Team not found."); return; }
        while (!t.footballers.isEmpty()) deleteFootballer(t.footballers.get(0).id);

        League l = GameData.findLeague(t.leagueId);
        if (l != null) l.removeTeam(tid);

        int tn = GameData.teams.size();
        for (int i = 0; i < tn; i++) {
            Team curr = GameData.teams.removeFirst();
            if (curr.id != tid) GameData.teams.addLast(curr);
        }
        System.out.println("Team removed.");
    }
}
