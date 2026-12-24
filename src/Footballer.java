public class Footballer {
    int id;
    String name;
    int teamId;
    String teamName;
    int price;
    int points;

    public Footballer(int id, String name, int teamId, String teamName, int price) {
        this.id = id;
        this.name = name;
        this.teamId = teamId;
        this.teamName = teamName;
        this.price = price;
        this.points = 0;
    }

    public void showPlayer() {
        System.out.println("    ID:" + id + " | " + name + " | Team:" + teamName
                + " | Pts:" + points + " | Price:" + price);
    }
}
