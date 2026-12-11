import { clearSession, loadSession, SESSION_EXPIRED_EVENT } from '../auth/session';
import { ApiClient, toQueryString } from './client';
import type { AuthResponse, Booking, EventInput, EventSearchFilters, TicketEvent } from './types';

const client = new ApiClient({
  baseUrl: import.meta.env.VITE_API_URL ?? '/api',
  getToken: () => loadSession()?.token ?? null,
  onUnauthorized: () => {
    if (loadSession()) {
      clearSession();
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }
  },
});

/** Typed wrappers for every backend endpoint the SPA uses. */
export const api = {
  auth: {
    login: (body: { email: string; password: string }) => client.post<AuthResponse>('/auth/login', body),
    register: (body: { name: string; email: string; password: string }) =>
      client.post<AuthResponse>('/auth/register', body),
  },
  events: {
    list: () => client.get<TicketEvent[]>('/events'),
    search: (filters: EventSearchFilters & { includePast?: 'true' }) =>
      client.get<TicketEvent[]>(`/events/search${toQueryString({ ...filters })}`),
    create: (body: EventInput) => client.post<TicketEvent>('/events', body),
    update: (id: string, body: Partial<EventInput>) => client.put<TicketEvent>(`/events/${id}`, body),
    remove: (id: string) => client.delete(`/events/${id}`),
    addSeats: (id: string, seats: number) => client.post<TicketEvent>(`/events/${id}/add-seats`, { seats }),
  },
  bookings: {
    book: (eventId: string, tickets: number) => client.post<Booking>(`/events/${eventId}/book`, { tickets }),
    mine: () => client.get<Booking[]>('/bookings/me'),
    cancel: (bookingId: string) => client.post<Booking>(`/bookings/${bookingId}/cancel`),
  },
};
