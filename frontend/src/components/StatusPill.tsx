type PillKind =
  | 'no_leads'
  | 'at_risk'
  | 'killer'
  | 'good'
  | 'great'
  | 'learning'
  | 'flagged'
  | 'needs_work';

const styles: Record<PillKind, string> = {
  no_leads:   'bg-purple-200 text-purple-900',
  at_risk:    'bg-orange-300 text-orange-900',
  killer:     'bg-yellow-400 text-yellow-900',
  good:       'bg-green-400 text-green-900',
  great:      'bg-emerald-500 text-white',
  learning:   'bg-teal-200 text-teal-800',
  flagged:    'bg-red-400 text-white',
  needs_work: 'bg-amber-300 text-amber-900',
};

const labels: Record<PillKind, string> = {
  no_leads: 'NO LEADS',
  at_risk: 'AT RISK',
  killer: 'KILLER',
  good: 'GOOD',
  great: 'GREAT',
  learning: 'LEARNING',
  flagged: 'FLAGGED',
  needs_work: 'NEEDS WORK',
};

export function StatusPill({ kind }: { kind: PillKind }) {
  return (
    <span className={`inline-flex items-center justify-center px-3 py-1 rounded-md text-[11px] font-bold uppercase tracking-wide w-24 ${styles[kind]}`}>
      {labels[kind]}
    </span>
  );
}

// Derives a pill status from spend + clicks + conversions (mock heuristic).
export function deriveStatus(spend: number, clicks: number, conv: number): PillKind {
  if (spend < 5) return 'no_leads';
  if (conv >= 8) return 'great';
  if (conv >= 5) return 'good';
  if (clicks >= 30 && conv === 0) return 'at_risk';
  if (clicks > 0 && conv === 0) return 'learning';
  if (conv >= 3) return 'killer';
  return 'needs_work';
}

export function TrafficLight({ value }: { value: 'green' | 'red' | 'yellow' }) {
  const color =
    value === 'green' ? 'bg-green-500' : value === 'red' ? 'bg-red-500' : 'bg-amber-400';
  return <span className={`inline-block w-3 h-3 rounded-full ${color}`} />;
}

export function Toggle({ on }: { on: boolean }) {
  return (
    <span
      className={`inline-flex items-center w-9 h-5 rounded-full transition ${
        on ? 'bg-emerald-500' : 'bg-slate-300'
      }`}
    >
      <span
        className={`bg-white w-4 h-4 rounded-full shadow transform transition ${
          on ? 'translate-x-4' : 'translate-x-0.5'
        }`}
      />
    </span>
  );
}
