import java.util.LinkedList;
import java.util.Scanner;

public class Player {
    int id;
    String username;
    String password;
    int budget = 220000;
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
        System.out.println("My Squad (" + myTeam.size() + " players, Min 11) | Budget: " + budget + " | Points: " + points);
        for (int i = 0; i < myTeam.size(); i++)
            myTeam.get(i).showPlayer();
    }

    public void playerMenu(Scanner cin) {
        int ch;
        do {
            System.out.println("\n--- Player: " + username + " | Budget: " + budget
                    + " | Pts: " + points + " | Team: " + myTeam.size() + " (Min 11) | Spins: " + wheelSpins + " ---");
            System.out.println("1. Show All  2. Search  3. Buy  4. Sell  5. Replace  6. My Team  7. Rankings  8. Lucky Wheel");
            System.out.println("9. Change Username/Password  10. Delete Account  0. Logout");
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
                case 9: updateAccountCli(cin); break;
                case 10:
                    if (deleteAccountCli(cin)) return;
                    break;
                case 0: break;
                default: System.out.println("Invalid choice.");
            }
        } while (ch != 0);
    }

    private void updateAccountCli(Scanner cin) {
        System.out.print("Current password: ");
        String curPw = cin.next();
        if (!password.equals(curPw)) { System.out.println("Current password is incorrect."); return; }

        System.out.print("New username (or '-' to keep '" + username + "'): ");
        String newU = cin.next();
        System.out.print("New password (or '-' to keep current): ");
        String newPw = cin.next();

        boolean changeUser = !newU.equals("-") && !newU.equals(username);
        boolean changePass = !newPw.equals("-") && !newPw.equals(password);
        if (!changeUser && !changePass) { System.out.println("No changes made."); return; }

        if (changeUser) {
            if (AdminAuth.isReservedUsername(newU)) { System.out.println("Username already exists."); return; }
            for (int i = 0; i < GameData.players.size(); i++) {
                Player other = GameData.players.get(i);
                if (other.id != id && other.username.equals(newU)) {
                    System.out.println("Username already exists."); return;
                }
            }
            username = newU;
        }
        if (changePass) password = newPw;
        System.out.println("Account updated! Username: " + username);
    }

    private boolean deleteAccountCli(Scanner cin) {
        System.out.print("Confirm password to permanently delete account: ");
        String pw = cin.next();
        if (!password.equals(pw)) { System.out.println("Incorrect password."); return false; }
        GameData.removePlayerById(id);
        System.out.println("Account deleted.");
        return true;
    }
}
