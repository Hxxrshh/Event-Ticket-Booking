import { createApp } from '../app.js';
import { loadConfig } from '../config/config.js';
import { AppDatabase } from '../db/AppDatabase.js';
import { seedDemoData } from '../seed/seedDemoData.js';
import { adminFromEnv } from '../seed/adminFromEnv.js';
import { SystemClock } from '../shared/Clock.js';

/** CLI: `npm run seed` creates the admin account and demo events. */
const config = loadConfig();
const db = new AppDatabase(config.databasePath);
const { container } = createApp({ db, config, clock: new SystemClock() });

const admin = adminFromEnv(process.env);
const result = await seedDemoData(container, { admin, withDemoEvents: true });
console.log(
  `Seed complete: admin ${admin ? admin.email : '(skipped: ADMIN_EMAIL/ADMIN_PASSWORD unset)'}, ` +
    `${result.eventsCreated} demo events created`,
);
db.close();
