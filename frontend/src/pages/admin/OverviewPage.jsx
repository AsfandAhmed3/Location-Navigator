import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Link2,
  MapPin,
  ShieldAlert,
  Users,
  Plus,
  Info,
  ExternalLink,
} from 'lucide-react';
import api from '../../services/api';
import { GpsStatusBadge, TriStateBadge } from '../../components/StatusBadges';

export default function OverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/analytics/overview')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <div className="h-8 w-8 rounded-full border-2 border-cyan-500/30 border-t-cyan-400 animate-spin" />
      </div>
    );
  }

  const stats = data?.stats || {};
  const cards = [
    {
      label: 'Total Visits',
      value: stats.totalVisits ?? 0,
      icon: Activity,
      accent: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/25',
    },
    {
      label: 'Approx. Unique Visitors',
      value: stats.approximateUniqueVisitors ?? 0,
      icon: Users,
      accent: 'text-blue-400 bg-blue-500/10 border-blue-500/25',
    },
    {
      label: 'Active Tracking Links',
      value: `${stats.activeLinks ?? 0} / ${stats.totalLinks ?? 0}`,
      icon: Link2,
      accent: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/25',
    },
    {
      label: 'GPS Consents Granted',
      value: stats.gpsGranted ?? 0,
      icon: MapPin,
      accent: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25',
    },
    {
      label: 'GPS Denied',
      value: stats.gpsDenied ?? 0,
      icon: MapPin,
      accent: 'text-amber-400 bg-amber-500/10 border-amber-500/25',
    },
    {
      label: 'VPN / Proxy / Tor Flags',
      value: (stats.vpnDetected ?? 0) + (stats.proxyDetected ?? 0) + (stats.torDetected ?? 0),
      icon: ShieldAlert,
      accent: 'text-rose-400 bg-rose-500/10 border-rose-500/25',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Security Overview</h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time telemetry comparing IP-derived approximate location and consented GPS records
          </p>
        </div>
        <Link
          to="/admin/generate"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-xs font-semibold text-white shadow-lg shadow-cyan-500/20 transition"
        >
          <Plus className="h-4 w-4" />
          <span>New Tracking Link</span>
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="rounded-2xl bg-[#0b1222] border border-[#1d2b48] p-5 flex items-center justify-between"
            >
              <div>
                <p className="text-xs text-slate-400">{c.label}</p>
                <p className="text-2xl font-bold text-white mt-1">{c.value}</p>
              </div>
              <div className={`h-11 w-11 rounded-xl border flex items-center justify-center ${c.accent}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Disclaimer */}
      <div className="rounded-xl bg-cyan-500/5 border border-cyan-500/20 px-4 py-3 flex items-start gap-2.5 text-xs text-cyan-200/90">
        <Info className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
        <span>{data?.disclaimer}</span>
      </div>

      {/* Recent Visits */}
      <div className="rounded-2xl bg-[#0b1222] border border-[#1d2b48] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#1d2b48] flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">Recent Visitor Telemetry</h2>
          <Link
            to="/admin/visitors"
            className="inline-flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300"
          >
            <span>View All</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#060b16] text-slate-400 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-4 py-3">Campaign</th>
                <th className="px-4 py-3">IP Address</th>
                <th className="px-4 py-3">IP Approx. Location</th>
                <th className="px-4 py-3">Device / Browser</th>
                <th className="px-4 py-3">VPN / Proxy</th>
                <th className="px-4 py-3">GPS Status</th>
                <th className="px-4 py-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1d2b48]">
              {(data?.recentVisits || []).length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    No visits recorded yet. Generate a tracking link and open it to test!
                  </td>
                </tr>
              ) : (
                data.recentVisits.map((v) => (
                  <tr key={v._id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3 font-medium text-white">
                      {v.trackingLinkId?.campaignName || 'Unknown'}
                    </td>
                    <td className="px-4 py-3 font-mono text-cyan-300">
                      {v.ipAddress}{' '}
                      <span className="text-[10px] text-slate-400">({v.ipVersion})</span>
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {v.approximateLocation?.city}, {v.approximateLocation?.country}
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {v.device} • {v.browser}
                    </td>
                    <td className="px-4 py-3">
                      <TriStateBadge label="VPN" value={v.vpnStatus} />
                    </td>
                    <td className="px-4 py-3">
                      <GpsStatusBadge status={v.gpsPermissionStatus} />
                    </td>
                    <td className="px-4 py-3 text-slate-400">
                      {new Date(v.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
