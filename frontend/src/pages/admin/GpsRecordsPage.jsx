import { useEffect, useState } from 'react';
import { MapPin, AlertTriangle } from 'lucide-react';
import api from '../../services/api';

export default function GpsRecordsPage() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/gps-records')
      .then((res) => setRecords(res.data.records))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">GPS Location Records</h1>
        <p className="text-xs text-slate-400 mt-1">
          Precise coordinates collected strictly after explicit visitor consent via HTML5 Geolocation API
        </p>
      </div>

      <div className="rounded-2xl bg-[#0b1222] border border-[#1d2b48] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#060b16] text-slate-400 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-4 py-3">Campaign</th>
                <th className="px-4 py-3">Exact Coordinates</th>
                <th className="px-4 py-3">Accuracy (m)</th>
                <th className="px-4 py-3">Visitor IP</th>
                <th className="px-4 py-3">IP Approx. City</th>
                <th className="px-4 py-3">Captured At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1d2b48]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                    Loading GPS records...
                  </td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    No GPS records yet. A GPSRecord is only created when a visitor clicks &quot;Allow
                    Location Sharing&quot; and grants browser permission.
                  </td>
                </tr>
              ) : (
                records.map((r) => (
                  <tr key={r._id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3 font-medium text-white">
                      {r.trackingLinkId?.campaignName || 'Unknown'}
                    </td>
                    <td className="px-4 py-3 font-mono text-emerald-300">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                        <span>
                          {r.latitude.toFixed(6)}, {r.longitude.toFixed(6)}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-slate-200">±{Math.round(r.accuracy)} m</span>
                      {r.lowAccuracyWarning && (
                        <span className="ml-2 inline-flex items-center gap-1 text-[10px] text-amber-300 bg-amber-500/10 px-1.5 py-0.5 rounded">
                          <AlertTriangle className="h-3 w-3" /> Low Accuracy
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-cyan-300">
                      {r.visitId?.ipAddress || 'Unknown'}
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {r.visitId?.approximateLocation?.city},{' '}
                      {r.visitId?.approximateLocation?.country}
                    </td>
                    <td className="px-4 py-3 text-slate-400">
                      {new Date(r.timestamp).toLocaleString()}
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
