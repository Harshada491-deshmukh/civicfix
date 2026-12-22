import { useMemo, useState } from 'react';
import { Search, MapPin } from 'lucide-react';
import MapView from '@/components/MapView';
import { Input, Select } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { StatusBadge } from '@/components/ui/badge';
import { ErrorState } from '@/components/Ui';
import { useAsync } from '@/lib/useAsync';
import { useDebounced } from '@/lib/useDebounced';
import { api } from '@/lib/api';
import { CATEGORIES, STATUSES, STATUS_META, cn, timeAgo } from '@/lib/utils';

export default function MapPage() {
  const [q, setQ] = useState(''); const [category, setCategory] = useState('all'); const [status, setStatus] = useState('all');
  const [focus, setFocus] = useState(null);
  const dq = useDebounced(q);
  const { data, loading, error, reload } = useAsync(() => api.complaints({ q: dq, category, limit: 500 }), [dq, category]);
  const all = data?.items || [];
  const counts = useMemo(() => Object.fromEntries(STATUSES.map((s) => [s, all.filter((c) => c.status === s).length])), [all]);
  const shown = status === 'all' ? all : all.filter((c) => c.status === status);

  return (
    <div className="flex flex-col lg:h-[calc(100vh-4rem)] lg:flex-row">
      <aside className="order-2 flex w-full flex-col border-t bg-white lg:order-1 lg:w-[390px] lg:shrink-0 lg:border-r lg:border-t-0">
        <div className="space-y-3 border-b p-4">
          <div className="relative"><Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" /><Input className="pl-9" placeholder="Search title, address or ticket" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search complaints" /></div>
          <Select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category">
            <option value="all">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </Select>
          <div className="flex flex-wrap gap-2">
            {['all', ...STATUSES].map((s) => (
              <button key={s} onClick={() => setStatus(s)} className={cn('flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors', status === s ? 'border-navy-900 bg-navy-900 text-white' : 'bg-white text-slate-600 hover:bg-secondary')}>
                {s !== 'all' && <span className="h-2 w-2 rounded-full" style={{ background: STATUS_META[s].color }} />}
                {s === 'all' ? 'All' : s}<span className={status === s ? 'text-navy-200' : 'text-slate-400'}>{s === 'all' ? all.length : counts[s]}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="max-h-[420px] flex-1 overflow-y-auto lg:max-h-none">
          {loading && <div className="space-y-2 p-3">{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-20" />)}</div>}
          {error && <div className="p-4"><ErrorState message={error} onRetry={reload} /></div>}
          {!loading && !error && shown.length === 0 && <p className="p-8 text-center text-sm text-muted-foreground">No complaints match these filters.</p>}
          <ul className="divide-y">
            {shown.map((c) => (
              <li key={c._id}>
                <button onClick={() => { setFocus(c); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className={cn('flex w-full gap-3 p-3 text-left transition-colors hover:bg-secondary/60', focus?._id === c._id && 'bg-teal-50/60')}>
                  <img src={c.photo.url} alt="" loading="lazy" className="h-16 w-16 shrink-0 rounded-md object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2"><StatusBadge status={c.status} /><span className="text-xs text-muted-foreground">{timeAgo(c.createdAt)}</span></div>
                    <p className="mt-1 line-clamp-1 text-sm font-semibold text-navy-900">{c.title}</p>
                    <p className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="h-3 w-3 shrink-0" /><span className="truncate">{c.category}{c.location.address ? ` · ${c.location.address}` : ''}</span></p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </aside>
      <div className="relative order-1 h-[62vh] lg:order-2 lg:h-auto lg:flex-1">
        <MapView complaints={shown} focus={focus} />
        {!loading && shown.length === 0 && (
          <div className="pointer-events-none absolute inset-x-0 top-4 z-[500] flex justify-center"><span className="rounded-full bg-white px-4 py-2 text-sm text-muted-foreground shadow-lift">No complaints to show</span></div>
        )}
      </div>
    </div>
  );
}
