/** Reads the bootstrap admin credentials from the environment, if both are set. */
export function adminFromEnv(env: NodeJS.ProcessEnv) {
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) return undefined;
  return {
    name: env.ADMIN_NAME ?? 'Admin',
    email: env.ADMIN_EMAIL,
    password: env.ADMIN_PASSWORD,
  };
}
