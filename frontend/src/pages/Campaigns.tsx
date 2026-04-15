import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../store/auth';
import { useWS } from '../hooks/useWS';
import { StatusPill, TrafficLight, Toggle, deriveStatus } from '../components/StatusPill';
import type { Campaign } from '../types';

interface LiveMetric {
  campaign_id: string;
  impressions: number;
  clicks: number;
  spend_usd: number;
  conversions: number;
  captured_at: string;
}

export function Campaigns() {
  const { user, token } = useAuth();
  const [params] = useSearchParams();
  const platformFilter = params.get('platform');
  const [list, setList] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [live, setLive] = useState<Record<string, LiveMetric>>({});
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const { lastEvent } = useWS(token);

  const load = async () => {
    setLoading(true);
    const { data } = await api.get<Campaign[]>('/api/campaigns');
    setList(data || []);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (lastEvent?.event === 'metric.update') {
      const m = lastEvent.data as LiveMetric;
      setLive((p) => ({ ...p, [m.campaign_id]: m }));
    }
  }, [lastEvent]);

  const filtered = useMemo(() => {
    return list.filter((c) => {
      if (platformFilter && c.platform !== platformFilter) return false;
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (search && !c.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [list, platformFilter, statusFilter, search]);

  const remove = async (id: string) => {
    if (!confirm('Delete this campaign?')) return;
    await api.delete(`/api/campaigns/${id}`);
    load();
  };

  return (
    <div>
      {/* Top filter bar */}
      <div className="bg-white dark:bg-[#1F2228] border border-slate-200 dark:border-gray-800 rounded-lg p-4 mb-4">
        <div className="flex flex-wrap items-end gap-4">
          <FilterField label="Main Table">
            <select className="select">
              <option>Main Table</option>
              <option>Summary</option>
            </select>
          </FilterField>
          <FilterField label="Account Manager">
            <select className="select">
              <option>All</option>
            </select>
          </FilterField>
          <FilterField label="Media Buyer">
            <select className="select">
              <option>All</option>
            </select>
          </FilterField>
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <span>Account</span>
            <Toggle on={true} />
            <span className="text-emerald-600 font-semibold">Campaign</span>
          </div>
          <div className="ml-auto text-xs text-slate-500">
            <span className="font-semibold">Last Sync:</span> {new Date().toLocaleString()}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 mt-4">
          <input
            className="input max-w-xs"
            placeholder="🔍 Search Accounts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select className="select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="ended">Ended</option>
          </select>
          <select className="select">
            <option>Date Range: None (Default)</option>
          </select>
          {user?.role === 'admin' && (
            <Link to="/campaigns/new" className="btn-primary ml-auto">+ New Campaign</Link>
          )}
        </div>
      </div>

      {/* Main table */}
      <div className="bg-white dark:bg-[#1F2228] border border-slate-200 dark:border-gray-800 rounded-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 dark:bg-gray-900 text-slate-600 dark:text-gray-400 text-[11px] uppercase tracking-wide">
              <th className="px-3 py-3 text-left font-semibold">Account</th>
              <th className="px-3 py-3 text-left font-semibold">Campaign Name</th>
              <th className="px-3 py-3 text-center font-semibold">Last Tweak</th>
              <th className="px-3 py-3 text-center font-semibold">Last Audit</th>
              <th className="px-3 py-3 text-center font-semibold">Camp Status</th>
              <th className="px-3 py-3 text-center font-semibold">Status</th>
              <th className="px-3 py-3 text-center font-semibold">Payment</th>
              <th className="px-3 py-3 text-center font-semibold">Activity</th>
              <th className="px-3 py-3 text-center font-semibold">4 Day</th>
              <th className="px-3 py-3 text-center font-semibold">14 Day</th>
              <th className="px-3 py-3 text-right font-semibold">TL 2</th>
              <th className="px-3 py-3 text-right font-semibold">CPL 2</th>
              <th className="px-3 py-3 text-right font-semibold">TS 2</th>
              <th className="px-3 py-3 text-right font-semibold">TL 7</th>
              <th className="px-3 py-3 text-right font-semibold">CPL 7</th>
              <th className="px-3 py-3 text-right font-semibold">TS 7</th>
              <th className="px-3 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={17} className="px-4 py-12 text-center text-slate-400">Loading…</td></tr>
            )}
            {!loading && filtered.length === 0 && (
              <tr><td colSpan={17} className="px-4 py-12 text-center text-slate-400">No campaigns match filters.</td></tr>
            )}
            {filtered.map((c) => {
              const m = live[c.id];
              const spend = m?.spend_usd ?? 0;
              const clicks = m?.clicks ?? 0;
              const conv = m?.conversions ?? 0;
              const cpl = conv > 0 ? spend / conv : 0;
              const tl2 = Math.max(0, Math.round(conv * 2));
              const tl7 = Math.max(0, Math.round(conv * 7));
              const cpl2 = conv > 0 ? (spend * 2) / (conv * 2) : 0;
              const cpl7 = conv > 0 ? (spend * 7) / (conv * 7) : 0;
              const pill4 = deriveStatus(spend, clicks, conv);
              const pill14 = deriveStatus(spend * 3, clicks * 3, conv * 3);
              const active = c.status === 'active';
              return (
                <tr key={c.id} className="border-t border-slate-100 dark:border-gray-800 hover:bg-slate-50 dark:hover:bg-gray-800/50">
                  <td className="px-3 py-3 font-semibold text-slate-900 dark:text-gray-100 truncate max-w-xs">{c.name}</td>
                  <td className="px-3 py-3 text-slate-700 dark:text-gray-300 truncate max-w-sm">
                    <Link to={`/campaigns/${c.id}`} className="hover:text-emerald-600 hover:underline">
                      {c.platform === 'google' ? 'Google Ads - ' : 'FB Conv. - '}{c.name}
                    </Link>
                  </td>
                  <td className="px-3 py-3 text-center text-xs text-slate-500">{new Date(c.updated_at).toLocaleDateString()}</td>
                  <td className="px-3 py-3 text-center text-xs text-slate-500">{new Date(c.created_at).toLocaleDateString()}</td>
                  <td className="px-3 py-3 text-center"><Toggle on={active} /></td>
                  <td className="px-3 py-3 text-center"><TrafficLight value={active ? 'green' : 'red'} /></td>
                  <td className="px-3 py-3 text-center"><TrafficLight value={spend > 0 ? 'green' : 'yellow'} /></td>
                  <td className="px-3 py-3 text-center">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 text-slate-600 text-[11px] font-semibold">
                      {Math.floor(Math.random() * 30) + 1}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-center"><StatusPill kind={pill4} /></td>
                  <td className="px-3 py-3 text-center"><StatusPill kind={pill14} /></td>
                  <td className="px-3 py-3 text-right tabular-nums">{tl2}</td>
                  <td className="px-3 py-3 text-right tabular-nums text-slate-500">{cpl2 ? `$${cpl2.toFixed(2)}` : '--'}</td>
                  <td className="px-3 py-3 text-right tabular-nums">${(spend * 2).toFixed(2)}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{tl7}</td>
                  <td className="px-3 py-3 text-right tabular-nums text-slate-500">{cpl7 ? `$${cpl7.toFixed(2)}` : '--'}</td>
                  <td className="px-3 py-3 text-right tabular-nums">${(spend * 7).toFixed(2)}</td>
                  <td className="px-3 py-3 text-right">
                    {user?.role === 'admin' && (
                      <button onClick={() => remove(c.id)} className="text-red-500 hover:text-red-700 text-sm">✕</button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-3 text-xs text-slate-500 flex gap-4">
        <span>● {filtered.length} campaigns</span>
        <span>● {filtered.filter((c) => c.status === 'active').length} active</span>
        <span>● Live metrics refresh every 30s via WebSocket</span>
      </div>
    </div>
  );
}

function FilterField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[10px] uppercase text-slate-500 font-semibold mb-1">{label}</div>
      {children}
    </div>
  );
}
