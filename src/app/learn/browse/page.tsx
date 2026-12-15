'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { BookOpen, CheckCircle2, Clock, CreditCard, Info, Search, Users, X } from 'lucide-react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useAuth } from '@/contexts/AuthContext';
import {
    useGetCoursesQuery,
    useCreateEnrollmentMutation,
    useGetEnrollmentsByStudentQuery,
    useCreateCheckoutSessionMutation,
    useGetRatingsSummaryQuery,
} from '@/store/api';
import { Button, buttonClasses } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/LoadingSpinner';
import { EmptyState } from '@/components/EmptyState';
import { StarDisplay } from '@/components/StarRating';
import { showError, showSuccess } from '@/lib/toast';
import { getErrorMessage } from '@/lib/auth';
import { cn } from '@/lib/utils';

const formatINR = (amount: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

const listOf = (d: any): any[] => {
    const v = d?.data?.data?.data || d?.data?.data || d?.data || [];
    return Array.isArray(v) ? v : [];
};

export default function BrowseCoursesPage() {
    return (
        <ProtectedRoute allowedRoles={['student']}>
            <Suspense fallback={null}>
                <BrowseCoursesContent />
            </Suspense>
        </ProtectedRoute>
    );
}

function BrowseCoursesContent() {
    const { user } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();
    const [busyId, setBusyId] = useState<string | null>(null);
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState('all');
    const [price, setPrice] = useState<'all' | 'free' | 'paid'>('all');

    const { data: coursesData, isLoading, isError, refetch } = useGetCoursesQuery({ status: 'published', limit: 100 });
    const { data: enrollmentsData } = useGetEnrollmentsByStudentQuery(user?._id || '', { skip: !user?._id });
    const { data: ratingsData } = useGetRatingsSummaryQuery();
    const [createEnrollment] = useCreateEnrollmentMutation();
    const [createCheckoutSession] = useCreateCheckoutSessionMutation();

    // Coming back from a cancelled Stripe checkout
    useEffect(() => {
        if (searchParams.get('payment') === 'cancelled') {
            showError('Payment was cancelled. You have not been charged.');
            router.replace('/learn/browse');
        }
    }, [searchParams, router]);

    const courses = useMemo(() => listOf(coursesData).filter((c: any) => c.status === 'published'), [coursesData]);
    const ratings: Record<string, { rating: number; count: number }> = (ratingsData as any)?.data || ratingsData || {};

    // courseId → enrollment
    const enrollmentByCourse = useMemo(() => {
        const map = new Map<string, any>();
        listOf(enrollmentsData).forEach((e: any) => {
            const id = typeof e.courseId === 'string' ? e.courseId : e.courseId?._id;
            if (id && e.status !== 'dropped') map.set(id, e);
        });
        return map;
    }, [enrollmentsData]);

    const categories = useMemo(
        () => Array.from(new Set(courses.map((c: any) => c.category).filter(Boolean))).sort() as string[],
        [courses]
    );

    const visible = useMemo(() => {
        const q = query.trim().toLowerCase();
        return courses.filter((c: any) => {
            if (category !== 'all' && c.category !== category) return false;
            if (price === 'free' && c.price > 0) return false;
            if (price === 'paid' && !(c.price > 0)) return false;
            if (!q) return true;
            const inst = typeof c.instructorId === 'object' ? `${c.instructorId?.firstName} ${c.instructorId?.lastName}` : '';
            return `${c.title} ${c.description || ''} ${c.category || ''} ${inst}`.toLowerCase().includes(q);
        });
    }, [courses, query, category, price]);

    const enrollFree = async (courseId: string) => {
        // Only the IDs: the server sets status/payment for free courses itself
        await createEnrollment({ studentId: user!._id, courseId }).unwrap();
        showSuccess('You are enrolled! Happy learning.');
    };

    const checkout = async (courseId: string) => {
        const response: any = await createCheckoutSession({ courseId }).unwrap();
        const url = response?.data?.url || response?.url;
        if (!url) throw new Error('Could not start checkout. Please try again.');
        window.location.href = url;
    };

    const handleAction = async (course: any) => {
        if (!user || busyId) return;
        setBusyId(course._id);
        try {
            if (course.price > 0) {
                await checkout(course._id);
                return; // keep the button busy while the browser leaves for Stripe
            }
            await enrollFree(course._id);
        } catch (err) {
            showError(getErrorMessage(err, 'Something went wrong. Please try again.'));
        }
        setBusyId(null);
    };

    const filtersActive = query || category !== 'all' || price !== 'all';

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Browse courses</h1>
                <p className="mt-1 text-slate-500">Find your next course. Free courses start instantly.</p>
            </div>

            {/* Filters */}
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
                <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search by title, topic or instructor"
                        aria-label="Search courses"
                        className="h-10 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm shadow-sm focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/15"
                    />
                </div>
                <div className="flex gap-3">
                    <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        aria-label="Category"
                        className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm shadow-sm focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/15"
                    >
                        <option value="all">All categories</option>
                        {categories.map((c) => (
                            <option key={c} value={c}>{c}</option>
                        ))}
                    </select>
                    <div className="inline-flex rounded-xl bg-slate-100 p-1" role="group" aria-label="Price">
                        {(['all', 'free', 'paid'] as const).map((p) => (
                            <button
                                key={p}
                                type="button"
                                aria-pressed={price === p}
                                onClick={() => setPrice(p)}
                                className={cn(
                                    'rounded-lg px-3 text-sm font-medium capitalize transition-all',
                                    price === p ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                                )}
                            >
                                {p}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {!isLoading && !isError && (
                <div className="flex items-center gap-2 text-sm text-slate-500">
                    <span>
                        {visible.length} {visible.length === 1 ? 'course' : 'courses'}
                    </span>
                    {filtersActive && (
                        <button
                            type="button"
                            onClick={() => { setQuery(''); setCategory('all'); setPrice('all'); }}
                            className="inline-flex items-center gap-1 font-medium text-primary-600 hover:text-primary-700"
                        >
                            <X className="h-3.5 w-3.5" /> Clear filters
                        </button>
                    )}
                </div>
            )}

            {isLoading ? (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {[0, 1, 2, 3, 4, 5].map((i) => (
                        <div key={i} className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft">
                            <Skeleton className="aspect-video rounded-none" />
                            <div className="space-y-3 p-5">
                                <Skeleton className="h-5 w-3/4" />
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-10 w-full rounded-xl" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : isError ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
                    <p className="font-medium text-red-800">We couldn&apos;t load courses.</p>
                    <Button variant="outline" size="sm" className="mt-4" onClick={() => refetch()}>Try again</Button>
                </div>
            ) : visible.length === 0 ? (
                <div className="rounded-2xl border border-slate-200/80 bg-white shadow-soft">
                    <EmptyState
                        icon={filtersActive ? Search : BookOpen}
                        title={filtersActive ? 'No matching courses' : 'No courses available yet'}
                        description={filtersActive ? 'Try a different search or clear the filters.' : 'New courses are added regularly. Check back soon.'}
                        actionLabel={filtersActive ? 'Clear filters' : undefined}
                        onAction={filtersActive ? () => { setQuery(''); setCategory('all'); setPrice('all'); } : undefined}
                    />
                </div>
            ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {visible.map((course: any) => (
                        <CourseCard
                            key={course._id}
                            course={course}
                            enrollment={enrollmentByCourse.get(course._id)}
                            rating={ratings[course._id]}
                            busy={busyId === course._id}
                            disabled={!!busyId && busyId !== course._id}
                            onAction={() => handleAction(course)}
                        />
                    ))}
                </div>
            )}

            <p className="flex items-center gap-2 text-xs text-slate-500">
                <Info className="h-3.5 w-3.5" /> Payments are processed securely by Stripe. Prices are in Indian Rupees.
            </p>
        </div>
    );
}

function CourseCard({
    course,
    enrollment,
    rating,
    busy,
    disabled,
    onAction,
}: {
    course: any;
    enrollment?: any;
    rating?: { rating: number; count: number };
    busy: boolean;
    disabled: boolean;
    onAction: () => void;
}) {
    const [imgFailed, setImgFailed] = useState(false);
    const instructor = typeof course.instructorId === 'object' ? course.instructorId : null;
    const isPaid = course.price > 0;
    const paymentPending = !!enrollment && enrollment.hasAccess === false;
    const enrolled = !!enrollment && !paymentPending;
    const hours = course.durationHours || (course.duration ? Math.round((course.duration / 60) * 10) / 10 : 0);

    return (
        <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft transition-shadow hover:shadow-card">
            <Link href={`/courses/${course._id}`} className="group relative block aspect-video overflow-hidden bg-gradient-to-br from-primary-500 to-violet-600">
                {course.thumbnail && !imgFailed ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={course.thumbnail}
                        alt=""
                        onError={() => setImgFailed(true)}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <span className="absolute inset-0 flex items-center justify-center">
                        <BookOpen className="h-14 w-14 text-white/40" />
                    </span>
                )}
                {enrolled && (
                    <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2.5 py-1 text-xs font-semibold text-white">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Enrolled
                    </span>
                )}
                {paymentPending && (
                    <span className="absolute right-3 top-3 rounded-full bg-amber-400 px-2.5 py-1 text-xs font-semibold text-amber-950">
                        Payment pending
                    </span>
                )}
            </Link>

            <div className="flex flex-1 flex-col p-5">
                <div className="mb-2 flex flex-wrap gap-1.5">
                    {course.level && <Badge variant="info" className="capitalize">{course.level}</Badge>}
                    {course.category && <Badge>{course.category}</Badge>}
                </div>
                <Link href={`/courses/${course._id}`} className="hover:text-primary-700">
                    <h3 className="line-clamp-2 font-semibold text-slate-900">{course.title}</h3>
                </Link>
                {rating && rating.count > 0 ? (
                    <StarDisplay rating={rating.rating} count={rating.count} className="mt-1.5" />
                ) : (
                    <p className="mt-1.5 text-xs text-slate-400">No reviews yet</p>
                )}
                {course.description && <p className="mt-2 line-clamp-2 text-sm text-slate-500">{course.description}</p>}

                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                    {instructor && (
                        <span className="inline-flex items-center gap-1">
                            <Users className="h-3.5 w-3.5" /> {instructor.firstName} {instructor.lastName}
                        </span>
                    )}
                    {hours > 0 && (
                        <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" /> {hours} h
                        </span>
                    )}
                    {course.enrollmentCount > 0 && <span>{course.enrollmentCount} learners</span>}
                </div>

                <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4 mt-4">
                    <p className="text-xl font-bold text-slate-900">{isPaid ? formatINR(course.price) : 'Free'}</p>
                    {enrolled ? (
                        <Link href={`/learn/${enrollment._id}`} className={buttonClasses('secondary', 'md')}>
                            Go to course
                        </Link>
                    ) : (
                        <Button onClick={onAction} isLoading={busy} disabled={disabled}>
                            {isPaid && <CreditCard className="h-4 w-4" />}
                            {paymentPending ? 'Complete payment' : isPaid ? 'Buy now' : 'Enroll free'}
                        </Button>
                    )}
                </div>
            </div>
        </article>
    );
}
