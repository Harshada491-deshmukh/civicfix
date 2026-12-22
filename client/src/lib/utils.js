import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const cn = (...i) => twMerge(clsx(i));

export const STATUSES = ['Pending', 'In Progress', 'Resolved'];
export const CATEGORIES = ['Pothole', 'Streetlight', 'Garbage', 'Water Leak', 'Drainage', 'Road Damage', 'Public Safety', 'Other'];

export const STATUS_META = {
  Pending: { color: '#D97706', soft: 'bg-amber-50 text-amber-800 ring-amber-200', dot: 'bg-amber-500' },
  'In Progress': { color: '#2563EB', soft: 'bg-blue-50 text-blue-800 ring-blue-200', dot: 'bg-blue-500' },
  Resolved: { color: '#059669', soft: 'bg-emerald-50 text-emerald-800 ring-emerald-200', dot: 'bg-emerald-500' },
};

export const fmtDate = (d) => new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
export const fmtDateTime = (d) => new Date(d).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

export const timeAgo = (d) => {
  const s = Math.max(1, Math.floor((Date.now() - new Date(d)) / 1000));
  const u = [['y', 31536000], ['mo', 2592000], ['d', 86400], ['h', 3600], ['m', 60]];
  for (const [l, n] of u) if (s >= n) return `${Math.floor(s / n)}${l} ago`;
  return 'just now';
};

export const fmtDuration = (hours) => {
  if (hours == null) return '–';
  if (hours < 1) return `${Math.round(hours * 60)} min`;
  if (hours < 48) return `${hours.toFixed(1).replace(/\.0$/, '')} hrs`;
  return `${(hours / 24).toFixed(1).replace(/\.0$/, '')} days`;
};

export const MAP_DEFAULT = {
  center: [parseFloat(import.meta.env.VITE_MAP_LAT) || 19.076, parseFloat(import.meta.env.VITE_MAP_LNG) || 72.8777],
  zoom: parseInt(import.meta.env.VITE_MAP_ZOOM) || 11,
};
export const CITY_NAME = import.meta.env.VITE_CITY_NAME || 'your city';
