import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../store/auth';
import { StatusBadge } from '../components/StatusBadge';
import type { Campaign } from '../types';

export function Campaigns() {
  const { user } = useAuth();
  const [list, setList] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data } = await api.get<Campaign[]>('/api/campaigns');
    setList(data || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const remove = async (id: string) => {
    if (!confirm('Delete this campaign?')) return;
    await api.delete(`/api/campaigns/${id}`);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Campaigns</h1>
        {user?.role === 'admin' && (
          <Link to="/campaigns/new" className="btn-primary">+ New campaign</Link>
        )}
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3 text-left">Name</th>
              <th className="px-4 py-3 text-left">Platform</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-right">Daily Budget</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-400">Loading…</td></tr>
            )}
            {!loading && list.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-400">No campaigns yet.</td></tr>
            )}
            {list.map((c) => (
              <tr key={c.id} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="px-4 py-3">
                  <Link to={`/campaigns/${c.id}`} className="font-medium text-brand-700 hover:underline">
                    {c.name}
                  </Link>
                </td>
                <td className="px-4 py-3"><StatusBadge value={c.platform} /></td>
                <td className="px-4 py-3"><StatusBadge value={c.status} /></td>
                <td className="px-4 py-3 text-right">${c.daily_budget.toFixed(2)}</td>
                <td className="px-4 py-3 text-right">
                  <Link to={`/campaigns/${c.id}`} className="text-brand-600 text-sm mr-3 hover:underline">View</Link>
                  {user?.role === 'admin' && (
                    <button onClick={() => remove(c.id)} className="text-red-600 text-sm hover:underline">Delete</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
