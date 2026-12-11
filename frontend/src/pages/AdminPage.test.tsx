import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../api/client';
import { api } from '../api/endpoints';
import { makeEvent } from '../test/factories';
import { adminUser, renderWithProviders } from '../test/render';
import { AdminPage } from './AdminPage';

vi.mock('../api/endpoints', () => ({
  api: {
    events: { search: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn(), addSeats: vi.fn() },
  },
}));

const event = makeEvent({ id: 'e1', name: 'Rock Night', seatsAvailable: 5 });

const cardFor = async (name: string) => (await screen.findByRole('heading', { name })).closest('article')!;

describe('AdminPage', () => {
  beforeEach(() => {
    vi.mocked(api.events.search).mockResolvedValue([event]);
  });

  it('lists every event, including past ones', async () => {
    renderWithProviders(<AdminPage />, { user: adminUser });

    expect(await screen.findByRole('heading', { name: 'Rock Night' })).toBeInTheDocument();
    expect(api.events.search).toHaveBeenCalledWith({ includePast: 'true' });
  });

  it('creates an event from the form', async () => {
    vi.mocked(api.events.create).mockResolvedValue(makeEvent({ id: 'e2' }));
    renderWithProviders(<AdminPage />, { user: adminUser });
    await cardFor('Rock Night');

    await userEvent.click(screen.getByRole('button', { name: /new event/i }));
    const dialog = screen.getByRole('dialog');
    await userEvent.type(within(dialog).getByLabelText(/event code/i), 'NEW-1');
    await userEvent.type(within(dialog).getByLabelText(/^name$/i), 'New Show');
    await userEvent.type(within(dialog).getByLabelText(/venue/i), 'Main Hall');
    await userEvent.selectOptions(within(dialog).getByLabelText(/category/i), 'theatre');
    await userEvent.type(within(dialog).getByLabelText(/date & time/i), '2031-03-04T19:30');
    await userEvent.type(within(dialog).getByLabelText(/ticket price/i), '250');
    await userEvent.type(within(dialog).getByLabelText(/seats available/i), '40');
    await userEvent.click(within(dialog).getByRole('button', { name: /create event/i }));

    expect(api.events.create).toHaveBeenCalledWith(
      expect.objectContaining({
        code: 'NEW-1',
        name: 'New Show',
        venue: 'Main Hall',
        category: 'theatre',
        price: 250,
        seatsAvailable: 40,
        startsAt: new Date('2031-03-04T19:30').toISOString(),
      }),
    );
    expect(await screen.findByText('Event created')).toBeInTheDocument();
  });

  it('shows server validation errors inside the form', async () => {
    vi.mocked(api.events.create).mockRejectedValue(new ApiError(409, 'Event code "NEW-1" already exists'));
    renderWithProviders(<AdminPage />, { user: adminUser });
    await cardFor('Rock Night');

    await userEvent.click(screen.getByRole('button', { name: /new event/i }));
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /create event/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('already exists');
  });

  it('sends only the changed fields when editing', async () => {
    vi.mocked(api.events.update).mockResolvedValue(event);
    renderWithProviders(<AdminPage />, { user: adminUser });

    await userEvent.click(within(await cardFor('Rock Night')).getByRole('button', { name: /edit/i }));
    const name = within(screen.getByRole('dialog')).getByLabelText(/^name$/i);
    await userEvent.clear(name);
    await userEvent.type(name, 'Rock Night II');
    await userEvent.click(screen.getByRole('button', { name: /save changes/i }));

    expect(api.events.update).toHaveBeenCalledWith('e1', { name: 'Rock Night II' });
  });

  it('adds seats', async () => {
    vi.mocked(api.events.addSeats).mockResolvedValue({ ...event, seatsAvailable: 55 });
    renderWithProviders(<AdminPage />, { user: adminUser });

    await userEvent.click(within(await cardFor('Rock Night')).getByRole('button', { name: /add seats/i }));
    const input = within(screen.getByRole('dialog')).getByLabelText(/seats to add/i);
    await userEvent.clear(input);
    await userEvent.type(input, '50');
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /add seats/i }));

    expect(api.events.addSeats).toHaveBeenCalledWith('e1', 50);
    expect(await screen.findByText('Added 50 seats')).toBeInTheDocument();
  });

  it('deletes an event after confirmation', async () => {
    vi.mocked(api.events.remove).mockResolvedValue(undefined);
    renderWithProviders(<AdminPage />, { user: adminUser });

    await userEvent.click(within(await cardFor('Rock Night')).getByRole('button', { name: /delete rock night/i }));
    await userEvent.click(screen.getByRole('button', { name: /delete event/i }));

    expect(api.events.remove).toHaveBeenCalledWith('e1');
    expect(await screen.findByText('Event deleted')).toBeInTheDocument();
  });
});
