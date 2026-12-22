import { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import { LocateFixed, MapPin, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { pinIcon, TILES } from './MapView';
import { MAP_DEFAULT } from '@/lib/utils';

function Clicker({ onPick }) {
  useMapEvents({ click: (e) => onPick(e.latlng.lat, e.latlng.lng) });
  return null;
}
function Follow({ value }) {
  const map = useMap();
  useEffect(() => { if (value) map.flyTo([value.lat, value.lng], Math.max(map.getZoom(), 16), { duration: 0.5 }); }, [value?.lat, value?.lng]); // eslint-disable-line
  return null;
}

export async function reverseGeocode(lat, lng, signal) {
  try {
    const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lng=${lng}&lon=${lng}&zoom=18`, { signal, headers: { Accept: 'application/json' } });
    const j = await r.json();
    return j.display_name || '';
  } catch { return ''; }
}

/** value: {lat,lng} | null ; onChange({lat,lng}) ; onAddress(text) */
export default function LocationPicker({ value, onChange, onAddress }) {
  const [locating, setLocating] = useState(false);
  const [err, setErr] = useState('');
  const ctl = useRef();

  const pick = (lat, lng) => {
    onChange({ lat, lng });
    ctl.current?.abort();
    ctl.current = new AbortController();
    reverseGeocode(lat, lng, ctl.current.signal).then((a) => a && onAddress?.(a));
  };

  const locate = () => {
    if (!navigator.geolocation) return setErr('Your browser does not support location.');
    setLocating(true); setErr('');
    navigator.geolocation.getCurrentPosition(
      (p) => { setLocating(false); pick(p.coords.latitude, p.coords.longitude); },
      () => { setLocating(false); setErr('Could not get your location. Tap the map to place the pin instead.'); },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div>
      <div className="relative h-72 overflow-hidden rounded-lg border sm:h-80">
        <MapContainer center={MAP_DEFAULT.center} zoom={MAP_DEFAULT.zoom} className="h-full w-full" scrollWheelZoom>
          <TileLayer {...TILES} />
          <Clicker onPick={pick} />
          <Follow value={value} />
          {value && (
            <Marker
              position={[value.lat, value.lng]} icon={pinIcon('Pending')} draggable
              eventHandlers={{ dragend: (e) => { const p = e.target.getLatLng(); pick(p.lat, p.lng); } }}
            />
          )}
        </MapContainer>
        {!value && (
          <div className="pointer-events-none absolute inset-x-0 top-3 z-[500] flex justify-center">
            <span className="rounded-full bg-navy-900/90 px-3.5 py-1.5 text-xs font-medium text-white shadow-lift">Tap the map to drop a pin</span>
          </div>
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button type="button" variant="outline" size="sm" onClick={locate} disabled={locating}>
          {locating ? <Loader2 className="animate-spin" /> : <LocateFixed />} Use my current location
        </Button>
        {value && <span className="flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums"><MapPin className="h-3.5 w-3.5 text-accent" />{value.lat.toFixed(5)}, {value.lng.toFixed(5)}</span>}
      </div>
      {err && <p className="mt-2 text-sm text-red-600">{err}</p>}
    </div>
  );
}
