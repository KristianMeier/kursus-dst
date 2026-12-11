import type { DatabaseSync, SQLOutputValue } from 'node:sqlite';
import type { Habit } from '../game/engine.ts';
import type { HabitInput } from '../validation/habit-validation.ts';

type Row = Record<string, SQLOutputValue>;

function toHabit(row: Row): Habit {
  return {
    id: Number(row.id),
    name: String(row.name),
    emoji: row.emoji === null ? null : String(row.emoji),
    weekdays: String(row.weekdays),
    createdAt: String(row.created_at),
    archivedAt: row.archived_at === null ? null : String(row.archived_at),
  };
}

/** Habits that are not archived, oldest first. */
export function listActiveHabits(db: DatabaseSync): Habit[] {
  const rows = db.prepare('SELECT * FROM habits WHERE archived_at IS NULL ORDER BY id').all();
  return rows.map(toHabit);
}

/** All habits, including archived ones (the engine needs them for old check-ins). */
export function listAllHabits(db: DatabaseSync): Habit[] {
  return db.prepare('SELECT * FROM habits ORDER BY id').all().map(toHabit);
}

export function findHabit(db: DatabaseSync, id: number): Habit | undefined {
  const row = db.prepare('SELECT * FROM habits WHERE id = ?').get(id);
  return row ? toHabit(row) : undefined;
}

export function createHabit(db: DatabaseSync, input: HabitInput, createdAt: string): Habit {
  const result = db
    .prepare('INSERT INTO habits (name, emoji, weekdays, created_at) VALUES (?, ?, ?, ?)')
    .run(input.name, input.emoji, input.weekdays, createdAt);
  return findHabit(db, Number(result.lastInsertRowid)) as Habit;
}

export function updateHabit(db: DatabaseSync, id: number, input: HabitInput): Habit | undefined {
  db.prepare('UPDATE habits SET name = ?, emoji = ?, weekdays = ? WHERE id = ?').run(
    input.name,
    input.emoji,
    input.weekdays,
    id,
  );
  return findHabit(db, id);
}

/** Deletes the habit. Its check-ins go too (ON DELETE CASCADE). */
export function deleteHabit(db: DatabaseSync, id: number): boolean {
  return db.prepare('DELETE FROM habits WHERE id = ?').run(id).changes > 0;
}
