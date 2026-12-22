import * as React from 'react';
import { cn } from '@/lib/utils';

const field = 'flex w-full rounded-md border border-input bg-white px-3.5 text-sm text-navy-900 shadow-sm transition-colors placeholder:text-slate-400 focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-60';

export const Input = React.forwardRef(({ className, ...p }, ref) => <input ref={ref} className={cn(field, 'h-10', className)} {...p} />);
export const Textarea = React.forwardRef(({ className, ...p }, ref) => <textarea ref={ref} className={cn(field, 'min-h-[110px] py-2.5', className)} {...p} />);
export const Select = React.forwardRef(({ className, children, ...p }, ref) => (
  <select ref={ref} className={cn(field, 'h-10 appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2716%27 height=%2716%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%2364748b%27 stroke-width=%272%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27m6 9 6 6 6-6%27/%3E%3C/svg%3E")] bg-[length:16px] bg-[right_0.75rem_center] bg-no-repeat pr-9', className)} {...p}>{children}</select>
));
export const Label = ({ className, ...p }) => <label className={cn('mb-1.5 block text-[13px] font-medium text-navy-800', className)} {...p} />;
Input.displayName = 'Input'; Textarea.displayName = 'Textarea'; Select.displayName = 'Select';
