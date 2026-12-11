import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { api } from '../api/endpoints';
import { AuthProvider } from '../auth/AuthContext';
import { ApiError } from '../api/client';
import { LoginPage } from './LoginPage';

vi.mock('../api/endpoints', () => ({
  api: { auth: { login: vi.fn(), register: vi.fn() } },
}));

const renderLogin = () =>
  render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<p>Events home</p>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );

describe('LoginPage', () => {
  it('logs in, stores the session and goes to the events page', async () => {
    vi.mocked(api.auth.login).mockResolvedValue({
      token: 'jwt-token',
      user: { id: 'u1', name: 'Asha', email: 'asha@example.com', role: 'user' },
    });
    renderLogin();

    await userEvent.type(screen.getByLabelText(/email/i), 'asha@example.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'password123');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText('Events home')).toBeInTheDocument();
    expect(api.auth.login).toHaveBeenCalledWith({ email: 'asha@example.com', password: 'password123' });
    expect(localStorage.getItem('encore.session')).toContain('jwt-token');
  });

  it('shows the error message when login fails', async () => {
    vi.mocked(api.auth.login).mockRejectedValue(new ApiError(401, 'Invalid email or password'));
    renderLogin();

    await userEvent.type(screen.getByLabelText(/email/i), 'asha@example.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'wrong-pass');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
  });
});
