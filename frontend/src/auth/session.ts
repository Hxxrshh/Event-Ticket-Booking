import type { AuthResponse } from '../api/types';

/** Persists the logged-in session (token + user) in localStorage. */
const KEY = 'encore.session';
export const SESSION_EXPIRED_EVENT = 'encore:session-expired';

export type Session = AuthResponse;

export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

export function saveSession(session: Session): void {
  localStorage.setItem(KEY, JSON.stringify(session));
}

export function clearSession(): void {
  localStorage.removeItem(KEY);
}
