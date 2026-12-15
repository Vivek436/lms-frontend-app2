'use client';

import { InputHTMLAttributes, ReactNode, forwardRef, useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    hint?: string;
    /** Icon shown inside the field on the left */
    leftIcon?: ReactNode;
    /** Element shown inside the field on the right */
    rightElement?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
    ({ className, label, error, hint, leftIcon, rightElement, id, type, required, ...props }, ref) => {
        const autoId = useId();
        const inputId = id || autoId;
        const [showPassword, setShowPassword] = useState(false);
        const isPassword = type === 'password';
        const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;

        return (
            <div className="w-full">
                {label && (
                    <label htmlFor={inputId} className="block text-sm font-medium text-slate-700 mb-1.5">
                        {label}
                        {required && <span className="text-red-500 ml-0.5">*</span>}
                    </label>
                )}
                <div className="relative">
                    {leftIcon && (
                        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 [&>svg]:h-[18px] [&>svg]:w-[18px]">
                            {leftIcon}
                        </span>
                    )}
                    <input
                        ref={ref}
                        id={inputId}
                        type={isPassword && showPassword ? 'text' : type}
                        required={required}
                        aria-invalid={!!error || undefined}
                        aria-describedby={describedBy}
                        className={cn(
                            'w-full h-11 px-3.5 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 shadow-sm',
                            'transition focus:outline-none focus:ring-4 focus:ring-primary-500/15 focus:border-primary-500',
                            'disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed',
                            !!leftIcon && 'pl-10',
                            (isPassword || !!rightElement) && 'pr-11',
                            error && 'border-red-400 focus:border-red-500 focus:ring-red-500/15',
                            className
                        )}
                        {...props}
                    />
                    {isPassword ? (
                        <button
                            type="button"
                            onClick={() => setShowPassword((s) => !s)}
                            className="absolute right-1.5 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
                            style={{ minHeight: 0 }}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            tabIndex={-1}
                        >
                            {showPassword ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
                        </button>
                    ) : (
                        rightElement && (
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">{rightElement}</span>
                        )
                    )}
                </div>
                {error ? (
                    <p id={`${inputId}-error`} className="mt-1.5 text-sm text-red-600">{error}</p>
                ) : hint ? (
                    <p id={`${inputId}-hint`} className="mt-1.5 text-xs text-slate-500">{hint}</p>
                ) : null}
            </div>
        );
    }
);

Input.displayName = 'Input';
