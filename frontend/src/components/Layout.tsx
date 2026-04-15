import { Outlet } from 'react-router-dom';
import { useAuth } from '../store/auth';
import { useWS } from '../hooks/useWS';
import { Sidebar } from './Sidebar';

export function Layout() {
  const { user, token, logout } = useAuth();
  const { connected } = useWS(token);

  return (
    <div className="flex bg-slate-50 min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <header className="bg-slate-900 text-white h-14 flex items-center justify-between px-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                connected ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'
              }`}
            >
              {connected ? '● LIVE' : '○ OFFLINE'}
            </span>
            <span className="text-xs text-slate-400">Last sync: {new Date().toLocaleTimeString()}</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right text-sm leading-tight">
              <div className="font-semibold">{user?.name}</div>
              <div className="text-[10px] text-slate-400 uppercase">{user?.role}</div>
            </div>
            <button
              onClick={logout}
              className="text-slate-300 hover:text-white text-sm border border-slate-700 rounded-md px-3 py-1"
            >
              Logout
            </button>
          </div>
        </header>
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
