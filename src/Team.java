import java.util.LinkedList;

public class Team {
    int id;
    String name;
    int leagueId;
    LinkedList<Footballer> footballers = new LinkedList<>();

    public Team(int id, String name, int leagueId) {
        this.id = id;
        this.name = name;
        this.leagueId = leagueId;
    }

    public void removeFootballer(int fid) {
        int n = footballers.size();
        for (int i = 0; i < n; i++) {
            Footballer curr = footballers.removeFirst();
            if (curr.id != fid) footballers.addLast(curr);
        }
    }

    public void showTeam() {
        System.out.println("  Team [" + id + "] " + name);
        for (int i = 0; i < footballers.size(); i++) {
            footballers.get(i).showPlayer();
        }
    }
}
