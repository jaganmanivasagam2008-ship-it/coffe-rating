"""Coffee Rating Application: Flask + SQLite voting API."""
import os
import sqlite3
from contextlib import closing
from pathlib import Path
from flask import Flask, jsonify

HERE = Path(__file__).resolve().parent
DB_PATH = Path(os.environ.get("DATABASE_PATH", str(HERE / "coffee.db")))
app = Flask(__name__)


def get_db():
    conn = sqlite3.connect(DB_PATH, timeout=10)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    # The schema uses CREATE TABLE IF NOT EXISTS and INSERT OR IGNORE,
    # so votes remain intact and starter coffees are not duplicated on restart.
    with closing(get_db()) as conn, conn:
        conn.executescript((HERE / "schema.sql").read_text(encoding="utf-8"))


@app.get("/")
def home():
    return app.send_static_file("index.html")


@app.get("/items")
def list_items():
    with closing(get_db()) as conn:
        rows = conn.execute(
            "SELECT id, name, votes FROM items ORDER BY votes DESC, name COLLATE NOCASE ASC"
        ).fetchall()
    return jsonify([dict(row) for row in rows])


@app.post("/items/<int:item_id>/vote")
def vote(item_id):
    with closing(get_db()) as conn, conn:
        cursor = conn.execute(
            "UPDATE items SET votes = votes + 1 WHERE id = ?", (item_id,)
        )
        if cursor.rowcount == 0:
            return jsonify({"error": f"Coffee item with id {item_id} was not found."}), 404
        row = conn.execute(
            "SELECT id, name, votes FROM items WHERE id = ?", (item_id,)
        ).fetchone()
        return jsonify(dict(row))


init_db()

if __name__ == "__main__":
    app.run(debug=False, host="127.0.0.1", port=int(os.environ.get("PORT", "5000")))
