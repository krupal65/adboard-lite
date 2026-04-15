import { Outlet } from 'react-router-dom';
import { IoNotifications, IoPower } from 'react-icons/io5';
import { RiBookMarkedFill } from 'react-icons/ri';
import { MdLightMode, MdDarkMode } from 'react-icons/md';
import { UserIcon } from 'lucide-react';
import { useAuth } from '../store/auth';
import { useWS } from '../hooks/useWS';
import { useTheme } from '../context/ThemeContext';
import { Sidebar } from './Sidebar';

export function Layout() {
  const { user, token, logout } = useAuth();
  const { connected } = useWS(token);
  const { mode, toggle } = useTheme();

  return (
    <div className="flex min-h-screen bg-gray-100 dark:bg-app-dark text-gray-900 dark:text-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        {/* Header — #1F2228, 70px */}
        <header className="sticky top-0 z-50 bg-nav-bg h-[70px] flex items-center justify-between px-6 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white font-black text-lg">
              A
            </div>
            <div className="leading-tight">
              <div className="font-extrabold text-white text-lg">AdBoard</div>
              <div className="text-[10px] text-gray-400 uppercase tracking-[0.2em]">Development Group</div>
            </div>
          </div>

          <div className="flex items-center gap-4 text-gray-300">
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                connected ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'
              }`}
            >
              {connected ? '● LIVE' : '○ OFFLINE'}
            </span>

            <button className="relative p-2 rounded-full hover:bg-gray-800" title="Notifications">
              <IoNotifications className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>

            <button className="p-2 rounded-full hover:bg-gray-800" title="Knowledge base">
              <RiBookMarkedFill className="w-5 h-5" />
            </button>

            <button onClick={toggle} className="p-2 rounded-full hover:bg-gray-800" title="Theme">
              {mode === 'dark' ? <MdLightMode className="w-5 h-5" /> : <MdDarkMode className="w-5 h-5" />}
            </button>

            <div className="flex items-center gap-2 pl-3 border-l border-gray-700">
              <div className="w-9 h-9 rounded-full bg-gray-700 flex items-center justify-center overflow-hidden">
                <UserIcon className="w-5 h-5 text-gray-300" />
              </div>
              <div className="leading-tight text-right">
                <div className="text-sm font-semibold text-white">{user?.name}</div>
                <div className="text-[10px] text-gray-400">Switch to Admin View</div>
              </div>
              <button
                onClick={logout}
                className="w-9 h-9 rounded-full bg-[#dc4a35] hover:bg-[#c43d2a] flex items-center justify-center text-white ml-1"
                title="Logout"
              >
                <IoPower className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
