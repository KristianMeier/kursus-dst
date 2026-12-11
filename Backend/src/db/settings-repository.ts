import type { DatabaseSync } from 'node:sqlite';

/** The settings as the app uses them. In the database they are key/value text pairs. */
export type Settings = {
  betaCalories: boolean;
  caloriesGoal: number | null;
};

const KEYS = {
  betaCalories: 'beta.calories',
  caloriesGoal: 'calories.goal',
} as const;

function readValue(db: DatabaseSync, key: string): string | null {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
  return row ? String(row.value) : null;
}

function writeValue(db: DatabaseSync, key: string, value: string | null): void {
  if (value === null) {
    db.prepare('DELETE FROM settings WHERE key = ?').run(key);
  } else {
    db.prepare(
      'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    ).run(key, value);
  }
}

export function getSettings(db: DatabaseSync): Settings {
  const goal = readValue(db, KEYS.caloriesGoal);
  return {
    betaCalories: readValue(db, KEYS.betaCalories) === 'true',
    caloriesGoal: goal === null ? null : Number(goal),
  };
}

/** Saves the given settings. Settings that are left out stay as they are. */
export function saveSettings(db: DatabaseSync, changes: Partial<Settings>): Settings {
  if (changes.betaCalories !== undefined) {
    writeValue(db, KEYS.betaCalories, String(changes.betaCalories));
  }
  if (changes.caloriesGoal !== undefined) {
    writeValue(
      db,
      KEYS.caloriesGoal,
      changes.caloriesGoal === null ? null : String(changes.caloriesGoal),
    );
  }
  return getSettings(db);
}
