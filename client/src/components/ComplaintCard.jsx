import { Link } from 'react-router-dom';
import { MapPin, Clock } from 'lucide-react';
import { StatusBadge } from './ui/badge';
import { timeAgo } from '@/lib/utils';

export default function ComplaintCard({ c }) {
  return (
    <Link to={`/complaints/${c._id}`} className="group flex gap-4 rounded-lg border bg-white p-3 shadow-soft transition-shadow hover:shadow-lift">
      <img src={c.photo?.url} alt="" loading="lazy" className="h-24 w-24 shrink-0 rounded-md bg-slate-100 object-cover sm:h-28 sm:w-32" />
      <div className="min-w-0 flex-1 py-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={c.status} />
          <span className="text-xs text-muted-foreground">{c.category} · {c.ticket}</span>
        </div>
        <h3 className="mt-1.5 line-clamp-1 text-[15px] font-semibold group-hover:text-accent">{c.title}</h3>
        <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">{c.description}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="flex min-w-0 items-center gap-1"><MapPin className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{c.location.address || `${c.location.lat.toFixed(4)}, ${c.location.lng.toFixed(4)}`}</span></span>
          <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{timeAgo(c.createdAt)}</span>
        </div>
      </div>
    </Link>
  );
}
