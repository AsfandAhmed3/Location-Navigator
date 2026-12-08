import { useEffect, useState } from 'react';
import { ShieldAlert, Info } from 'lucide-react';
import api from '../../services/api';
import { TriStateBadge } from '../../components/StatusBadges';

export default function VpnProxyPage() {
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/visits', { params: { limit: 60 } })
      .then((res) => setVisits(res.data.visits))
      .finally(() => setLoading(false));
  }, []);

  const summary = visits.reduce(
    (acc, v) => {
      if (v.vpnStatus === 'Detected') acc.vpn += 1;
      if (v.proxyStatus === 'Detected') acc.proxy += 1;
      if (v.torStatus === 'Detected') acc.tor += 1;
      if (v.hostingStatus === 'Detected') acc.hosting += 1;
      return acc;
    },
    { vpn: 0, proxy: 0, tor: 0, hosting: 0 }
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">VPN &amp; Proxy Analysis</h1>
        <p className="text-xs text-slate-400 mt-1">
          Anonymizer, Tor exit node, and datacenter/hosting ASN indicators
        </p>
      </div>

      <div className="rounded-xl bg-amber-500/5 border border-amber-500/20 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-200/90">
        <Info className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
        <span>
          <strong>Accuracy Disclaimer:</strong> IP-based VPN, proxy, and Tor detection relies on
          threat-intelligence heuristics and ASN lists. It is not 100% accurate and may produce
          false positives or false negatives.
        </span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'VPN Detected', count: summary.vpn },
          { label: 'Proxy Detected', count: summary.proxy },
          { label: 'Tor Exit Nodes', count: summary.tor },
          { label: 'Hosting / Datacenter', count: summary.hosting },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl bg-[#0b1222] border border-[#1d2b48] p-4 flex items-center justify-between"
          >
            <div>
              <p className="text-xs text-slate-400">{item.label}</p>
              <p className="text-2xl font-bold text-white mt-1">{item.count}</p>
            </div>
            <ShieldAlert className="h-6 w-6 text-cyan-400/70" />
          </div>
        ))}
      </div>

      <div className="rounded-2xl bg-[#0b1222] border border-[#1d2b48] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#060b16] text-slate-400 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-4 py-3">IP Address</th>
                <th className="px-4 py-3">VPN</th>
                <th className="px-4 py-3">Proxy</th>
                <th className="px-4 py-3">Tor</th>
                <th className="px-4 py-3">Hosting</th>
                <th className="px-4 py-3">Suspicious Indicators</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1d2b48]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                    Analyzing network telemetry...
                  </td>
                </tr>
              ) : visits.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    No records available.
                  </td>
                </tr>
              ) : (
                visits.map((v) => (
                  <tr key={v._id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3 font-mono text-cyan-300">{v.ipAddress}</td>
                    <td className="px-4 py-3">
                      <TriStateBadge value={v.vpnStatus} />
                    </td>
                    <td className="px-4 py-3">
                      <TriStateBadge value={v.proxyStatus} />
                    </td>
                    <td className="px-4 py-3">
                      <TriStateBadge value={v.torStatus} />
                    </td>
                    <td className="px-4 py-3">
                      <TriStateBadge value={v.hostingStatus} />
                    </td>
                    <td className="px-4 py-3">
                      {v.suspiciousIndicators?.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {v.suspiciousIndicators.map((ind, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded bg-rose-500/10 border border-rose-500/25 text-[11px] text-rose-300"
                            >
                              {ind}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-slate-500">None flagged</span>
                      )}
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
