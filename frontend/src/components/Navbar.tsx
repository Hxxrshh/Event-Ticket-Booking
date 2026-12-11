import { LogOut, Ticket } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router';
import { useAuth } from '../auth/AuthContext';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `inline-flex min-h-11 items-center border-b-[3px] px-1 text-[0.95rem] font-semibold transition-colors ${
    isActive ? 'border-marigold text-ink' : 'border-transparent text-ink-soft hover:text-ink'
  }`;

export function Navbar() {
  const { user, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="border-b border-line bg-paper">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-1 px-4 pt-3 sm:px-6 sm:pt-0">
        <Link to="/" className="flex min-h-11 items-center gap-2 font-display text-2xl font-extrabold tracking-tight sm:min-h-16">
          <span className="grid size-8 place-items-center rounded-md bg-marigold">
            <Ticket className="size-[18px]" aria-hidden />
          </span>
          Encore
        </Link>

        {user && (
          <>
            <div className="order-3 flex w-full gap-6 sm:order-none sm:w-auto sm:self-stretch">
              <NavLink to="/" end className={linkClass}>
                Events
              </NavLink>
              <NavLink to="/bookings" className={linkClass}>
                My bookings
              </NavLink>
              {isAdmin && (
                <NavLink to="/admin" className={linkClass}>
                  Admin
                </NavLink>
              )}
            </div>
            <div className="ml-auto flex items-center gap-4">
              <span className="hidden text-sm text-ink-soft md:inline">
                Signed in as <span className="font-semibold text-ink">{user.name}</span>
              </span>
              <button
                onClick={() => {
                  signOut();
                  navigate('/login');
                }}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-[0.95rem] font-semibold text-ink-soft hover:text-ink"
              >
                <LogOut className="size-4" aria-hidden /> Log out
              </button>
            </div>
          </>
        )}
      </nav>
    </header>
  );
}
