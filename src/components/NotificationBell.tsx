'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Award, Bell, BellOff, CheckCheck, CreditCard, Star, UserPlus } from 'lucide-react';
import {
    useGetNotificationsQuery,
    useGetUnreadCountQuery,
    useMarkAllNotificationsReadMutation,
    useMarkNotificationReadMutation,
    type AppNotification,
} from '@/store/api/notificationsApi';
import { cn } from '@/lib/utils';

const POLL_MS = 60_000;

const ICONS: Record<string, { icon: typeof Bell; tone: string }> = {
    payment_success: { icon: CreditCard, tone: 'bg-emerald-50 text-emerald-600' },
    new_enrollment: { icon: UserPlus, tone: 'bg-primary-50 text-primary-600' },
    enrollment_confirmed: { icon: CheckCheck, tone: 'bg-primary-50 text-primary-600' },
    course_completed: { icon: Award, tone: 'bg-amber-50 text-amber-600' },
    new_review: { icon: Star, tone: 'bg-amber-50 text-amber-600' },
};

function timeAgo(date: string) {
    const s = Math.max(0, (Date.now() - new Date(date).getTime()) / 1000);
    if (s < 60) return 'just now';
    const m = Math.floor(s / 60);
    if (m < 60) return `${m} min ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h} h ago`;
    const d = Math.floor(h / 24);
    if (d < 7) return `${d} d ago`;
    return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

/** Bell with unread badge; checks for new notifications every minute while the tab is open. */
export function NotificationBell() {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    const { data: unread = 0 } = useGetUnreadCountQuery(undefined, {
        pollingInterval: POLL_MS,
        skipPollingIfUnfocused: true,
        refetchOnFocus: true,
    });
    const { data: items = [], isFetching, isError } = useGetNotificationsQuery(20, { skip: !open });
    const [markRead] = useMarkNotificationReadMutation();
    const [markAllRead, { isLoading: markingAll }] = useMarkAllNotificationsReadMutation();

    useEffect(() => {
        if (!open) return;
        const onClick = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
        document.addEventListener('mousedown', onClick);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('mousedown', onClick);
            document.removeEventListener('keydown', onKey);
        };
    }, [open]);

    const openItem = (n: AppNotification) => {
        if (!n.read) markRead(n._id);
        setOpen(false);
        if (n.link && n.link.startsWith('/')) router.push(n.link);
    };

    const badge = unread > 9 ? '9+' : String(unread);

    return (
        <div className="relative" ref={ref}>
            <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
                aria-expanded={open}
                aria-haspopup="dialog"
                className="relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-slate-100"
            >
                <Bell className="h-5 w-5" />
                {unread > 0 && (
                    <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white">
                        {badge}
                    </span>
                )}
            </button>

            {open && (
                <div
                    role="dialog"
                    aria-label="Notifications"
                    className="fixed inset-x-2 top-16 z-50 mt-1 rounded-xl border border-slate-200 bg-white shadow-card animate-slide-down sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96"
                >
                    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                        <p className="font-semibold text-slate-900">Notifications</p>
                        {unread > 0 && (
                            <button
                                type="button"
                                onClick={() => markAllRead()}
                                disabled={markingAll}
                                className="text-sm font-medium text-primary-600 hover:text-primary-700 disabled:opacity-60"
                            >
                                Mark all as read
                            </button>
                        )}
                    </div>

                    <div className="max-h-[60vh] overflow-y-auto">
                        {isFetching && items.length === 0 ? (
                            <div className="space-y-3 p-4">
                                {[0, 1, 2].map((i) => (
                                    <div key={i} className="h-12 animate-pulse rounded-lg bg-slate-100" />
                                ))}
                            </div>
                        ) : isError ? (
                            <p className="p-6 text-center text-sm text-slate-500">Couldn&apos;t load notifications.</p>
                        ) : items.length === 0 ? (
                            <div className="flex flex-col items-center gap-2 p-8 text-center">
                                <BellOff className="h-8 w-8 text-slate-300" />
                                <p className="text-sm text-slate-500">You&apos;re all caught up.</p>
                            </div>
                        ) : (
                            <ul className="divide-y divide-slate-100">
                                {items.map((n) => {
                                    const meta = ICONS[n.type] || { icon: Bell, tone: 'bg-slate-100 text-slate-500' };
                                    const Icon = meta.icon;
                                    return (
                                        <li key={n._id}>
                                            <button
                                                type="button"
                                                onClick={() => openItem(n)}
                                                className={cn(
                                                    'flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50',
                                                    !n.read && 'bg-primary-50/40'
                                                )}
                                            >
                                                <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-full', meta.tone)}>
                                                    <Icon className="h-4 w-4" />
                                                </span>
                                                <span className="min-w-0 flex-1">
                                                    <span className="flex items-start justify-between gap-2">
                                                        <span className={cn('text-sm text-slate-900', !n.read && 'font-semibold')}>{n.title}</span>
                                                        {!n.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary-600" aria-label="Unread" />}
                                                    </span>
                                                    <span className="mt-0.5 block text-sm text-slate-600 line-clamp-2">{n.message}</span>
                                                    <span className="mt-1 block text-xs text-slate-400">{timeAgo(n.createdAt)}</span>
                                                </span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
