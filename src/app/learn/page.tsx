'use client';

import { useMemo } from 'react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useAuth } from '@/contexts/AuthContext';
import { useGetEnrollmentsByStudentQuery } from '@/store/api';
import { BookOpen, Clock, Award, TrendingUp, Play, LogOut, Rocket, Search, Star, ChevronRight, GraduationCap, Zap, Target } from 'lucide-react';
import Link from 'next/link';

export default function LearnPage() {
    return (
        <ProtectedRoute allowedRoles={['student']}>
            <LearnPageContent />
        </ProtectedRoute>
    );
}

function LearnPageContent() {
    const { user, logout } = useAuth();

    const { data: enrollmentsData, isLoading: loading } = useGetEnrollmentsByStudentQuery(user?._id || '', {
        skip: !user?._id,
        refetchOnFocus: true,
        refetchOnReconnect: true,
    });

    const enrollments = useMemo(() => {
        // Backend returns: { data: { data: [...], meta: {} } }
        // Try all possible nesting levels
        const d = enrollmentsData;
        const extracted =
            d?.data?.data?.data ||   // deeply nested
            d?.data?.data ||         // standard paginated
            d?.data ||               // direct data array
            d ||                     // raw response
            [];
        const arr = Array.isArray(extracted) ? extracted : [];
        return arr;
    }, [enrollmentsData]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="relative">
                        <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary-200 border-t-primary-600 mx-auto mb-4"></div>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <BookOpen className="w-6 h-6 text-primary-600 animate-pulse" />
                        </div>
                    </div>
                    <p className="text-gray-600 font-medium mt-4">Loading your courses...</p>
                </div>
            </div>
        );
    }

    // Only count enrollments where course is actually populated (not null/deleted)
    const validEnrollments = enrollments.filter((e: any) => {
        const course = e.courseId || e.course;
        return course && typeof course === 'object' && course.title;
    });

    const activeEnrollments = validEnrollments.filter((e: any) => e.status === 'active');
    const completedEnrollments = validEnrollments.filter((e: any) => e.status === 'completed');
    const totalProgress = validEnrollments.length > 0
        ? Math.round(validEnrollments.reduce((acc: number, e: any) => acc + (e.progressPercent || e.progress || 0), 0) / validEnrollments.length)
        : 0;

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            {/* Header */}
            <div className="bg-white shadow-sm border-b sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center">
                                <BookOpen className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h1 className="text-xl font-bold text-gray-900">My Learning</h1>
                                <p className="text-xs text-gray-500">Welcome back, {user?.firstName}!</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <Link href="/learn/browse">
                                <button className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700 transition">
                                    <Search className="w-4 h-4" />
                                    <span className="hidden sm:inline">Browse Courses</span>
                                </button>
                            </Link>
                            <button
                                onClick={logout}
                                className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-xl text-sm transition"
                            >
                                <LogOut className="w-4 h-4" />
                                <span className="hidden sm:inline">Logout</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    {[
                        { label: 'Total Courses', value: validEnrollments.length, icon: BookOpen, color: 'blue', bg: 'bg-blue-50', iconColor: 'text-blue-600' },
                        { label: 'In Progress', value: activeEnrollments.length, icon: Clock, color: 'green', bg: 'bg-green-50', iconColor: 'text-green-600' },
                        { label: 'Completed', value: completedEnrollments.length, icon: Award, color: 'purple', bg: 'bg-purple-50', iconColor: 'text-purple-600' },
                        { label: 'Avg Progress', value: `${totalProgress}%`, icon: TrendingUp, color: 'orange', bg: 'bg-orange-50', iconColor: 'text-orange-600' },
                    ].map((stat, i) => (
                        <div key={i} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                            <div className={`w-10 h-10 ${stat.bg} rounded-xl flex items-center justify-center mb-3`}>
                                <stat.icon className={`w-5 h-5 ${stat.iconColor}`} />
                            </div>
                            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                            <p className="text-sm text-gray-500 mt-0.5">{stat.label}</p>
                        </div>
                    ))}
                </div>

                {/* Courses Section */}
                <div>
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">My Courses</h2>
                            <p className="text-sm text-gray-500 mt-0.5">
                                {validEnrollments.length > 0 ? `${validEnrollments.length} course${validEnrollments.length > 1 ? 's' : ''} enrolled` : 'Start your learning journey'}
                            </p>
                        </div>
                        {validEnrollments.length > 0 && (
                            <Link href="/learn/browse">
                                <button className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center gap-1">
                                    Browse more <ChevronRight className="w-4 h-4" />
                                </button>
                            </Link>
                        )}
                    </div>

                    {validEnrollments.length === 0 ? (
                        /* ── Beautiful Empty State ── */
                        <div className="relative overflow-hidden bg-white rounded-3xl shadow-sm border border-gray-100 p-8 sm:p-12">
                            {/* Background decoration */}
                            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-primary-50 to-transparent rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
                            <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-purple-50 to-transparent rounded-full translate-y-1/2 -translate-x-1/2 pointer-events-none" />

                            <div className="relative flex flex-col lg:flex-row items-center gap-10">
                                {/* Illustration */}
                                <div className="flex-shrink-0">
                                    <div className="relative w-48 h-48">
                                        <div className="absolute inset-0 bg-gradient-to-br from-primary-100 to-primary-200 rounded-3xl rotate-6" />
                                        <div className="absolute inset-0 bg-gradient-to-br from-primary-500 to-primary-700 rounded-3xl flex items-center justify-center">
                                            <GraduationCap className="w-24 h-24 text-white/90" />
                                        </div>
                                        {/* Floating badges */}
                                        <div className="absolute -top-3 -right-3 w-12 h-12 bg-yellow-400 rounded-2xl flex items-center justify-center shadow-lg animate-bounce">
                                            <Star className="w-6 h-6 text-white fill-white" />
                                        </div>
                                        <div className="absolute -bottom-3 -left-3 w-10 h-10 bg-green-500 rounded-xl flex items-center justify-center shadow-lg">
                                            <Zap className="w-5 h-5 text-white fill-white" />
                                        </div>
                                    </div>
                                </div>

                                {/* Text & CTA */}
                                <div className="flex-1 text-center lg:text-left">
                                    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary-50 text-primary-700 rounded-full text-xs font-semibold mb-4">
                                        <Rocket className="w-3.5 h-3.5" />
                                        Ready to start learning?
                                    </div>
                                    <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">
                                        Your learning journey<br />starts here 🚀
                                    </h3>
                                    <p className="text-gray-500 mb-6 max-w-md">
                                        You haven't enrolled in any courses yet. Browse our catalog and find the perfect course to kickstart your skills.
                                    </p>

                                    {/* Feature pills */}
                                    <div className="flex flex-wrap justify-center lg:justify-start gap-2 mb-8">
                                        {['Expert Instructors', 'Learn at Your Pace', 'Certificate on Completion'].map((f) => (
                                            <span key={f} className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">
                                                ✓ {f}
                                            </span>
                                        ))}
                                    </div>

                                    <Link href="/learn/browse">
                                        <button className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl font-semibold shadow-md hover:shadow-lg hover:scale-105 transition-all">
                                            <Search className="w-4 h-4" />
                                            Browse All Courses
                                            <ChevronRight className="w-4 h-4" />
                                        </button>
                                    </Link>
                                </div>
                            </div>

                            {/* Bottom stats row */}
                            <div className="relative mt-10 pt-8 border-t border-gray-100 grid grid-cols-3 gap-4 text-center">
                                {[
                                    { icon: BookOpen, label: 'Available Courses', value: '50+' },
                                    { icon: Target, label: 'Skill Areas', value: '10+' },
                                    { icon: Award, label: 'Certificates', value: '100%' },
                                ].map((item, i) => (
                                    <div key={i}>
                                        <div className={`w-8 h-8 rounded-lg bg-primary-50 flex items-center justify-center mx-auto mb-2`}>
                                            <item.icon className="w-4 h-4 text-primary-600" />
                                        </div>
                                        <p className="text-lg font-bold text-gray-900">{item.value}</p>
                                        <p className="text-xs text-gray-500">{item.label}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        /* ── Course Cards Grid ── */
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {validEnrollments.map((enrollment: any) => {
                                // Backend populates courseId as an object
                                const course = enrollment.courseId || enrollment.course;
                                // Skip only if truly missing (not just a string ID)
                                if (!course || typeof course !== 'object') return null;
                                if (!course.title) return null;

                                const progress = enrollment.progressPercent ?? 0;
                                // A course is only "completed" if status is completed
                                // AND progress is still 100% (instructor may have added lessons)
                                const isCompleted = enrollment.status === 'completed' && progress >= 100;

                                return (
                                    <div key={enrollment._id} className="group bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all hover:-translate-y-1">
                                        {/* Thumbnail */}
                                        <div className="relative h-44 bg-gradient-to-br from-primary-500 to-primary-700 overflow-hidden">
                                            {course.thumbnail ? (
                                                <img
                                                    src={course.thumbnail}
                                                    alt={course.title}
                                                    className="w-full h-full object-cover"
                                                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                                                />
                                            ) : (
                                                <div className="absolute inset-0 flex items-center justify-center">
                                                    <BookOpen className="w-16 h-16 text-white/30" />
                                                </div>
                                            )}
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                                            <div className="absolute top-3 right-3">
                                                <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${isCompleted ? 'bg-green-500 text-white' : 'bg-white/20 backdrop-blur text-white'}`}>
                                                    {isCompleted ? '✓ Completed' : 'In Progress'}
                                                </span>
                                            </div>
                                            <div className="absolute bottom-3 left-3 right-3">
                                                {/* Progress bar on image */}
                                                <div className="w-full bg-white/30 rounded-full h-1.5">
                                                    <div
                                                        className="bg-white h-1.5 rounded-full transition-all"
                                                        style={{ width: `${progress}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="p-5">
                                            <h3 className="font-bold text-gray-900 mb-1 line-clamp-2">{course.title}</h3>
                                            <p className="text-sm text-gray-500 line-clamp-2 mb-4">{course.description}</p>

                                            <div className="flex items-center justify-between mb-4">
                                                <div>
                                                    <p className="text-xs text-gray-400 mb-1">Progress</p>
                                                    <p className="text-lg font-bold text-primary-600">{progress}%</p>
                                                </div>
                                                <div className="w-16 h-16 relative">
                                                    <svg className="w-16 h-16 -rotate-90" viewBox="0 0 36 36">
                                                        <circle cx="18" cy="18" r="14" fill="none" stroke="#e5e7eb" strokeWidth="3" />
                                                        <circle
                                                            cx="18" cy="18" r="14" fill="none"
                                                            stroke={isCompleted ? '#10b981' : '#6366f1'}
                                                            strokeWidth="3"
                                                            strokeDasharray={`${(progress / 100) * 87.96} 87.96`}
                                                            strokeLinecap="round"
                                                        />
                                                    </svg>
                                                    <div className="absolute inset-0 flex items-center justify-center">
                                                        {isCompleted
                                                            ? <Award className="w-5 h-5 text-green-500" />
                                                            : <Play className="w-4 h-4 text-primary-600" />
                                                        }
                                                    </div>
                                                </div>
                                            </div>

                                            <Link href={isCompleted ? `/learn/certificate/${enrollment._id}` : `/learn/${enrollment._id}`}>
                                                <button className={`w-full py-2.5 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition ${isCompleted
                                                    ? 'bg-green-50 text-green-700 hover:bg-green-100'
                                                    : 'bg-primary-600 text-white hover:bg-primary-700'
                                                    }`}>
                                                    {isCompleted
                                                        ? <><Award className="w-4 h-4" /> View Certificate</>
                                                        : <><Play className="w-4 h-4" /> {progress > 0 ? 'Continue Learning' : 'Start Course'}</>
                                                    }
                                                </button>
                                            </Link>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
