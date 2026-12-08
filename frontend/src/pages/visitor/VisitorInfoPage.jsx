import { Link } from 'react-router-dom';
import { ShieldCheck, Globe, MapPin, Lock, ArrowRight } from 'lucide-react';

export default function VisitorInfoPage() {
  return (
    <div className="min-h-screen bg-[#050a14] text-slate-100 py-10 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center">
              <ShieldCheck className="h-5 w-5 text-cyan-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Visitor Privacy & Location Transparency</h1>
              <p className="text-xs text-cyan-300">GeoSentinel Educational Cybersecurity Platform</p>
            </div>
          </div>
          <Link
            to="/login"
            className="text-xs px-3 py-1.5 rounded-lg bg-[#0b1222] border border-[#1d2b48] text-slate-300 hover:text-white transition"
          >
            Admin Portal
          </Link>
        </div>

        <div className="rounded-2xl bg-[#0b1222] border border-[#1d2b48] p-6 space-y-4">
          <h2 className="text-base font-semibold text-white">
            How IP-Based Location Differs From GPS Location
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#101a30] border border-[#1d2b48] space-y-2">
              <div className="flex items-center gap-2 text-cyan-400 font-medium text-sm">
                <Globe className="h-4 w-4" />
                <span>IP-Derived Approximate Location</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Every HTTP request exposes your public IP address (or VPN/Proxy exit IP) to the
                server. IP geolocation maps that IP to an ISP, city, or region — it is only an
                approximation and does not reveal your street address.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#101a30] border border-[#1d2b48] space-y-2">
              <div className="flex items-center gap-2 text-emerald-400 font-medium text-sm">
                <MapPin className="h-4 w-4" />
                <span>GPS-Derived Exact Location</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Exact coordinates come from the browser&apos;s HTML5 Geolocation API. This platform
                only requests GPS access after you click &quot;Allow Location Sharing&quot; and
                approve your browser&apos;s native permission dialog.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-[#0b1222] border border-[#1d2b48] p-6 space-y-3">
          <div className="flex items-center gap-2 text-white font-semibold text-sm">
            <Lock className="h-4 w-4 text-cyan-400" />
            <span>Our Ethical & Security Commitments</span>
          </div>
          <ul className="text-xs text-slate-300 space-y-2 list-disc pl-5">
            <li>No secret GPS collection or permission-bypass techniques are ever used.</li>
            <li>No continuous or background location tracking is performed.</li>
            <li>If you deny GPS permission, only the permission status is recorded.</li>
            <li>IP-based VPN/Proxy detection is probabilistic and never claimed to be 100% accurate.</li>
          </ul>
          <div className="pt-2">
            <Link
              to="/gps-consent"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-400 hover:text-cyan-300"
            >
              <span>Try the Interactive GPS Consent Demo</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
