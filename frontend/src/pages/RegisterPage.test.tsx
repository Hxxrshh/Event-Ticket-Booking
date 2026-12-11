import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../api/client';
import { api } from '../api/endpoints';
import { renderWithProviders } from '../test/render';
import { RegisterPage } from './RegisterPage';

vi.mock('../api/endpoints', () => ({ api: { auth: { register: vi.fn() } } }));

const renderPage = () =>
  renderWithProviders(
    <Routes>
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/" element={<p>Events home</p>} />
    </Routes>,
    { route: '/register' },
  );

async function fill(password: string, confirm: string) {
  await userEvent.type(screen.getByLabelText(/full name/i), 'Asha Rao');
  await userEvent.type(screen.getByLabelText(/^email$/i), 'asha@example.com');
  await userEvent.type(screen.getByLabelText(/^password$/i), password);
  await userEvent.type(screen.getByLabelText(/confirm password/i), confirm);
  await userEvent.click(screen.getByRole('button', { name: /create account/i }));
}

describe('RegisterPage', () => {
  it('registers, signs in and goes to the events page', async () => {
    vi.mocked(api.auth.register).mockResolvedValue({
      token: 't',
      user: { id: 'u1', name: 'Asha Rao', email: 'asha@example.com', role: 'user' },
    });
    renderPage();

    await fill('password123', 'password123');

    expect(await screen.findByText('Events home')).toBeInTheDocument();
    expect(api.auth.register).toHaveBeenCalledWith({ name: 'Asha Rao', email: 'asha@example.com', password: 'password123' });
  });

  it('checks that the passwords match before calling the API', async () => {
    renderPage();

    await fill('password123', 'different1');

    expect(screen.getByRole('alert')).toHaveTextContent(/do not match/i);
    expect(api.auth.register).not.toHaveBeenCalled();
  });

  it('shows server errors such as a duplicate email', async () => {
    vi.mocked(api.auth.register).mockRejectedValue(new ApiError(409, 'This email is already registered'));
    renderPage();

    await fill('password123', 'password123');

    expect(await screen.findByRole('alert')).toHaveTextContent('already registered');
  });
});
