import { MapContainer, TileLayer, CircleMarker, Circle, Popup } from 'react-leaflet';

export default function CyberMap({ visits = [], heightClass = 'h-[480px]', mode = 'both' }) {
  const ipMarkers =
    mode === 'gps'
      ? []
      : visits.filter(
          (v) =>
            Number.isFinite(v.approximateLocation?.latitude) &&
            Number.isFinite(v.approximateLocation?.longitude)
        );

  const gpsMarkers =
    mode === 'ip'
      ? []
      : visits.filter(
          (v) =>
            v.gpsRecord &&
            Number.isFinite(v.gpsRecord.latitude) &&
            Number.isFinite(v.gpsRecord.longitude)
        );

  const firstGps = gpsMarkers[0]?.gpsRecord;
  const firstIp = ipMarkers[0]?.approximateLocation;
  const center = firstGps
    ? [firstGps.latitude, firstGps.longitude]
    : firstIp
      ? [firstIp.latitude, firstIp.longitude]
      : [20, 0];

  const zoom = firstGps ? 12 : firstIp ? 5 : 2;

  return (
    <div className="relative rounded-xl overflow-hidden border border-[#1d2b48] bg-[#060b16]">
      <div className={heightClass}>
        <MapContainer center={center} zoom={zoom} className="h-full w-full z-0" scrollWheelZoom>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />

          {ipMarkers.map((v) => (
            <CircleMarker
              key={`ip-${v._id}`}
              center={[v.approximateLocation.latitude, v.approximateLocation.longitude]}
              radius={9}
              pathOptions={{
                color: '#06b6d4',
                fillColor: '#06b6d4',
                fillOpacity: 0.35,
                weight: 2,
                dashArray: '4 4',
              }}
            >
              <Popup>
                <div className="text-xs space-y-1 min-w-[190px]">
                  <div className="font-semibold text-cyan-300 uppercase tracking-wider">
                    IP-Derived Approximate Location
                  </div>
                  <div>
                    <span className="text-slate-400">IP:</span> {v.ipAddress}
                  </div>
                  <div>
                    <span className="text-slate-400">Location:</span>{' '}
                    {v.approximateLocation.city}, {v.approximateLocation.country}
                  </div>
                  <div>
                    <span className="text-slate-400">ISP:</span> {v.isp?.ispName || 'Unknown'}
                  </div>
                  <div className="text-[11px] text-amber-300 pt-1">
                    Note: IP geolocation is approximate (city/ISP level), not exact GPS.
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          ))}

          {gpsMarkers.map((v) => (
            <div key={`gps-${v._id}`}>
              <Circle
                center={[v.gpsRecord.latitude, v.gpsRecord.longitude]}
                radius={Math.max(v.gpsRecord.accuracy || 20, 15)}
                pathOptions={{
                  color: '#10b981',
                  fillColor: '#10b981',
                  fillOpacity: 0.15,
                  weight: 1,
                }}
              />
              <CircleMarker
                center={[v.gpsRecord.latitude, v.gpsRecord.longitude]}
                radius={7}
                pathOptions={{
                  color: '#ecfdf5',
                  fillColor: '#10b981',
                  fillOpacity: 0.95,
                  weight: 2,
                }}
              >
                <Popup>
                  <div className="text-xs space-y-1 min-w-[190px]">
                    <div className="font-semibold text-emerald-400 uppercase tracking-wider">
                      Exact GPS Location (Consented)
                    </div>
                    <div>
                      <span className="text-slate-400">Coords:</span>{' '}
                      {v.gpsRecord.latitude.toFixed(6)}, {v.gpsRecord.longitude.toFixed(6)}
                    </div>
                    <div>
                      <span className="text-slate-400">Accuracy:</span> ±
                      {Math.round(v.gpsRecord.accuracy)}m
                    </div>
                    <div>
                      <span className="text-slate-400">IP:</span> {v.ipAddress}
                    </div>
                    <div>
                      <span className="text-slate-400">Time:</span>{' '}
                      {new Date(v.gpsRecord.timestamp).toLocaleString()}
                    </div>
                  </div>
                </Popup>
              </CircleMarker>
            </div>
          ))}
        </MapContainer>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-[#0b1222] border-t border-[#1d2b48] text-xs">
        <div className="flex flex-wrap items-center gap-4">
          {mode !== 'gps' && (
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full border-2 border-dashed border-cyan-400 bg-cyan-400/30" />
              <span className="text-slate-300">
                IP-Derived Approximate Location ({ipMarkers.length})
              </span>
            </div>
          )}
          {mode !== 'ip' && (
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
              <span className="text-slate-300">
                Exact GPS Location With Consent ({gpsMarkers.length})
              </span>
            </div>
          )}
        </div>
        <span className="text-slate-400">OpenStreetMap • Leaflet</span>
      </div>
    </div>
  );
}
