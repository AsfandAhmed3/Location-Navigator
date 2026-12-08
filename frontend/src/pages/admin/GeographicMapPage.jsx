import { useEffect, useState } from 'react';
import api from '../../services/api';
import CyberMap from '../../components/CyberMap';

export default function GeographicMapPage() {
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState('both');

  useEffect(() => {
    api
      .get('/visits', { params: { limit: 100 } })
      .then((res) => setVisits(res.data.visits))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Interactive Geographic Map</h1>
          <p className="text-xs text-slate-400 mt-1">
            Compare IP-derived approximate locations (dashed cyan) with consented exact GPS coordinates (solid green)
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-[#0b1222] border border-[#1d2b48] p-1 text-xs">
          {[
            { id: 'both', label: 'Both Layers' },
            { id: 'ip', label: 'IP Approx. Only' },
            { id: 'gps', label: 'GPS Exact Only' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`px-3 py-1.5 rounded-lg font-medium transition ${
                mode === tab.id
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="h-[520px] rounded-xl bg-[#0b1222] border border-[#1d2b48] flex items-center justify-center">
          <div className="h-8 w-8 rounded-full border-2 border-cyan-500/30 border-t-cyan-400 animate-spin" />
        </div>
      ) : (
        <CyberMap visits={visits} heightClass="h-[540px]" mode={mode} />
      )}
    </div>
  );
}
