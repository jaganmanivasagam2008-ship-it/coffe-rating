# Daily Grind — Coffee Rating Application

A simple coffee voting app built with Flask, SQLite, HTML, CSS and JavaScript. Vote for any coffee as many times as you like. Each click is saved to SQLite, the leaderboard sorts by vote count, and the current leader is highlighted.

![Coffee Rating application screenshot](screenshots/coffee-rating.png)

## Features
- Six starter coffees are inserted safely when the app starts.
- `GET /items` returns coffees ordered by votes (highest first).
- `POST /items/<id>/vote` adds one vote using a single atomic SQL `UPDATE` statement.
- The API returns the count read back from SQLite, and the browser displays that server response.
- Unknown IDs return HTTP `404`.
- Votes persist across server restarts because they are stored in `coffee.db`.
- The first-ranked coffee is highlighted once there is at least one vote.

## Requirements
- Python 3.10 or newer
- pip

## Run in VS Code

1. Extract the ZIP and open the `Coffee_Rating_Application` folder in VS Code.
2. Open Terminal → New Terminal.
3. Create a virtual environment:

   **Windows PowerShell**
   ```powershell
   python -m venv .venv
   .venv\Scripts\Activate.ps1
   python -m pip install -r requirements.txt
   python app.py
   ```

   **macOS / Linux**
   ```bash
   python3 -m venv .venv
   source .venv/bin/activate
   python -m pip install -r requirements.txt
   python app.py
   ```
4. Visit <http://127.0.0.1:5000>.
5. Keep the server terminal running while using the app. To stop it, press `Ctrl+C`.

SQLite and the `coffee.db` database file are managed automatically. The database file is created in the project folder when `app.py` starts.

## API reference

| Method | Endpoint | Result |
|---|---|---|
| `GET` | `/items` | JSON list with `id`, `name`, and `votes`, sorted by votes descending |
| `POST` | `/items/1/vote` | Adds one vote and returns the updated item as JSON |
| `POST` | `/items/9999/vote` | Returns HTTP `404` if that item does not exist |

Example successful vote response:
```json
{"id": 1, "name": "Filter Kaapi", "votes": 1}
```

## Test the app

Start the server in one terminal. In a second terminal, activate the same virtual environment and run:

```bash
python check_votes.py
```

The checker tests the API, repeated voting, unknown-item 404 handling, and persistence. You can also manually test with:

```bash
curl http://127.0.0.1:5000/items
curl -X POST http://127.0.0.1:5000/items/1/vote
curl -i -X POST http://127.0.0.1:5000/items/9999/vote
```

To verify persistence manually, vote a few times, stop the server, run `python app.py` again, and refresh the page. The counts should remain.

## How atomic voting works

The server executes `UPDATE items SET votes = votes + 1 WHERE id = ?` directly in SQL. It does not read the old count into Python and write a calculated count back. SQLite performs each update atomically, which helps avoid lost updates when clicks arrive close together. The server then reads the updated row and returns that saved count to the browser.

## Project structure

```text
app.py                 Flask routes and SQLite logic
schema.sql             Table and initial coffee records
static/index.html      Page structure
static/style.css       Responsive styling
static/app.js          Fetch requests, rendering and voting
static/icons/          Coffee illustrations
check_votes.py         API and persistence checker
atomic_updates.md      Explanation of atomic updates
coffee.db              Created automatically at runtime
screenshots/            Screenshot for this README
```

## Publish to GitHub

Create a **public** empty repository on GitHub, for example `coffee-rating-application`. Then run these commands from the project folder, replacing the URL with your own repository URL:

```bash
git init
git add .
git commit -m "Build coffee rating voting app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/coffee-rating-application.git
git push -u origin main
```

Do not commit your virtual environment. The `.gitignore` excludes it and the runtime SQLite database. After pushing, open the repository in GitHub and check that the code and README screenshot are visible. This project is prepared locally; you must create and push to your own GitHub account to make it public.

## What I learned
- Building JSON API endpoints with Flask.
- Persisting records with SQLite.
- Updating counters safely with an atomic SQL statement.
- Updating a page from a server response using JavaScript `fetch`.
- Sorting and highlighting a leaderboard.
