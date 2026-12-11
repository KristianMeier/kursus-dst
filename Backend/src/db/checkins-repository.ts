import type { DatabaseSync } from 'node:sqlite';
import type { Checkin } from '../game/engine.ts';

export function listCheckins(db: DatabaseSync): Checkin[] {
  return db
    .prepare('SELECT habit_id, date FROM checkins ORDER BY date, id')
    .all()
    .map((row) => ({ habitId: Number(row.habit_id), date: String(row.date) }));
}

/** Adds a check-in. Checking the same habit twice on one day does nothing. */
export function addCheckin(db: DatabaseSync, habitId: number, date: string): void {
  db.prepare('INSERT OR IGNORE INTO checkins (habit_id, date, created_at) VALUES (?, ?, ?)').run(
    habitId,
    date,
    new Date().toISOString(),
  );
}

export function removeCheckin(db: DatabaseSync, habitId: number, date: string): void {
  db.prepare('DELETE FROM checkins WHERE habit_id = ? AND date = ?').run(habitId, date);
}
