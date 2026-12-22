import { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import { LocateFixed } from 'lucide-react';
import { MAP_DEFAULT, STATUS_META, timeAgo } from '@/lib/utils';
import { StatusBadge } from './ui/badge';

export const pinIcon = (status) =>
  L.divIcon({
    className: '',
    html: `<div class="cf-pin" style="background:${(STATUS_META[status] || STATUS_META.Pending).color}"></div>`,
    iconSize: [28, 28], iconAnchor: [14, 34], popupAnchor: [0, -34],
  });

export const TILES = {
  url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
};

function Fit({ points, focus }) {
  const map = useMap();
  useEffect(() => {
    if (focus) { map.flyTo([focus.location.lat, focus.location.lng], Math.max(map.getZoom(), 16), { duration: 0.6 }); return; }
    if (!points.length) return;
    if (points.length === 1) map.setView(points[0], 15);
    else map.fitBounds(L.latLngBounds(points), { padding: [48, 48], maxZoom: 16 });
  }, [map, points, focus]);
  return null;
}

function Locate() {
  const map = useMap();
  return (
    <button
      type="button"
      onClick={() => navigator.geolocation?.getCurrentPosition((p) => map.flyTo([p.coords.latitude, p.coords.longitude], 16), () => {})}
      className="absolute bottom-6 right-3 z-[500] grid h-10 w-10 place-items-center rounded-md border bg-white text-navy-900 shadow-soft hover:bg-secondary"
      aria-label="Go to my location"
    ><LocateFixed className="h-[18px] w-[18px]" /></button>
  );
}

export default function MapView({ complaints, focus, className = 'h-full w-full', scrollWheelZoom = true, fit = true }) {
  const points = useMemo(() => complaints.map((c) => [c.location.lat, c.location.lng]), [complaints]);
  return (
    <div className="relative h-full w-full">
      <MapContainer center={MAP_DEFAULT.center} zoom={MAP_DEFAULT.zoom} scrollWheelZoom={scrollWheelZoom} className={className}>
        <TileLayer {...TILES} />
        {fit && <Fit points={points} focus={focus} />}
        {complaints.map((c) => (
          <Marker key={c._id} position={[c.location.lat, c.location.lng]} icon={pinIcon(c.status)}>
            <Popup>
              <Link to={`/complaints/${c._id}`} className="block">
                <img src={c.photo?.url} alt="" className="h-28 w-full object-cover" loading="lazy" />
                <div className="space-y-1.5 p-3">
                  <StatusBadge status={c.status} />
                  <p className="line-clamp-2 text-sm font-semibold leading-snug text-navy-900">{c.title}</p>
                  <p className="text-xs text-muted-foreground">{c.category} · {timeAgo(c.createdAt)}</p>
                </div>
              </Link>
            </Popup>
          </Marker>
        ))}
        <Locate />
      </MapContainer>
    </div>
  );
}
