import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { daysFromNow, makeEvent, NOW } from '../test/factories';
import { EventCard } from './EventCard';

describe('EventCard', () => {
  it('shows the key event details', () => {
    render(<EventCard event={makeEvent({ seatsAvailable: 12 })} now={NOW} onBook={vi.fn()} />);

    expect(screen.getByRole('heading', { name: 'Rock Night' })).toBeInTheDocument();
    expect(screen.getByText('City Arena')).toBeInTheDocument();
    expect(screen.getByText(/12 seats left/i)).toBeInTheDocument();
    expect(screen.getByText(/concert/i)).toBeInTheDocument();
  });

  it('calls onBook when Book is clicked', async () => {
    const onBook = vi.fn();
    const event = makeEvent();
    render(<EventCard event={event} now={NOW} onBook={onBook} />);

    await userEvent.click(screen.getByRole('button', { name: /book/i }));

    expect(onBook).toHaveBeenCalledWith(event);
  });

  it('disables booking for a sold-out event', () => {
    render(<EventCard event={makeEvent({ seatsAvailable: 0 })} now={NOW} onBook={vi.fn()} />);

    expect(screen.getByRole('button', { name: /sold out/i })).toBeDisabled();
  });

  it('disables booking for an event that has started', () => {
    render(<EventCard event={makeEvent({ startsAt: daysFromNow(-1) })} now={NOW} onBook={vi.fn()} />);

    expect(screen.getByRole('button', { name: /already started/i })).toBeDisabled();
  });

  it('renders admin actions when provided', () => {
    render(
      <EventCard event={makeEvent()} now={NOW} onBook={vi.fn()} adminActions={<button>Edit</button>} />,
    );

    expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument();
  });
});
