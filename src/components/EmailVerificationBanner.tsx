'use client';

import { useState } from 'react';
import { MailWarning, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/contexts/AuthContext';
import { authApi } from '@/lib/api';
import { getErrorMessage } from '@/lib/auth';

const DISMISS_KEY = 'emailBannerDismissed';

/** Gentle reminder for new accounts; never blocks using the app. */
export function EmailVerificationBanner() {
    const { user } = useAuth();
    const [sending, setSending] = useState(false);
    const [dismissed, setDismissed] = useState(
        () => typeof window !== 'undefined' && sessionStorage.getItem(DISMISS_KEY) === '1'
    );

    if (!user?.emailVerificationPending || user.emailVerifiedAt || dismissed) return null;

    const resend = async () => {
        setSending(true);
        try {
            await authApi.resendVerification();
            toast.success(`Verification email sent to ${user.email}`);
        } catch (err) {
            toast.error(getErrorMessage(err));
        } finally {
            setSending(false);
        }
    };

    const dismiss = () => {
        sessionStorage.setItem(DISMISS_KEY, '1');
        setDismissed(true);
    };

    return (
        <div className="border-b border-amber-200 bg-amber-50">
            <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5 text-sm text-amber-900 sm:px-6 lg:px-8">
                <MailWarning className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                <p className="flex-1">
                    Please verify your email address. We sent a link to <span className="font-semibold break-all">{user.email}</span>.
                </p>
                <button
                    type="button"
                    onClick={resend}
                    disabled={sending}
                    className="shrink-0 font-semibold text-amber-900 underline underline-offset-2 hover:text-amber-700 disabled:opacity-60"
                >
                    {sending ? 'Sending…' : 'Resend'}
                </button>
                <button
                    type="button"
                    onClick={dismiss}
                    aria-label="Dismiss"
                    className="shrink-0 rounded-md p-1 text-amber-700 hover:bg-amber-100"
                >
                    <X className="h-4 w-4" />
                </button>
            </div>
        </div>
    );
}
