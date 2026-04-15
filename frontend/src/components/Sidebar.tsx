import { NavLink } from 'react-router-dom';

const items = [
  { to: '/', label: 'Dashboard', icon: '📊' },
  { to: '/campaigns', label: 'Account', icon: '👤' },
  { to: '/campaigns?platform=facebook', label: 'Facebook Ads', icon: '📘' },
  { to: '/campaigns?platform=google', label: 'Google Ads', icon: '🔎' },
  { to: '/mapping', label: 'Mapping', icon: '🗺️' },
  { to: '/call-center', label: 'Call Center', icon: '📞' },
  { to: '/analytics', label: 'Analytics', icon: '📈' },
  { to: '/tasks', label: 'Task Board', icon: '✅' },
  { to: '/sops', label: 'SOPs', icon: '📋' },
  { to: '/am-board', label: 'AM Board', icon: '🧭' },
  { to: '/reporting', label: 'Reporting', icon: '📑' },
  { to: '/am-data', label: 'AM Data Board', icon: '📦' },
  { to: '/team', label: 'Team Members', icon: '👥' },
];

export function Sidebar() {
  return (
    <aside className="w-56 bg-white border-r border-slate-200 flex flex-col h-screen sticky top-0">
      <div className="px-4 py-4 border-b border-slate-200 flex items-center gap-2">
        <div className="w-8 h-8 rounded-md bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white font-bold">A</div>
        <div className="leading-tight">
          <div className="font-bold text-slate-900 text-sm">AdBoard</div>
          <div className="text-[10px] text-slate-400 uppercase tracking-wide">Analytics Platform</div>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto py-2">
        {items.map((it) => (
          <NavLink
            key={it.label}
            to={it.to}
            end={it.to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2 text-sm transition ${
                isActive
                  ? 'bg-emerald-50 text-emerald-700 border-r-4 border-emerald-500 font-semibold'
                  : 'text-slate-600 hover:bg-slate-50'
              }`
            }
          >
            <span className="w-5 text-base">{it.icon}</span>
            <span>{it.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-slate-200 p-3 text-xs text-slate-400">
        <NavLink to="/settings" className="flex items-center gap-2 hover:text-slate-700">
          <span>⚙️</span> Settings
        </NavLink>
      </div>
    </aside>
  );
}
