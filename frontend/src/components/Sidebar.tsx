import { NavLink } from 'react-router-dom';
import { useState } from 'react';
import { MdSpaceDashboard } from 'react-icons/md';
import { RiContactsFill, RiBookMarkedFill, RiBookMarkedLine } from 'react-icons/ri';
import { FaFacebookF, FaGoogle, FaMap } from 'react-icons/fa';
import { IoCall, IoAnalyticsSharp, IoSettingsSharp } from 'react-icons/io5';
import { BsCalendar2Check, BsFileEarmarkBarGraph, BsBarChartLine } from 'react-icons/bs';
import { HiOutlineUserGroup } from 'react-icons/hi';
import { TbChevronLeftPipe, TbChevronRightPipe } from 'react-icons/tb';

interface Item { to: string; label: string; Icon: any; separator?: boolean; }

const items: Item[] = [
  { to: '/', label: 'Dashboard', Icon: MdSpaceDashboard },
  { to: '/campaigns', label: 'Account', Icon: RiContactsFill },
  { to: '/campaigns?platform=facebook', label: 'Facebook Ads', Icon: FaFacebookF },
  { to: '/campaigns?platform=google', label: 'Google Ads', Icon: FaGoogle },
  { to: '/mapping', label: 'Mapping', Icon: FaMap },
  { to: '/call-center', label: 'Call Center', Icon: IoCall, separator: true },
  { to: '/analytics', label: 'Analytics', Icon: IoAnalyticsSharp },
  { to: '/tasks', label: 'Task Board', Icon: RiBookMarkedFill },
  { to: '/sops', label: 'SOPs', Icon: RiBookMarkedLine },
  { to: '/am-board', label: 'AM Board', Icon: BsCalendar2Check },
  { to: '/reporting', label: 'Paradigm Reporting', Icon: BsFileEarmarkBarGraph },
  { to: '/am-data', label: 'AM Data Board', Icon: BsBarChartLine },
  { to: '/team', label: 'Team Members', Icon: HiOutlineUserGroup },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`${collapsed ? 'w-[60px]' : 'w-52 min-w-52'} bg-nav-bg border-r border-gray-800 flex flex-col h-screen sticky top-0 transition-all duration-200`}
    >
      <nav className="flex-1 overflow-y-auto py-3">
        {items.map((it) => (
          <div key={it.label}>
            {it.separator && <div className="my-2 border-t border-gray-800 mx-3" />}
            <NavLink
              to={it.to}
              end={it.to === '/'}
              title={it.label}
              className={({ isActive }) =>
                `flex items-center gap-3 mx-2 my-0.5 px-3 py-2 rounded-md text-[14px] 2xl:text-[15px] font-semibold tracking-wide transition ${
                  isActive
                    ? 'bg-nav-active text-nav-activeText'
                    : 'text-nav-icon hover:bg-gray-800/60'
                }`
              }
            >
              <it.Icon className="w-5 h-5 shrink-0" />
              {!collapsed && <span className="truncate">{it.label}</span>}
            </NavLink>
          </div>
        ))}
      </nav>
      <div className="border-t border-gray-800 p-3 flex items-center justify-between">
        {!collapsed && (
          <NavLink to="/settings" className="flex items-center gap-2 text-nav-icon hover:text-white text-sm">
            <IoSettingsSharp className="w-5 h-5" /> Settings
          </NavLink>
        )}
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="text-nav-icon hover:text-white ml-auto"
          title={collapsed ? 'Expand' : 'Collapse'}
        >
          {collapsed ? <TbChevronRightPipe className="w-5 h-5" /> : <TbChevronLeftPipe className="w-5 h-5" />}
        </button>
      </div>
    </aside>
  );
}
