# PITCH XI — Fantasy Football Arena

A Java-based Fantasy Football management game featuring both a **Terminal CLI Mode** and an interactive **Web UI Mode** powered by Java's built-in HTTP server (`com.sun.net.httpserver.HttpServer`) with zero external dependencies.

## Features

- **Dual Interface**: Switch between a classic terminal menu (**CLI Mode**) and a modern browser interface (**Web UI Mode**).
- **Transfer Market**: Browse, search, filter by league, and sort footballers; sign, sell, or swap players within your budget.
- **Tactical Pitch (Web UI)**: Arrange your starting lineup across 4 formations (`2-1-1`, `1-2-1`, `1-1-2`, `2-0-2`) with auto-arrange and drag-and-drop / click-to-swap positioning.
- **Lucky Wheel**: Spin to win bonus budget (`+$3K` to `+$15K` jackpot) or bonus points (`+5` / `+10`), or risk a `-$2K` tax. Every manager starts with 1 free spin and earns `+1` spin after each league matchday.
- **Leaderboard & Competition End**: Live rankings for all qualified managers (minimum 5 footballers), Top 3 podium, and final Prize Winner announcement when the admin closes the season.
- **Admin Studio**:
  - Create leagues, clubs, and footballers.
  - Rename/update or remove clubs and footballers (automatically refunds owners).
  - Simulate league matchdays by entering goal scorers.
  - Finalize the competition and lock further changes.

## Project Structure

```text
.
├── src/
│   ├── Main.java          # Entry point & mode selection (CLI / Web UI)
│   ├── WebServer.java     # Built-in HTTP server & JSON REST API
│   ├── GameData.java      # In-memory data store (LinkedLists) & sample dataset
│   ├── League.java        # League model
│   ├── Team.java          # Club/Team model
│   ├── Footballer.java    # Footballer model (price & points)
│   ├── Player.java        # Fantasy manager model & CLI player menu
│   ├── Admin.java         # Admin CRUD operations & CLI admin menu
│   ├── Competition.java   # Matchday simulation, scoring & leaderboard sorting
│   └── LuckyWheel.java    # Bonus wheel logic & prize definitions
├── web/
│   ├── index.html         # Web UI layout
│   ├── style.css          # Dark-theme arena styling
│   └── app.js             # Frontend state, pitch tactics, canvas wheel & API client
├── .gitignore             # Excludes compiled classes, build output, and IDE files
└── README.md
```

## Requirements

- **Java Development Kit (JDK) 11 or higher** (tested with OpenJDK 17)
- No external libraries, Maven, or Gradle required.

## How to Run

Compile the source files and run `Main`:

```bash
javac -d bin src/*.java
java -cp bin Main
```

*(Note: `bin/` is listed in `.gitignore`, so compiled `.class` files won't be tracked by Git.)*

When prompted, choose:
- `1` for **CLI Mode (Terminal)**
- `2` for **Web UI Mode** — starts on `http://localhost:8080` (or the next free port up to `8090`) and opens your browser automatically.

## Game Rules

| Rule | Value |
| :--- | :--- |
| Starting Manager Budget | `$100,000` |
| Minimum Squad Size (for Ranking & Match Points) | `5` footballers |
| Goal Scored | `+5 pts` & `+$2,500` market value per goal |
| No Goals in Matchday | `-$1,000` market value (minimum `$1,000`) |
| Matchday Spin Reward | `+1` Lucky Wheel spin for every manager |

## Demo Accounts

The application preloads **2 leagues** (Premier League, La Liga), **4 clubs** (Liverpool, Man City, Real Madrid, Barcelona), **12 footballers**, and the following accounts:

| Role | Username | Password |
| :--- | :--- | :--- |
| Admin | `admin` | `admin123` |
| Player | `hamdy` | `111` |
| Player | `omar` | `222` |
| Player | `ahmed` | `333` |
