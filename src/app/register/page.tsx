'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, Check, GraduationCap, Lock, Mail, Phone, User } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { AuthLayout } from '@/components/AuthLayout';
import { cn } from '@/lib/utils';

type FormState = {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
};

type Errors = Partial<Record<keyof FormState, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9\s-]{7,15}$/;

function validate(f: FormState): Errors {
    const e: Errors = {};
    if (!f.firstName.trim()) e.firstName = 'First name is required';
    if (!f.lastName.trim()) e.lastName = 'Last name is required';
    if (!f.email.trim()) e.email = 'Email is required';
    else if (!EMAIL_RE.test(f.email.trim())) e.email = 'Enter a valid email address';
    if (f.phone.trim() && !PHONE_RE.test(f.phone.trim())) e.phone = 'Enter a valid phone number';
    if (f.password.length < 6) e.password = 'Password must be at least 6 characters';
    if (!f.confirmPassword) e.confirmPassword = 'Please confirm your password';
    else if (f.password !== f.confirmPassword) e.confirmPassword = 'Passwords do not match';
    return e;
}

/** 0–4 score from simple rules; only a hint, the backend enforces the minimum. */
function passwordStrength(pw: string) {
    let score = 0;
    if (pw.length >= 6) score++;
    if (pw.length >= 10) score++;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
    if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score++;
    const labels = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];
    const colors = ['bg-red-400', 'bg-red-400', 'bg-amber-400', 'bg-emerald-400', 'bg-emerald-500'];
    return { score, label: labels[score], color: colors[score] };
}

export default function RegisterPage() {
    const { register } = useAuth();
    const [form, setForm] = useState<FormState>({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
    });
    const [touched, setTouched] = useState<Partial<Record<keyof FormState, boolean>>>({});
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const errors = useMemo(() => validate(form), [form]);
    const strength = passwordStrength(form.password);
    // Only show a field's error once the user has left it or tried to submit
    const errorFor = (k: keyof FormState) => (touched[k] || submitted ? errors[k] : undefined);

    const field = (k: keyof FormState) => ({
        name: k,
        value: form[k],
        onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value })),
        onBlur: () => setTouched((t) => ({ ...t, [k]: true })),
        error: errorFor(k),
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (loading) return;
        setSubmitted(true);
        setError('');
        if (Object.keys(errors).length > 0) return;

        setLoading(true);
        try {
            const { confirmPassword, ...data } = form;
            await register({
                ...data,
                firstName: data.firstName.trim(),
                lastName: data.lastName.trim(),
                phone: data.phone.trim(),
            });
        } catch (err: any) {
            setError(err.message);
            setLoading(false);
        }
    };

    return (
        <AuthLayout
            title="Create your account"
            subtitle="Start learning in less than a minute."
            footer={
                <>
                    Already have an account?{' '}
                    <Link href="/login" className="font-semibold text-primary-600 hover:text-primary-700">
                        Log in
                    </Link>
                </>
            }
        >
            {error && (
                <div role="alert" className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700 animate-fade-in">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                        {error}
                        {/already registered/i.test(error) && (
                            <>
                                {' '}
                                <Link href="/login" className="font-semibold underline">Log in instead?</Link>
                            </>
                        )}
                    </span>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input label="First name" autoComplete="given-name" autoFocus required leftIcon={<User />} placeholder="John" {...field('firstName')} />
                    <Input label="Last name" autoComplete="family-name" required placeholder="Doe" {...field('lastName')} />
                </div>

                <Input label="Email address" type="email" autoComplete="email" required leftIcon={<Mail />} placeholder="you@example.com" {...field('email')} />

                <Input
                    label="Phone"
                    type="tel"
                    autoComplete="tel"
                    leftIcon={<Phone />}
                    placeholder="+91 98765 43210"
                    hint="Optional"
                    {...field('phone')}
                />

                <div>
                    <Input
                        label="Password"
                        type="password"
                        autoComplete="new-password"
                        required
                        leftIcon={<Lock />}
                        placeholder="At least 6 characters"
                        {...field('password')}
                    />
                    {form.password && (
                        <div className="mt-2 flex items-center gap-3" aria-live="polite">
                            <div className="flex flex-1 gap-1">
                                {[1, 2, 3, 4].map((i) => (
                                    <span key={i} className={cn('h-1.5 flex-1 rounded-full transition-colors', i <= strength.score ? strength.color : 'bg-slate-200')} />
                                ))}
                            </div>
                            <span className="w-16 text-right text-xs font-medium text-slate-500">{strength.label}</span>
                        </div>
                    )}
                </div>

                <Input
                    label="Confirm password"
                    type="password"
                    autoComplete="new-password"
                    required
                    leftIcon={<Lock />}
                    placeholder="Re-enter your password"
                    rightElement={
                        form.confirmPassword && form.confirmPassword === form.password ? (
                            <Check className="h-4 w-4 text-emerald-500" />
                        ) : undefined
                    }
                    {...field('confirmPassword')}
                />

                <div className="flex items-center gap-3 rounded-xl border border-primary-100 bg-primary-50/60 p-3.5">
                    <GraduationCap className="h-5 w-5 shrink-0 text-primary-600" />
                    <p className="text-sm text-slate-600">
                        You&apos;re signing up as a <span className="font-semibold text-slate-800">student</span>. Instructor accounts are created by an admin.
                    </p>
                </div>

                <Button type="submit" size="lg" fullWidth isLoading={loading}>
                    {loading ? 'Creating account...' : 'Create account'}
                </Button>
            </form>
        </AuthLayout>
    );
}
