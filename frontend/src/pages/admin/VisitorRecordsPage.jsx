import { useEffect, useState } from 'react';
import { Search, Trash2, Eye, X } from 'lucide-react';
import api from '../../services/api';
import { GpsStatusBadge, TriStateBadge } from '../../components/StatusBadges';

export default function VisitorRecordsPage() {
  const [visits, setVisits] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [gpsStatus, setGpsStatus] = useState('all');
  const [vpnStatus, setVpnStatus] = useState('all');
  const [device, setDevice] = useState('all');
  const [selectedVisit, setSelectedVisit] = useState(null);

  const fetchVisits = async (page = 1) => {
    setLoading(true);
    try {
      const res = await api.get('/visits', {
        params: { page, limit: 20, search, gpsStatus, vpnStatus, device },
      });
      setVisits(res.data.visits);
      setPagination(res.data.pagination);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVisits(1);
  }, [gpsStatus, vpnStatus, device]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this visit record and any associated GPS data?')) return;
    await api.delete(`/visits/${id}`);
    fetchVisits(pagination.page);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Visitor Records</h1>
        <p className="text-xs text-slate-400 mt-1">
          Complete visit logs with IP-derived approximate location, device metadata, and GPS consent status
        </p>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchVisits(1);
          }}
          className="relative"
        >
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search IP, city, ISP, browser..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#0b1222] border border-[#1d2b48] text-xs text-white focus:outline-none focus:border-cyan-500"
          />
        </form>

        <select
          value={gpsStatus}
          onChange={(e) => setGpsStatus(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[#0b1222] border border-[#1d2b48] text-xs text-white"
        >
          <option value="all">All GPS Statuses</option>
          <option value="granted">GPS Granted</option>
          <option value="denied">Permission Denied</option>
          <option value="pending">Pending</option>
          <option value="unavailable">Unavailable</option>
          <option value="timeout">Timed Out</option>
          <option value="https_required">HTTPS Required</option>
        </select>

        <select
          value={vpnStatus}
          onChange={(e) => setVpnStatus(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[#0b1222] border border-[#1d2b48] text-xs text-white"
        >
          <option value="all">All VPN Statuses</option>
          <option value="Detected">VPN Detected</option>
          <option value="Not detected">Not Detected</option>
          <option value="Unknown">Unknown</option>
        </select>

        <select
          value={device}
          onChange={(e) => setDevice(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[#0b1222] border border-[#1d2b48] text-xs text-white"
        >
          <option value="all">All Devices</option>
          <option value="Mobile">Mobile</option>
          <option value="Desktop">Desktop</option>
          <option value="Tablet">Tablet</option>
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-[#0b1222] border border-[#1d2b48] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#060b16] text-slate-400 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-4 py-3">Campaign</th>
                <th className="px-4 py-3">IP Address</th>
                <th className="px-4 py-3">IP Location (Approx.)</th>
                <th className="px-4 py-3">ISP / Org</th>
                <th className="px-4 py-3">Device / OS</th>
                <th className="px-4 py-3">VPN</th>
                <th className="px-4 py-3">GPS Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1d2b48]">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-slate-400">
                    Loading visitor records...
                  </td>
                </tr>
              ) : visits.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-slate-500">
                    No matching visitor records.
                  </td>
                </tr>
              ) : (
                visits.map((v) => (
                  <tr key={v._id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3 font-medium text-white">
                      {v.trackingLinkId?.campaignName || 'Deleted'}
                    </td>
                    <td className="px-4 py-3 font-mono text-cyan-300">
                      <div>{v.ipAddress}</div>
                      <div className="text-[10px] text-slate-500">{v.ipVersion}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {v.approximateLocation?.city}, {v.approximateLocation?.country}
                    </td>
                    <td className="px-4 py-3 text-slate-300 max-w-[160px] truncate">
                      {v.isp?.ispName || 'Unknown'}
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      <div>{v.device}</div>
                      <div className="text-[10px] text-slate-500">
                        {v.operatingSystem} • {v.browser}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <TriStateBadge value={v.vpnStatus} />
                    </td>
                    <td className="px-4 py-3">
                      <GpsStatusBadge status={v.gpsPermissionStatus} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedVisit(v)}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-cyan-300"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(v._id)}
                          className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-[#1d2b48] flex items-center justify-between text-xs text-slate-400">
          <span>
            Showing page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => fetchVisits(pagination.page - 1)}
              className="px-3 py-1 rounded-lg bg-white/5 disabled:opacity-40 hover:bg-white/10 text-white"
            >
              Prev
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => fetchVisits(pagination.page + 1)}
              className="px-3 py-1 rounded-lg bg-white/5 disabled:opacity-40 hover:bg-white/10 text-white"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Visit Detail Modal */}
      {selectedVisit && (
        <div
          onClick={() => setSelectedVisit(null)}
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-xl w-full rounded-2xl bg-[#0b1222] border border-[#1d2b48] p-5 space-y-4 max-h-[85vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#1d2b48] pb-3">
              <h3 className="text-sm font-semibold text-white">Visitor Telemetry Detail</h3>
              <button
                type="button"
                onClick={() => setSelectedVisit(null)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#060b16] border border-[#1d2b48]">
                <div className="text-slate-400">Public IP ({selectedVisit.ipVersion})</div>
                <div className="font-mono text-cyan-300 mt-0.5">{selectedVisit.ipAddress}</div>
              </div>
              <div className="p-3 rounded-xl bg-[#060b16] border border-[#1d2b48]">
                <div className="text-slate-400">Timestamp</div>
                <div className="text-white mt-0.5">
                  {new Date(selectedVisit.createdAt).toLocaleString()}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#060b16] border border-[#1d2b48] col-span-2">
                <div className="text-cyan-400 font-medium mb-1">
                  IP-Derived Approximate Location (Not GPS)
                </div>
                <div className="text-slate-200">
                  {selectedVisit.approximateLocation?.city},{' '}
                  {selectedVisit.approximateLocation?.region},{' '}
                  {selectedVisit.approximateLocation?.country}{' '}
                  {selectedVisit.approximateLocation?.postalCode}
                </div>
                <div className="text-slate-400 text-[11px] mt-0.5">
                  Coords: {selectedVisit.approximateLocation?.latitude ?? 'N/A'},{' '}
                  {selectedVisit.approximateLocation?.longitude ?? 'N/A'} • TZ:{' '}
                  {selectedVisit.approximateLocation?.timezone}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#060b16] border border-[#1d2b48] col-span-2">
                <div className="text-emerald-400 font-medium mb-1">
                  GPS Record (Explicit Consent)
                </div>
                {selectedVisit.gpsRecord ? (
                  <div className="text-slate-200 space-y-0.5">
                    <div>
                      Exact: {selectedVisit.gpsRecord.latitude.toFixed(6)},{' '}
                      {selectedVisit.gpsRecord.longitude.toFixed(6)}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Accuracy: ±{Math.round(selectedVisit.gpsRecord.accuracy)}m
                    </div>
                  </div>
                ) : (
                  <div className="text-slate-400">
                    No GPS coordinates stored (Status: {selectedVisit.gpsPermissionStatus})
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
