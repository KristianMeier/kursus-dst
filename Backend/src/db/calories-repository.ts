import type { DatabaseSync, SQLOutputValue } from 'node:sqlite';
import type { FoodEntryInput, FoodItemInput, Meal } from '../validation/calorie-validation.ts';

type Row = Record<string, SQLOutputValue>;

/** A food the user has typed in before ("Mine varer"). */
export type FoodItem = FoodItemInput & { id: number };

/** One line in the food diary. */
export type FoodEntry = FoodEntryInput & { id: number; createdAt: string };

function toItem(row: Row): FoodItem {
  return {
    id: Number(row.id),
    name: String(row.name),
    kcal: Number(row.kcal),
    proteinG: row.protein_g === null ? null : Number(row.protein_g),
  };
}

function toEntry(row: Row): FoodEntry {
  return {
    id: Number(row.id),
    date: String(row.date),
    meal: String(row.meal) as Meal,
    name: String(row.name),
    kcal: Number(row.kcal),
    proteinG: row.protein_g === null ? null : Number(row.protein_g),
    createdAt: String(row.created_at),
  };
}

/** "Mine varer", optionally filtered by a part of the name. */
export function searchItems(db: DatabaseSync, query: string): FoodItem[] {
  return db
    .prepare("SELECT * FROM food_items WHERE name LIKE '%' || ? || '%' ORDER BY name LIMIT 50")
    .all(query)
    .map(toItem);
}

/** Saves an item, or updates the numbers if an item with that name already exists. */
export function saveItem(db: DatabaseSync, input: FoodItemInput): FoodItem {
  db.prepare(
    `INSERT INTO food_items (name, kcal, protein_g) VALUES (?, ?, ?)
     ON CONFLICT(name) DO UPDATE SET kcal = excluded.kcal, protein_g = excluded.protein_g`,
  ).run(input.name, input.kcal, input.proteinG);
  return toItem(db.prepare('SELECT * FROM food_items WHERE name = ?').get(input.name) as Row);
}

export function listEntries(db: DatabaseSync, date: string): FoodEntry[] {
  return db.prepare('SELECT * FROM food_entries WHERE date = ? ORDER BY id').all(date).map(toEntry);
}

export function findEntry(db: DatabaseSync, id: number): FoodEntry | undefined {
  const row = db.prepare('SELECT * FROM food_entries WHERE id = ?').get(id);
  return row ? toEntry(row) : undefined;
}

export function createEntry(db: DatabaseSync, input: FoodEntryInput): FoodEntry {
  const result = db
    .prepare(
      'INSERT INTO food_entries (date, meal, name, kcal, protein_g, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    )
    .run(input.date, input.meal, input.name, input.kcal, input.proteinG, new Date().toISOString());
  return findEntry(db, Number(result.lastInsertRowid)) as FoodEntry;
}

export function updateEntry(
  db: DatabaseSync,
  id: number,
  input: FoodEntryInput,
): FoodEntry | undefined {
  db.prepare(
    'UPDATE food_entries SET date = ?, meal = ?, name = ?, kcal = ?, protein_g = ? WHERE id = ?',
  ).run(input.date, input.meal, input.name, input.kcal, input.proteinG, id);
  return findEntry(db, id);
}

export function deleteEntry(db: DatabaseSync, id: number): boolean {
  return db.prepare('DELETE FROM food_entries WHERE id = ?').run(id).changes > 0;
}
