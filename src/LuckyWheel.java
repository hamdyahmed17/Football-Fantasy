public class LuckyWheel {
    static String[] PRIZES = {
        "+5,000 Budget",
        "+5 Points",
        "Try Again",
        "+10,000 Budget",
        "-2,000 Tax",
        "+10 Points",
        "+3,000 Budget",
        "JACKPOT +15K"
    };

    static int[] BUDGET_CHANGE = { 5000, 0, 0, 10000, -2000, 0, 3000, 15000 };
    static int[] POINTS_CHANGE = { 0, 5, 0, 0, 0, 10, 0, 0 };

    public static int spin(Player p) {
        if (GameData.ended) {
            System.out.println("Competition ended.");
            return -1;
        }
        if (p.wheelSpins <= 0) {
            System.out.println("No spins left! Wait for a league match to earn another spin.");
            return -2;
        }

        int idx = (int) (Math.random() * PRIZES.length);
        p.wheelSpins--;
        p.budget += BUDGET_CHANGE[idx];
        if (p.budget < 0) p.budget = 0;
        p.points += POINTS_CHANGE[idx];

        System.out.println("\n*** LUCKY WHEEL ***");
        System.out.println("Result: " + PRIZES[idx]);
        System.out.println("Budget now: " + p.budget + " | Points now: " + p.points + " | Spins left: " + p.wheelSpins);
        return idx;
    }
}
