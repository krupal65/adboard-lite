const map: Record<string, string> = {
  active: 'bg-green-100 text-green-800',
  paused: 'bg-amber-100 text-amber-800',
  ended: 'bg-slate-200 text-slate-700',
  google: 'bg-blue-100 text-blue-800',
  facebook: 'bg-indigo-100 text-indigo-800',
};

export function StatusBadge({ value }: { value: string }) {
  return (
    <span className={`inline-flex px-2 py-0.5 text-xs font-semibold rounded-full ${map[value] || 'bg-slate-100 text-slate-700'}`}>
      {value}
    </span>
  );
}
