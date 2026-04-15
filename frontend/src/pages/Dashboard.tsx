import { useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../store/auth';
import { useWS } from '../hooks/useWS';
import type { Campaign } from '../types';

interface LiveMetric {
  campaign_id: string;
  impressions: number;
  clicks: number;
  spend_usd: number;
  conversions: number;
  captured_at: string;
}

export function Dashboard() {
  const { token } = useAuth();
  const { lastEvent, connected } = useWS(token);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [live, setLive] = useState<Record<string, LiveMetric>>({});

  useEffect(() => {
    api.get<Campaign[]>('/api/campaigns').then((r) => setCampaigns(r.data || []));
  }, []);

  useEffect(() => {
    if (lastEvent?.event === 'metric.update') {
      const m = lastEvent.data as LiveMetric;
      setLive((prev) => ({ ...prev, [m.campaign_id]: m }));
    }
  }, [lastEvent]);

  const totals = useMemo(() => {
    return Object.values(live).reduce(
      (acc, m) => ({
        spend: acc.spend + m.spend_usd,
        clicks: acc.clicks + m.clicks,
        impressions: acc.impressions + m.impressions,
        conversions: acc.conversions + m.conversions,
      }),
      { spend: 0, clicks: 0, impressions: 0, conversions: 0 },
    );
  }, [live]);

  return (
    <div>
      <div className="flex items-baseline justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500 text-sm">
            {connected ? 'Live metrics streaming via WebSocket' : 'Waiting for live connection…'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Active campaigns" value={campaigns.filter((c) => c.status === 'active').length} />
        <StatCard label="Spend (live tick)" value={`$${totals.spend.toFixed(2)}`} accent />
        <StatCard label="Clicks (live tick)" value={totals.clicks.toLocaleString()} />
        <StatCard label="Conversions (live tick)" value={totals.conversions.toLocaleString()} />
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="p-4 border-b border-slate-200 font-semibold">Live campaign feed</div>
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
            <tr>
              <th className="px-4 py-2 text-left">Campaign</th>
              <th className="px-4 py-2 text-right">Impressions</th>
              <th className="px-4 py-2 text-right">Clicks</th>
              <th className="px-4 py-2 text-right">Spend</th>
              <th className="px-4 py-2 text-right">Conv.</th>
              <th className="px-4 py-2 text-right">Updated</th>
            </tr>
          </thead>
          <tbody>
            {campaigns.map((c) => {
              const m = live[c.id];
              return (
                <tr key={c.id} className="border-t border-slate-100">
                  <td className="px-4 py-2 font-medium text-slate-800">{c.name}</td>
                  <td className="px-4 py-2 text-right">{m ? m.impressions.toLocaleString() : '—'}</td>
                  <td className="px-4 py-2 text-right">{m ? m.clicks.toLocaleString() : '—'}</td>
                  <td className="px-4 py-2 text-right text-brand-700 font-semibold">
                    {m ? `$${m.spend_usd.toFixed(2)}` : '—'}
                  </td>
                  <td className="px-4 py-2 text-right">{m ? m.conversions : '—'}</td>
                  <td className="px-4 py-2 text-right text-slate-400 text-xs">
                    {m ? new Date(m.captured_at).toLocaleTimeString() : 'waiting…'}
                  </td>
                </tr>
              );
            })}
            {campaigns.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                  No campaigns yet — create one to begin.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatCard({ label, value, accent }: { label: string; value: string | number; accent?: boolean }) {
  return (
    <div className={`card p-5 ${accent ? 'ring-2 ring-brand-500' : ''}`}>
      <div className="text-xs uppercase text-slate-500">{label}</div>
      <div className="mt-1 text-2xl font-bold text-slate-900">{value}</div>
    </div>
  );
}
