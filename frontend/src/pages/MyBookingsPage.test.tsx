import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../api/endpoints';
import { daysFromNow, makeBooking } from '../test/factories';
import { MyBookingsPage } from './MyBookingsPage';

vi.mock('../api/endpoints', () => ({
  api: { bookings: { mine: vi.fn(), cancel: vi.fn() } },
}));

const upcoming = makeBooking({ id: 'b1', event: { ...makeBooking().event, name: 'Upcoming Gig', startsAt: daysFromNow(400) } });
const cancelled = makeBooking({ id: 'b2', status: 'cancelled', event: { ...makeBooking().event, name: 'Cancelled Gig', startsAt: daysFromNow(400) } });
const past = makeBooking({ id: 'b3', event: { ...makeBooking().event, name: 'Past Gig', startsAt: '2020-01-01T00:00:00.000Z' } });

const renderPage = () =>
  render(
    <MemoryRouter>
      <MyBookingsPage />
    </MemoryRouter>,
  );

describe('MyBookingsPage', () => {
  beforeEach(() => {
    vi.mocked(api.bookings.mine).mockResolvedValue([upcoming, cancelled, past]);
  });

  it('lists the bookings with their status', async () => {
    renderPage();

    expect(await screen.findByText('Upcoming Gig')).toBeInTheDocument();
    expect(screen.getByText('Cancelled Gig')).toBeInTheDocument();
    expect(screen.getByText('Past Gig')).toBeInTheDocument();
  });

  it('offers Cancel only on bookings that can still be cancelled', async () => {
    renderPage();

    const row = (await screen.findByText('Upcoming Gig')).closest('article')!;
    expect(within(row).getByRole('button', { name: /cancel/i })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /cancel booking/i })).toHaveLength(1);
  });

  it('cancels a booking after confirmation and shows the new status', async () => {
    vi.mocked(api.bookings.cancel).mockResolvedValue({ ...upcoming, status: 'cancelled' });
    renderPage();

    await userEvent.click(await screen.findByRole('button', { name: /cancel booking/i }));
    await userEvent.click(screen.getByRole('button', { name: /yes, cancel/i }));

    expect(api.bookings.cancel).toHaveBeenCalledWith('b1');
    expect(screen.queryAllByRole('button', { name: /cancel booking/i })).toHaveLength(0);
  });

  it('shows an empty state when there are no bookings', async () => {
    vi.mocked(api.bookings.mine).mockResolvedValue([]);
    renderPage();

    expect(await screen.findByText(/no bookings yet/i)).toBeInTheDocument();
  });
});
