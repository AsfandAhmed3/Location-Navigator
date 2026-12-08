import { useEffect, useState } from 'react';
import {
  Search,
  Copy,
  Check,
  Power,
  Trash2,
  ExternalLink,
  History,
  X,
} from 'lucide-react';
import api from '../../services/api';
import { LinkStatusBadge, GpsStatusBadge } from '../../components/StatusBadges';

export default function ActiveLinksPage() {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [copiedId, setCopiedId] = useState('');
  const [historyModal, setHistoryModal] = useState(null);

  const fetchLinks = async () => {
    setLoading(true);
    try {
      const res = await api.get('/links', { params: { search, status: statusFilter } });
      setLinks(res.data.links);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLinks();
  }, [statusFilter]);

  const handleCopy = async (uniqueId) => {
    await navigator.clipboard.writeText(`${window.location.origin}/track/${uniqueId}`);
    setCopiedId(uniqueId);
    setTimeout(() => setCopiedId(''), 1800);
  };

  const handleToggleStatus = async (link) => {
    const nextStatus = link.status === 'active' ? 'disabled' : 'active';
    await api.patch(`/links/${link._id}/status`, { status: nextStatus });
    fetchLinks();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this tracking link and all its visit/GPS records?')) return;
    await api.delete(`/links/${id}`);
    fetchLinks();
  };

  const handleViewHistory = async (linkId) => {
    const res = await api.get(`/links/${linkId}`);
    setHistoryModal(res.data);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Tracking Links</h1>
        <p className="text-xs text-slate-400 mt-1">
          Manage campaign links, copy URLs, enable/disable access, and inspect visit history
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchLinks();
          }}
          className="relative flex-1 min-w-[220px]"
        >
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search campaign name or session ID..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#0b1222] border border-[#1d2b48] text-xs text-white focus:outline-none focus:border-cyan-500"
          />
        </form>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[#0b1222] border border-[#1d2b48] text-xs text-white focus:outline-none focus:border-cyan-500"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active Only</option>
          <option value="disabled">Disabled Only</option>
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-[#0b1222] border border-[#1d2b48] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#060b16] text-slate-400 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-4 py-3">Campaign</th>
                <th className="px-4 py-3">Tracking URL</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Visits</th>
                <th className="px-4 py-3">GPS Granted</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1d2b48]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                    Loading tracking links...
                  </td>
                </tr>
              ) : links.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                    No tracking links found.
                  </td>
                </tr>
              ) : (
                links.map((l) => (
                  <tr key={l._id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-white">{l.campaignName}</div>
                      {l.description && (
                        <div className="text-[11px] text-slate-400 truncate max-w-[200px]">
                          {l.description}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <code className="text-cyan-300 font-mono text-[11px]">
                          /track/{l.uniqueId}
                        </code>
                        <button
                          type="button"
                          onClick={() => handleCopy(l.uniqueId)}
                          title="Copy full URL"
                          className="p-1 rounded bg-white/5 hover:bg-white/10 text-slate-300"
                        >
                          {copiedId === l.uniqueId ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <a
                          href={`/track/${l.uniqueId}`}
                          target="_blank"
                          rel="noreferrer"
                          title="Open link"
                          className="p-1 rounded bg-white/5 hover:bg-white/10 text-slate-300"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <LinkStatusBadge status={l.status} />
                    </td>
                    <td className="px-4 py-3 font-semibold text-white">{l.totalVisits ?? 0}</td>
                    <td className="px-4 py-3 text-emerald-300">{l.gpsGrantedCount ?? 0}</td>
                    <td className="px-4 py-3 text-slate-400">
                      {new Date(l.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleViewHistory(l._id)}
                          title="Visit history"
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-cyan-300"
                        >
                          <History className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(l)}
                          title={l.status === 'active' ? 'Disable link' : 'Enable link'}
                          className={`p-1.5 rounded-lg border transition ${
                            l.status === 'active'
                              ? 'bg-amber-500/10 border-amber-500/25 text-amber-300 hover:bg-amber-500/20'
                              : 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300 hover:bg-emerald-500/20'
                          }`}
                        >
                          <Power className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(l._id)}
                          title="Delete link"
                          className="p-1.5 rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-300 hover:bg-rose-500/20"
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
      </div>

      {/* Visit History Modal */}
      {historyModal && (
        <div
          onClick={() => setHistoryModal(null)}
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-3xl w-full max-h-[80vh] rounded-2xl bg-[#0b1222] border border-[#1d2b48] flex flex-col overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-[#1d2b48] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Visit History — {historyModal.link.campaignName}
                </h3>
                <p className="text-[11px] text-slate-400">
                  Session ID: {historyModal.link.uniqueId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHistoryModal(null)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto space-y-2">
              {historyModal.visits.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-8">
                  No visits recorded for this campaign yet.
                </p>
              ) : (
                historyModal.visits.map((v) => (
                  <div
                    key={v._id}
                    className="p-3 rounded-xl bg-[#060b16] border border-[#1d2b48] flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <span className="font-mono text-cyan-300">{v.ipAddress}</span>
                      <span className="text-slate-400 ml-2">
                        {v.approximateLocation?.city}, {v.approximateLocation?.country}
                      </span>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {v.device} • {v.operatingSystem} • {v.browser}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <GpsStatusBadge status={v.gpsPermissionStatus} />
                      <span className="text-[11px] text-slate-400">
                        {new Date(v.createdAt).toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
