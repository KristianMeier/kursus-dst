-- All tables are created on startup. Dates are stored as 'YYYY-MM-DD' text (the user's local date).

CREATE TABLE IF NOT EXISTS habits (
  id          INTEGER PRIMARY KEY,
  name        TEXT NOT NULL,
  emoji       TEXT,
  weekdays    TEXT NOT NULL,          -- e.g. '1234567' = every day, '135' = mon/wed/fri
  created_at  TEXT NOT NULL,
  archived_at TEXT
);

CREATE TABLE IF NOT EXISTS checkins (
  id         INTEGER PRIMARY KEY,
  habit_id   INTEGER NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
  date       TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE (habit_id, date)
);

CREATE TABLE IF NOT EXISTS settings (
  key   TEXT PRIMARY KEY,             -- e.g. 'beta.calories', 'calories.goal'
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS food_items (
  id        INTEGER PRIMARY KEY,
  name      TEXT NOT NULL UNIQUE,
  kcal      INTEGER NOT NULL,
  protein_g REAL
);

CREATE TABLE IF NOT EXISTS food_entries (
  id         INTEGER PRIMARY KEY,
  date       TEXT NOT NULL,
  meal       TEXT NOT NULL CHECK (meal IN ('breakfast', 'lunch', 'dinner', 'snack')),
  name       TEXT NOT NULL,
  kcal       INTEGER NOT NULL,
  protein_g  REAL,
  created_at TEXT NOT NULL
);
