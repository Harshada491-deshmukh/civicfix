import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ImagePlus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input, Label, Select, Textarea } from '@/components/ui/input';
import LocationPicker from '@/components/LocationPicker';
import { PageHeader } from '@/components/Ui';
import { api } from '@/lib/api';
import { CATEGORIES } from '@/lib/utils';
import { useToast } from '@/context/ToastContext';

export default function Report() {
  const nav = useNavigate(); const toast = useToast();
  const [f, setF] = useState({ title: '', category: '', description: '', address: '' });
  const [file, setFile] = useState(null); const [preview, setPreview] = useState('');
  const [pos, setPos] = useState(null); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const inp = useRef();
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const choose = (file) => {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return setErr('Use a JPG, PNG or WebP photo.');
    if (file.size > 8 * 1024 * 1024) return setErr('Photo must be under 8 MB.');
    setErr(''); setFile(file); setPreview(URL.createObjectURL(file));
  };

  const submit = async (e) => {
    e.preventDefault(); setErr('');
    if (!file) return setErr('Add a photo of the issue.');
    if (!pos) return setErr('Tap the map to mark where the issue is.');
    const fd = new FormData();
    Object.entries({ ...f, lat: pos.lat, lng: pos.lng }).forEach(([k, v]) => fd.append(k, v));
    fd.append('photo', file);
    setBusy(true);
    try { const c = await api.createComplaint(fd); toast.success(`Report ${c.ticket} submitted.`); nav(`/complaints/${c._id}`); }
    catch (x) { setErr(x.message); setBusy(false); }
  };

  return (
    <div className="container max-w-3xl py-8 sm:py-10">
      <PageHeader title="Report an issue" description="Add a clear photo, say what is wrong and mark the exact spot. Officers see it on the city map immediately." />
      <form onSubmit={submit} className="space-y-5">
        <Card className="space-y-5 p-5 sm:p-6">
          <div>
            <Label>Photo</Label>
            {preview ? (
              <div className="relative overflow-hidden rounded-lg border">
                <img src={preview} alt="Selected issue" className="max-h-80 w-full object-cover" />
                <button type="button" onClick={() => { setFile(null); setPreview(''); }} className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-white/95 shadow-soft hover:bg-white" aria-label="Remove photo"><X className="h-4 w-4" /></button>
              </div>
            ) : (
              <button type="button" onClick={() => inp.current.click()}
                onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); choose(e.dataTransfer.files[0]); }}
                className="flex w-full flex-col items-center gap-2 rounded-lg border-2 border-dashed border-input bg-secondary/40 px-4 py-10 text-center transition-colors hover:border-accent hover:bg-teal-50/50">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-white text-accent shadow-soft"><ImagePlus className="h-5 w-5" /></span>
                <span className="text-sm font-medium text-navy-900">Take or upload a photo</span>
                <span className="text-xs text-muted-foreground">JPG, PNG or WebP, up to 8 MB</span>
              </button>
            )}
            <input ref={inp} type="file" accept="image/jpeg,image/png,image/webp" capture="environment" className="hidden" onChange={(e) => choose(e.target.files[0])} />
          </div>
          <div className="grid gap-5 sm:grid-cols-[1fr_200px]">
            <div><Label htmlFor="title">Title</Label><Input id="title" required minLength={5} maxLength={120} placeholder="e.g. Deep pothole near bus stop" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
            <div><Label htmlFor="cat">Category</Label>
              <Select id="cat" required value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>
                <option value="" disabled>Choose…</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </Select></div>
          </div>
          <div><Label htmlFor="desc">Description</Label><Textarea id="desc" required minLength={10} maxLength={2000} placeholder="What is the problem and how does it affect people?" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></div>
        </Card>

        <Card className="space-y-4 p-5 sm:p-6">
          <div><Label>Location</Label><LocationPicker value={pos} onChange={setPos} onAddress={(a) => setF((s) => ({ ...s, address: a }))} /></div>
          <div><Label htmlFor="addr">Address or landmark</Label><Input id="addr" maxLength={300} placeholder="Filled in from the map, edit if needed" value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} /></div>
        </Card>

        {err && <p role="alert" className="rounded-md bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{err}</p>}
        <div className="flex justify-end"><Button type="submit" variant="accent" size="lg" loading={busy}>{busy ? 'Uploading photo…' : 'Submit report'}</Button></div>
      </form>
    </div>
  );
}
