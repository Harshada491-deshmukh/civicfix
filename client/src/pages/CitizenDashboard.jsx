import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, ClipboardList, Clock, Loader, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import ComplaintCard from '@/components/ComplaintCard';
import { EmptyState, ErrorState, PageHeader, StatCard } from '@/components/Ui';
import { useAsync } from '@/lib/useAsync';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { STATUSES, cn } from '@/lib/utils';

export default function CitizenDashboard() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(() => api.complaints({ mine: true, limit: 200 }), []);
  const [tab, setTab] = useState('all');
  const items = data?.items || [];
  const n = (s) => items.filter((c) => c.status === s).length;
  const shown = tab === 'all' ? items : items.filter((c) => c.status === tab);

  return (
    <div className="container py-8 sm:py-10">
      <PageHeader title={`Hello, ${user.name.split(' ')[0]}`} description="Every report you have filed, and exactly where each one stands.">
        <Button variant="accent" asChild><Link to="/report"><Plus /> New report</Link></Button>
      </PageHeader>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard loading={loading} icon={ClipboardList} label="Total reports" value={items.length} tone="bg-navy-50 text-navy-700" />
        <StatCard loading={loading} icon={Clock} label="Pending" value={n('Pending')} tone="bg-amber-50 text-amber-700" />
        <StatCard loading={loading} icon={Loader} label="In progress" value={n('In Progress')} tone="bg-blue-50 text-blue-700" />
        <StatCard loading={loading} icon={CheckCircle2} label="Resolved" value={n('Resolved')} tone="bg-emerald-50 text-emerald-700" />
      </div>

      <div className="mt-8 flex gap-1 overflow-x-auto rounded-lg bg-secondary p-1 sm:w-fit">
        {['all', ...STATUSES].map((t) => (
          <button key={t} onClick={() => setTab(t)} className={cn('whitespace-nowrap rounded-md px-3.5 py-1.5 text-sm font-medium capitalize transition-all', tab === t ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-600 hover:text-navy-900')}>{t === 'all' ? 'All' : t}</button>
        ))}
      </div>

      <div className="mt-5 space-y-3">
        {loading && [1, 2, 3].map((i) => <Skeleton key={i} className="h-32 w-full" />)}
        {error && <ErrorState message={error} onRetry={reload} />}
        {!loading && !error && shown.length === 0 && (
          <EmptyState title={items.length ? 'Nothing in this status' : 'You have not reported anything yet'} description={items.length ? 'Try another tab.' : 'Spot a problem on your street? Report it with a photo and we will keep you posted.'}
            action={!items.length && <Button variant="accent" asChild><Link to="/report">Report your first issue</Link></Button>} />
        )}
        {shown.map((c) => <ComplaintCard key={c._id} c={c} />)}
      </div>
    </div>
  );
}
