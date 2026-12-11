import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { migrations } from './migrations.js';
import type { UnitOfWork } from './UnitOfWork.js';

/**
 * Thin wrapper around a SQLite connection (Node's built-in `node:sqlite`).
 * It owns the connection life-cycle, applies schema migrations and
 * offers a transaction helper to the repositories.
 */
export class AppDatabase implements UnitOfWork {
  readonly connection: DatabaseSync;

  constructor(path: string) {
    const inMemory = path === ':memory:';
    if (!inMemory) {
      mkdirSync(dirname(path), { recursive: true });
    }
    this.connection = new DatabaseSync(path);
    this.connection.exec('PRAGMA foreign_keys = ON;');
    if (!inMemory) {
      this.connection.exec('PRAGMA journal_mode = WAL;');
    }
    this.migrate();
  }

  /**
   * Runs `work` inside a write transaction. `BEGIN IMMEDIATE` takes the write
   * lock up front, so a check-then-update sequence (e.g. seat availability)
   * cannot interleave with another writer.
   */
  transaction<T>(work: () => T): T {
    this.connection.exec('BEGIN IMMEDIATE');
    try {
      const result = work();
      this.connection.exec('COMMIT');
      return result;
    } catch (error) {
      this.connection.exec('ROLLBACK');
      throw error;
    }
  }

  close(): void {
    this.connection.close();
  }

  private migrate(): void {
    this.connection.exec(
      'CREATE TABLE IF NOT EXISTS schema_migrations (id TEXT PRIMARY KEY, applied_at TEXT NOT NULL)',
    );
    const applied = new Set(
      this.connection
        .prepare('SELECT id FROM schema_migrations')
        .all()
        .map((row) => String(row.id)),
    );
    for (const migration of migrations) {
      if (applied.has(migration.id)) continue;
      this.transaction(() => {
        this.connection.exec(migration.sql);
        this.connection
          .prepare('INSERT INTO schema_migrations (id, applied_at) VALUES (?, ?)')
          .run(migration.id, new Date().toISOString());
      });
    }
  }
}
