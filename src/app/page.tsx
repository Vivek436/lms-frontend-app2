'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
    ArrowRight, BarChart3, BookOpen, CheckCircle2, CreditCard, GraduationCap, Layers,
    PlayCircle, ShieldCheck, Sparkles, Users,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { buttonClasses } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { homePathForRole } from '@/lib/auth';

const features = [
    {
        icon: Layers,
        title: 'Structured courses',
        text: 'Organise every course into sections, lessons and downloadable resources.',
        color: 'bg-primary-50 text-primary-600',
    },
    {
        icon: PlayCircle,
        title: 'Video lessons',
        text: 'Students watch lessons in a focused player and mark each one complete as they go.',
        color: 'bg-rose-50 text-rose-600',
    },
    {
        icon: BarChart3,
        title: 'Progress tracking',
        text: 'See completion per lesson, per course and per student at a glance.',
        color: 'bg-emerald-50 text-emerald-600',
    },
    {
        icon: CreditCard,
        title: 'Paid enrolments',
        text: 'Sell courses with secure checkout; students are enrolled automatically.',
        color: 'bg-amber-50 text-amber-600',
    },
    {
        icon: Users,
        title: 'Roles that fit',
        text: 'Separate workspaces for admins, instructors and students.',
        color: 'bg-sky-50 text-sky-600',
    },
    {
        icon: ShieldCheck,
        title: 'Secure by default',
        text: 'Every page and API call checks who you are and what you may see.',
        color: 'bg-violet-50 text-violet-600',
    },
];

const steps = [
    { title: 'Create a free account', text: 'Sign up in under a minute, no card needed.' },
    { title: 'Pick a course', text: 'Browse the catalogue and enrol in what you need.' },
    { title: 'Learn at your pace', text: 'Watch lessons, download resources and track progress.' },
];

