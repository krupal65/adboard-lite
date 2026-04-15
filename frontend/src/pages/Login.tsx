import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/auth';

export function Login() {
  const nav = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('admin@adboard.local');
  const [password, setPassword] = useState('admin123');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      await login(email, password);
      nav('/');
    } catch (e: any) {
      setErr(e.response?.data?.error || 'login failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-900 to-brand-700 p-4">
      <div className="card w-full max-w-md p-8">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">📊</div>
          <h1 className="text-2xl font-bold text-slate-900">AdBoard</h1>
          <p className="text-slate-500 text-sm">Real-time campaign analytics</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label">Email</label>
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div>
            <label className="label">Password</label>
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          {err && <div className="text-sm text-red-600">{err}</div>}
          <button className="btn-primary w-full" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <div className="text-center text-sm text-slate-500 mt-4">
          New here? <Link to="/register" className="text-brand-600 hover:underline">Create account</Link>
        </div>
        <div className="mt-6 p-3 bg-slate-50 rounded-md text-xs text-slate-500">
          <div className="font-semibold mb-1">Demo credentials</div>
          admin@adboard.local / admin123
        </div>
      </div>
    </div>
  );
}
