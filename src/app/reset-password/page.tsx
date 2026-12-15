'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AlertCircle, CheckCircle2, Lock } from 'lucide-react';
import { AuthLayout } from '@/components/AuthLayout';
import { Button, buttonClasses } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { authApi } from '@/lib/api';
import { getErrorMessage } from '@/lib/auth';

export default function ResetPasswordPage() {
    return (
        <Suspense fallback={<LoadingSpinner fullScreen />}>
            <ResetPasswordForm />
        </Suspense>
    );
}

function ResetPasswordForm() {
    const token = useSearchParams().get('token') || '';
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [loading, setLoading] = useState(false);
    const [done, setDone] = useState(false);
    const [error, setError] = useState('');

    const tooShort = password.length > 0 && password.length < 6;
    const mismatch = confirm.length > 0 && confirm !== password;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (loading || password.length < 6 || password !== confirm) return;
        setError('');
        setLoading(true);
        try {
            await authApi.resetPassword(token, password);
            setDone(true);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    if (!token) {
        return (
            <AuthLayout title="Link missing" subtitle="This page needs the link from your reset email.">
                <Link href="/forgot-password" className={buttonClasses('primary', 'lg', 'w-full')}>
                    Request a new link
                </Link>
            </AuthLayout>
        );
    }

    if (done) {
        return (
            <AuthLayout title="Password updated" subtitle="You can now log in with your new password.">
                <div className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                    For your security, you have been signed out on other devices.
                </div>
                <Link href="/login" className={buttonClasses('primary', 'lg', 'w-full')}>
                    Go to log in
                </Link>
            </AuthLayout>
        );
    }

    return (
        <AuthLayout
            title="Set a new password"
            subtitle="Choose a password you haven't used here before."
            footer={
                <Link href="/login" className="font-semibold text-primary-600 hover:text-primary-700">
                    Back to log in
                </Link>
            }
        >
            {error && (
                <div role="alert" className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                        {error}{' '}
                        <Link href="/forgot-password" className="font-semibold underline">Request a new link</Link>
                    </span>
                </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-5">
                <Input
                    label="New password"
                    type="password"
                    autoComplete="new-password"
                    autoFocus
                    required
                    leftIcon={<Lock />}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    error={tooShort ? 'Use at least 6 characters' : undefined}
                    hint={!tooShort ? 'At least 6 characters' : undefined}
                />
                <Input
                    label="Confirm new password"
                    type="password"
                    autoComplete="new-password"
                    required
                    leftIcon={<Lock />}
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    error={mismatch ? 'Passwords do not match' : undefined}
                />
                <Button
                    type="submit"
                    size="lg"
                    fullWidth
                    isLoading={loading}
                    disabled={password.length < 6 || password !== confirm}
                >
                    Update password
                </Button>
            </form>
        </AuthLayout>
    );
}
