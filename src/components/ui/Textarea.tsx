import React, { forwardRef, useId } from 'react';
import { cn } from '@/lib/utils';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    error?: string;
    hint?: string;
}


export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
    ({ label, error, hint, className, id, maxLength, value, ...props }, ref) => {
        const autoId = useId();
        const textareaId = id || autoId;
        const length = typeof value === 'string' ? value.length : undefined;

        return (
            <div className="w-full">
                {label && (
                    <label htmlFor={textareaId} className="block text-sm font-medium text-slate-700 mb-1.5">
                        {label}
                        {props.required && <span className="text-red-500 ml-0.5">*</span>}
                    </label>
                )}
                <textarea
                    ref={ref}
                    id={textareaId}
                    value={value}
                    maxLength={maxLength}
                    aria-invalid={!!error || undefined}
                    className={cn(
                        'w-full min-h-[96px] px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 shadow-sm resize-y',
                        'transition focus:outline-none focus:ring-4 focus:ring-primary-500/15 focus:border-primary-500',
                        'disabled:bg-slate-50 disabled:text-slate-500',
                        error && 'border-red-400 focus:border-red-500 focus:ring-red-500/15',
                        className
                    )}
                    {...props}
                />
                <div className="flex justify-between gap-2">
                    {error ? (
                        <p className="mt-1.5 text-sm text-red-600">{error}</p>
                    ) : hint ? (
                        <p className="mt-1.5 text-xs text-slate-500">{hint}</p>
                    ) : <span />}
                    {maxLength && length !== undefined && (
                        <p className="mt-1.5 text-xs text-slate-400 tabular-nums">{length}/{maxLength}</p>
                    )}
                </div>
            </div>
        );
    }
);

Textarea.displayName = 'Textarea';
