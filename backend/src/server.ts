import { createApp } from './app.js';
import { loadConfig } from './config/config.js';
import { AppDatabase } from './db/AppDatabase.js';
import { adminFromEnv } from './seed/adminFromEnv.js';
import { seedDemoData } from './seed/seedDemoData.js';
import { SystemClock } from './shared/Clock.js';

/** Process entry point: wires real dependencies and starts listening. */
const config = loadConfig();
const db = new AppDatabase(config.databasePath);
const { app, container } = createApp({ db, config, clock: new SystemClock() });

// Make sure an admin exists (if configured), and optionally load demo data,
// so a fresh container is usable straight away.
await seedDemoData(container, {
  admin: adminFromEnv(process.env),
  withDemoEvents: process.env.SEED_DEMO_DATA === 'true',
});

const server = app.listen(config.port, () => {
  console.log(`API listening on http://localhost:${config.port}`);
});

/** Graceful shutdown so containers stop cleanly and SQLite is closed. */
function shutdown(signal: string): void {
  console.log(`${signal} received, shutting down`);
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
