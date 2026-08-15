'use client';

import { useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useGetEnrollmentQuery } from '@/store/api';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import Link from 'next/link';
import { Award, BookOpen, Calendar, CheckCircle, Download, ArrowLeft, GraduationCap, Star } from 'lucide-react';

export default function CertificatePage() {
    return (
        <ProtectedRoute allowedRoles={['student']}>
            <CertificateContent />
        </ProtectedRoute>
    );
}

function CertificateContent() {
    const { enrollmentId } = useParams<{ enrollmentId: string }>();
    const { user } = useAuth();

    const { data: enrollmentData, isLoading } = useGetEnrollmentQuery(enrollmentId, {
        skip: !enrollmentId,
    });

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-200 border-t-primary-600"></div>
            </div>
        );
    }

    // Unwrap response — interceptor wraps: { data: { ...enrollment } }
    const enrollment =
        enrollmentData?.data?.data ||
        enrollmentData?.data ||
        enrollmentData;

    const course = enrollment?.courseId || enrollment?.course;
    const instructor = course?.instructorId || course?.instructor;

    const isCompleted = enrollment?.status === 'completed';

    if (!isCompleted) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center max-w-md mx-auto p-8">
                    <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Award className="w-10 h-10 text-yellow-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Course Not Completed</h2>
                    <p className="text-gray-500 mb-6">
                        You need to complete all lessons to get your certificate.
                        Your current progress is <strong>{enrollment?.progressPercent ?? 0}%</strong>.
                    </p>
                    <Link href={`/learn/${enrollmentId}`}>
                        <button className="px-6 py-3 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition">
                            Continue Learning
                        </button>
                    </Link>
                </div>
            </div>
        );
    }

    const completedDate = enrollment?.completedAt
        ? new Date(enrollment.completedAt).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })
        : new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    const studentName = `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim();
    const courseTitle = typeof course === 'object' ? course?.title : 'Course';
    const instructorName = typeof instructor === 'object'
        ? `${instructor?.firstName ?? ''} ${instructor?.lastName ?? ''}`.trim()
        : 'Instructor';

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4">
            {/* Back button — hidden when printing */}
            <div className="max-w-4xl mx-auto mb-6 flex items-center justify-between print:hidden">
                <Link href="/learn" className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition">
                    <ArrowLeft className="w-4 h-4" />
                    Back to My Learning
                </Link>
                <button
                    onClick={handlePrint}
                    className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-medium"
                >
                    <Download className="w-4 h-4" />
                    Download / Print
                </button>
            </div>

            {/* Certificate */}
            <div
                id="certificate"
                className="max-w-4xl mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden print:shadow-none print:rounded-none"
                style={{ minHeight: '600px' }}
            >
                {/* Top decorative border */}
                <div className="h-3 bg-gradient-to-r from-primary-500 via-purple-500 to-primary-600" />

                <div className="p-10 sm:p-16 text-center relative">
                    {/* Corner decorations */}
                    <div className="absolute top-8 left-8 w-16 h-16 border-t-4 border-l-4 border-primary-200 rounded-tl-xl opacity-50" />
                    <div className="absolute top-8 right-8 w-16 h-16 border-t-4 border-r-4 border-primary-200 rounded-tr-xl opacity-50" />
                    <div className="absolute bottom-8 left-8 w-16 h-16 border-b-4 border-l-4 border-primary-200 rounded-bl-xl opacity-50" />
                    <div className="absolute bottom-8 right-8 w-16 h-16 border-b-4 border-r-4 border-primary-200 rounded-br-xl opacity-50" />

                    {/* Logo / Header */}
                    <div className="flex items-center justify-center gap-3 mb-8">
                        <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center shadow-lg">
                            <GraduationCap className="w-7 h-7 text-white" />
                        </div>
                        <span className="text-2xl font-bold text-gray-800">LearnHub</span>
                    </div>

                    {/* Certificate title */}
                    <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary-500 mb-2">
                        Certificate of Completion
                    </p>
                    <div className="w-24 h-0.5 bg-gradient-to-r from-transparent via-primary-400 to-transparent mx-auto mb-8" />

                    {/* This certifies */}
                    <p className="text-gray-500 text-base mb-3">This is to certify that</p>

                    {/* Student name */}
                    <h1 className="text-4xl sm:text-5xl font-bold text-gray-800 mb-4 font-serif">
                        {studentName || 'Student'}
                    </h1>

                    <p className="text-gray-500 text-base mb-3">has successfully completed</p>

                    {/* Course name */}
                    <h2 className="text-2xl sm:text-3xl font-bold text-primary-600 mb-8 px-4">
                        {courseTitle}
                    </h2>

                    {/* Badge */}
                    <div className="flex items-center justify-center gap-2 mb-8">
                        {[1, 2, 3, 4, 5].map((i) => (
                            <Star key={i} className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                        ))}
                    </div>

                    {/* Details row */}
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-12 mb-10 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-primary-400" />
                            <span>Completed on <strong>{completedDate}</strong></span>
                        </div>
                        {instructorName && (
                            <div className="flex items-center gap-2">
                                <BookOpen className="w-4 h-4 text-primary-400" />
                                <span>Instructor: <strong>{instructorName}</strong></span>
                            </div>
                        )}
                    </div>

                    {/* Signature line */}
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-12 mt-4">
                        <div className="text-center">
                            <div className="w-40 border-b-2 border-gray-300 mb-2 mx-auto" />
                            <p className="text-xs text-gray-500 uppercase tracking-wider">Instructor Signature</p>
                            {instructorName && (
                                <p className="text-sm font-medium text-gray-700 mt-1">{instructorName}</p>
                            )}
                        </div>
                        <div className="flex items-center justify-center">
                            <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                                <CheckCircle className="w-9 h-9 text-white" />
                            </div>
                        </div>
                        <div className="text-center">
                            <div className="w-40 border-b-2 border-gray-300 mb-2 mx-auto" />
                            <p className="text-xs text-gray-500 uppercase tracking-wider">LearnHub Director</p>
                            <p className="text-sm font-medium text-gray-700 mt-1">LearnHub Platform</p>
                        </div>
                    </div>

                    {/* Certificate ID */}
                    <p className="mt-8 text-xs text-gray-400">
                        Certificate ID: {enrollmentId?.slice(-12)?.toUpperCase()}
                    </p>
                </div>

                {/* Bottom decorative border */}
                <div className="h-3 bg-gradient-to-r from-primary-600 via-purple-500 to-primary-500" />
            </div>

            {/* Share / Go back */}
            <div className="max-w-4xl mx-auto mt-6 flex items-center justify-center gap-4 print:hidden">
                <Link href="/learn">
                    <button className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition">
                        Back to My Courses
                    </button>
                </Link>
                <Link href="/learn/dashboard">
                    <button className="px-6 py-3 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition">
                        View Dashboard
                    </button>
                </Link>
            </div>
        </div>
    );
}
