import { createApp } from './app.js';
import { loadConfig } from './config/config.js';
import { AppDatabase } from './db/AppDatabase.js';
import { SystemClock } from './shared/Clock.js';

/** Process entry point: wires real dependencies and starts listening. */
const config = loadConfig();
const db = new AppDatabase(config.databasePath);
const { app } = createApp({ db, config, clock: new SystemClock() });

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
