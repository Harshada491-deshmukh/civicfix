import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, LayoutDashboard, Map, PlusCircle } from 'lucide-react';
import Logo from './Logo';
import { Button } from './ui/button';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  const home = user?.role === 'officer' ? '/officer' : '/dashboard';

  const links = [
    { to: '/map', label: 'City map', icon: Map },
    ...(user ? [{ to: home, label: user.role === 'officer' ? 'Officer console' : 'My reports', icon: LayoutDashboard }] : []),
    ...(user?.role !== 'officer' ? [{ to: '/report', label: 'Report an issue', icon: PlusCircle }] : []),
  ];
  const cls = ({ isActive }) => cn('rounded-md px-3 py-2 text-sm font-medium transition-colors', isActive ? 'bg-secondary text-navy-900' : 'text-slate-600 hover:text-navy-900');

  return (
    <header className="sticky top-0 z-[1000] border-b bg-white/85 backdrop-blur-md">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <Logo />
          <span className="font-display text-lg font-extrabold tracking-tight text-navy-900">CivicFix</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => <NavLink key={l.to} to={l.to} className={cls}>{l.label}</NavLink>)}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <div className="mr-1 text-right leading-tight">
                <p className="text-[13px] font-medium text-navy-900">{user.name}</p>
                <p className="text-xs capitalize text-muted-foreground">{user.role}</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => { logout(); nav('/'); }}><LogOut /> Sign out</Button>
            </>
          ) : (
            <>
              <Button variant="ghost" asChild><Link to="/login">Sign in</Link></Button>
              <Button variant="accent" asChild><Link to="/register">Create account</Link></Button>
            </>
          )}
        </div>

        <button className="rounded-md p-2 text-navy-900 hover:bg-secondary md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="animate-fade-in border-t bg-white md:hidden">
          <div className="container flex flex-col gap-1 py-3">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} className={cls} onClick={() => setOpen(false)}>
                <span className="flex items-center gap-2"><l.icon className="h-4 w-4" />{l.label}</span>
              </NavLink>
            ))}
            <div className="mt-2 flex gap-2 border-t pt-3">
              {user ? (
                <Button variant="outline" className="flex-1" onClick={() => { logout(); setOpen(false); nav('/'); }}><LogOut /> Sign out ({user.name.split(' ')[0]})</Button>
              ) : (
                <>
                  <Button variant="outline" className="flex-1" asChild><Link to="/login" onClick={() => setOpen(false)}>Sign in</Link></Button>
                  <Button variant="accent" className="flex-1" asChild><Link to="/register" onClick={() => setOpen(false)}>Create account</Link></Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
