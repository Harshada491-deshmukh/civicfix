import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
export default function NotFound() {
  return (
    <div className="container grid min-h-[60vh] place-items-center text-center">
      <div><p className="font-display text-6xl font-extrabold text-navy-200">404</p><h1 className="mt-2 text-2xl font-bold">This page doesn't exist</h1>
        <p className="mt-1 text-muted-foreground">The link may be broken or the page may have moved.</p>
        <Button className="mt-6" variant="accent" asChild><Link to="/">Go to the home page</Link></Button></div>
    </div>
  );
}
