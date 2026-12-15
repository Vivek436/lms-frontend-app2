'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Award, BookOpen, Clock, Compass, Play, RotateCcw, Search, TrendingUp, X } from 'lucide-react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useAuth } from '@/contexts/AuthContext';
import { useGetEnrollmentsByStudentQuery } from '@/store/api';
import { buttonClasses } from '@/components/ui/Button';
import { Skeleton } from '@/components/LoadingSpinner';
import { EmptyState } from '@/components/EmptyState';
import { getErrorMessage } from '@/lib/auth';
import { cn } from '@/lib/utils';

type Filter = 'all' | 'active' | 'completed';

export default function LearnPage() {
    return (
        <ProtectedRoute allowedRoles={['student']}>
            <LearnPageContent />
        </ProtectedRoute>
    );
}

function greeting() {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
}

function LearnPageContent() {
    const { user } = useAuth();
    const [filter, setFilter] = useState<Filter>('all');
    const [query, setQuery] = useState('');

    const { data: enrollmentsData, isLoading, isError, error, refetch } = useGetEnrollmentsByStudentQuery(user?._id || '', {
        skip: !user?._id,
        refetchOnFocus: true,
        refetchOnReconnect: true,
    });

    // Backend may return the array at different nesting levels
    const enrollments = useMemo(() => {
        const d: any = enrollmentsData;
        const extracted = d?.data?.data?.data || d?.data?.data || d?.data || d || [];
        const arr = Array.isArray(extracted) ? extracted : [];
        // Skip enrollments whose course was deleted
        return arr.filter((e: any) => {
            const course = e.courseId || e.course;
            return course && typeof course === 'object' && course.title;
        });
    }, [enrollmentsData]);

    const active = enrollments.filter((e: any) => e.status === 'active');
    const completed = enrollments.filter((e: any) => e.status === 'completed');
    const avgProgress = enrollments.length
        ? Math.round(enrollments.reduce((acc: number, e: any) => acc + (e.progressPercent || e.progress || 0), 0) / enrollments.length)
        : 0;

    // Most recently touched in-progress course, for the "Continue" banner
    const resume = useMemo(() => {
        const inProgress = enrollments.filter((e: any) => e.status !== 'completed');
        return inProgress.sort((a: any, b: any) =>
            new Date(b.updatedAt || b.enrolledAt || 0).getTime() - new Date(a.updatedAt || a.enrolledAt || 0).getTime()
        )[0];
    }, [enrollments]);

    const visible = useMemo(() => {
        const q = query.trim().toLowerCase();
        return enrollments.filter((e: any) => {
            if (filter === 'active' && e.status === 'completed') return false;
            if (filter === 'completed' && e.status !== 'completed') return false;
            if (!q) return true;
            const c = e.courseId || e.course;
            return `${c.title} ${c.description || ''} ${c.category || ''}`.toLowerCase().includes(q);
        });
    }, [enrollments, filter, query]);

    const stats = [
        { label: 'Enrolled', value: enrollments.length, icon: BookOpen, tone: 'bg-primary-50 text-primary-600' },
        { label: 'In progress', value: active.length, icon: Clock, tone: 'bg-sky-50 text-sky-600' },
        { label: 'Completed', value: completed.length, icon: Award, tone: 'bg-emerald-50 text-emerald-600' },
        { label: 'Avg. progress', value: `${avgProgress}%`, icon: TrendingUp, tone: 'bg-amber-50 text-amber-600' },
    ];

    const tabs: { key: Filter; label: string; count: number }[] = [
        { key: 'all', label: 'All', count: enrollments.length },
        { key: 'active', label: 'In progress', count: enrollments.length - completed.length },
        { key: 'completed', label: 'Completed', count: completed.length },
    ];

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p className="text-sm font-medium text-primary-600">{greeting()}, {user?.firstName}</p>
                    <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">My learning</h1>
                </div>
                <div className="flex flex-wrap gap-2">
                    {completed.length > 0 && (
                        <Link href="/learn/certificates" className={buttonClasses('outline', 'md')}>
                            <Award className="h-4 w-4" />
                            Certificates
                        </Link>
                    )}
                    <Link href="/learn/browse" className={buttonClasses('primary', 'md')}>
                        <Compass className="h-4 w-4" />
                        Browse courses
                    </Link>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {stats.map((s) => (
                    <div key={s.label} className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft sm:p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-slate-500">{s.label}</p>
                            <span className={cn('flex h-9 w-9 items-center justify-center rounded-xl', s.tone)}>
                                <s.icon className="h-[18px] w-[18px]" />
                            </span>
                        </div>
                        {isLoading ? (
                            <Skeleton className="mt-2 h-8 w-14" />
                        ) : (
                            <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums sm:text-3xl">{s.value}</p>
                        )}
                    </div>
                ))}
            </div>

            {/* Continue where you left off */}
            {!isLoading && resume && filter === 'all' && !query && (
                <ResumeBanner enrollment={resume} />
            )}

            {/* Course list */}
            <section>
                <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div className="inline-flex rounded-xl bg-slate-100 p-1" role="tablist" aria-label="Filter courses">
                        {tabs.map((t) => (
                            <button
                                key={t.key}
                                type="button"
                                role="tab"
                                aria-selected={filter === t.key}
                                onClick={() => setFilter(t.key)}
                                className={cn(
                                    'flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all',
                                    filter === t.key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                                )}
                            >
                                {t.label}
                                <span className={cn('rounded-full px-1.5 text-xs tabular-nums', filter === t.key ? 'bg-primary-50 text-primary-700' : 'bg-slate-200 text-slate-600')}>
                                    {t.count}
                                </span>
                            </button>
                        ))}
                    </div>

                    <div className="relative w-full md:w-72">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search my courses"
                            aria-label="Search my courses"
                            className="h-10 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-9 text-sm shadow-sm focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/15"
                        />
                        {query && (
                            <button
                                type="button"
                                onClick={() => setQuery('')}
                                aria-label="Clear search"
                                style={{ minHeight: 0 }}
                                className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        )}
                    </div>
                </div>

                {isLoading ? (
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {[0, 1, 2].map((i) => (
                            <div key={i} className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft">
                                <Skeleton className="h-40 rounded-none" />
                                <div className="space-y-3 p-5">
                                    <Skeleton className="h-5 w-3/4" />
                                    <Skeleton className="h-4 w-full" />
                                    <Skeleton className="h-2 w-full" />
                                    <Skeleton className="h-10 w-full rounded-xl" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : isError ? (
                    <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
                        <p className="font-medium text-red-800">We couldn&apos;t load your courses.</p>
                        <p className="mt-1 text-sm text-red-600">{getErrorMessage(error)}</p>
                        <button type="button" onClick={() => refetch()} className={buttonClasses('outline', 'sm', 'mt-4')}>
                            <RotateCcw className="h-4 w-4" />
                            Try again
                        </button>
                    </div>
                ) : enrollments.length === 0 ? (
                    <div className="rounded-2xl border border-slate-200/80 bg-white shadow-soft">
                        <EmptyState
                            icon={BookOpen}
                            title="Your learning journey starts here"
                            description="You haven't enrolled in any courses yet. Browse the catalogue and pick your first course."
                            actionLabel="Browse courses"
                            actionHref="/learn/browse"
                        />
                    </div>
                ) : visible.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white">
                        <EmptyState
                            icon={Search}
                            title="No matching courses"
                            description={query ? `Nothing matches “${query}”. Try a different search.` : 'No courses in this tab yet.'}
                            actionLabel="Show all courses"
                            onAction={() => { setQuery(''); setFilter('all'); }}
                        />
                    </div>
                ) : (
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {visible.map((enrollment: any) => (
                            <CourseCard key={enrollment._id} enrollment={enrollment} />
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

function ResumeBanner({ enrollment }: { enrollment: any }) {
    const course = enrollment.courseId || enrollment.course;
    const progress = Math.min(100, Math.round(enrollment.progressPercent || 0));
    return (
        <Link
            href={`/learn/${enrollment._id}`}
            className="group relative flex flex-col gap-5 overflow-hidden rounded-2xl bg-gradient-to-br from-primary-600 to-violet-700 p-5 text-white shadow-glow sm:flex-row sm:items-center sm:p-6"
        >
            <div className="absolute inset-0 opacity-15 [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:18px_18px]" aria-hidden="true" />
            <div className="relative flex h-20 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white/10 ring-1 ring-white/20 sm:w-32">
                {course.thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={course.thumbnail} alt="" className="h-full w-full object-cover" />
                ) : (
                    <BookOpen className="h-8 w-8 text-white/70" />
                )}
            </div>
            <div className="relative min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-primary-200">
                    {progress > 0 ? 'Continue where you left off' : 'Ready to start'}
                </p>
                <h2 className="mt-1 truncate text-lg font-bold sm:text-xl">{course.title}</h2>
                <div className="mt-3 flex items-center gap-3">
                    <div className="h-2 flex-1 rounded-full bg-white/20">
                        <div className="h-2 rounded-full bg-white transition-all" style={{ width: `${progress}%` }} />
                    </div>
                    <span className="text-sm font-semibold tabular-nums">{progress}%</span>
                </div>
            </div>
            <span className="relative inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 font-semibold text-primary-700 shadow-sm transition group-hover:bg-primary-50">
                <Play className="h-4 w-4 fill-current" />
                {progress > 0 ? 'Resume' : 'Start'}
            </span>
        </Link>
    );
}

function CourseCard({ enrollment }: { enrollment: any }) {
    const course = enrollment.courseId || enrollment.course;
    const progress = Math.min(100, Math.round(enrollment.progressPercent || 0));
    const isCompleted = enrollment.status === 'completed';
    const paymentPending = enrollment.hasAccess === false;
    const [imgFailed, setImgFailed] = useState(false);

    return (
        <Link
            href={`/learn/${enrollment._id}`}
            className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-card"
        >
            <div className="relative h-40 overflow-hidden bg-gradient-to-br from-primary-500 to-violet-600">
                {course.thumbnail && !imgFailed ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={course.thumbnail}
                        alt=""
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        onError={() => setImgFailed(true)}
                    />
                ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <BookOpen className="h-14 w-14 text-white/30" />
                    </div>
                )}
                <span
                    className={cn(
                        'absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold backdrop-blur',
                        isCompleted ? 'bg-emerald-500 text-white' : paymentPending ? 'bg-amber-400 text-amber-950' : 'bg-black/35 text-white'
                    )}
                >
                    {isCompleted ? 'Completed' : paymentPending ? 'Payment pending' : progress > 0 ? 'In progress' : 'Not started'}
                </span>
            </div>

            <div className="flex flex-1 flex-col p-5">
                {course.category && (
                    <p className="mb-1 text-xs font-medium uppercase tracking-wide text-primary-600">{course.category}</p>
                )}
                <h3 className="line-clamp-2 font-semibold text-slate-900 group-hover:text-primary-700 transition-colors">{course.title}</h3>
                {course.description && <p className="mt-1.5 line-clamp-2 text-sm text-slate-500">{course.description}</p>}

                <div className="mt-auto pt-5">
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="text-slate-500">Progress</span>
                        <span className="font-semibold tabular-nums text-slate-700">{progress}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
                        <div
                            className={cn('h-2 rounded-full transition-all', isCompleted ? 'bg-emerald-500' : 'bg-primary-600')}
                            style={{ width: `${progress}%` }}
                        />
                    </div>

                    <span
                        className={cn(
                            'mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-xl text-sm font-medium transition-colors',
                            isCompleted
                                ? 'bg-emerald-50 text-emerald-700 group-hover:bg-emerald-100'
                                : 'bg-primary-600 text-white group-hover:bg-primary-700'
                        )}
                    >
                        {isCompleted ? (
                            <><Award className="h-4 w-4" /> Review course</>
                        ) : paymentPending ? (
                            <><Play className="h-4 w-4" /> Open free preview</>
                        ) : (
                            <><Play className="h-4 w-4" /> {progress > 0 ? 'Continue learning' : 'Start course'}</>
                        )}
                    </span>
                </div>
            </div>
        </Link>
    );
}
