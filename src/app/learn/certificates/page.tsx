'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { ArrowLeft, Award, ChevronRight, RotateCcw } from 'lucide-react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useAuth } from '@/contexts/AuthContext';
import { useGetEnrollmentsByStudentQuery } from '@/store/api';
import { buttonClasses } from '@/components/ui/Button';
import { Skeleton } from '@/components/LoadingSpinner';
import { EmptyState } from '@/components/EmptyState';
import { formatDate } from '@/lib/utils';

export default function CertificatesPage() {
    return (
        <ProtectedRoute allowedRoles={['student']}>
            <CertificatesList />
        </ProtectedRoute>
    );
}

function CertificatesList() {
    const { user } = useAuth();
    const { data, isLoading, isError, refetch } = useGetEnrollmentsByStudentQuery(user?._id || '', { skip: !user?._id });

    const completed = useMemo(() => {
        const d: any = data;
        const list = d?.data?.data?.data || d?.data?.data || d?.data || [];
        return (Array.isArray(list) ? list : [])
            .filter((e: any) => e.status === 'completed' && e.courseId?.title)
            .sort((a: any, b: any) => new Date(b.completedAt || 0).getTime() - new Date(a.completedAt || 0).getTime());
    }, [data]);

    return (
        <div className="mx-auto max-w-3xl space-y-6">
            <div>
                <Link href="/learn" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900">
                    <ArrowLeft className="h-4 w-4" /> My learning
                </Link>
                <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">My certificates</h1>
                <p className="mt-1 text-slate-500">One certificate for every course you complete.</p>
            </div>

            {isLoading ? (
                <div className="space-y-3">
                    {[0, 1, 2].map((i) => <Skeleton key={i} className="h-20 w-full rounded-2xl" />)}
                </div>
            ) : isError ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
                    <p className="font-medium text-red-800">We couldn&apos;t load your certificates.</p>
                    <button type="button" onClick={() => refetch()} className={buttonClasses('outline', 'sm', 'mt-4')}>
                        <RotateCcw className="h-4 w-4" /> Try again
                    </button>
                </div>
            ) : completed.length === 0 ? (
                <div className="rounded-2xl border border-slate-200/80 bg-white shadow-soft">
                    <EmptyState
                        icon={Award}
                        title="No certificates yet"
                        description="Finish every lesson in a course and your certificate will appear here."
                        actionLabel="Continue learning"
                        actionHref="/learn"
                    />
                </div>
            ) : (
                <ul className="space-y-3">
                    {completed.map((e: any) => (
                        <li key={e._id}>
                            <Link
                                href={`/certificate/${e._id}`}
                                className="group flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-card"
                            >
                                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                                    <Award className="h-6 w-6" />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate font-semibold text-slate-900 group-hover:text-primary-700">
                                        {e.courseId.title}
                                    </span>
                                    <span className="text-sm text-slate-500">
                                        {e.completedAt ? `Completed ${formatDate(e.completedAt)}` : 'Completed'}
                                    </span>
                                </span>
                                <ChevronRight className="h-5 w-5 text-slate-400 group-hover:text-primary-600" />
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
