'use client';

import { useState } from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

const LABELS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

/** Read-only stars, e.g. ★★★★☆ 4.2 (18) */
export function StarDisplay({
    rating,
    count,
    size = 'sm',
    showValue = true,
    className,
}: {
    rating: number;
    count?: number;
    size?: 'sm' | 'md';
    showValue?: boolean;
    className?: string;
}) {
    const px = size === 'md' ? 'h-5 w-5' : 'h-4 w-4';
    const rounded = Math.round(rating * 2) / 2;
    return (
        <span className={cn('inline-flex items-center gap-1', className)}>
            <span className="inline-flex" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((i) => (
                    <span key={i} className={cn('relative', px)}>
                        <Star className={cn(px, 'text-slate-300')} />
                        {rounded >= i - 0.5 && (
                            <span className="absolute inset-0 overflow-hidden" style={{ width: rounded >= i ? '100%' : '50%' }}>
                                <Star className={cn(px, 'fill-amber-400 text-amber-400')} />
                            </span>
                        )}
                    </span>
                ))}
            </span>
            {showValue && <span className="text-sm font-semibold text-slate-800 tabular-nums">{rating.toFixed(1)}</span>}
            {count !== undefined && <span className="text-sm text-slate-500 tabular-nums">({count})</span>}
            <span className="sr-only">{`Rated ${rating.toFixed(1)} out of 5${count !== undefined ? ` from ${count} reviews` : ''}`}</span>
        </span>
    );
}

/** Accessible 1–5 star picker (radio group, works with arrow keys). */
export function StarInput({
    value,
    onChange,
    disabled,
}: {
    value: number;
    onChange: (v: number) => void;
    disabled?: boolean;
}) {
    const [hover, setHover] = useState(0);
    const shown = hover || value;
    return (
        <div className="flex items-center gap-3">
            <div role="radiogroup" aria-label="Your rating" className="flex" onMouseLeave={() => setHover(0)}>
                {[1, 2, 3, 4, 5].map((i) => (
                    <button
                        key={i}
                        type="button"
                        role="radio"
                        aria-checked={value === i}
                        aria-label={`${i} star${i > 1 ? 's' : ''} – ${LABELS[i]}`}
                        tabIndex={value === i || (!value && i === 1) ? 0 : -1}
                        disabled={disabled}
                        onMouseEnter={() => setHover(i)}
                        onClick={() => onChange(i)}
                        onKeyDown={(e) => {
                            if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                                e.preventDefault();
                                onChange(Math.min(5, (value || 0) + 1));
                            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                                e.preventDefault();
                                onChange(Math.max(1, (value || 2) - 1));
                            }
                        }}
                        className="rounded p-0.5 transition-transform hover:scale-110 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <Star className={cn('h-7 w-7', i <= shown ? 'fill-amber-400 text-amber-400' : 'text-slate-300')} />
                    </button>
                ))}
            </div>
            <span className="min-w-[5rem] text-sm font-medium text-slate-600">{LABELS[shown]}</span>
        </div>
    );
}
