'use client';

import Link from 'next/link';
import {
    ArrowRight, BookMarked, BookOpen, ClipboardList, FileText, GraduationCap, IndianRupee, Layers,
    PlusCircle, RotateCcw, TrendingUp, Trophy, UserPlus, Users,
} from 'lucide-react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useAuth } from '@/contexts/AuthContext';
import { Skeleton } from '@/components/LoadingSpinner';
import { buttonClasses } from '@/components/ui/Button';
import { useGetAdminStatsQuery, useGetCourseStatsQuery, useGetEnrollmentStatsQuery } from '@/store/api';
import { cn } from '@/lib/utils';

export default function AdminDashboard() {
    return (
        <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboardContent />
        </ProtectedRoute>
    );
}

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const num = new Intl.NumberFormat('en-IN');

/** Backend wraps responses as { data: ... }; accept either shape */
function unwrap(d: any) {
    return d?.data ?? d ?? {};
}

function AdminDashboardContent() {
    const { user } = useAuth();
    const totalsQ = useGetAdminStatsQuery();
    const enrollQ = useGetEnrollmentStatsQuery();
    const courseQ = useGetCourseStatsQuery();

    const totals = unwrap(totalsQ.data);
    const enroll = unwrap(enrollQ.data);
    const courses = unwrap(courseQ.data);
    const topCourses: any[] = Array.isArray(courses.topCourses) ? courses.topCourses : [];

    const anyError = totalsQ.isError || enrollQ.isError || courseQ.isError;
    const retryAll = () => {
        totalsQ.refetch();
        enrollQ.refetch();
        courseQ.refetch();
    };

    const statTiles = [
        { label: 'Courses', value: totals.totalCourses, icon: BookOpen, href: '/courses', tone: 'bg-primary-50 text-primary-600' },
        { label: 'Students', value: totals.totalStudents, icon: Users, href: '/students', tone: 'bg-sky-50 text-sky-600' },
        { label: 'Instructors', value: totals.totalInstructors, icon: GraduationCap, href: '/instructors', tone: 'bg-violet-50 text-violet-600' },
        { label: 'Enrollments', value: totals.totalEnrollments, icon: ClipboardList, href: '/enrollments', tone: 'bg-amber-50 text-amber-600' },
    ];

    const quickActions = [
        { label: 'Create course', href: '/courses/new', icon: PlusCircle },
        { label: 'Add student', href: '/students/new', icon: UserPlus },
        { label: 'Add instructor', href: '/instructors/new', icon: GraduationCap },
        { label: 'New enrollment', href: '/enrollments/new', icon: ClipboardList },
    ];

    const manageLinks = [
        { label: 'Sections', href: '/sections', icon: Layers },
        { label: 'Lessons', href: '/lessons', icon: BookMarked },
        { label: 'Resources', href: '/resources', icon: FileText },
        { label: 'Student progress', href: '/progress', icon: TrendingUp },
    ];

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p className="text-sm font-medium text-primary-600">
                        {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
                    </p>
                    <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">Welcome back, {user?.firstName}</h1>
                    <p className="mt-1 text-slate-500">Here&apos;s what&apos;s happening on your platform.</p>
                </div>
                <Link href="/courses/new" className={buttonClasses('primary')}>
                    <PlusCircle className="h-4 w-4" />
                    New course
                </Link>
            </div>

            {anyError && (
                <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 sm:flex-row sm:items-center sm:justify-between">
                    <span>Some dashboard numbers couldn&apos;t be loaded. Showing what is available.</span>
                    <button type="button" onClick={retryAll} className={buttonClasses('outline', 'sm')}>
                        <RotateCcw className="h-4 w-4" />
                        Retry
                    </button>
                </div>
            )}

            {/* Totals */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {statTiles.map((s) => (
                    <Link
                        key={s.label}
                        href={s.href}
                        className="group rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-card sm:p-5"
                    >
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-slate-500">{s.label}</p>
                            <span className={cn('flex h-9 w-9 items-center justify-center rounded-xl', s.tone)}>
                                <s.icon className="h-[18px] w-[18px]" />
                            </span>
                        </div>
                        {totalsQ.isLoading ? (
                            <Skeleton className="mt-2 h-9 w-16" />
                        ) : (
                            <p className="mt-1 text-3xl font-bold tabular-nums text-slate-900">
                                {s.value === undefined ? '–' : num.format(s.value)}
                            </p>
                        )}
                        <p className="mt-2 flex items-center gap-1 text-xs font-medium text-primary-600 opacity-0 transition-opacity group-hover:opacity-100">
                            View all <ArrowRight className="h-3 w-3" />
                        </p>
                    </Link>
                ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                {/* Enrollment health */}
                <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft sm:p-6 lg:col-span-2">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <h2 className="font-semibold text-slate-900">Enrollments</h2>
                            <p className="text-sm text-slate-500">Status of every enrollment on the platform</p>
                        </div>
                        <Link href="/enrollments" className="text-sm font-medium text-primary-600 hover:text-primary-700">
                            Manage
                        </Link>
                    </div>

                    {enrollQ.isLoading ? (
                        <div className="mt-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4"><Skeleton className="h-16" /><Skeleton className="h-16" /></div>
                            <Skeleton className="h-3 w-full" />
                        </div>
                    ) : (
                        <>
                            <div className="mt-6 grid grid-cols-2 gap-4">
                                <div className="rounded-xl bg-slate-50 p-4">
                                    <p className="flex items-center gap-1.5 text-sm text-slate-500">
                                        <Trophy className="h-4 w-4 text-emerald-600" /> Completion rate
                                    </p>
                                    <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
                                        {enroll.completionRate ?? 0}%
                                    </p>
                                </div>
                                <div className="rounded-xl bg-slate-50 p-4">
                                    <p className="flex items-center gap-1.5 text-sm text-slate-500">
                                        <IndianRupee className="h-4 w-4 text-primary-600" /> Revenue (paid)
                                    </p>
                                    <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
                                        {inr.format(enroll.totalRevenue ?? 0)}
                                    </p>
                                </div>
                            </div>

                            <SegmentedBar
                                className="mt-6"
                                label="Enrollments by status"
                                segments={[
                                    { label: 'Completed', value: enroll.completed ?? 0, color: '#10b981' },
                                    { label: 'Active', value: enroll.active ?? 0, color: '#4f46e5' },
                                    { label: 'Dropped', value: enroll.dropped ?? 0, color: '#f43f5e' },
                                ]}
                            />
                        </>
                    )}
                </section>

                {/* Course status */}
                <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft sm:p-6">
                    <h2 className="font-semibold text-slate-900">Courses</h2>
                    <p className="text-sm text-slate-500">Published vs. still in progress</p>
                    {courseQ.isLoading ? (
                        <Skeleton className="mt-6 h-24 w-full" />
                    ) : (
                        <SegmentedBar
                            className="mt-6"
                            label="Courses by status"
                            segments={[
                                { label: 'Published', value: courses.published ?? 0, color: '#10b981' },
                                { label: 'Draft', value: courses.draft ?? 0, color: '#f59e0b' },
                                { label: 'Archived', value: Math.max(0, courses.archived ?? 0), color: '#8b5cf6' },
                            ]}
                        />
                    )}
                </section>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                {/* Top courses */}
                <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft sm:p-6 lg:col-span-2">
                    <div className="flex items-center justify-between">
                        <h2 className="font-semibold text-slate-900">Most popular courses</h2>
                        <Link href="/courses" className="text-sm font-medium text-primary-600 hover:text-primary-700">See all</Link>
                    </div>
                    {courseQ.isLoading ? (
                        <div className="mt-4 space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-14" />)}</div>
                    ) : topCourses.length === 0 ? (
                        <p className="mt-6 rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                            No courses yet. <Link href="/courses/new" className="font-medium text-primary-600">Create the first one</Link>.
                        </p>
                    ) : (
                        <ol className="mt-4 divide-y divide-slate-100">
                            {topCourses.map((c, i) => {
                                const instructor = c.instructorId && typeof c.instructorId === 'object'
                                    ? `${c.instructorId.firstName ?? ''} ${c.instructorId.lastName ?? ''}`.trim()
                                    : '';
                                return (
                                    <li key={c._id}>
                                        <Link href={`/courses/${c._id}`} className="-mx-2 flex items-center gap-4 rounded-xl px-2 py-3 transition-colors hover:bg-slate-50">
                                            <span className="w-5 text-center text-sm font-semibold tabular-nums text-slate-400">{i + 1}</span>
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate font-medium text-slate-900">{c.title}</p>
                                                <p className="truncate text-xs text-slate-500">{instructor || 'No instructor assigned'}</p>
                                            </div>
                                            <span className="text-right">
                                                <span className="block text-sm font-semibold tabular-nums text-slate-900">{num.format(c.enrollmentCount ?? 0)}</span>
                                                <span className="block text-xs text-slate-500">students</span>
                                            </span>
                                        </Link>
                                    </li>
                                );
                            })}
                        </ol>
                    )}
                </section>

                {/* Actions */}
                <section className="space-y-6">
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft sm:p-6">
                        <h2 className="font-semibold text-slate-900">Quick actions</h2>
                        <div className="mt-4 grid grid-cols-2 gap-2.5">
                            {quickActions.map((a) => (
                                <Link
                                    key={a.href}
                                    href={a.href}
                                    className="flex flex-col items-start gap-2 rounded-xl border border-slate-200 p-3 text-sm font-medium text-slate-700 transition-colors hover:border-primary-200 hover:bg-primary-50/60 hover:text-primary-700"
                                >
                                    <a.icon className="h-5 w-5 text-primary-600" />
                                    {a.label}
                                </Link>
                            ))}
                        </div>
                    </div>
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-2 shadow-soft">
                        {manageLinks.map((l) => (
                            <Link
                                key={l.href}
                                href={l.href}
                                className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-700 transition-colors hover:bg-slate-50"
                            >
                                <l.icon className="h-4 w-4 text-slate-400" />
                                <span className="flex-1">{l.label}</span>
                                <ArrowRight className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-500" />
                            </Link>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
}

/**
 * One horizontal bar split by category, with a legend that always shows the
 * label, count and share, so colour is never the only way to read it.
 */
function SegmentedBar({
    segments,
    label,
    className,
}: {
    segments: { label: string; value: number; color: string }[];
    label: string;
    className?: string;
}) {
    const total = segments.reduce((s, x) => s + x.value, 0);
    const pct = (v: number) => (total ? Math.round((v / total) * 100) : 0);

    return (
        <div className={className}>
            {total === 0 ? (
                <div className="h-3 rounded-full bg-slate-100" aria-label={`${label}: no data yet`} />
            ) : (
                <div className="flex h-3 gap-[2px] overflow-hidden rounded-full" role="img" aria-label={`${label}: ${segments.map((s) => `${s.label} ${s.value}`).join(', ')}`}>
                    {segments.filter((s) => s.value > 0).map((s) => (
                        <div
                            key={s.label}
                            className="group relative h-full first:rounded-l-full last:rounded-r-full transition-opacity hover:opacity-80"
                            style={{ width: `${(s.value / total) * 100}%`, backgroundColor: s.color, minWidth: 6 }}
                            title={`${s.label}: ${num.format(s.value)} (${pct(s.value)}%)`}
                        />
                    ))}
                </div>
            )}
            <ul className="mt-4 space-y-2">
                {segments.map((s) => (
                    <li key={s.label} className="flex items-center gap-2.5 text-sm">
                        <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: s.color }} aria-hidden="true" />
                        <span className="flex-1 text-slate-600">{s.label}</span>
                        <span className="font-semibold tabular-nums text-slate-900">{num.format(s.value)}</span>
                        <span className="w-10 text-right tabular-nums text-slate-400">{pct(s.value)}%</span>
                    </li>
                ))}
            </ul>
            {total === 0 && <p className="mt-2 text-xs text-slate-400">No data yet.</p>}
        </div>
    );
}
