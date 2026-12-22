import { useEffect, useRef, useState } from 'react';
import { BadgeCheck, ImagePlus, X } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Label, Textarea } from './ui/input';
import { STATUSES, STATUS_META, cn } from '@/lib/utils';
import { api } from '@/lib/api';
import { useToast } from '@/context/ToastContext';

export default function StatusDialog({ complaint, open, onOpenChange, onUpdated }) {
  const toast = useToast();
  const [status, setStatus] = useState(complaint?.status);
  const [note, setNote] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const inp = useRef();

  // Proof is required only when this update moves the complaint to Resolved.
  const needsProof = status === 'Resolved' && complaint.status !== 'Resolved';

  const clearFile = () => { setFile(null); setPreview(''); if (inp.current) inp.current.value = ''; };
  useEffect(() => { if (open) { setStatus(complaint.status); setNote(''); setErr(''); clearFile(); } }, [open, complaint.status]); // eslint-disable-line
  useEffect(() => { if (!needsProof) clearFile(); }, [needsProof]);
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const choose = (f) => {
    if (!f) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) return setErr('Use a JPG, PNG or WebP photo.');
    if (f.size > 8 * 1024 * 1024) return setErr('Photo must be under 8 MB.');
    setErr(''); setFile(f); setPreview(URL.createObjectURL(f));
  };

  const save = async () => {
    if (needsProof && !file) return setErr('Add a photo showing the issue is fixed.');
    setBusy(true); setErr('');
    try {
      const fd = new FormData();
      fd.append('status', status);
      fd.append('note', note);
      if (needsProof) fd.append('proof', file);
      const updated = await api.updateStatus(complaint._id, fd);
      toast.success(`${updated.ticket} marked ${updated.status}.`);
      onUpdated?.(updated);
      onOpenChange(false);
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  };

  const unchanged = status === complaint.status && !note.trim();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto">
        <DialogTitle>Update status</DialogTitle>
        <DialogDescription>{complaint.ticket} · {complaint.title}</DialogDescription>
        <div className="mt-5 grid grid-cols-3 gap-2" role="radiogroup" aria-label="Status">
          {STATUSES.map((s) => (
            <button key={s} type="button" role="radio" aria-checked={status === s} onClick={() => { setStatus(s); setErr(''); }}
              className={cn('flex flex-col items-center gap-1.5 rounded-md border px-2 py-3 text-xs font-medium transition-all', status === s ? 'border-accent bg-teal-50 text-navy-900 ring-1 ring-accent' : 'bg-white text-slate-600 hover:bg-secondary')}>
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: STATUS_META[s].color }} />{s}
            </button>
          ))}
        </div>

        {needsProof && (
          <div className="mt-4 animate-fade-in rounded-lg border border-emerald-200 bg-emerald-50/60 p-3.5">
            <Label className="flex items-center gap-1.5 text-emerald-900"><BadgeCheck className="h-4 w-4" /> Proof of resolution (required)</Label>
            <p className="mb-2.5 text-xs text-emerald-900/80">The citizen will see this photo as evidence that the issue was fixed.</p>
            {preview ? (
              <div className="relative overflow-hidden rounded-md border bg-white">
                <img src={preview} alt="Proof preview" className="max-h-48 w-full object-cover" />
                <button type="button" onClick={clearFile} className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-white/95 shadow-soft" aria-label="Remove photo"><X className="h-4 w-4" /></button>
              </div>
            ) : (
              <button type="button" onClick={() => inp.current.click()} className="flex w-full flex-col items-center gap-1.5 rounded-md border-2 border-dashed border-emerald-300 bg-white px-3 py-6 text-center transition-colors hover:border-emerald-500">
                <ImagePlus className="h-5 w-5 text-emerald-700" />
                <span className="text-sm font-medium text-navy-900">Take or upload the "after" photo</span>
                <span className="text-xs text-muted-foreground">JPG, PNG or WebP, up to 8 MB</span>
              </button>
            )}
            <input ref={inp} type="file" accept="image/jpeg,image/png,image/webp" capture="environment" className="hidden" onChange={(e) => choose(e.target.files[0])} />
          </div>
        )}

        <div className="mt-4">
          <Label htmlFor="note">Note for the citizen (optional)</Label>
          <Textarea id="note" className="min-h-[80px]" maxLength={500} placeholder={needsProof ? 'e.g. Pothole filled and resurfaced' : 'e.g. Repair crew scheduled for tomorrow morning'} value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
        {err && <p role="alert" className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{err}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button variant="accent" loading={busy} onClick={save} disabled={unchanged}>{needsProof ? 'Resolve with proof' : 'Save update'}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}