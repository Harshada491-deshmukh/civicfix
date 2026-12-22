import { Outlet, useLocation, Link } from 'react-router-dom';
import { useEffect } from 'react';
import Navbar from './Navbar';
import Logo from './Logo';

export default function Layout() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  const bare = pathname === '/map';
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1"><Outlet /></main>
      {!bare && (
        <footer className="border-t bg-white">
          <div className="container flex flex-col items-center justify-between gap-3 py-6 text-sm text-muted-foreground sm:flex-row">
            <Link to="/" className="flex items-center gap-2 font-display font-bold text-navy-900"><Logo className="h-6 w-6" /> CivicFix</Link>
            <p>Map data © OpenStreetMap contributors. Photos hosted on Cloudinary.</p>
          </div>
        </footer>
      )}
    </div>
  );
}
