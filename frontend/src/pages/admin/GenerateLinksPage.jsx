import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Link2, Copy, Check, ExternalLink, Sparkles } from 'lucide-react';
import api from '../../services/api';

export default function GenerateLinksPage() {
  const [campaignName, setCampaignName] = useState('');
  const [description, setDescription] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [generatedLink, setGeneratedLink] = useState(null);
  const [copied, setCopied] = useState(false);

  const buildPublicUrl = (uniqueId) => `${window.location.origin}/watch/${uniqueId}`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setCreating(true);
    try {
      const res = await api.post('/links', { campaignName, description });
      setGeneratedLink(res.data.link);
      setCampaignName('');
      setDescription('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate tracking link.');
    } finally {
      setCreating(false);
    }
  };

  const handleCopy = async () => {
    if (!generatedLink) return;
    await navigator.clipboard.writeText(buildPublicUrl(generatedLink.uniqueId));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Generate Tracking Link</h1>
        <p className="text-xs text-slate-400 mt-1">
          Create a unique session URL for an educational cybersecurity demonstration campaign
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-[#0b1222] border border-[#1d2b48] p-6 space-y-4"
      >
        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            Campaign Name <span className="text-rose-400">*</span>
          </label>
          <input
            type="text"
            required
            minLength={2}
            maxLength={120}
            value={campaignName}
            onChange={(e) => setCampaignName(e.target.value)}
            placeholder="e.g., CS401 Geolocation Awareness Lab"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#060b16] border border-[#1d2b48] text-sm text-white focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            Description (Optional)
          </label>
          <textarea
            rows={3}
            maxLength={300}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Notes about this research campaign..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#060b16] border border-[#1d2b48] text-sm text-white focus:outline-none focus:border-cyan-500"
          />
        </div>

        <button
          type="submit"
          disabled={creating}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-xs font-semibold text-white shadow-lg shadow-cyan-500/20 disabled:opacity-60 transition cursor-pointer"
        >
          <Sparkles className="h-4 w-4" />
          <span>{creating ? 'Generating...' : 'Generate Unique Tracking URL'}</span>
        </button>
      </form>

      {generatedLink && (
        <div className="rounded-2xl bg-[#0b1222] border border-cyan-500/35 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-cyan-300 font-semibold text-sm">
              <Link2 className="h-4 w-4" />
              <span>Campaign Ready: {generatedLink.campaignName}</span>
            </div>
            <span className="text-[11px] font-mono text-slate-400">
              ID: {generatedLink.uniqueId}
            </span>
          </div>

          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#060b16] border border-[#1d2b48]">
            <code className="flex-1 text-xs text-cyan-300 truncate">
              {buildPublicUrl(generatedLink.uniqueId)}
            </code>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 text-xs font-medium transition cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <a
              href={`/watch/${generatedLink.uniqueId}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300"
            >
              <span>Open Visitor Demo Page</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <Link to="/admin/links" className="text-slate-400 hover:text-white">
              Manage All Links →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
