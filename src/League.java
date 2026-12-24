import java.util.LinkedList;

public class League {
    int id;
    String name;
    LinkedList<Team> teams = new LinkedList<>();

    public League(int id, String name) {
        this.id = id;
        this.name = name;
    }

    public void removeTeam(int tid) {
        int n = teams.size();
        for (int i = 0; i < n; i++) {
            Team curr = teams.removeFirst();
            if (curr.id != tid) teams.addLast(curr);
        }
    }

    public void showLeague() {
        System.out.println("\nLeague [" + id + "] " + name);
        for (int i = 0; i < teams.size(); i++) {
            teams.get(i).showTeam();
        }
    }
}
