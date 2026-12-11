/** Runtime configuration, resolved once at start-up from environment variables. */
export interface AppConfig {
  port: number;
  databasePath: string;
  jwtSecret: string;
  jwtExpiresIn: string;
  corsOrigins: string[];
  logRequests: boolean;
  /** bcrypt cost factor; each +1 doubles hashing time. */
  bcryptRounds: number;
}

const DEV_ONLY_SECRET = 'dev-only-insecure-secret';

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const isProduction = env.NODE_ENV === 'production';
  const jwtSecret = env.JWT_SECRET ?? (isProduction ? undefined : DEV_ONLY_SECRET);
  if (!jwtSecret) {
    throw new Error('JWT_SECRET must be set in production');
  }

  return {
    port: Number(env.PORT ?? 4000),
    databasePath: env.DATABASE_PATH ?? './data/app.db',
    jwtSecret,
    jwtExpiresIn: env.JWT_EXPIRES_IN ?? '1d',
    corsOrigins: (env.CORS_ORIGIN ?? 'http://localhost:5173')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
    logRequests: env.NODE_ENV !== 'test',
    bcryptRounds: Number(env.BCRYPT_ROUNDS ?? 10),
  };
}
