'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { AuthLayout } from '@/components/AuthLayout';
import { buttonClasses } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { authApi } from '@/lib/api';
import { getErrorMessage, homePathForRole } from '@/lib/auth';
import { useAuth } from '@/contexts/AuthContext';

export default function VerifyEmailPage() {
    return (
        <Suspense fallback={<LoadingSpinner fullScreen />}>
            <VerifyEmail />
        </Suspense>
    );
}

function VerifyEmail() {
    const token = useSearchParams().get('token') || '';
    const { user, updateUser } = useAuth();
    const [state, setState] = useState<'loading' | 'ok' | 'error'>(token ? 'loading' : 'error');
    const [error, setError] = useState(token ? '' : 'This page needs the link from your verification email.');
    const started = useRef(false);

    useEffect(() => {
        // Tokens are single-use: guard against React running the effect twice.
        if (!token || started.current) return;
        started.current = true;
        authApi
            .verifyEmail(token)
            .then(() => setState('ok'))
            .catch((err) => {
                setError(getErrorMessage(err));
                setState('error');
            });
    }, [token]);

    useEffect(() => {
        if (state === 'ok' && user?.emailVerificationPending) {
            updateUser({ emailVerificationPending: false, emailVerifiedAt: new Date().toISOString() } as any);
        }
    }, [state, user, updateUser]);

    const next = user ? homePathForRole(user.role) : '/login';
    const nextLabel = user ? 'Go to dashboard' : 'Log in';

    if (state === 'loading') {
        return (
            <AuthLayout title="Verifying your email" subtitle="This only takes a moment.">
                <div className="flex items-center gap-3 text-slate-600">
                    <Loader2 className="h-5 w-5 animate-spin text-primary-600" /> Checking your link…
                </div>
            </AuthLayout>
        );
    }

    if (state === 'ok') {
        return (
            <AuthLayout title="Email verified" subtitle="Thanks for confirming your email address.">
                <div className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                    Your account is fully set up.
                </div>
                <Link href={next} className={buttonClasses('primary', 'lg', 'w-full')}>{nextLabel}</Link>
            </AuthLayout>
        );
    }

    return (
        <AuthLayout title="We couldn't verify your email" subtitle="The link may have expired or already been used.">
            <div role="alert" className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                {error}
            </div>
            <p className="mb-6 text-sm text-slate-600">
                {user
                    ? 'You can send a new link from the banner at the top of your dashboard.'
                    : 'Log in and use the banner at the top of your dashboard to send a new link.'}
            </p>
            <Link href={next} className={buttonClasses('primary', 'lg', 'w-full')}>{nextLabel}</Link>
        </AuthLayout>
    );
}
