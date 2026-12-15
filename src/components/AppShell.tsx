'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { GraduationCap } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { EmailVerificationBanner } from '@/components/EmailVerificationBanner';

/** Pages that draw their own full-width layout (no container, no footer) */
const AUTH_PAGES = ['/login', '/register', '/forgot-password', '/reset-password', '/verify-email'];
const FULL_BLEED = ['/', ...AUTH_PAGES];
/** Pages that hide the top navbar entirely */
const NO_NAV = AUTH_PAGES;

export function AppShell({ children }: { children: React.ReactNode }) {
    const pathname = usePathname() || '/';
    const fullBleed = FULL_BLEED.includes(pathname);
    const hideNav = NO_NAV.includes(pathname);

    return (
        <div className="min-h-screen flex flex-col bg-slate-50">
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow-lg focus:text-primary-700"
            >
                Skip to content
            </a>
            {!hideNav && <Navbar />}
            {!hideNav && <EmailVerificationBanner />}
            <main
                id="main-content"
                className={
                    fullBleed
                        ? 'flex-1'
                        : 'flex-1 w-full mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 animate-fade-up'
                }
            >
                {children}
            </main>
            {!hideNav && <Footer />}
        </div>
    );
}

function Footer() {
    return (
        <footer className="border-t border-slate-200 bg-white">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-slate-500">
                <Link href="/" className="flex items-center gap-2 font-semibold text-slate-700 hover:text-primary-700 transition-colors">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-600 text-white">
                        <GraduationCap className="h-4 w-4" />
                    </span>
                    LearnHub
                </Link>
                <p>© {new Date().getFullYear()} LearnHub. Learn anything, at your own pace.</p>
            </div>
        </footer>
    );
}
