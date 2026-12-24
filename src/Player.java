import java.util.LinkedList;
import java.util.Scanner;

public class Player {
    int id;
    String username;
    String password;
    int budget = 100000;
    int points = 0;
    int wheelSpins = 1;
    LinkedList<Footballer> myTeam = new LinkedList<>();

    public Player(int id, String username, String password) {
        this.id = id;
        this.username = username;
        this.password = password;
    }

    public void buy(Footballer f) {
        if (f == null) { System.out.println("Footballer not found."); return; }
        if (myTeam.contains(f)) { System.out.println("Already in your team."); return; }
        if (budget < f.price) { System.out.println("Not enough budget."); return; }

        budget = budget - f.price;
        myTeam.addLast(f);
        System.out.println("Bought " + f.name + ". Budget now: " + budget);
    }

    public void sell(Footballer f) {
        if (f == null || !myTeam.contains(f)) { System.out.println("Not in your team."); return; }

        removeFromMyTeam(f.id);
        budget = budget + f.price;
        System.out.println("Sold " + f.name + ". Budget now: " + budget);
    }

    public void replace(Footballer oldF, Footballer newF) {
        if (oldF == null || newF == null || !myTeam.contains(oldF)) {
            System.out.println("Invalid IDs.");
            return;
        }
        if (myTeam.contains(newF)) { System.out.println("You already own the new footballer."); return; }
        if (budget + oldF.price < newF.price) { System.out.println("Not enough budget."); return; }

        budget = budget + oldF.price - newF.price;
        int n = myTeam.size();
        for (int i = 0; i < n; i++) {
            Footballer curr = myTeam.removeFirst();
            if (curr.id == oldF.id) myTeam.addLast(newF);
            else myTeam.addLast(curr);
        }
        System.out.println("Replaced " + oldF.name + " with " + newF.name + ". Budget now: " + budget);
    }

    public void removeFromMyTeam(int fid) {
        int n = myTeam.size();
        for (int i = 0; i < n; i++) {
            Footballer curr = myTeam.removeFirst();
            if (curr.id != fid) myTeam.addLast(curr);
        }
    }

    public void showMyTeam() {
        System.out.println("My Squad (" + myTeam.size() + " players, Min 5) | Budget: " + budget + " | Points: " + points);
        for (int i = 0; i < myTeam.size(); i++)
            myTeam.get(i).showPlayer();
    }

    public void playerMenu(Scanner cin) {
        int ch;
        do {
            System.out.println("\n--- Player: " + username + " | Budget: " + budget
                    + " | Pts: " + points + " | Team: " + myTeam.size() + " (Min 5) | Spins: " + wheelSpins + " ---");
            System.out.println("1. Show All  2. Search  3. Buy  4. Sell  5. Replace  6. My Team  7. Rankings  8. Lucky Wheel  0. Logout");
            System.out.print("Choice: ");
            ch = cin.nextInt();

            if (GameData.ended && ((ch >= 3 && ch <= 5) || ch == 8)) {
                System.out.println("Competition ended.");
                continue;
            }

            switch (ch) {
                case 1: GameData.showAllData(); break;
                case 2: Admin.searchFootballer(cin); break;
                case 3:
                    System.out.print("Footballer ID to buy: ");
                    buy(GameData.findFootballer(cin.nextInt()));
                    break;
                case 4:
                    System.out.print("Footballer ID to sell: ");
                    sell(GameData.findFootballer(cin.nextInt()));
                    break;
                case 5:
                    System.out.print("Your Footballer ID to replace: ");
                    Footballer oldF = GameData.findFootballer(cin.nextInt());
                    System.out.print("New Footballer ID: ");
                    replace(oldF, GameData.findFootballer(cin.nextInt()));
                    break;
                case 6: showMyTeam(); break;
                case 7: Competition.showRankings(false); break;
                case 8: LuckyWheel.spin(this); break;
                case 0: break;
                default: System.out.println("Invalid choice.");
            }
        } while (ch != 0);
    }
}
