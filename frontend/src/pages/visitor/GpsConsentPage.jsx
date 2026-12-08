import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import GpsConsentCard from '../../components/visitor/GpsConsentCard';

export default function GpsConsentPage() {
  return (
    <div className="min-h-screen bg-[#050a14] flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full space-y-4">
        <Link
          to="/visitor-info"
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-cyan-300 transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Visitor Information</span>
        </Link>
        <GpsConsentCard />
      </div>
    </div>
  );
}
