import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../api/client';
import { makeEvent } from '../test/factories';
import { BookingDialog } from './BookingDialog';

const setup = (seatsAvailable = 3, onConfirm = vi.fn().mockResolvedValue(undefined)) => {
  const onClose = vi.fn();
  render(<BookingDialog event={makeEvent({ seatsAvailable, price: 100 })} onClose={onClose} onConfirm={onConfirm} />);
  return { onConfirm, onClose };
};

describe('BookingDialog', () => {
  it('starts at one ticket and shows the total', () => {
    setup();

    expect(screen.getByLabelText(/number of tickets/i)).toHaveValue(1);
    expect(screen.getByTestId('booking-total')).toHaveTextContent(/100/);
  });

  it('cannot go below one or above the seats available', async () => {
    setup(2);
    const more = screen.getByRole('button', { name: /add a ticket/i });
    const fewer = screen.getByRole('button', { name: /remove a ticket/i });

    expect(fewer).toBeDisabled();
    await userEvent.click(more);
    expect(screen.getByLabelText(/number of tickets/i)).toHaveValue(2);
    expect(more).toBeDisabled();
    expect(screen.getByTestId('booking-total')).toHaveTextContent(/200/);
  });

  it('confirms with the chosen number of tickets', async () => {
    const { onConfirm } = setup(5);

    await userEvent.click(screen.getByRole('button', { name: /add a ticket/i }));
    await userEvent.click(screen.getByRole('button', { name: /confirm booking/i }));

    expect(onConfirm).toHaveBeenCalledWith(2);
  });

  it('shows the server error and stays open when booking fails', async () => {
    const onConfirm = vi.fn().mockRejectedValue(new ApiError(422, 'Only 1 seats available'));
    setup(5, onConfirm);

    await userEvent.click(screen.getByRole('button', { name: /confirm booking/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Only 1 seats available');
  });

  it('closes on Cancel', async () => {
    const { onClose } = setup();

    await userEvent.click(screen.getByRole('button', { name: /^cancel$/i }));

    expect(onClose).toHaveBeenCalled();
  });
});
