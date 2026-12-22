import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, MapPin, Pencil, Calendar, Tag, User, CircleDot, BadgeCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import MapView from '@/components/MapView';
import StatusDialog from '@/components/StatusDialog';
import { ErrorState } from '@/components/Ui';
import { useAsync } from '@/lib/useAsync';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { STATUS_META, fmtDate, fmtDateTime } from '@/lib/utils';

const Row = ({ icon: Icon, label, children }) => (
  <div className="flex items-start gap-3 py-2.5 text-sm">
    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
    <div className="min-w-0"><p className="text-xs text-muted-foreground">{label}</p><div className="font-medium text-navy-900 [overflow-wrap:anywhere]">{children}</div></div>
  </div>
);

export default function ComplaintDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(() => api.complaint(id), [id]);
  const [open, setOpen] = useState(false);
  const [local, setLocal] = useState(null);
  const c = local?._id === id ? { ...data, ...local } : data;

  if (loading && !c) return <div className="container grid gap-6 py-8 lg:grid-cols-[1fr_360px]"><Skeleton className="h-[480px]" /><Skeleton className="h-[480px]" /></div>;
  if (error) return <div className="container max-w-xl py-16"><ErrorState message={error} onRetry={reload} /><div className="mt-4 text-center"><Button variant="ghost" asChild><Link to="/map">Back to the map</Link></Button></div></div>;

  const { lat, lng, address } = c.location;
  return (
    <div className="container py-6 sm:py-8">
      <Link to={user?.role === 'officer' ? '/officer' : user ? '/dashboard' : '/map'} className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-navy-900"><ArrowLeft className="h-4 w-4" /> Back</Link>
      <div className="grid gap-6 lg:grid-cols-[1fr_370px]">
        <div className="space-y-6">
          <Card className="overflow-hidden">
            <img src={c.photo.url} alt={c.title} className="max-h-[480px] w-full bg-slate-100 object-cover" />
            <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-3"><StatusBadge status={c.status} /><span className="text-sm text-muted-foreground">{c.ticket}</span></div>
              <h1 className="mt-3 text-2xl font-bold sm:text-3xl">{c.title}</h1>
              <p className="mt-3 whitespace-pre-line leading-relaxed text-slate-700">{c.description}</p>
            </div>
          </Card>

          {c.resolutionProof?.url && (
            <Card className="overflow-hidden border-emerald-200">
              <div className="flex items-center gap-2 border-b border-emerald-100 bg-emerald-50 px-5 py-3">
                <BadgeCheck className="h-5 w-5 text-emerald-700" />
                <h2 className="font-display text-base font-semibold text-emerald-900">Proof of resolution</h2>
              </div>
              <div className="grid gap-px bg-border sm:grid-cols-2">
                <figure className="bg-white"><img src={c.photo.url} alt="Before" className="h-56 w-full object-cover" /><figcaption className="px-4 py-2 text-xs font-medium text-muted-foreground">Reported</figcaption></figure>
                <figure className="bg-white"><a href={c.resolutionProof.url} target="_blank" rel="noreferrer"><img src={c.resolutionProof.url} alt="Issue fixed, officer evidence" className="h-56 w-full object-cover" /></a><figcaption className="px-4 py-2 text-xs font-medium text-emerald-800">Fixed{c.resolutionProof.byName ? ` · verified by Officer ${c.resolutionProof.byName}` : ''}{c.resolvedAt ? ` · ${fmtDate(c.resolvedAt)}` : ''}</figcaption></figure>
              </div>
            </Card>
          )}

          <Card>
            <CardHeader><CardTitle>Status history</CardTitle></CardHeader>
            <CardContent>
              <ol className="relative ml-2 border-l-2 border-secondary">
                {[...c.history].reverse().map((h, i) => (
                  <li key={i} className="relative pb-6 pl-6 last:pb-1">
                    <span className="absolute -left-[7px] top-1.5 h-3 w-3 rounded-full ring-4 ring-white" style={{ background: STATUS_META[h.status].color }} />
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1"><StatusBadge status={h.status} /><span className="text-xs text-muted-foreground">{fmtDateTime(h.at)}</span></div>
                    {h.note && <p className="mt-1.5 text-sm text-slate-700">{h.note}</p>}
                    {h.proof?.url && <a href={h.proof.url} target="_blank" rel="noreferrer" className="mt-2 block w-fit"><img src={h.proof.url} alt="Proof of resolution" className="h-20 w-28 rounded-md border object-cover" />
                    <span className="mt-1 flex items-center gap-1 text-xs font-medium text-emerald-700"><BadgeCheck className="h-3.5 w-3.5" /> Proof photo</span></a>}
                    <p className="mt-1 text-xs text-muted-foreground">{h.byRole === 'officer' ? `Officer ${h.byName}` : h.byName}</p>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          {user?.role === 'officer' && (
            <Card className="border-accent/40 bg-teal-50/40 p-5">
              <p className="text-sm font-medium text-navy-900">Officer actions</p>
              <Button variant="accent" className="mt-3 w-full" onClick={() => setOpen(true)}><Pencil /> Update status</Button>
              <StatusDialog complaint={c} open={open} onOpenChange={setOpen} onUpdated={(u) => setLocal(u)} />
            </Card>
          )}
          <Card className="overflow-hidden">
            <div className="h-56"><MapView complaints={[c]} scrollWheelZoom={false} /></div>
            <div className="divide-y px-5 py-2">
              <Row icon={MapPin} label="Location">{address || `${lat.toFixed(5)}, ${lng.toFixed(5)}`}</Row>
              <Row icon={Tag} label="Category">{c.category}</Row>
              <Row icon={Calendar} label="Reported">{fmtDate(c.createdAt)}</Row>
              {c.resolvedAt && <Row icon={CircleDot} label="Resolved">{fmtDate(c.resolvedAt)}</Row>}
              {c.reporter && <Row icon={User} label="Reported by">{c.reporter.name}{c.reporter.email ? ` · ${c.reporter.email}` : ''}</Row>}
            </div>
            <div className="border-t p-4">
              <Button variant="outline" size="sm" className="w-full" asChild>
                <a href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=18/${lat}/${lng}`} target="_blank" rel="noreferrer"><ExternalLink /> Open in OpenStreetMap</a>
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
