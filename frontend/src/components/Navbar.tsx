import { LogOut, ShieldCheck, Ticket } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router';
import { useAuth } from '../auth/AuthContext';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-xl px-3 py-2 text-sm font-medium transition ${
    isActive ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'
  }`;

export function Navbar() {
  const { user, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-slate-950/75 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold tracking-tight text-white">
          <span className="rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 p-1.5">
            <Ticket className="size-4" aria-hidden />
          </span>
          Encore
        </Link>

        {user && (
          <>
            <div className="order-3 flex w-full gap-1 sm:order-none sm:w-auto">
              <NavLink to="/" end className={linkClass}>
                Events
              </NavLink>
              <NavLink to="/bookings" className={linkClass}>
                My Bookings
              </NavLink>
              {isAdmin && (
                <NavLink to="/admin" className={linkClass}>
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="size-4" aria-hidden /> Admin
                  </span>
                </NavLink>
              )}
            </div>
            <div className="ml-auto flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <div className="text-sm font-medium text-white">{user.name}</div>
                <div className="text-xs text-slate-500">{isAdmin ? 'Administrator' : user.email}</div>
              </div>
              <button
                onClick={() => {
                  signOut();
                  navigate('/login');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm text-slate-400 transition hover:bg-white/5 hover:text-white"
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
