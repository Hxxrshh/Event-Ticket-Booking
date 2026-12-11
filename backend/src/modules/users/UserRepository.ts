import { randomUUID } from 'node:crypto';
import type { AppDatabase } from '../../db/AppDatabase.js';
import type { Role, User } from './User.js';

export interface NewUser {
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
}

/** Persistence port for users; services depend on this, not on SQLite. */
export interface UserRepository {
  findByEmail(email: string): User | undefined;
  findById(id: string): User | undefined;
  create(user: NewUser): User;
  update(id: string, changes: Partial<Omit<User, 'id' | 'createdAt'>>): User;
}

type UserRow = {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: Role;
  created_at: string;
};

function toUser(row: UserRow): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.password_hash,
    role: row.role,
    createdAt: row.created_at,
  };
}

export class SqliteUserRepository implements UserRepository {
  constructor(private readonly db: AppDatabase) {}

  findByEmail(email: string): User | undefined {
    const row = this.db.connection.prepare('SELECT * FROM users WHERE email = ?').get(email);
    return row ? toUser(row as UserRow) : undefined;
  }

  findById(id: string): User | undefined {
    const row = this.db.connection.prepare('SELECT * FROM users WHERE id = ?').get(id);
    return row ? toUser(row as UserRow) : undefined;
  }

  create(user: NewUser): User {
    const created: User = { ...user, id: randomUUID(), createdAt: new Date().toISOString() };
    this.db.connection
      .prepare(
        'INSERT INTO users (id, name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      )
      .run(created.id, created.name, created.email, created.passwordHash, created.role, created.createdAt);
    return created;
  }

  update(id: string, changes: Partial<Omit<User, 'id' | 'createdAt'>>): User {
    const current = this.findById(id);
    if (!current) throw new Error(`User ${id} not found`);
    const next = { ...current, ...changes };
    this.db.connection
      .prepare('UPDATE users SET name = ?, email = ?, password_hash = ?, role = ? WHERE id = ?')
      .run(next.name, next.email, next.passwordHash, next.role, id);
    return next;
  }
}
