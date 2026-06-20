import BetterSqlite3 from 'better-sqlite3';
import env from '../config/env';

let instance: BetterSqlite3.Database | null = null;

export function initSchema(db: BetterSqlite3.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS todos (
      id          TEXT    PRIMARY KEY,
      title       TEXT    NOT NULL,
      description TEXT,
      completed   INTEGER NOT NULL DEFAULT 0,
      priority    TEXT    NOT NULL DEFAULT 'medium'
                          CHECK(priority IN ('low', 'medium', 'high')),
      created_at  TEXT    NOT NULL,
      updated_at  TEXT    NOT NULL
    )
  `);
}

export function getDatabase(): BetterSqlite3.Database {
  if (instance) return instance;
  instance = new BetterSqlite3(env.DB_PATH);
  initSchema(instance);
  return instance;
}

export function closeDatabase(): void {
  if (instance) {
    instance.close();
    instance = null;
  }
}
