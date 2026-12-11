import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

export const DEFAULT_DB_PATH = join(import.meta.dirname, '..', '..', 'data', 'app.db');

/**
 * Opens (and creates if needed) the SQLite database and makes sure all tables exist.
 * Pass ':memory:' to get a throwaway database, which is what the tests do.
 */
export function openDatabase(path: string = DEFAULT_DB_PATH): DatabaseSync {
  if (path !== ':memory:') {
    mkdirSync(dirname(path), { recursive: true });
  }
  const db = new DatabaseSync(path);
  db.exec('PRAGMA foreign_keys = ON');
  db.exec(readFileSync(join(import.meta.dirname, 'schema.sql'), 'utf8'));
  return db;
}
