'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, Info, Lock, Mail } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { AuthLayout } from '@/components/AuthLayout';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { homePathForRole, safeRedirectPath } from '@/lib/auth';

export default function LoginPage() {
    // useSearchParams needs a Suspense boundary in the App Router
    return (
        <Suspense fallback={<LoadingSpinner fullScreen />}>
            <LoginForm />
        </Suspense>
    );
}

function LoginForm() {
    const { login, user, isLoading: authLoading } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();
    const redirectTo = safeRedirectPath(searchParams.get('redirect'));
    const sessionExpired = searchParams.get('expired') === '1';

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Already logged in → leave the login page
    useEffect(() => {
        if (!authLoading && user && !loading) {
            router.replace(redirectTo || homePathForRole(user.role));
        }
    }, [user, authLoading, loading, redirectTo, router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (loading) return;
        setError('');
        setLoading(true);
        try {
            await login(email, password, redirectTo);
            // Keep the button in its loading state while the next page loads
        } catch (err: any) {
            setError(err.message);
            setLoading(false);
        }
    };

    if (authLoading || (user && !loading)) {
        return <LoadingSpinner fullScreen />;
    }

    return (
        <AuthLayout
            title="Welcome back"
            subtitle="Log in to continue learning."
            footer={
                <>
                    New to LearnHub?{' '}
                    <Link href="/register" className="font-semibold text-primary-600 hover:text-primary-700">
                        Create a free account
                    </Link>
                </>
            }
        >
            {sessionExpired && !error && (
                <div className="mb-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-800">
                    <Info className="mt-0.5 h-4 w-4 shrink-0" />
                    Your session has expired. Please log in again.
                </div>
            )}

            {error && (
                <div role="alert" className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700 animate-fade-in">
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

                <div>
                    <Input
                        label="Password"
                        type="password"
                        name="password"
                        autoComplete="current-password"
                        required
                        leftIcon={<Lock />}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                    />
                    <div className="mt-2 text-right">
                        <Link href="/forgot-password" className="text-sm font-medium text-primary-600 hover:text-primary-700">
                            Forgot password?
                        </Link>
                    </div>
                </div>

                <Button type="submit" size="lg" fullWidth isLoading={loading}>
                    {loading ? 'Logging in...' : 'Log in'}
                </Button>
            </form>
        </AuthLayout>
    );
}
