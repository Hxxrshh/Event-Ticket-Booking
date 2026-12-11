import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../api/endpoints';
import { makeBooking, makeEvent } from '../test/factories';
import { regularUser, renderWithProviders } from '../test/render';
import { EventsPage } from './EventsPage';

vi.mock('../api/endpoints', () => ({
  api: {
    events: { list: vi.fn(), search: vi.fn() },
    bookings: { book: vi.fn() },
  },
}));

const future = new Date(Date.now() + 7 * 864e5).toISOString();
const rock = makeEvent({ id: 'e1', name: 'Rock Night', startsAt: future });
const jazz = makeEvent({ id: 'e2', name: 'Jazz Evening', startsAt: future, category: 'concert' });

describe('EventsPage', () => {
  beforeEach(() => {
    vi.mocked(api.events.list).mockResolvedValue([rock, jazz]);
    vi.mocked(api.events.search).mockResolvedValue([jazz]);
  });

  it('greets the user and lists upcoming events', async () => {
    renderWithProviders(<EventsPage />, { user: regularUser });

    expect(await screen.findByRole('heading', { name: 'Rock Night' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Jazz Evening' })).toBeInTheDocument();
    expect(screen.getByText(/hi asha/i)).toBeInTheDocument();
  });

  it('searches with the entered filters', async () => {
    renderWithProviders(<EventsPage />, { user: regularUser });
    await screen.findByRole('heading', { name: 'Rock Night' });

    await userEvent.type(screen.getByLabelText(/search by event name/i), 'jazz');
    await userEvent.click(within(screen.getByRole('group', { name: 'Category' })).getByRole('button', { name: 'Concert' }));
    await userEvent.click(screen.getByRole('button', { name: 'More filters' }));
    await userEvent.type(screen.getByLabelText(/maximum price/i), '500');
    await userEvent.click(screen.getByRole('button', { name: /^search$/i }));

    expect(await screen.findByText('1 event')).toBeInTheDocument();
    expect(api.events.search).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'jazz', category: 'concert', maxPrice: '500' }),
    );
    expect(screen.queryByRole('heading', { name: 'Rock Night' })).not.toBeInTheDocument();
  });

  it('clears filters and goes back to the full list', async () => {
    renderWithProviders(<EventsPage />, { user: regularUser });
    await screen.findByRole('heading', { name: 'Rock Night' });
    await userEvent.type(screen.getByLabelText(/search by event name/i), 'jazz');
    await userEvent.click(screen.getByRole('button', { name: /^search$/i }));
    await screen.findByText('1 event');

    await userEvent.click(screen.getByRole('button', { name: 'More filters' }));
    await userEvent.click(screen.getByRole('button', { name: /clear all filters/i }));

    expect(await screen.findByText('2 events')).toBeInTheDocument();
  });

  it('books tickets and confirms with a toast', async () => {
    vi.mocked(api.bookings.book).mockResolvedValue(
      makeBooking({ tickets: 2, totalPrice: 99, event: { ...makeBooking().event, name: 'Rock Night' } }),
    );
    renderWithProviders(<EventsPage />, { user: regularUser });

    const card = (await screen.findByRole('heading', { name: 'Rock Night' })).closest('article')!;
    await userEvent.click(within(card).getByRole('button', { name: /book tickets/i }));
    await userEvent.click(screen.getByRole('button', { name: /add a ticket/i }));
    await userEvent.click(screen.getByRole('button', { name: /confirm booking/i }));

    expect(api.bookings.book).toHaveBeenCalledWith('e1', 2);
    expect(await screen.findByText(/booked 2 ticket\(s\) for rock night/i)).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows an empty state when nothing matches', async () => {
    vi.mocked(api.events.list).mockResolvedValue([]);
    renderWithProviders(<EventsPage />, { user: regularUser });

    expect(await screen.findByText(/no events match/i)).toBeInTheDocument();
  });
});
