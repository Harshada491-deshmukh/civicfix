import { cn } from '@/lib/utils';
export const Skeleton = ({ className }) => (
  <div className={cn('relative overflow-hidden rounded-md bg-slate-200/70 before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_1.4s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/60 before:to-transparent', className)} />
);
