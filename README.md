# PITCH XI — Fantasy Football

A Java-based Fantasy Football management platform featuring both a **Terminal CLI Mode** and a responsive **Editorial Web UI Mode** powered by Java's built-in HTTP server (`com.sun.net.httpserver.HttpServer`) with zero external dependencies.

## Features

- **Dual Interface**: Switch between a classic terminal menu (**CLI Mode**) and a full-width, responsive multi-page web application (**Web UI Mode**) tailored for phones, tablets, laptops, and large desktop monitors, with **Light & Matte Dark** theme switching.
- **Overview Hub & Quick Search**: Live season telemetry, top valuations index, championship race preview, and instant `/` or `Ctrl+K` search across footballers, clubs, and pages.
- **Transfer Market & Player Profiles**: Browse real player portraits in **Cards** or **Table** view; search, filter by league or position (`FWD`, `MID`, `DEF`, `GK`), sort by value/points/name, and open the slide-over **Player Profile Drawer** to sign, sell, or swap footballers within your budget.
- **Tactical Lineup Pitch**: Photographic stadium grass pitch with circular player portrait medallions for a full **11-player starting XI**, a unified **Game Plan** dropdown selector (8 real formations including `4-3-3`, `4-4-2`, `4-2-3-1`, `3-5-2`, `3-4-3`, `5-3-2`, `4-3-1-2`, `4-1-4-1` plus **Free Plan**), PES-style role movement limits and role switching in Free Plan, natural-position auto-arrange, and drag-and-drop or tap-to-swap bench management.
- **Lucky Wheel**: Spin to win bonus budget (`+$3K` to `+$15K` jackpot) or bonus points (`+5` / `+10`), or risk a `-$2K` tax. Every manager starts with 1 free spin and earns `+1` spin after each league matchday.
- **Standings & Competition End**: Live searchable rankings for all qualified managers (minimum 11 footballers), Top 3 podium, and final Champion announcement when the season closes.

## Project Structure

```text
.
├── src/
│   ├── Main.java          # Entry point & mode selection (CLI / Web UI)
│   ├── WebServer.java     # Built-in HTTP server, static assets & REST API
│   ├── AdminAuth.java     # Admin authentication & session token manager
│   ├── Admin.java         # CLI admin management operations
│   ├── GameData.java      # In-memory data store (LinkedLists) & preloaded leagues/players
│   ├── League.java        # League model
│   ├── Team.java          # Club/Team model
│   ├── Footballer.java    # Footballer model (price & points)
│   ├── Player.java        # Fantasy manager model & CLI player menu
│   ├── Competition.java   # Matchday simulation, scoring & leaderboard sorting
│   └── LuckyWheel.java    # Bonus wheel logic & prize definitions
├── web/
│   ├── index.html         # Multi-page editorial Web UI layout
│   ├── style.css          # Full-width responsive Swiss editorial styles (Light & Dark)
│   ├── engine.js          # Client-side game engine for full GitHub Pages interactivity
│   ├── app.js             # Frontend state, player profiles, pitch tactics, wheel & API client
│   └── assets/            # Editorial stadium hero, aerial pitch turf & real player portraits
├── .gitignore             # Excludes compiled classes, build output & IDE files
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
| Starting Manager Budget | `$220,000` |
| Minimum Squad Size (for Ranking & Match Points) | `11` footballers |
| Goal Scored | `+5 pts` & `+$2,500` market value per goal |
| No Goals in Matchday | `-$1,000` market value (minimum `$1,000`) |
| Matchday Spin Reward | `+1` Lucky Wheel spin for every manager |

## Getting Started

The application preloads **7 major leagues** (Premier League, La Liga, Serie A, Bundesliga, Ligue 1, Saudi Pro League, MLS), **14 clubs**, **42 footballers** with real portraits, **4 demo manager accounts** (`Hamdy`, `Eljaghawy`, `Ahmed`, `Omar` — password `1234`, each starting with a full 11-player squad), and the **Admin Studio** account (`Admin` / `Admin123`). Click the **`i`** info button next to **Sign in** to view or pre-fill any demo account, or click **Sign in** &rarr; **Register** to create your own manager account with a `$220,000` transfer budget and 1 free Lucky Wheel spin.