export default function Home() {
    const { user, isLoading } = useAuth();
    const router = useRouter();

    // Logged-in users go straight to their workspace
    useEffect(() => {
        if (!isLoading && user) router.replace(homePathForRole(user.role));
    }, [user, isLoading, router]);

    if (isLoading || user) {
        return <LoadingSpinner fullScreen message={user ? 'Opening your dashboard...' : 'Loading...'} />;
    }

    return (
        <div className="bg-white">
            {/* ── Hero ── */}
            <section className="relative overflow-hidden">
                <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_70%)]" aria-hidden="true" />
                <div className="absolute -top-40 left-1/2 h-[480px] w-[880px] -translate-x-1/2 rounded-full bg-gradient-to-br from-primary-200/60 via-violet-200/40 to-transparent blur-3xl" aria-hidden="true" />

                <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 pb-20 sm:pt-24 sm:pb-28">
                    <div className="mx-auto max-w-3xl text-center animate-fade-up">
                        <span className="inline-flex items-center gap-2 rounded-full border border-primary-200 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-primary-700 shadow-sm backdrop-blur">
                            <Sparkles className="h-3.5 w-3.5" />
                            The all-in-one learning platform
                        </span>
                        <h1 className="mt-6 text-4xl font-extrabold leading-[1.1] text-slate-900 sm:text-5xl lg:text-6xl">
                            Teach, learn and grow{' '}
                            <span className="whitespace-nowrap bg-gradient-to-r from-primary-600 to-violet-600 bg-clip-text text-transparent">
                                in one place
                            </span>
                        </h1>
                        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600 sm:text-xl">
                            LearnHub helps instructors build engaging courses and helps students learn at their own pace, with progress tracking built in.
                        </p>
                        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
                            <Link href="/register" className={buttonClasses('primary', 'lg', 'w-full sm:w-auto shadow-glow')}>
                                Start learning free
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                            <Link href="/login" className={buttonClasses('outline', 'lg', 'w-full sm:w-auto')}>
                                I already have an account
                            </Link>
                        </div>
                        <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-500">
                            {['Free to sign up', 'Learn on any device', 'Track every lesson'].map((t) => (
                                <li key={t} className="flex items-center gap-1.5">
                                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                                    {t}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Product preview */}
                    <div className="relative mx-auto mt-16 max-w-5xl animate-fade-up [animation-delay:120ms]">
                        <div className="rounded-2xl border border-slate-200 bg-white/70 p-2 shadow-2xl shadow-primary-900/10 backdrop-blur">
                            <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 sm:p-6">
                                <div className="mb-5 flex items-center gap-2">
                                    <span className="h-3 w-3 rounded-full bg-red-300" />
                                    <span className="h-3 w-3 rounded-full bg-amber-300" />
                                    <span className="h-3 w-3 rounded-full bg-emerald-300" />
                                    <span className="ml-3 h-6 flex-1 max-w-xs rounded-md bg-white ring-1 ring-slate-200" />
                                </div>
                                <div className="grid gap-4 sm:grid-cols-3">
                                    {[
                                        { t: 'Web Development', p: 72, c: 'from-primary-500 to-violet-500' },
                                        { t: 'Data Science Basics', p: 45, c: 'from-sky-500 to-cyan-500' },
                                        { t: 'UI/UX Design', p: 100, c: 'from-emerald-500 to-teal-500' },
                                    ].map((c) => (
                                        <div key={c.t} className="rounded-xl bg-white p-3 shadow-soft ring-1 ring-slate-100">
                                            <div className={`flex h-24 items-center justify-center rounded-lg bg-gradient-to-br ${c.c}`}>
                                                <BookOpen className="h-8 w-8 text-white/80" />
                                            </div>
                                            <p className="mt-3 text-sm font-semibold text-slate-800">{c.t}</p>
                                            <div className="mt-2 h-1.5 rounded-full bg-slate-100">
                                                <div className={`h-1.5 rounded-full bg-gradient-to-r ${c.c}`} style={{ width: `${c.p}%` }} />
                                            </div>
                                            <p className="mt-1.5 text-xs text-slate-500">{c.p === 100 ? 'Completed' : `${c.p}% complete`}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Features ── */}
            <section className="border-t border-slate-100 bg-slate-50/60 py-20 sm:py-24">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mx-auto max-w-2xl text-center">
                        <p className="text-sm font-semibold uppercase tracking-wider text-primary-600">Features</p>
                        <h2 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">Everything you need to run online courses</h2>
                        <p className="mt-4 text-lg text-slate-600">From the first lesson to the finished course.</p>
                    </div>
                    <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {features.map((f) => (
                            <div key={f.title} className="group rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-card">
                                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${f.color}`}>
                                    <f.icon className="h-5 w-5" />
                                </div>
                                <h3 className="mt-4 text-lg font-semibold text-slate-900">{f.title}</h3>
                                <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── How it works ── */}
            <section className="py-20 sm:py-24">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mx-auto max-w-2xl text-center">
                        <p className="text-sm font-semibold uppercase tracking-wider text-primary-600">How it works</p>
                        <h2 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">Start learning in three steps</h2>
                    </div>
                    <ol className="mt-14 grid gap-8 md:grid-cols-3">
                        {steps.map((s, i) => (
                            <li key={s.title} className="relative text-center">
                                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-600 text-lg font-bold text-white shadow-glow">
                                    {i + 1}
                                </div>
                                <h3 className="mt-5 text-lg font-semibold text-slate-900">{s.title}</h3>
                                <p className="mt-2 text-slate-600">{s.text}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            {/* ── CTA ── */}
            <section className="px-4 pb-20 sm:px-6 lg:px-8">
                <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl bg-gradient-to-br from-primary-600 via-primary-700 to-violet-700 px-6 py-14 text-center shadow-2xl sm:px-12">
                    <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:20px_20px]" aria-hidden="true" />
                    <div className="relative">
                        <GraduationCap className="mx-auto h-12 w-12 text-white/90" />
                        <h2 className="mt-4 text-3xl font-bold text-white sm:text-4xl">Ready to start learning?</h2>
                        <p className="mx-auto mt-4 max-w-xl text-lg text-primary-100">
                            Create your free account and enrol in your first course today.
                        </p>
                        <Link
                            href="/register"
                            className="mt-8 inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 font-semibold text-primary-700 shadow-lg transition hover:bg-primary-50 active:scale-[0.98]"
                        >
                            Create free account
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                    </div>
                </div>
            </section>

            <footer className="border-t border-slate-100 py-8 text-center text-sm text-slate-500">
                © {new Date().getFullYear()} LearnHub. All rights reserved.
            </footer>
        </div>
    );
}
