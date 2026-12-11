import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { api } from './api/endpoints';
import { SESSION_EXPIRED_EVENT, clearSession } from './auth/session';
import { adminUser, regularUser, renderWithProviders } from './test/render';

vi.mock('./api/endpoints', () => ({
  api: {
    auth: { login: vi.fn(), register: vi.fn() },
    events: { list: vi.fn(), search: vi.fn() },
    bookings: { mine: vi.fn() },
  },
}));

describe('App routing', () => {
  beforeEach(() => {
    vi.mocked(api.events.list).mockResolvedValue([]);
    vi.mocked(api.events.search).mockResolvedValue([]);
    vi.mocked(api.bookings.mine).mockResolvedValue([]);
  });

  it('sends anonymous visitors to the login page', () => {
    renderWithProviders(<App />, { route: '/bookings' });

    expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
  });

  it('keeps logged-in users away from the login page', async () => {
    renderWithProviders(<App />, { user: regularUser, route: '/login' });

    expect(await screen.findByRole('heading', { name: /discover upcoming events/i })).toBeInTheDocument();
  });

  it('hides the admin console from regular users', async () => {
    renderWithProviders(<App />, { user: regularUser, route: '/admin' });

    expect(await screen.findByRole('heading', { name: /discover upcoming events/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /admin/i })).not.toBeInTheDocument();
  });

  it('shows the admin console and nav link to admins', async () => {
    renderWithProviders(<App />, { user: adminUser, route: '/admin' });

    expect(await screen.findByRole('heading', { name: /manage events/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /admin/i })).toBeInTheDocument();
  });

  it('navigates between pages from the navbar', async () => {
    renderWithProviders(<App />, { user: regularUser, route: '/' });

    await userEvent.click(screen.getByRole('link', { name: /my bookings/i }));

    expect(await screen.findByText(/no bookings yet/i)).toBeInTheDocument();
  });

  it('logs out from the navbar', async () => {
    renderWithProviders(<App />, { user: regularUser, route: '/' });

    await userEvent.click(screen.getByRole('button', { name: /log out/i }));

    expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
    expect(localStorage.getItem('encore.session')).toBeNull();
  });

  it('returns to login when the session expires', async () => {
    renderWithProviders(<App />, { user: regularUser, route: '/' });
    await screen.findByRole('heading', { name: /discover upcoming events/i });

    clearSession();
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));

    expect(await screen.findByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
  });
});
