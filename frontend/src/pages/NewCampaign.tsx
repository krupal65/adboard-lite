import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api/client';

export function NewCampaign() {
  const nav = useNavigate();
  const [name, setName] = useState('');
  const [platform, setPlatform] = useState<'google' | 'facebook'>('google');
  const [budget, setBudget] = useState('100');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      const { data } = await api.post('/api/campaigns', {
        name,
        platform,
        status: 'active',
        daily_budget: parseFloat(budget) || 0,
      });
      nav(`/campaigns/${data.id}`);
    } catch (e: any) {
      setErr(e.response?.data?.error || 'create failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-xl">
      <Link to="/campaigns" className="text-sm text-slate-500 hover:text-brand-600">← Back</Link>
      <h1 className="text-2xl font-bold text-slate-900 my-4">New campaign</h1>
      <form onSubmit={submit} className="card p-6 space-y-4">
        <div>
          <label className="label">Name</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div>
          <label className="label">Platform</label>
          <select className="input" value={platform} onChange={(e) => setPlatform(e.target.value as any)}>
            <option value="google">Google Ads</option>
            <option value="facebook">Facebook Ads</option>
          </select>
        </div>
        <div>
          <label className="label">Daily budget (USD)</label>
          <input className="input" type="number" min="0" step="0.01" value={budget} onChange={(e) => setBudget(e.target.value)} />
        </div>
        {err && <div className="text-sm text-red-600">{err}</div>}
        <div className="flex gap-2">
          <button className="btn-primary" disabled={busy}>{busy ? 'Creating…' : 'Create campaign'}</button>
          <Link to="/campaigns" className="btn-secondary">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
