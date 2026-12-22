import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const variants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all duration-150 active:scale-[.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground shadow-sm hover:bg-navy-800',
        accent: 'bg-accent text-accent-foreground shadow-sm hover:bg-teal-700',
        outline: 'border bg-white text-navy-900 shadow-sm hover:bg-secondary',
        ghost: 'text-navy-800 hover:bg-secondary',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-red-700',
        link: 'text-accent underline-offset-4 hover:underline px-0 h-auto',
      },
      size: { default: 'h-10 px-4', sm: 'h-8 px-3 text-[13px]', lg: 'h-12 px-6 text-[15px]', icon: 'h-9 w-9' },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  }
);

export const Button = React.forwardRef(({ className, variant, size, asChild, loading, children, disabled, ...props }, ref) => {
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp ref={ref} className={cn(variants({ variant, size }), className)} disabled={disabled || loading} {...props}>
      {asChild ? children : <>{loading && <Loader2 className="animate-spin" />}{children}</>}
    </Comp>
  );
});
Button.displayName = 'Button';
