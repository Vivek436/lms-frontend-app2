'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Award, GraduationCap, Lock, Printer } from 'lucide-react';
import { useIssueCertificateMutation } from '@/store/api';
import { useAuth } from '@/contexts/AuthContext';
import { Button, buttonClasses } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/LoadingSpinner';
import { getErrorMessage, homePathForRole } from '@/lib/auth';

export default function CertificatePage() {
    const { id } = useParams() as { id: string };
    const { user } = useAuth();
    const [issue, { data, isLoading, error, isUninitialized }] = useIssueCertificateMutation();
    const requested = useRef(false);
    const [issuedLabel, setIssuedLabel] = useState('');

    useEffect(() => {
        if (id && !requested.current) {
            requested.current = true;
            issue(id);
        }
    }, [id, issue]);

    const enrollment = (data as any)?.data || data;
    const course = enrollment?.courseId;
    const student = enrollment?.studentId;
    const instructor = course?.instructorId;

    useEffect(() => {
        const date = enrollment?.certificateIssuedAt || enrollment?.completedAt;
        if (date) {
            setIssuedLabel(new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }));
        }
    }, [enrollment]);

    const backHref = user?.role === 'student' ? '/learn/certificates' : homePathForRole(user?.role);

    if (isUninitialized || isLoading) {
        return (
            <div className="mx-auto max-w-4xl space-y-4">
                <Skeleton className="h-10 w-48" />
                <Skeleton className="aspect-[1.414/1] w-full rounded-2xl" />
            </div>
        );
    }

    if (error || !enrollment) {
        const status = (error as any)?.status;
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <Card className="max-w-md text-center">
                    <Lock className="mx-auto mb-4 h-12 w-12 text-slate-400" />
                    <h1 className="text-xl font-bold text-slate-900">
                        {status === 400 ? 'Certificate not ready yet' : 'Certificate unavailable'}
                    </h1>
                    <p className="mt-2 text-slate-600">
                        {status === 400
                            ? 'Finish every lesson in the course to unlock your certificate.'
                            : getErrorMessage(error, 'We could not load this certificate.')}
                    </p>
                    <Link href={backHref} className={buttonClasses('outline', 'md', 'mt-6')}>
                        Go back
                    </Link>
                </Card>
            </div>
        );
    }

    const studentName = [student?.firstName, student?.lastName].filter(Boolean).join(' ') || 'Student';
    const instructorName = instructor ? [instructor.firstName, instructor.lastName].filter(Boolean).join(' ') : '';

    return (
        <div className="mx-auto max-w-4xl">
            {/* Print only the certificate, on one landscape page */}
            <style>{`
                @media print {
                    @page { size: A4 landscape; margin: 0; }
                    body * { visibility: hidden !important; }
                    #certificate, #certificate * { visibility: visible !important; }
                    #certificate { position: fixed; inset: 0; margin: 0; border-radius: 0; box-shadow: none; }
                }
            `}</style>

            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <Link href={backHref} className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900">
                    <ArrowLeft className="h-4 w-4" /> Back
                </Link>
                <Button onClick={() => window.print()}>
                    <Printer className="h-4 w-4" /> Print / Save as PDF
                </Button>
            </div>

            <div
                id="certificate"
                className="relative aspect-[1.414/1] w-full overflow-hidden rounded-2xl bg-white shadow-card [print-color-adjust:exact] [-webkit-print-color-adjust:exact]"
            >
                <div className="absolute inset-3 rounded-xl border-2 border-primary-200 sm:inset-5" />
                <div className="absolute inset-5 rounded-lg border border-primary-100 sm:inset-8" />
                <div className="absolute -left-24 -top-24 h-64 w-64 rounded-full bg-primary-50" aria-hidden="true" />
                <div className="absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-violet-50" aria-hidden="true" />

                <div className="relative flex h-full flex-col items-center justify-center px-8 text-center sm:px-16">
                    <div className="flex items-center gap-2 text-primary-700">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600 text-white sm:h-10 sm:w-10">
                            <GraduationCap className="h-4 w-4 sm:h-5 sm:w-5" />
                        </span>
                        <span className="text-base font-bold sm:text-xl">LearnHub</span>
                    </div>

                    <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.3em] text-slate-500 sm:mt-8 sm:text-sm">
                        Certificate of completion
                    </p>
                    <p className="mt-2 text-xs text-slate-500 sm:mt-4 sm:text-base">This certifies that</p>
                    <h1 className="mt-1 font-serif text-2xl font-bold text-slate-900 sm:mt-2 sm:text-5xl">{studentName}</h1>
                    <p className="mt-2 text-xs text-slate-500 sm:mt-4 sm:text-base">has successfully completed the course</p>
                    <h2 className="mt-1 max-w-2xl text-base font-semibold text-primary-700 sm:mt-2 sm:text-2xl">{course?.title}</h2>

                    <div className="mt-6 grid w-full max-w-xl grid-cols-2 gap-6 sm:mt-12">
                        <div>
                            <p className="border-b border-slate-300 pb-1 text-xs font-semibold text-slate-800 sm:text-base">{issuedLabel}</p>
                            <p className="mt-1 text-[10px] uppercase tracking-wider text-slate-500 sm:text-xs">Date</p>
                        </div>
                        <div>
                            <p className="border-b border-slate-300 pb-1 text-xs font-semibold text-slate-800 sm:text-base">
                                {instructorName || 'LearnHub'}
                            </p>
                            <p className="mt-1 text-[10px] uppercase tracking-wider text-slate-500 sm:text-xs">Instructor</p>
                        </div>
                    </div>

                    <div className="mt-4 flex items-center gap-1.5 text-[9px] text-slate-400 sm:mt-8 sm:text-xs">
                        <Award className="h-3 w-3 sm:h-4 sm:w-4" />
                        Certificate ID: {enrollment._id}
                    </div>
                </div>
            </div>
        </div>
    );
}
