import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../store/auth';
import { useWS } from '../hooks/useWS';

export function Layout() {
  const { user, token, logout } = useAuth();
  const { connected } = useWS(token);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-md text-sm font-medium ${
      isActive ? 'bg-brand-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
    }`;

  return (
    <div className="min-h-full flex flex-col">
      <nav className="bg-brand-900 text-white">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 font-bold text-lg">
            <span>📊</span> AdBoard
          </Link>
          <div className="flex gap-2">
            <NavLink to="/" end className={linkClass}>Dashboard</NavLink>
            <NavLink to="/campaigns" className={linkClass}>Campaigns</NavLink>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`text-xs px-2 py-1 rounded-full ${
                connected ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'
              }`}
              title="WebSocket status"
            >
              {connected ? '● LIVE' : '○ offline'}
            </span>
            <div className="text-sm text-slate-300">
              {user?.name} <span className="text-slate-500">({user?.role})</span>
            </div>
            <button onClick={logout} className="text-sm text-slate-300 hover:text-white">
              Logout
            </button>
          </div>
        </div>
      </nav>
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">
        <Outlet />
      </main>
      <footer className="text-center text-xs text-slate-400 py-4">
        AdBoard-Lite · Go + React · © 2026
      </footer>
    </div>
  );
}
