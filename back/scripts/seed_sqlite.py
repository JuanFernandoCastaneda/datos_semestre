import os
import sqlite3
import csv

BACK_DIR = os.path.dirname(os.path.dirname(__file__))
SEED_DIR = os.path.join(BACK_DIR, "seed_data")

DB_PATH = os.path.join(BACK_DIR, "data", "app.db")
SCHEMA_PATH = os.path.join(SEED_DIR, "schema.sql")
PROGRAMS_CSV = os.path.join(SEED_DIR, "programs.csv")
APPLICATIONS_CSV = os.path.join(SEED_DIR, "applications.csv")

os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)

conn = sqlite3.connect(DB_PATH)

with open(SCHEMA_PATH, "r", encoding="utf-8") as schema_file:
    conn.executescript(schema_file.read())

with open(PROGRAMS_CSV, newline="", encoding="utf-8") as programs_file:
    rows = csv.reader(programs_file)
    next(rows, None)
    for row in rows:
        if not row:
            continue
        conn.execute(
            "INSERT OR IGNORE INTO program (id, name) VALUES (?, ?)",
            (int(row[0]), row[1]),
        )

with open(APPLICATIONS_CSV, newline="", encoding="utf-8") as applications_file:
    rows = csv.reader(applications_file)
    next(rows, None)
    for row in rows:
        if not row:
            continue
        conn.execute(
            "INSERT OR IGNORE INTO application (id, applicant_id, program_id, semester, status, created_at) "
            "VALUES (?, ?, ?, ?, ?, ?)",
            (int(row[0]), int(row[1]), int(row[2]), row[3], row[4], row[5]),
        )

conn.commit()
conn.close()

print("database done ->", DB_PATH)
