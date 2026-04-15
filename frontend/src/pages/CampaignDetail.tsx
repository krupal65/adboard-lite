import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../store/auth';
import { useWS } from '../hooks/useWS';
import { StatusBadge } from '../components/StatusBadge';
import { MetricsChart } from '../components/MetricsChart';
import type { Campaign, Metric } from '../types';

export function CampaignDetail() {
  const { id } = useParams<{ id: string }>();
  const { token } = useAuth();
  const { lastEvent } = useWS(token);
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [window, setWindow] = useState<'2d' | '7d' | '30d'>('7d');

  useEffect(() => {
    if (!id) return;
    api.get<Campaign>(`/api/campaigns/${id}`).then((r) => setCampaign(r.data));
  }, [id]);

  useEffect(() => {
    if (!id) return;
    api.get<Metric[]>(`/api/campaigns/${id}/metrics`, { params: { window } }).then((r) => setMetrics(r.data || []));
  }, [id, window]);

  useEffect(() => {
    if (lastEvent?.event !== 'metric.update') return;
    const m = lastEvent.data;
    if (m.campaign_id !== id) return;
    setMetrics((prev) => [
      ...prev,
      {
        id: Date.now(),
        campaign_id: m.campaign_id,
        impressions: m.impressions,
        clicks: m.clicks,
        spend_micros: Math.round(m.spend_usd * 1_000_000),
        conversions: m.conversions,
        captured_at: m.captured_at,
      },
    ]);
  }, [lastEvent, id]);

  if (!campaign) return <div className="text-slate-500">Loading…</div>;

  const totalSpend = metrics.reduce((a, m) => a + m.spend_micros / 1_000_000, 0);
  const totalClicks = metrics.reduce((a, m) => a + m.clicks, 0);
  const totalImpr = metrics.reduce((a, m) => a + m.impressions, 0);
  const ctr = totalImpr > 0 ? (totalClicks / totalImpr) * 100 : 0;

  return (
    <div>
      <Link to="/campaigns" className="text-sm text-slate-500 hover:text-brand-600">← Back</Link>
      <div className="flex items-center justify-between my-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{campaign.name}</h1>
          <div className="flex gap-2 mt-2">
            <StatusBadge value={campaign.platform} />
            <StatusBadge value={campaign.status} />
            <span className="text-sm text-slate-500">Budget: ${campaign.daily_budget.toFixed(2)}/day</span>
          </div>
        </div>
        <div className="flex gap-2">
          {(['2d', '7d', '30d'] as const).map((w) => (
            <button
              key={w}
              onClick={() => setWindow(w)}
              className={`px-3 py-1 rounded-md text-sm ${
                window === w ? 'bg-brand-600 text-white' : 'bg-white border border-slate-300 text-slate-600'
              }`}
            >
              {w}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Stat label="Total spend" value={`$${totalSpend.toFixed(2)}`} />
        <Stat label="Impressions" value={totalImpr.toLocaleString()} />
        <Stat label="Clicks" value={totalClicks.toLocaleString()} />
        <Stat label="CTR" value={`${ctr.toFixed(2)}%`} />
      </div>

      <div className="card p-6">
        <div className="font-semibold mb-4 text-slate-700">Metrics over time</div>
        <div style={{ height: 360 }}>
          {metrics.length > 0 ? (
            <MetricsChart data={metrics} />
          ) : (
            <div className="h-full flex items-center justify-center text-slate-400">No data yet — waiting for poller…</div>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-4">
      <div className="text-xs uppercase text-slate-500">{label}</div>
      <div className="mt-1 text-xl font-bold text-slate-900">{value}</div>
    </div>
  );
}
