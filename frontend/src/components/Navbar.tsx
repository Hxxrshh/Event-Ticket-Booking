import { LogOut } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router';
import { useAuth } from '../auth/AuthContext';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `inline-flex min-h-11 items-center border-b-[3px] px-1 text-[0.95rem] font-bold transition-colors ${
    isActive ? 'border-ink text-ink' : 'border-transparent text-ink-soft hover:text-ink'
  }`;

/** The Encore mark: two overprinted ink discs, like the posters. */
function LogoMark() {
  return (
    <span className="relative inline-block h-7 w-10" aria-hidden>
      <span className="absolute left-0 top-0 size-7 rounded-full bg-riso-pink" />
      <span className="absolute left-3 top-0 size-7 rounded-full bg-accent mix-blend-multiply" />
    </span>
  );
}

export function Navbar() {
  const { user, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="border-b-2 border-ink bg-paper/75 backdrop-blur-sm">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-1 px-4 pt-3 sm:px-6 sm:pt-0">
        <Link to="/" className="flex min-h-11 items-center gap-2 sm:min-h-16">
          <LogoMark />
          <span className="font-display text-3xl font-extrabold tracking-tight">Encore</span>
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
                Signed in as <span className="font-bold text-ink">{user.name}</span>
              </span>
              <button
                onClick={() => {
                  signOut();
                  navigate('/login');
                }}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-[0.95rem] font-bold text-ink-soft hover:text-ink"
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
