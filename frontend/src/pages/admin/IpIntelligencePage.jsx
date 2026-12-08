import { useEffect, useState } from 'react';
import { Network, Info } from 'lucide-react';
import api from '../../services/api';

export default function IpIntelligencePage() {
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/visits', { params: { limit: 50 } })
      .then((res) => setVisits(res.data.visits))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">IP &amp; Network Intelligence</h1>
        <p className="text-xs text-slate-400 mt-1">
          ISP, Organization, Autonomous System Number (ASN), network type, and hosting provider analysis
        </p>
      </div>

      <div className="rounded-xl bg-cyan-500/5 border border-cyan-500/20 px-4 py-3 flex items-start gap-2.5 text-xs text-cyan-200/90">
        <Info className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
        <span>
          All locations shown below are <strong>IP-derived approximate locations</strong> (city/ISP
          level), not exact GPS coordinates.
        </span>
      </div>

      <div className="rounded-2xl bg-[#0b1222] border border-[#1d2b48] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#060b16] text-slate-400 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-4 py-3">IP Address</th>
                <th className="px-4 py-3">ASN</th>
                <th className="px-4 py-3">ISP Name</th>
                <th className="px-4 py-3">Organization</th>
                <th className="px-4 py-3">Network Type</th>
                <th className="px-4 py-3">Hosting Provider</th>
                <th className="px-4 py-3">Country / Region</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1d2b48]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                    Loading IP intelligence...
                  </td>
                </tr>
              ) : visits.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                    No IP intelligence records yet.
                  </td>
                </tr>
              ) : (
                visits.map((v) => (
                  <tr key={v._id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3 font-mono text-cyan-300">
                      <div className="flex items-center gap-1.5">
                        <Network className="h-3.5 w-3.5 text-cyan-500 shrink-0" />
                        <span>{v.ipAddress}</span>
                      </div>
                      <span className="text-[10px] text-slate-500">{v.ipVersion}</span>
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-300">{v.isp?.asn || 'Unknown'}</td>
                    <td className="px-4 py-3 text-white">{v.isp?.ispName || 'Unknown'}</td>
                    <td className="px-4 py-3 text-slate-300">{v.isp?.organization || 'Unknown'}</td>
                    <td className="px-4 py-3 text-slate-300">{v.isp?.networkType || 'Unknown'}</td>
                    <td className="px-4 py-3 text-slate-300">
                      {v.isp?.hostingProvider || 'Unknown'}
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {v.approximateLocation?.country} ({v.approximateLocation?.region})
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
