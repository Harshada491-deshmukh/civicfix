import { AlertCircle, Inbox } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Skeleton } from './ui/skeleton';

export const PageHeader = ({ title, description, children }) => (
  <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
    <div>
      <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
      {description && <p className="mt-1 max-w-2xl text-muted-foreground">{description}</p>}
    </div>
    {children && <div className="flex flex-wrap gap-2">{children}</div>}
  </div>
);

export const StatCard = ({ icon: Icon, label, value, hint, tone = 'text-accent bg-teal-50', loading }) => (
  <Card className="p-5">
    <div className="flex items-center justify-between">
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <span className={`grid h-9 w-9 place-items-center rounded-md ${tone}`}><Icon className="h-[18px] w-[18px]" /></span>
    </div>
    {loading ? <Skeleton className="mt-3 h-8 w-20" /> : <p className="mt-2 font-display text-3xl font-bold tabular-nums text-navy-900">{value}</p>}
    {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
  </Card>
);

export const EmptyState = ({ title, description, action }) => (
  <div className="flex flex-col items-center rounded-lg border border-dashed bg-white px-6 py-14 text-center">
    <span className="grid h-12 w-12 place-items-center rounded-full bg-secondary text-navy-600"><Inbox className="h-6 w-6" /></span>
    <h3 className="mt-4 text-base font-semibold">{title}</h3>
    {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const ErrorState = ({ message, onRetry }) => (
  <div className="flex flex-col items-center rounded-lg border border-red-200 bg-red-50 px-6 py-10 text-center">
    <AlertCircle className="h-8 w-8 text-red-600" />
    <p className="mt-3 font-medium text-red-900">We couldn't load this</p>
    <p className="mt-1 text-sm text-red-800">{message}</p>
    {onRetry && <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>Try again</Button>}
  </div>
);
