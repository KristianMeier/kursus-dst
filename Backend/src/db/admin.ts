import type { DatabaseSync } from 'node:sqlite';
import { addDays, weekdayOf } from '../game/dates.ts';
import { addCheckin } from './checkins-repository.ts';
import { createHabit } from './habits-repository.ts';

/** Deletes everything: habits, check-ins, settings and calorie data. */
export function clearAllData(db: DatabaseSync): void {
  db.exec(`
    DELETE FROM checkins;
    DELETE FROM habits;
    DELETE FROM settings;
    DELETE FROM food_entries;
    DELETE FROM food_items;
  `);
}

/** Everything in the database as plain JSON, for the "Eksportér data" button. */
export function exportAllData(db: DatabaseSync) {
  return {
    exportedAt: new Date().toISOString(),
    habits: db.prepare('SELECT * FROM habits ORDER BY id').all(),
    checkins: db.prepare('SELECT * FROM checkins ORDER BY date, id').all(),
    settings: db.prepare('SELECT * FROM settings ORDER BY key').all(),
    foodItems: db.prepare('SELECT * FROM food_items ORDER BY name').all(),
    foodEntries: db.prepare('SELECT * FROM food_entries ORDER BY date, id').all(),
  };
}

export const DEMO_DAYS = 21;

/**
 * Replaces all data with demo data, built from `today` so it always looks fresh:
 * 4 habits and 21 days of check-ins. The first 6 days are followed by a 2-day gap
 * (a broken streak), then a comeback and 13 days in a row. Today has only the water done.
 */
export function seedDemoData(db: DatabaseSync, today: string): void {
  db.exec('BEGIN');
  try {
    clearAllData(db);
    const start = addDays(today, -(DEMO_DAYS - 1));
    const water = createHabit(
      db,
      { name: 'Drik et glas vand', emoji: '💧', weekdays: '1234567' },
      start,
    );
    const walk = createHabit(db, { name: 'Gå en tur', emoji: '🚶', weekdays: '1234567' }, start);
    const read = createHabit(db, { name: 'Læs 10 sider', emoji: '📖', weekdays: '12345' }, start);
    const desk = createHabit(db, { name: 'Ryd skrivebordet', emoji: '🧹', weekdays: '5' }, start);

    for (let day = 0; day < DEMO_DAYS; day++) {
      const date = addDays(start, day);
      const isGap = day === 6 || day === 7; // the broken streak
      const isToday = date === today;
      if (isGap) continue;

      addCheckin(db, water.id, date);
      if (isToday) continue; // leave the rest of today for the course participants

      if (day % 4 !== 2) addCheckin(db, walk.id, date);
      if (weekdayOf(date) <= 5 && day % 5 !== 3) addCheckin(db, read.id, date);
      if (weekdayOf(date) === 5 && day > 3) addCheckin(db, desk.id, date);
    }
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
