import java.util.Scanner;

public class Main {
    static Scanner cin = new Scanner(System.in);

    public static void main(String[] args) {
        GameData.loadSampleData();

        int mode;
        do {
            System.out.println("\n===== FOOTBALL FANTASY =====");
            System.out.println("1. CLI Mode (Terminal)");
            System.out.println("2. Web UI Mode (HTML / CSS / JS)");
            System.out.println("0. Exit");
            System.out.print("Select Mode: ");
            mode = cin.nextInt();

            switch (mode) {
                case 1: runCli(); break;
                case 2: WebServer.start(8080, cin); break;
                case 0: System.out.println("Goodbye!"); break;
                default: System.out.println("Invalid choice.");
            }
        } while (mode != 0);
        cin.close();
    }

    static void runCli() {
        int choice;
        do {
            System.out.println("\n===== FOOTBALL FANTASY (CLI) =====");
            System.out.println("1. Register Player (100K Budget)");
            System.out.println("2. Player Login");
            System.out.println("3. Admin Login");
            System.out.println("4. Show Rankings");
            System.out.println("0. Back to Mode Selection");
            System.out.print("Choice: ");
            choice = cin.nextInt();

            switch (choice) {
                case 1: registerPlayer(); break;
                case 2: loginPlayer(); break;
                case 3: loginAdmin(); break;
                case 4: Competition.showRankings(false); break;
                case 0: break;
                default: System.out.println("Invalid choice.");
            }
        } while (choice != 0);
    }

    static void registerPlayer() {
        if (GameData.ended) { System.out.println("Competition ended."); return; }
        System.out.print("Username: ");
        String u = cin.next();
        if (u.equals("admin")) { System.out.println("Username already exists."); return; }
        for (int i = 0; i < GameData.players.size(); i++)
            if (GameData.players.get(i).username.equals(u)) { System.out.println("Username already exists."); return; }

        System.out.print("Password: ");
        Player pl = new Player(GameData.nextPlayerId++, u, cin.next());
        GameData.players.addLast(pl);
        System.out.println("Registered! ID: " + pl.id + " | Startup Budget: " + pl.budget);
    }

    static void loginPlayer() {
        System.out.print("Username: ");
        String u = cin.next();
        System.out.print("Password: ");
        String p = cin.next();

        Player me = null;
        for (int i = 0; i < GameData.players.size(); i++)
            if (GameData.players.get(i).username.equals(u) && GameData.players.get(i).password.equals(p))
                me = GameData.players.get(i);

        if (me == null) { System.out.println("Wrong login."); return; }
        me.playerMenu(cin);
    }

    static void loginAdmin() {
        System.out.print("Admin user: ");
        String u = cin.next();
        System.out.print("Admin pass: ");
        String p = cin.next();
        if (!u.equals("admin") || !p.equals("admin123")) { System.out.println("Wrong admin login."); return; }
        Admin.adminMenu(cin);
    }
}
