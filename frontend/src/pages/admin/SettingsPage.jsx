import { useEffect, useState } from 'react';
import { ShieldCheck, Trash2, CheckCircle2, Database } from 'lucide-react';
import api from '../../services/api';

export default function SettingsPage() {
  const [settings, setSettings] = useState(null);
  const [purgeDays, setPurgeDays] = useState(90);
  const [purgeResult, setPurgeResult] = useState('');
  const [purging, setPurging] = useState(false);

  useEffect(() => {
    api.get('/settings').then((res) => {
      setSettings(res.data);
      setPurgeDays(res.data.security.dataRetentionDays);
    });
  }, []);

  const handlePurge = async () => {
    if (!window.confirm(`Purge all visit and GPS records older than ${purgeDays} days?`)) return;
    setPurging(true);
    setPurgeResult('');
    try {
      const res = await api.post('/data/purge', { days: purgeDays });
      setPurgeResult(res.data.message);
    } finally {
      setPurging(false);
    }
  };

  if (!settings) {
    return (
      <div className="py-20 flex justify-center">
        <div className="h-8 w-8 rounded-full border-2 border-cyan-500/30 border-t-cyan-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Platform Settings</h1>
        <p className="text-xs text-slate-400 mt-1">
          Security hardening status, IP intelligence integration, and data retention controls
        </p>
      </div>

      {/* Security Posture */}
      <div className="rounded-2xl bg-[#0b1222] border border-[#1d2b48] p-5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <ShieldCheck className="h-4 w-4 text-cyan-400" />
          <span>Security Configuration</span>
        </div>
        <div className="grid sm:grid-cols-2 gap-3 text-xs">
          {[
            { label: 'Helmet Security Headers', value: 'Enabled' },
            { label: 'Rate Limiting', value: 'Enabled' },
            { label: 'NoSQL Injection Sanitization', value: 'Enabled' },
            { label: 'JWT Session Expiration', value: settings.security.jwtExpiresIn },
            { label: 'Reverse Proxy Trust', value: String(settings.security.trustProxyConfig) },
            { label: 'Database Mode', value: settings.integrations.databaseMode },
          ].map((item) => (
            <div
              key={item.label}
              className="p-3 rounded-xl bg-[#060b16] border border-[#1d2b48] flex items-center justify-between"
            >
              <span className="text-slate-400">{item.label}</span>
              <span className="font-medium text-emerald-300 flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* API Integrations */}
      <div className="rounded-2xl bg-[#0b1222] border border-[#1d2b48] p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Database className="h-4 w-4 text-cyan-400" />
          <span>IP Intelligence Providers</span>
        </div>
        <div className="grid sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-[#060b16] border border-[#1d2b48] flex items-center justify-between">
            <span className="text-slate-400">IPinfo API Token</span>
            <span
              className={
                settings.integrations.ipinfoConfigured ? 'text-emerald-300' : 'text-amber-300'
              }
            >
              {settings.integrations.ipinfoConfigured ? 'Configured' : 'Public Tier Fallback'}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-[#060b16] border border-[#1d2b48] flex items-center justify-between">
            <span className="text-slate-400">VPNapi.io Key</span>
            <span
              className={
                settings.integrations.vpnapiConfigured ? 'text-emerald-300' : 'text-amber-300'
              }
            >
              {settings.integrations.vpnapiConfigured ? 'Configured' : 'Heuristic Fallback'}
            </span>
          </div>
        </div>
      </div>

      {/* Data Retention & Purge */}
      <div className="rounded-2xl bg-[#0b1222] border border-[#1d2b48] p-5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Trash2 className="h-4 w-4 text-rose-400" />
          <span>Data Retention &amp; Deletion Control</span>
        </div>
        <p className="text-xs text-slate-400">
          Remove historical visit and GPS records older than a specified number of days to minimize
          retention of personal location data. (Use 0 days to purge all visit/GPS records.)
        </p>

        {purgeResult && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300">
            {purgeResult}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="number"
            min={0}
            max={3650}
            value={purgeDays}
            onChange={(e) => setPurgeDays(Number(e.target.value))}
            className="w-28 px-3 py-2 rounded-xl bg-[#060b16] border border-[#1d2b48] text-xs text-white"
          />
          <span className="text-xs text-slate-400">days old</span>
          <button
            type="button"
            disabled={purging}
            onClick={handlePurge}
            className="px-4 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-xs font-medium text-rose-300 transition cursor-pointer"
          >
            {purging ? 'Purging...' : 'Purge Old Records'}
          </button>
        </div>
      </div>
    </div>
  );
}
