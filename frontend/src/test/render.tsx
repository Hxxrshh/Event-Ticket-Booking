import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router';
import type { User } from '../api/types';
import { AuthProvider } from '../auth/AuthContext';
import { saveSession } from '../auth/session';
import { ToastProvider } from '../components/Toast';

export const regularUser: User = { id: 'u1', name: 'Asha Rao', email: 'asha@example.com', role: 'user' };
export const adminUser: User = { id: 'a1', name: 'Admin', email: 'admin@example.com', role: 'admin' };

/** Renders `ui` with auth, toasts and a router, optionally pre-logged-in as `user`. */
export function renderWithProviders(ui: ReactElement, { user, route = '/' }: { user?: User; route?: string } = {}) {
  if (user) saveSession({ token: 'test-token', user });
  return render(
    <AuthProvider>
      <ToastProvider>
        <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
      </ToastProvider>
    </AuthProvider>,
  );
}
