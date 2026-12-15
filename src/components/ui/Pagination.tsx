'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Page numbers to show: always first/last, the current page ± 1, with gaps as "…" */
function pageList(page: number, totalPages: number): (number | '…')[] {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const pages = new Set([1, totalPages, page - 1, page, page + 1].filter((p) => p >= 1 && p <= totalPages));
    const sorted = Array.from(pages).sort((a, b) => a - b);
    const out: (number | '…')[] = [];
    sorted.forEach((p, i) => {
        if (i > 0 && p - (sorted[i - 1] as number) > 1) out.push('…');
        out.push(p);
    });
    return out;
}

export function Pagination({
    page,
    totalPages,
    total,
    limit,
    onPageChange,
    onLimitChange,
    limitOptions = [10, 25, 50],
    className,
}: {
    page: number;
    totalPages: number;
    total: number;
    limit: number;
    onPageChange: (page: number) => void;
    onLimitChange?: (limit: number) => void;
    limitOptions?: number[];
    className?: string;
}) {
    if (total === 0) return null;
    const from = (page - 1) * limit + 1;
    const to = Math.min(page * limit, total);
    const btn =
        'flex h-9 min-w-[2.25rem] items-center justify-center rounded-lg px-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40';

    return (
        <div className={cn('flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between', className)}>
            <div className="flex items-center gap-3 text-sm text-slate-500">
                <span className="tabular-nums">
                    {from}–{to} of {total}
                </span>
                {onLimitChange && (
                    <label className="flex items-center gap-2">
                        <span className="sr-only sm:not-sr-only">Rows</span>
                        <select
                            value={limit}
                            onChange={(e) => onLimitChange(Number(e.target.value))}
                            className="h-8 rounded-lg border border-slate-300 bg-white px-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                        >
                            {limitOptions.map((n) => (
                                <option key={n} value={n}>{n}</option>
                            ))}
                        </select>
                    </label>
                )}
            </div>

            {totalPages > 1 && (
                <nav className="flex items-center gap-1" aria-label="Pagination">
                    <button
                        type="button"
                        className={cn(btn, 'text-slate-600 hover:bg-slate-100')}
                        onClick={() => onPageChange(page - 1)}
                        disabled={page <= 1}
                        aria-label="Previous page"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </button>
                    {pageList(page, totalPages).map((p, i) =>
                        p === '…' ? (
                            <span key={`gap-${i}`} className="px-1 text-slate-400">…</span>
                        ) : (
                            <button
                                key={p}
                                type="button"
                                onClick={() => onPageChange(p)}
                                aria-current={p === page ? 'page' : undefined}
                                className={cn(
                                    btn,
                                    'hidden tabular-nums sm:flex',
                                    p === page ? 'bg-primary-600 text-white' : 'text-slate-700 hover:bg-slate-100'
                                )}
                            >
                                {p}
                            </button>
                        )
                    )}
                    <span className="px-2 text-sm tabular-nums text-slate-600 sm:hidden">
                        {page} / {totalPages}
                    </span>
                    <button
                        type="button"
                        className={cn(btn, 'text-slate-600 hover:bg-slate-100')}
                        onClick={() => onPageChange(page + 1)}
                        disabled={page >= totalPages}
                        aria-label="Next page"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </button>
                </nav>
            )}
        </div>
    );
}
