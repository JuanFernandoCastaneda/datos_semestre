-- SQLite schema for the challenge
DROP TABLE IF EXISTS program;
DROP TABLE IF EXISTS application;

CREATE TABLE program (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL
);

CREATE TABLE application (
  id INTEGER PRIMARY KEY,
  applicant_id INTEGER NOT NULL,
  program_id INTEGER NOT NULL REFERENCES program(id),
  semester TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('INSCRITO','ADMITIDO','MATRICULADO','RECHAZADO','CANCELADO')),
  created_at TEXT NOT NULL
);

-- Load CSVs (instructions in README for sqlite3 .import)
