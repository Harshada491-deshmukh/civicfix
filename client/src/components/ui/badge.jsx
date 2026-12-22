import { cn, STATUS_META } from '@/lib/utils';

export const Badge = ({ className, ...p }) => (
  <span className={cn('inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-navy-800', className)} {...p} />
);

export const StatusBadge = ({ status, className }) => {
  const m = STATUS_META[status] || STATUS_META.Pending;
  return (
    <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset', m.soft, className)}>
      <span className={cn('h-1.5 w-1.5 rounded-full', m.dot)} />{status}
    </span>
  );
};
