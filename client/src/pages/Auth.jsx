import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import Logo from '@/components/Logo';
import { useAuth } from '@/context/AuthContext';

const Shell = ({ title, subtitle, children, footer }) => (
  <div className="grid min-h-[calc(100vh-4rem)] place-items-center bg-gradient-to-b from-white to-navy-50/60 px-4 py-10">
    <div className="w-full max-w-md animate-pop-in">
      <div className="mb-6 flex flex-col items-center text-center"><Logo className="h-11 w-11" /><h1 className="mt-4 text-2xl font-bold">{title}</h1><p className="mt-1 text-muted-foreground">{subtitle}</p></div>
      <div className="rounded-lg border bg-white p-6 shadow-lift sm:p-7">{children}</div>
      <p className="mt-5 text-center text-sm text-muted-foreground">{footer}</p>
    </div>
  </div>
);
const Err = ({ msg }) => msg ? <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{msg}</p> : null;
const home = (u) => (u.role === 'officer' ? '/officer' : '/dashboard');

export function Login() {
  const { user, login } = useAuth();
  const nav = useNavigate(); const loc = useLocation();
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  if (user) return <Navigate to={home(user)} replace />;
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try { const u = await login(f); nav(loc.state?.from || home(u), { replace: true }); } catch (x) { setErr(x.message); setBusy(false); }
  };
  return (
    <Shell title="Welcome back" subtitle="Sign in to track your reports." footer={<>New to CivicFix? <Link to="/register" className="font-medium text-accent hover:underline">Create an account</Link></>}>
      <form onSubmit={submit} className="space-y-4">
        <div><Label htmlFor="email">Email</Label><Input id="email" type="email" autoComplete="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
        <div><Label htmlFor="pw">Password</Label><Input id="pw" type="password" autoComplete="current-password" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
        <Err msg={err} />
        <Button type="submit" variant="accent" className="w-full" loading={busy}>Sign in</Button>
      </form>
    </Shell>
  );
}

export function Register() {
  const { user, register } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '', inviteCode: '' });
  const [officer, setOfficer] = useState(false);
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  if (user) return <Navigate to={home(user)} replace />;
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try { const u = await register({ ...f, inviteCode: officer ? f.inviteCode : undefined }); nav(home(u), { replace: true }); } catch (x) { setErr(x.message); setBusy(false); }
  };
  return (
    <Shell title="Create your account" subtitle="Report issues and follow them until they are fixed." footer={<>Already registered? <Link to="/login" className="font-medium text-accent hover:underline">Sign in</Link></>}>
      <form onSubmit={submit} className="space-y-4">
        <div><Label htmlFor="name">Full name</Label><Input id="name" autoComplete="name" required minLength={2} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
        <div><Label htmlFor="email">Email</Label><Input id="email" type="email" autoComplete="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
        <div><Label htmlFor="pw">Password</Label><Input id="pw" type="password" autoComplete="new-password" required minLength={8} placeholder="At least 8 characters" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
          <input type="checkbox" className="h-4 w-4 rounded border-input accent-teal-600" checked={officer} onChange={(e) => setOfficer(e.target.checked)} />
          <ShieldCheck className="h-4 w-4 text-accent" /> I'm a municipal officer
        </label>
        {officer && (
          <div className="animate-fade-in"><Label htmlFor="code">Officer invite code</Label><Input id="code" required autoComplete="off" placeholder="Provided by your administrator" value={f.inviteCode} onChange={(e) => setF({ ...f, inviteCode: e.target.value })} /></div>
        )}
        <Err msg={err} />
        <Button type="submit" variant="accent" className="w-full" loading={busy}>Create account</Button>
      </form>
    </Shell>
  );
}
