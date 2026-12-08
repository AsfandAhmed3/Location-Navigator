import { useState } from 'react';
import { MapPin, ShieldCheck, AlertTriangle, CheckCircle2, X } from 'lucide-react';

export default function GpsConsentCard({ onConsentResult, onDismiss, onSuccessToast }) {
  const [status, setStatus] = useState('idle'); // idle | requesting | granted | error
  const [feedback, setFeedback] = useState('');
  const [coordsInfo, setCoordsInfo] = useState(null);

  const handleRequestLocation = async () => {
    setFeedback('');

    // Check HTTPS requirement (localhost is allowed by browsers as secure context)
    if (
      !window.isSecureContext &&
      window.location.hostname !== 'localhost' &&
      window.location.hostname !== '127.0.0.1'
    ) {
      setStatus('error');
      setFeedback('Browser Geolocation API requires HTTPS in production.');
      await onConsentResult?.({ status: 'https_required' });
      return;
    }

    if (!('geolocation' in navigator)) {
      setStatus('error');
      setFeedback('Your browser does not support HTML5 Geolocation.');
      await onConsentResult?.({ status: 'unsupported' });
      return;
    }

    setStatus('requesting');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        const timestamp = new Date(position.timestamp || Date.now()).toISOString();
        const lowAccuracy = accuracy > 100;

        setStatus('granted');
        setCoordsInfo({ latitude, longitude, accuracy, lowAccuracy });
        setFeedback(`Location shared (±${Math.round(accuracy)}m accuracy).`);

        await onConsentResult?.({
          status: 'granted',
          latitude,
          longitude,
          accuracy,
          timestamp,
        });

        // Close modal immediately and return to the video feed
        if (onDismiss) {
          onSuccessToast?.('Location permission granted');
          onDismiss();
        }
      },
      async (error) => {
        let mappedStatus = 'unavailable';
        let message = 'Unable to determine your location right now.';

        if (error.code === error.PERMISSION_DENIED) {
          mappedStatus = 'denied';
          message =
            'Location permission was denied. You can continue watching the feed.';
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          mappedStatus = 'unavailable';
          message = 'Location information is currently unavailable from your device.';
        } else if (error.code === error.TIMEOUT) {
          mappedStatus = 'timeout';
          message = 'The location request timed out. You can try again or continue watching.';
        }

        setStatus('error');
        setFeedback(message);
        await onConsentResult?.({ status: mappedStatus });
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 0,
      }
    );
  };

  return (
    <div className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-zinc-950 text-zinc-100 shadow-2xl p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0">
            <MapPin className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Location Permission</h3>
            <p className="text-xs text-zinc-400">Educational Cybersecurity Demonstration</p>
          </div>
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Close location prompt"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900 transition"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <p className="mt-3.5 text-xs text-zinc-300 leading-relaxed">
        Allow this demonstration to access your current GPS location (latitude, longitude, and
        accuracy) using your browser&apos;s native location prompt.
      </p>

      {/* Only shown on standalone /gps-consent page when onDismiss is not provided */}
      {!onDismiss && status === 'granted' && coordsInfo && (
        <div className="mt-3.5 p-3 rounded-xl bg-emerald-950/50 border border-emerald-800/60 text-xs text-emerald-200 space-y-1">
          <div className="flex items-center gap-1.5 font-medium text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>GPS Location Shared</span>
          </div>
          <p className="text-[11px] text-emerald-200/90">{feedback}</p>
        </div>
      )}

      {status === 'error' && feedback && (
        <div className="mt-3.5 p-3 rounded-xl bg-amber-950/40 border border-amber-800/60 text-xs text-amber-200 flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="mt-4 flex flex-col gap-2">
        <button
          type="button"
          onClick={handleRequestLocation}
          disabled={status === 'requesting'}
          className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-semibold shadow-sm disabled:opacity-60 transition cursor-pointer"
        >
          {status === 'requesting' ? 'Waiting for Browser Prompt...' : 'Allow Location Sharing'}
        </button>

        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="w-full py-2 px-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-xs font-medium text-zinc-300 border border-zinc-800 transition cursor-pointer"
          >
            Not Now
          </button>
        )}
      </div>

      <div className="mt-3.5 pt-3 border-t border-zinc-800/80 flex items-center gap-2 text-[11px] text-zinc-400">
        <ShieldCheck className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
        <span>Explicit browser permission required. Never collected without consent.</span>
      </div>
    </div>
  );
}
