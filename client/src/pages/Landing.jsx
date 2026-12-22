import { Link } from 'react-router-dom';
import { Camera, MapPinned, Wrench, ArrowRight, ClipboardList, CheckCircle2, Gauge, Timer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import MapView from '@/components/MapView';
import { StatCard } from '@/components/Ui';
import { StatusBadge } from '@/components/ui/badge';
import { useAsync } from '@/lib/useAsync';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { CITY_NAME, fmtDuration, timeAgo } from '@/lib/utils';

export default function Landing() {
  const { user } = useAuth();
  const stats = useAsync(() => api.stats(), []);
  const list = useAsync(() => api.complaints({ limit: 200 }), []);
  const s = stats.data;
  const items = list.data?.items || [];

  return (
    <>
      <section className="border-b bg-gradient-to-b from-white to-navy-50/60">
        <div className="container grid items-center gap-10 py-12 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:py-20">
          <div className="animate-rise">
            <h1 className="text-4xl font-extrabold leading-[1.08] sm:text-5xl lg:text-[3.4rem]">
              Report it. Track it.<br />See it fixed.
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-slate-600">
              Snap a photo of a pothole, broken streetlight or overflowing bin in {CITY_NAME}. Municipal officers see it on the map, act on it, and every update lands in your report.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" variant="accent" asChild><Link to={user?.role === 'officer' ? '/officer' : '/report'}>{user?.role === 'officer' ? 'Open officer console' : 'Report an issue'} <ArrowRight /></Link></Button>
              <Button size="lg" variant="outline" asChild><Link to="/map">Browse the city map</Link></Button>
            </div>
            <p className="mt-5 text-sm text-muted-foreground">Free for citizens. Reports are public so neighbours can see what is being fixed.</p>
          </div>

          <div className="relative animate-rise [animation-delay:120ms]">
            <div className="h-[340px] overflow-hidden rounded-xl border bg-white shadow-lift sm:h-[420px]">
              <MapView complaints={items} scrollWheelZoom={false} />
            </div>
            <div className="absolute bottom-4 left-4 z-[500] rounded-lg border bg-white/95 px-3.5 py-2 text-sm shadow-soft backdrop-blur">
              {list.loading ? <Skeleton className="h-4 w-32" /> : items.length ? <span><b className="tabular-nums text-navy-900">{list.data.total}</b> <span className="text-muted-foreground">live reports on the map</span></span> : <span className="text-muted-foreground">No reports yet. Add the first one.</span>}
            </div>
          </div>
        </div>
      </section>

      <section className="container -mt-px py-10">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard loading={stats.loading} icon={ClipboardList} label="Issues reported" value={s?.total ?? '–'} hint={s ? `${s.last30Days} in the last 30 days` : ''} tone="bg-navy-50 text-navy-700" />
          <StatCard loading={stats.loading} icon={CheckCircle2} label="Resolved" value={s?.resolved ?? '–'} hint={s ? `${s.pending + s.inProgress} still open` : ''} tone="bg-emerald-50 text-emerald-700" />
          <StatCard loading={stats.loading} icon={Gauge} label="Resolution rate" value={s ? `${s.resolutionRate}%` : '–'} hint="of all reports" />
          <StatCard loading={stats.loading} icon={Timer} label="Average time to fix" value={s ? fmtDuration(s.avgResolutionHours) : '–'} hint={s?.avgResolutionHours == null ? 'Appears after the first resolution' : 'report to resolved'} tone="bg-amber-50 text-amber-700" />
        </div>
      </section>

      <section className="container py-10">
        <h2 className="max-w-xl text-2xl font-bold sm:text-3xl">From a photo to a fixed street in three steps</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            { icon: Camera, t: 'Report with a photo', d: 'Take a picture, describe the problem and drop a pin. It takes about a minute.' },
            { icon: Wrench, t: 'Officers take action', d: 'Municipal officers review the report and move it to In Progress when work begins.' },
            { icon: MapPinned, t: 'Follow every update', d: 'Your report shows a full history, so you always know where it stands until it is Resolved.' },
          ].map((x, i) => (
            <div key={x.t} className="rounded-lg border bg-white p-6 shadow-soft">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-md bg-teal-50 text-accent"><x.icon className="h-5 w-5" /></span>
                <span className="text-sm font-medium text-muted-foreground">Step {i + 1}</span>
              </div>
              <h3 className="mt-4 text-lg font-semibold">{x.t}</h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-slate-600">{x.d}</p>
            </div>
          ))}
        </div>
      </section>

      {s?.recentlyResolved?.length > 0 && (
        <section className="container py-10">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="text-2xl font-bold sm:text-3xl">Recently fixed</h2>
            <Link to="/map" className="text-sm font-medium text-accent hover:underline">View all on the map</Link>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {s.recentlyResolved.map((c) => (
              <Link key={c._id} to={`/complaints/${c._id}`} className="group overflow-hidden rounded-lg border bg-white shadow-soft transition-shadow hover:shadow-lift">
                <img src={c.photo.url} alt="" loading="lazy" className="h-44 w-full object-cover" />
                <div className="p-4">
                  <StatusBadge status="Resolved" />
                  <h3 className="mt-2 line-clamp-1 font-semibold group-hover:text-accent">{c.title}</h3>
                  <p className="mt-0.5 text-sm text-muted-foreground">{c.category} · fixed {timeAgo(c.resolvedAt)}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {!user && (
        <section className="container pb-16 pt-6">
          <div className="flex flex-col items-start justify-between gap-6 rounded-xl bg-navy-900 p-8 text-white sm:flex-row sm:items-center sm:p-10">
            <div>
              <h2 className="text-2xl font-bold !text-white">Notice something on your street?</h2>
              <p className="mt-1.5 text-navy-200">Create a free account to file a report and follow it to resolution.</p>
            </div>
            <div className="flex gap-3">
              <Button variant="accent" size="lg" asChild><Link to="/register">Create account</Link></Button>
              <Button size="lg" className="bg-white/10 text-white hover:bg-white/20" asChild><Link to="/login">Sign in</Link></Button>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
