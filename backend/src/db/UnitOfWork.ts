/**
 * Port for running several repository calls atomically.
 * Services depend on this instead of on the concrete database.
 */
export interface UnitOfWork {
  transaction<T>(work: () => T): T;
}
