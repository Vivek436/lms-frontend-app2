import { cn } from '@/lib/utils';

interface LoadingSpinnerProps {
    message?: string;
    fullScreen?: boolean;
    className?: string;
}

export function LoadingSpinner({ message = 'Loading...', fullScreen = false, className }: LoadingSpinnerProps) {
    return (
        <div
            role="status"
            aria-live="polite"
            className={cn(
                'flex items-center justify-center',
                fullScreen ? 'min-h-[70vh]' : 'py-16',
                className
            )}
        >
            <div className="flex flex-col items-center gap-4">
                <div className="relative h-11 w-11">
                    <div className="absolute inset-0 rounded-full border-[3px] border-primary-100" />
                    <div className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-primary-600 animate-spin" />
                </div>
                {message && <p className="text-sm font-medium text-slate-500">{message}</p>}
            </div>
        </div>
    );
}

/** Grey placeholder block shown while content loads */
export function Skeleton({ className }: { className?: string }) {
    return (
        <div className={cn('relative overflow-hidden rounded-lg bg-slate-200/70', className)}>
            <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/60 to-transparent" />
        </div>
    );
}
