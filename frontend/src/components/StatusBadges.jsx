export function TriStateBadge({ label, value }) {
  const colors = {
    Detected: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    'Not detected': 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    Unknown: 'bg-slate-700/40 text-slate-300 border-slate-600/40',
  };
  const cls = colors[value] || colors.Unknown;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs border ${cls}`}>
      {label ? <span className="opacity-70">{label}:</span> : null}
      <span className="font-medium">{value || 'Unknown'}</span>
    </span>
  );
}

export function GpsStatusBadge({ status }) {
  const styles = {
    granted: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    denied: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    pending: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    unavailable: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
    timeout: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
    unsupported: 'bg-slate-600/20 text-slate-300 border-slate-600/40',
    https_required: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
  };

  const labels = {
    granted: 'GPS Granted',
    denied: 'Permission Denied',
    pending: 'Pending / Not Shared',
    unavailable: 'Unavailable',
    timeout: 'Timed Out',
    unsupported: 'Unsupported',
    https_required: 'HTTPS Required',
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${
        styles[status] || styles.pending
      }`}
    >
      {labels[status] || status}
    </span>
  );
}

export function LinkStatusBadge({ status }) {
  return status === 'active' ? (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
      <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
      Active
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-700/40 text-slate-400 border border-slate-600/40">
      <span className="h-1.5 w-1.5 rounded-full bg-slate-500" />
      Disabled
    </span>
  );
}
