'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AlertCircle, ArrowLeft, Mail, MailCheck } from 'lucide-react';
import { AuthLayout } from '@/components/AuthLayout';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { authApi } from '@/lib/api';
import { getErrorMessage } from '@/lib/auth';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [sentTo, setSentTo] = useState<string | null>(null);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (loading) return;
        setError('');
        setLoading(true);
        try {
            await authApi.forgotPassword(email.trim());
            setSentTo(email.trim());
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    const backToLogin = (
        <Link href="/login" className="inline-flex items-center gap-1.5 font-semibold text-primary-600 hover:text-primary-700">
            <ArrowLeft className="h-4 w-4" /> Back to log in
        </Link>
    );

    if (sentTo) {
        return (
            <AuthLayout title="Check your email" subtitle="We've sent you a link to reset your password." footer={backToLogin}>
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900">
                    <MailCheck className="mb-3 h-6 w-6 text-emerald-600" />
                    <p>
                        If an account exists for <span className="font-semibold break-all">{sentTo}</span>, a reset link is on its way.
                        The link is valid for 1 hour.
                    </p>
                    <p className="mt-3 text-emerald-800">Can&apos;t find it? Check your spam folder.</p>
                </div>
                <Button variant="outline" fullWidth className="mt-5" onClick={() => setSentTo(null)}>
                    Use a different email
                </Button>
            </AuthLayout>
        );
    }

    return (
        <AuthLayout
            title="Forgot your password?"
            subtitle="Enter your account email and we'll send you a link to set a new one."
            footer={backToLogin}
        >
            {error && (
                <div role="alert" className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    {error}
                </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-5">
                <Input
                    label="Email address"
                    type="email"
                    name="email"
                    autoComplete="email"
                    autoFocus
                    required
                    leftIcon={<Mail />}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                />
                <Button type="submit" size="lg" fullWidth isLoading={loading}>
                    Send reset link
                </Button>
            </form>
        </AuthLayout>
    );
}
