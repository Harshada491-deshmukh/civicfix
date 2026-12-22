import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ClipboardList, Clock, Loader, CheckCircle2, ChevronLeft, ChevronRight, Pencil, Eye, Timer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { StatusBadge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import StatusDialog from '@/components/StatusDialog';
import { EmptyState, ErrorState, PageHeader, StatCard } from '@/components/Ui';
import { useAsync } from '@/lib/useAsync';
import { useDebounced } from '@/lib/useDebounced';
import { api } from '@/lib/api';
import { CATEGORIES, STATUSES, fmtDate, fmtDuration, timeAgo } from '@/lib/utils';

export default function OfficerDashboard() {
  const [q, setQ] = useState(''); const [status, setStatus] = useState('all'); const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('newest'); const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const dq = useDebounced(q);
  useEffect(() => setPage(1), [dq, status, category, sort]);

  const stats = useAsync(() => api.stats(), []);
  const list = useAsync(() => api.complaints({ q: dq, status, category, sort, page, limit: 10 }), [dq, status, category, sort, page]);
  const s = stats.data; const items = list.data?.items || [];
  const refresh = () => { stats.reload(); list.reload(); };
  const maxCat = Math.max(1, ...(s?.byCategory || []).map((c) => c.count));

  return (
    <div className="container py-8 sm:py-10">
      <PageHeader title="Officer console" description="Review incoming complaints, move them through the workflow and keep citizens informed." />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard loading={stats.loading} icon={ClipboardList} label="Total complaints" value={s?.total} hint={s && `${s.last30Days} in the last 30 days`} tone="bg-navy-50 text-navy-700" />
        <StatCard loading={stats.loading} icon={Clock} label="Pending" value={s?.pending} hint="Awaiting action" tone="bg-amber-50 text-amber-700" />
        <StatCard loading={stats.loading} icon={Loader} label="In progress" value={s?.inProgress} hint="Work under way" tone="bg-blue-50 text-blue-700" />
        <StatCard loading={stats.loading} icon={CheckCircle2} label="Resolved" value={s?.resolved} hint={s && `${s.resolutionRate}% resolution rate`} tone="bg-emerald-50 text-emerald-700" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="min-w-0">
          <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_150px_160px_140px]">
            <div className="relative"><Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" /><Input className="pl-9" placeholder="Search title, address, ticket (CF-XXXXXX)" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" /></div>
            <Select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status"><option value="all">All statuses</option>{STATUSES.map((x) => <option key={x}>{x}</option>)}</Select>
            <Select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category"><option value="all">All categories</option>{CATEGORIES.map((x) => <option key={x}>{x}</option>)}</Select>
            <Select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort"><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="status">By status</option></Select>
          </div>

          {list.error && <ErrorState message={list.error} onRetry={list.reload} />}
          {list.loading && !list.data && <div className="space-y-2">{[1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-16" />)}</div>}
          {!list.error && list.data && items.length === 0 && <EmptyState title="No complaints found" description="Adjust the search or filters to see more results." />}

          {items.length > 0 && (
            <>
              <Card className="hidden overflow-hidden md:block">
                <table className="w-full text-left text-sm">
                  <thead className="border-b bg-secondary/60 text-xs font-medium text-muted-foreground"><tr>
                    <th className="px-4 py-3">Complaint</th><th className="px-4 py-3">Location</th><th className="px-4 py-3">Reported</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
                  <tbody className="divide-y">
                    {items.map((c) => (
                      <tr key={c._id} className="transition-colors hover:bg-secondary/40">
                        <td className="px-4 py-3"><div className="flex items-center gap-3">
                          <img src={c.photo.url} alt="" loading="lazy" className="h-11 w-11 shrink-0 rounded-md object-cover" />
                          <div className="min-w-0"><Link to={`/complaints/${c._id}`} className="line-clamp-1 font-medium text-navy-900 hover:text-accent">{c.title}</Link><p className="text-xs text-muted-foreground">{c.ticket} · {c.category}{c.reporter?.name ? ` · ${c.reporter.name}` : ''}</p></div></div></td>
                        <td className="max-w-[200px] px-4 py-3 text-muted-foreground"><span className="line-clamp-2">{c.location.address || `${c.location.lat.toFixed(4)}, ${c.location.lng.toFixed(4)}`}</span></td>
                        <td className="whitespace-nowrap px-4 py-3 text-muted-foreground" title={fmtDate(c.createdAt)}>{timeAgo(c.createdAt)}</td>
                        <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                        <td className="px-4 py-3"><div className="flex justify-end gap-1.5">
                          <Button size="icon" variant="ghost" asChild aria-label="View"><Link to={`/complaints/${c._id}`}><Eye /></Link></Button>
                          <Button size="sm" variant="outline" onClick={() => setEditing(c)}><Pencil /> Update</Button></div></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>

              <div className="space-y-3 md:hidden">
                {items.map((c) => (
                  <Card key={c._id} className="p-3">
                    <div className="flex gap-3">
                      <img src={c.photo.url} alt="" loading="lazy" className="h-20 w-20 shrink-0 rounded-md object-cover" />
                      <div className="min-w-0 flex-1"><StatusBadge status={c.status} /><Link to={`/complaints/${c._id}`} className="mt-1 block line-clamp-1 font-semibold text-navy-900">{c.title}</Link><p className="text-xs text-muted-foreground">{c.ticket} · {c.category} · {timeAgo(c.createdAt)}</p></div>
                    </div>
                    <Button size="sm" variant="outline" className="mt-3 w-full" onClick={() => setEditing(c)}><Pencil /> Update status</Button>
                  </Card>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
                <span>{list.data.total} complaint{list.data.total === 1 ? '' : 's'} · page {list.data.page} of {list.data.pages}</span>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}><ChevronLeft /> Prev</Button>
                  <Button size="sm" variant="outline" disabled={page >= list.data.pages} onClick={() => setPage(page + 1)}>Next <ChevronRight /></Button>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Issues by category</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {stats.loading && <Skeleton className="h-24" />}
              {s && s.byCategory.length === 0 && <p className="text-sm text-muted-foreground">No complaints yet.</p>}
              {s?.byCategory.map((c) => (
                <div key={c.category}>
                  <div className="mb-1 flex justify-between text-xs"><span className="font-medium text-navy-800">{c.category}</span><span className="tabular-nums text-muted-foreground">{c.count}</span></div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-secondary"><div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${(c.count / maxCat) * 100}%` }} /></div>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card className="p-5">
            <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-md bg-amber-50 text-amber-700"><Timer className="h-[18px] w-[18px]" /></span>
              <div><p className="text-xs text-muted-foreground">Average time to resolve</p><p className="font-display text-xl font-bold text-navy-900">{s ? fmtDuration(s.avgResolutionHours) : '–'}</p></div></div>
          </Card>
        </div>
      </div>

      {editing && <StatusDialog complaint={editing} open onOpenChange={(o) => !o && setEditing(null)} onUpdated={refresh} />}
    </div>
  );
}
