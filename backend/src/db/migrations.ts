/**
 * Ordered, append-only list of schema migrations.
 * Never edit a migration that has shipped; add a new one instead.
 */
export interface Migration {
  id: string;
  sql: string;
}

export const migrations: Migration[] = [];
