import * as D from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

export const Dialog = D.Root;
export const DialogTrigger = D.Trigger;
export const DialogClose = D.Close;
export const DialogTitle = ({ className, ...p }) => <D.Title className={cn('font-display text-lg font-semibold text-navy-900', className)} {...p} />;
export const DialogDescription = ({ className, ...p }) => <D.Description className={cn('mt-1 text-sm text-muted-foreground', className)} {...p} />;
export const DialogContent = ({ className, children, ...p }) => (
  <D.Portal>
    <D.Overlay className="fixed inset-0 z-[1500] bg-navy-950/50 backdrop-blur-[2px] animate-fade-in" />
    <D.Content className={cn('fixed left-1/2 top-1/2 z-[1600] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 animate-pop-in rounded-lg border bg-white p-6 shadow-lift', className)} {...p}>
      {children}
      <D.Close className="absolute right-4 top-4 rounded-sm text-muted-foreground transition-colors hover:text-navy-900" aria-label="Close"><X className="h-4 w-4" /></D.Close>
    </D.Content>
  </D.Portal>
);
