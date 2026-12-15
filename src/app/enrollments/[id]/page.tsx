'use client';

import { useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useGetEnrollmentQuery, useGetLessonProgressByEnrollmentQuery, useDeleteEnrollmentMutation } from '@/store/api';
import { Button } from '@/components/ui/Button';
import {
    ArrowLeft,
    BookOpen,
    Calendar,
    CheckCircle,
    Edit,
    Trash2,
    User,
    AlertCircle,
    Loader2,
    Clock,
    PlayCircle,
    Award,
    XCircle,
    TrendingUp,
    Zap,
    BarChart3,
    Sparkles,
    Video
} from 'lucide-react';
import Link from 'next/link';
import { formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

type StatusConfig = {
    color: string;
    light: string;
    icon: any;
    label: string;
    desc: string;
};

type LessonStatusStyle = {
    bg: string;
    text: string;
    icon: any;
    label: string;
};

type StatusConfigMap = {
    [key: string]: StatusConfig;
};

type LessonStatusMap = {
    [key: string]: LessonStatusStyle;
};

export default function EnrollmentDetailPage() {
    return (
        <ProtectedRoute allowedRoles={['admin', 'instructor', 'student']}>
            <EnrollmentDetailContent />
        </ProtectedRoute>
    );
}

function EnrollmentDetailContent() {
    const { user } = useAuth();
    const params = useParams();
    const router = useRouter();
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [activeTab, setActiveTab] = useState('overview');

    const { data: enrollmentData, isLoading: loading, error: enrollmentError, refetch } = useGetEnrollmentQuery(params.id as string);
    const { data: progressData, isLoading: loadingProgress } = useGetLessonProgressByEnrollmentQuery(params.id as string);
    const [deleteEnrollment, { isLoading: isDeleting }] = useDeleteEnrollmentMutation();

    const enrollment = useMemo(() => enrollmentData?.data?.data || enrollmentData?.data, [enrollmentData]);
    const progress = useMemo(() => {
        const data = progressData?.data?.data?.data || progressData?.data?.data || progressData?.data || [];
        return Array.isArray(data) ? data : [];
    }, [progressData]);

    // Authorization check - verify user can view this enrollment
    const isAdmin = user?.role === 'admin';
    const enrollmentStudentId = enrollment?.studentId?._id || enrollment?.studentId || enrollment?.student?._id || enrollment?.student;
    const enrollmentCourseInstructorId = enrollment?.courseId?.instructorId?._id || enrollment?.courseId?.instructorId || enrollment?.course?.instructorId?._id || enrollment?.course?.instructorId;

    const isStudent = user?.role === 'student' && enrollmentStudentId === user?._id;
    const isInstructor = user?.role === 'instructor' && enrollmentCourseInstructorId === user?._id;
    const canView = isAdmin || isStudent || isInstructor;
    const canDelete = isAdmin; // Only admin can delete enrollments

    const handleDelete = async () => {
        try {
            await deleteEnrollment(params.id as string).unwrap();
            toast.success('Enrollment deleted successfully');
            router.push('/enrollments');
        } catch (error) {
            toast.error('Failed to delete enrollment');
        } finally {
            setShowDeleteModal(false);
        }
    };

    if (loading) {
        return <LoadingSkeleton />;
    }

    if (enrollmentError || !enrollment) {
        return <ErrorState onRetry={refetch} />;
    }

    // Authorization - check if user can view this enrollment
    if (enrollment && !canView) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center max-w-md">
                    <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Access Denied</h2>
                    <p className="text-gray-600 mb-6">
                        You don't have permission to view this enrollment.
                    </p>
                    <Link href="/enrollments">
                        <Button>Back to Enrollments</Button>
                    </Link>
                </div>
            </div>
        );
    }

    const student = enrollment?.studentId && typeof enrollment.studentId === 'object' ? enrollment.studentId : null;
    const course = enrollment?.courseId && typeof enrollment.courseId === 'object' ? enrollment.courseId : null;
    const completedLessons = progress.filter((p: any) => p.status === 'completed').length;
    const inProgressLessons = progress.filter((p: any) => p.status === 'in_progress').length;
    const totalLessons = progress.length || course?.totalLessons || 0;
    const progressPercentage = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

    const averageTimeSpent = progress.reduce((acc: number, p: any) => {
        const time = p.watchedDuration ? Math.floor(p.watchedDuration / 60) : 0;
        return acc + time;
    }, 0) / (progress.length || 1);

    const statusConfigMap: StatusConfigMap = {
        active: { color: 'emerald', light: 'bg-emerald-50', icon: PlayCircle, label: 'Active', desc: 'Student is actively learning' },
        completed: { color: 'blue', light: 'bg-blue-50', icon: Award, label: 'Completed', desc: 'Course completed successfully' },
        dropped: { color: 'rose', light: 'bg-rose-50', icon: XCircle, label: 'Dropped', desc: 'Student discontinued' },
    };

    const statusConfig = statusConfigMap[enrollment.status] || { color: 'gray', light: 'bg-gray-50', icon: Clock, label: enrollment.status, desc: 'Status pending' };
    const StatusIcon = statusConfig.icon;

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
            {/* Hero Section */}
            <div className="relative bg-white border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                        <div className="flex items-start gap-4">
                            <Link href="/enrollments" className="group p-2 hover:bg-gray-100 rounded-xl transition-all">
                                <ArrowLeft className="w-5 h-5 text-gray-500" />
                            </Link>
                            <div>
                                <div className="flex items-center gap-3 mb-2">
                                    <div className={`px-2.5 py-1 ${statusConfig.light} rounded-lg text-xs font-semibold text-${statusConfig.color}-700`}>
                                        {statusConfig.label}
                                    </div>
                                    <div className="text-xs text-gray-400 font-mono">
                                        #{enrollment._id?.slice(-8).toUpperCase()}
                                    </div>
                                </div>
                                <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">Enrollment Overview</h1>
                                <p className="text-gray-500 mt-2">Track student progress and learning analytics</p>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <Link href={`/enrollments/${enrollment._id}/edit`}>
                                <Button variant="secondary" className="gap-2">
                                    <Edit className="w-4 h-4" />
                                    Edit Status
                                </Button>
                            </Link>
                            <Button variant="danger" onClick={() => setShowDeleteModal(true)} className="gap-2">
                                <Trash2 className="w-4 h-4" />
                                Delete
                            </Button>
                        </div>
                    </div>

                    {/* Stats Row */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
                        <div className="bg-emerald-50 rounded-xl p-4">
                            <div className="flex justify-between items-start mb-2">
                                <TrendingUp className="w-5 h-5 text-emerald-600" />
                                <span className="text-2xl font-bold text-emerald-700">{progressPercentage}%</span>
                            </div>
                            <p className="text-sm font-medium text-emerald-800">Completion Rate</p>
                        </div>
                        <div className="bg-blue-50 rounded-xl p-4">
                            <div className="flex justify-between items-start mb-2">
                                <CheckCircle className="w-5 h-5 text-blue-600" />
                                <span className="text-2xl font-bold text-blue-700">{completedLessons}</span>
                            </div>
                            <p className="text-sm font-medium text-blue-800">Lessons Done</p>
                        </div>
                        <div className="bg-amber-50 rounded-xl p-4">
                            <div className="flex justify-between items-start mb-2">
                                <Clock className="w-5 h-5 text-amber-600" />
                                <span className="text-2xl font-bold text-amber-700">{Math.floor(averageTimeSpent)}</span>
                            </div>
                            <p className="text-sm font-medium text-amber-800">Avg Min/Lesson</p>
                        </div>
                        <div className="bg-purple-50 rounded-xl p-4">
                            <div className="flex justify-between items-start mb-2">
                                <Zap className="w-5 h-5 text-purple-600" />
                                <span className="text-2xl font-bold text-purple-700">{inProgressLessons}</span>
                            </div>
                            <p className="text-sm font-medium text-purple-800">In Progress</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Tabs */}
                <div className="flex gap-1 border-b border-gray-200 mb-8">
                    {['overview', 'lessons', 'analytics'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-5 py-2.5 text-sm font-medium rounded-t-lg transition-all ${activeTab === tab
                                ? 'text-primary-600 border-b-2 border-primary-600 bg-primary-50/30'
                                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                                }`}
                        >
                            {tab.charAt(0).toUpperCase() + tab.slice(1)}
                        </button>
                    ))}
                </div>

                {/* Overview Tab */}
                {activeTab === 'overview' && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Left Column */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Student & Course */}
                            <div className="grid sm:grid-cols-2 gap-6">
                                <div className="bg-white rounded-xl border border-gray-100 p-6">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="p-2 bg-blue-100 rounded-lg">
                                            <User className="w-5 h-5 text-blue-600" />
                                        </div>
                                        <h3 className="font-semibold text-gray-900">Student</h3>
                                    </div>
                                    {student ? (
                                        <>
                                            <p className="font-medium text-gray-900">{student.firstName} {student.lastName}</p>
                                            <p className="text-sm text-gray-500 mt-1">{student.email}</p>
                                            <Link href={`/students/${student._id}`} className="mt-3 inline-block text-sm text-primary-600">
                                                View Profile →
                                            </Link>
                                        </>
                                    ) : (
                                        <p className="text-gray-500">Unknown</p>
                                    )}
                                </div>
                                <div className="bg-white rounded-xl border border-gray-100 p-6">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="p-2 bg-purple-100 rounded-lg">
                                            <BookOpen className="w-5 h-5 text-purple-600" />
                                        </div>
                                        <h3 className="font-semibold text-gray-900">Course</h3>
                                    </div>
                                    {course ? (
                                        <>
                                            <p className="font-medium text-gray-900">{course.title}</p>
                                            <p className="text-sm text-gray-500 mt-1">{course.level} • {course.durationHours}h</p>
                                            <Link href={`/courses/${course._id}`} className="mt-3 inline-block text-sm text-primary-600">
                                                View Course →
                                            </Link>
                                        </>
                                    ) : (
                                        <p className="text-gray-500">Unknown</p>
                                    )}
                                </div>
                            </div>

                            {/* Progress Bar */}
                            <div className="bg-white rounded-xl border border-gray-100 p-6">
                                <div className="flex justify-between mb-2">
                                    <span className="text-sm font-medium text-gray-700">Overall Progress</span>
                                    <span className="text-sm font-bold text-primary-600">{progressPercentage}%</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div className="bg-primary-600 h-2 rounded-full transition-all" style={{ width: `${progressPercentage}%` }} />
                                </div>
                                <p className="text-xs text-gray-500 mt-3">{completedLessons} of {totalLessons} lessons completed</p>
                            </div>

                            {/* Timeline */}
                            <div className="bg-white rounded-xl border border-gray-100 p-6">
                                <h3 className="font-semibold text-gray-900 mb-4">Timeline</h3>
                                <div className="space-y-4">
                                    <div className="flex gap-3">
                                        <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0">
                                            <Calendar className="w-4 h-4 text-emerald-600" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-900">Enrolled</p>
                                            <p className="text-xs text-gray-500">{formatDate(enrollment.enrolledAt || enrollment.enrollmentDate)}</p>
                                        </div>
                                    </div>
                                    {enrollment.completedAt && (
                                        <div className="flex gap-3">
                                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                                                <Award className="w-4 h-4 text-blue-600" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-900">Completed</p>
                                                <p className="text-xs text-gray-500">{formatDate(enrollment.completedAt)}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Right Column */}
                        <div className="space-y-6">
                            {/* Status Card */}
                            <div className={`${statusConfig.light} rounded-xl p-6`}>
                                <StatusIcon className={`w-8 h-8 text-${statusConfig.color}-600 mb-3`} />
                                <h3 className="text-lg font-bold text-gray-900">{statusConfig.label}</h3>
                                <p className="text-sm text-gray-600 mt-1">{statusConfig.desc}</p>
                            </div>

                            {/* Quick Stats */}
                            <div className="bg-white rounded-xl border border-gray-100 p-6">
                                <div className="flex items-center gap-2 mb-4">
                                    <BarChart3 className="w-4 h-4 text-gray-400" />
                                    <h3 className="font-semibold text-gray-900">Statistics</h3>
                                </div>
                                <div className="space-y-3">
                                    <div className="flex justify-between">
                                        <span className="text-sm text-gray-600">Total Lessons</span>
                                        <span className="font-semibold">{totalLessons}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-sm text-gray-600">Completed</span>
                                        <span className="font-semibold text-emerald-600">{completedLessons}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-sm text-gray-600">In Progress</span>
                                        <span className="font-semibold text-amber-600">{inProgressLessons}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-sm text-gray-600">Not Started</span>
                                        <span className="font-semibold text-gray-500">{totalLessons - completedLessons - inProgressLessons}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="bg-white rounded-xl border border-gray-100 p-6">
                                <h3 className="font-semibold text-gray-900 mb-3">Quick Actions</h3>
                                <div className="flex flex-col space-y-2">
                                    {student && (
                                        <Link href={`/students/${student._id}`}>
                                            <Button variant="secondary" size="sm" className="w-full justify-start gap-2">
                                                <User className="w-4 h-4" />
                                                Student Profile
                                            </Button>
                                        </Link>
                                    )}
                                    <Link href={`/enrollments/${enrollment._id}/edit`}>
                                        <Button size="sm" className="w-full justify-start gap-2">
                                            <Edit className="w-4 h-4" />
                                            Update Status
                                        </Button>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Lessons Tab */}
                {activeTab === 'lessons' && (
                    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
                            <h3 className="font-semibold text-gray-900">Lesson Progress</h3>
                        </div>
                        {loadingProgress ? (
                            <div className="p-12 text-center">
                                <Loader2 className="w-8 h-8 text-primary-600 animate-spin mx-auto" />
                            </div>
                        ) : progress.length === 0 ? (
                            <div className="p-12 text-center text-gray-500">No lesson progress data</div>
                        ) : (
                            <div className="divide-y divide-gray-100">
                                {progress.map((item: any, idx: number) => {
                                    const lesson = item.lessonId && typeof item.lessonId === 'object' ? item.lessonId : null;
                                    const timeSpent = item.watchedDuration ? Math.floor(item.watchedDuration / 60) : 0;

                                    const statusStyleMap: LessonStatusMap = {
                                        completed: { bg: 'bg-emerald-50', text: 'text-emerald-700', icon: CheckCircle, label: 'Completed' },
                                        in_progress: { bg: 'bg-amber-50', text: 'text-amber-700', icon: PlayCircle, label: 'In Progress' },
                                        not_started: { bg: 'bg-gray-50', text: 'text-gray-600', icon: Clock, label: 'Not Started' }
                                    };

                                    const statusStyle = statusStyleMap[item.status] || { bg: 'bg-gray-50', text: 'text-gray-600', icon: Clock, label: item.status };
                                    const StatusIconLesson = statusStyle.icon;

                                    return (
                                        <div key={item._id} className="p-4 hover:bg-gray-50 transition">
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-3">
                                                        <span className="text-sm text-gray-400 font-mono">#{idx + 1}</span>
                                                        <h4 className="font-medium text-gray-900">{lesson?.title || 'Unknown Lesson'}</h4>
                                                    </div>
                                                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                                                        <span className="flex items-center gap-1">
                                                            <Clock className="w-3 h-3" />
                                                            {timeSpent} min spent
                                                        </span>
                                                        {lesson?.videoDuration && (
                                                            <span className="flex items-center gap-1">
                                                                <Video className="w-3 h-3" />
                                                                {lesson.videoDuration} min total
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                                <span className={`px-2 py-1 rounded-lg text-xs font-medium flex items-center gap-1 ${statusStyle.bg} ${statusStyle.text}`}>
                                                    <StatusIconLesson className="w-3 h-3" />
                                                    {statusStyle.label}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}

                {/* Analytics Tab */}
                {activeTab === 'analytics' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="bg-white rounded-xl border border-gray-100 p-6">
                            <h3 className="font-semibold text-gray-900 mb-4">Learning Metrics</h3>
                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-gray-600">Engagement Score</span>
                                        <span className="font-medium">{Math.min(95, progressPercentage + 20)}%</span>
                                    </div>
                                    <div className="bg-gray-100 rounded-full h-2">
                                        <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${Math.min(95, progressPercentage + 20)}%` }} />
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-gray-600">Consistency</span>
                                        <span className="font-medium">{Math.min(90, progressPercentage + 10)}%</span>
                                    </div>
                                    <div className="bg-gray-100 rounded-full h-2">
                                        <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${Math.min(90, progressPercentage + 10)}%` }} />
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="bg-gradient-to-br from-primary-50 to-primary-100/30 rounded-xl p-6">
                            <div className="flex items-center gap-2 mb-3">
                                <Sparkles className="w-5 h-5 text-primary-600" />
                                <h3 className="font-semibold text-gray-900">AI Insight</h3>
                            </div>
                            <p className="text-sm text-gray-700">
                                {progressPercentage < 30 ? "Low engagement detected. Consider intervention." :
                                    progressPercentage < 70 ? "Good progress! Student is on track." :
                                        "Excellent progress! Student is close to completion."}
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {/* Delete Modal */}
            {showDeleteModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl max-w-md w-full p-6">
                        <div className="text-center">
                            <div className="mx-auto w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4">
                                <Trash2 className="w-6 h-6 text-red-600" />
                            </div>
                            <h3 className="text-lg font-semibold mb-2">Delete Enrollment?</h3>
                            <p className="text-gray-500 mb-6">This action cannot be undone.</p>
                            <div className="flex gap-3">
                                <Button variant="secondary" onClick={() => setShowDeleteModal(false)} className="flex-1">
                                    Cancel
                                </Button>
                                <Button variant="danger" onClick={handleDelete} disabled={isDeleting} className="flex-1">
                                    {isDeleting ? 'Deleting...' : 'Delete'}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// Loading Skeleton
function LoadingSkeleton() {
    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 py-8">
                <div className="animate-pulse space-y-6">
                    <div className="h-8 bg-gray-200 rounded w-64"></div>
                    <div className="grid grid-cols-4 gap-4">
                        {[1, 2, 3, 4].map(i => <div key={i} className="h-24 bg-gray-200 rounded-xl"></div>)}
                    </div>
                    <div className="grid grid-cols-3 gap-8">
                        <div className="col-span-2 space-y-6">
                            <div className="h-48 bg-gray-200 rounded-xl"></div>
                            <div className="h-64 bg-gray-200 rounded-xl"></div>
                        </div>
                        <div className="space-y-6">
                            <div className="h-40 bg-gray-200 rounded-xl"></div>
                            <div className="h-48 bg-gray-200 rounded-xl"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Error State
function ErrorState({ onRetry }: { onRetry: () => void }) {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
                <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Failed to Load</h3>
                <p className="text-gray-500 mb-4">Could not load enrollment details</p>
                <Button onClick={onRetry}>Try Again</Button>
            </div>
        </div>
    );
}
