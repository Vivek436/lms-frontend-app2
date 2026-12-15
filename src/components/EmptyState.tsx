import Link from 'next/link';
import { LucideIcon } from 'lucide-react';
import { Button, buttonClasses } from './ui/Button';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
    icon: LucideIcon;
    title: string;
    description: string;
    actionLabel?: string;
    actionHref?: string;
    onAction?: () => void;
    className?: string;
}

export function EmptyState({
    icon: Icon,
    title,
    description,
    actionLabel,
    actionHref,
    onAction,
    className,
}: EmptyStateProps) {
    return (
        <div className={cn('flex flex-col items-center text-center py-14 px-4', className)}>
            <div className="relative mb-5">
                <div className="absolute inset-0 rounded-2xl bg-primary-200 blur-xl opacity-40" aria-hidden="true" />
                <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-50 to-white ring-1 ring-primary-100">
                    <Icon className="h-8 w-8 text-primary-500" />
                </div>
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-1.5">{title}</h3>
            <p className="text-sm text-slate-500 max-w-sm mb-6">{description}</p>
            {actionLabel &&
                (actionHref ? (
                    <Link href={actionHref} className={buttonClasses('primary')}>
                        {actionLabel}
                    </Link>
                ) : (
                    <Button onClick={onAction}>{actionLabel}</Button>
                ))}
        </div>
    );
}
