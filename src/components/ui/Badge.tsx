import { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type BadgeVariant = 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'purple';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
    variant?: BadgeVariant;
    /** Shows a small coloured dot before the text */
    dot?: boolean;
}

const variants: Record<BadgeVariant, string> = {
    default: 'bg-slate-100 text-slate-700 ring-slate-500/10',
    primary: 'bg-primary-50 text-primary-700 ring-primary-600/15',
    success: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15',
    warning: 'bg-amber-50 text-amber-800 ring-amber-600/20',
    danger: 'bg-red-50 text-red-700 ring-red-600/15',
    info: 'bg-sky-50 text-sky-700 ring-sky-600/15',
    purple: 'bg-violet-50 text-violet-700 ring-violet-600/15',
};

const dots: Record<BadgeVariant, string> = {
    default: 'bg-slate-400',
    primary: 'bg-primary-500',
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    danger: 'bg-red-500',
    info: 'bg-sky-500',
    purple: 'bg-violet-500',
};

export function Badge({ className, variant = 'default', dot, children, ...props }: BadgeProps) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ring-1 ring-inset capitalize',
                variants[variant],
                className
            )}
            {...props}
        >
            {dot && <span className={cn('h-1.5 w-1.5 rounded-full', dots[variant])} aria-hidden="true" />}
            {children}
        </span>
    );
}
