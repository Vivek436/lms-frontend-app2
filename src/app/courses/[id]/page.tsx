"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useGetCourseQuery, useUpdateCourseMutation, useDeleteCourseMutation, useGetCourseReviewsQuery } from "@/store/api";
import { StarDisplay } from "@/components/StarRating";
import { useAuth } from "@/contexts/AuthContext";
import {
    ArrowLeft,
    Edit,
    Trash2,
    BookOpen,
    Clock,
    Users,
    Star,
    Tag,
    Globe,
    Layers,
    CheckCircle,
    AlertCircle,
    TrendingUp,
    Award,
    FileText,
    Share2
} from "lucide-react";
import Link from "next/link";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { showError, showSuccess } from "@/lib/toast";

export default function CourseDetailPage() {
    const params = useParams();
    const router = useRouter();
    const courseId = params.id as string;
    const { user } = useAuth();
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    const { data: courseData, isLoading, error, refetch } = useGetCourseQuery(courseId);
    const [updateCourse, { isLoading: updatingCourse }] = useUpdateCourseMutation();
    const [deleteCourse, { isLoading: deletingCourse }] = useDeleteCourseMutation();

    const handleDelete = async () => {
        try {
            await deleteCourse(courseId).unwrap();
            showSuccess('Course deleted successfully!');
            router.push("/courses");
        } catch (error: any) {
            showError(error?.data?.message || 'Failed to delete course');
            setShowDeleteModal(false);
        }
    };

    const handleStatusChange = async (isPublished: boolean) => {
        try {
            await updateCourse({
                id: courseId,
                data: { status: isPublished ? 'published' : 'draft' }
            }).unwrap();
            showSuccess(`Course ${isPublished ? 'published' : 'unpublished'} successfully!`);
        } catch (error: any) {
            showError(error?.data?.message || 'Failed to update status');
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
                <div className="text-center">
                    <div className="relative">
                        <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary-200 border-t-primary-600 mx-auto mb-4"></div>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <BookOpen className="w-6 h-6 text-primary-600 animate-pulse" />
                        </div>
                    </div>
                    <p className="text-gray-600 font-medium mt-4">Loading course details...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
                <div className="text-center max-w-md">
                    <div className="bg-red-100 rounded-full p-4 w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                        <AlertCircle className="w-10 h-10 text-red-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">Failed to Load Course</h3>
                    <p className="text-gray-600 mb-6">Unable to fetch course details. Please try again.</p>
                    <button onClick={() => refetch()} className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    const course = courseData?.data;
    const isPublished = course?.status === 'published';

    // Authorization: only owner instructor or admin can edit/delete/publish
    const isAdmin = user?.role === 'admin';
    const isInstructor = user?.role === 'instructor';
    const courseInstructorId = (course?.instructorId?._id || course?.instructorId)?.toString();
    const canManage = isAdmin || (isInstructor && !!courseInstructorId && courseInstructorId === user?._id?.toString());

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">

                {/* Header Section */}
                <div className="mb-8">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <Link
                                href={user?.role === 'student' ? '/learn/browse' : '/courses'}
                                aria-label="Back"
                                className="p-2 hover:bg-white rounded-xl transition-colors group"
                            >
                                <ArrowLeft className="w-5 h-5 text-gray-500 group-hover:text-primary-600" />
                            </Link>
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <div className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${isPublished
                                        ? 'bg-green-100 text-green-700'
                                        : 'bg-orange-100 text-orange-700'
                                        }`}>
                                        {isPublished ? 'Published' : 'Draft'}
                                    </div>
                                    {isPublished && (
                                        <div className="flex items-center gap-1 text-xs text-green-600">
                                            <CheckCircle className="w-3 h-3" />
                                            <span>Live</span>
                                        </div>
                                    )}
                                </div>
                                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900">
                                    {course.title}
                                </h1>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {canManage && (
                                <>
                                    <button
                                        onClick={() => handleStatusChange(!isPublished)}
                                        disabled={updatingCourse}
                                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${isPublished
                                            ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                                            : 'bg-green-100 text-green-700 hover:bg-green-200'
                                            }`}
                                    >
                                        {updatingCourse ? (
                                            <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                                        ) : (
                                            isPublished ? 'Unpublish' : 'Publish'
                                        )}
                                    </button>
                                    <Link href={`/courses/${courseId}/content`}>
                                        <button className="px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-all text-sm font-medium flex items-center gap-2">
                                            <Layers className="w-4 h-4" />
                                            Manage Content
                                        </button>
                                    </Link>
                                    <Link href={`/courses/${courseId}/edit`}>
                                        <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-all text-sm font-medium flex items-center gap-2">
                                            <Edit className="w-4 h-4" />
                                            Edit
                                        </button>
                                    </Link>
                                    <button
                                        onClick={() => setShowDeleteModal(true)}
                                        className="px-4 py-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all text-sm font-medium flex items-center gap-2"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                        Delete
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column - Main Info */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Description Card */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                            <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                                <FileText className="w-5 h-5 text-primary-600" />
                                About This Course
                            </h2>
                            <p className="text-gray-600 leading-relaxed">{course.description}</p>
                        </div>

                        {/* Course Stats Grid */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                                        <Clock className="w-5 h-5 text-blue-600" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Duration</p>
                                        <p className="text-xl font-bold text-gray-900">{course.durationHours} hours</p>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center">
                                        <Layers className="w-5 h-5 text-purple-600" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Total Lessons</p>
                                        <p className="text-xl font-bold text-gray-900">{course.totalLessons}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center">
                                        <Users className="w-5 h-5 text-green-600" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Enrollments</p>
                                        <p className="text-xl font-bold text-gray-900">{course.enrollmentCount || 0}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="w-10 h-10 bg-yellow-50 rounded-xl flex items-center justify-center">
                                        <Star className="w-5 h-5 text-yellow-600" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Rating</p>
                                        <p className="text-xl font-bold text-gray-900">
                                            {course.ratingCount > 0 && course.rating ? course.rating.toFixed(1) : '—'}
                                            {course.ratingCount > 0 && (
                                                <span className="ml-1 text-sm font-normal text-gray-500">({course.ratingCount})</span>
                                            )}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Course Details */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                            <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                                <Tag className="w-5 h-5 text-primary-600" />
                                Course Information
                            </h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="flex items-start gap-3">
                                    <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                        <TrendingUp className="w-4 h-4 text-gray-600" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Level</p>
                                        <p className="font-medium text-gray-800 capitalize">{course.level}</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                        <Tag className="w-4 h-4 text-gray-600" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Category</p>
                                        <p className="font-medium text-gray-800">{course.category}</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                        <DollarSign className="w-4 h-4 text-gray-600" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Price</p>
                                        <p className="font-medium text-primary-600 font-bold">₹{course.price}</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                        <Globe className="w-4 h-4 text-gray-600" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Language</p>
                                        <p className="font-medium text-gray-800">{course.language || "English"}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Prerequisites */}
                        {course.prerequisites && (
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                                <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                                    <AlertCircle className="w-5 h-5 text-primary-600" />
                                    Prerequisites
                                </h2>
                                <p className="text-gray-600">{course.prerequisites}</p>
                            </div>
                        )}

                        <CourseReviews courseId={courseId} />
                    </div>

                    {/* Right Column - Sidebar */}
                    <div className="space-y-6">
                        {/* Instructor Card */}
                        {course.instructorId && typeof course.instructorId === 'object' && (
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                                <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
                                    Course Instructor
                                </h2>
                                <div className="flex items-center gap-4">
                                    <div className="w-16 h-16 bg-gradient-to-r from-primary-500 to-primary-700 rounded-2xl flex items-center justify-center text-white font-bold text-xl">
                                        {course.instructorId.firstName?.[0] || 'I'}{course.instructorId.lastName?.[0] || 'I'}
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-gray-900">
                                            {course.instructorId.firstName || 'Instructor'} {course.instructorId.lastName || ''}
                                        </h3>
                                        {course.instructorId.email && (
                                            <p className="text-sm text-gray-500 break-all">{course.instructorId.email}</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Student call to action */}
                        {user?.role === 'student' && (
                            <div className="bg-gradient-to-r from-primary-50 to-purple-50 rounded-2xl p-6 border border-primary-100">
                                <p className="text-2xl font-bold text-gray-900">{course.price > 0 ? `₹${course.price}` : 'Free'}</p>
                                <p className="mt-1 text-sm text-gray-600">Lifetime access to every lesson in this course.</p>
                                <Link
                                    href="/learn/browse"
                                    className="mt-4 flex w-full items-center justify-center rounded-xl bg-primary-600 py-2.5 text-sm font-medium text-white hover:bg-primary-700"
                                >
                                    {course.price > 0 ? 'Buy from the catalogue' : 'Enroll from the catalogue'}
                                </Link>
                            </div>
                        )}

                        {/* Actions Card */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                            <h3 className="font-semibold text-gray-800 mb-3">Quick Actions</h3>
                            <div className="space-y-2 flex flex-col">
                                {canManage && (
                                    <>
                                        <Link href={`/courses/${courseId}/content`}>
                                            <button className="w-full py-2.5 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition text-sm font-medium flex items-center justify-center gap-2">
                                                <BookOpen className="w-4 h-4" />
                                                Manage Sections & Lessons
                                            </button>
                                        </Link>
                                        <Link href={`/courses/${courseId}/edit`}>
                                            <button className="w-full py-2.5 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition text-sm font-medium flex items-center justify-center gap-2">
                                                <Edit className="w-4 h-4" />
                                                Edit Course Details
                                            </button>
                                        </Link>
                                    </>
                                )}
                                <button
                                    type="button"
                                    onClick={async () => {
                                        try {
                                            await navigator.clipboard.writeText(window.location.href);
                                            showSuccess('Course link copied');
                                        } catch {
                                            showError('Could not copy the link');
                                        }
                                    }}
                                    className="w-full py-2.5 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 transition text-sm font-medium flex items-center justify-center gap-2"
                                >
                                    <Share2 className="w-4 h-4" />
                                    Copy course link
                                </button>
                            </div>
                        </div>

                        {/* Dates Card */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                                Important Dates
                            </h3>
                            <div className="space-y-2 text-sm">
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-500">Created</span>
                                    <span className="text-gray-700">{new Date(course.createdAt).toLocaleDateString()}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-500">Last Updated</span>
                                    <span className="text-gray-700">{new Date(course.updatedAt).toLocaleDateString()}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Delete Confirmation Modal */}
            <ConfirmModal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={handleDelete}
                title="Delete Course"
                message="Are you sure you want to delete this course? This action cannot be undone and all associated data including sections, lessons, and enrollments will be permanently removed."
                confirmText="Delete Course"
                cancelText="Cancel"
                isLoading={deletingCourse}
                variant="danger"
            />
        </div>
    );
}

function CourseReviews({ courseId }: { courseId: string }) {
    const { data, isLoading } = useGetCourseReviewsQuery(courseId, { skip: !courseId });
    const reviews: any[] = (data as any)?.data || (Array.isArray(data) ? data : []);
    const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

    return (
        <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6" aria-labelledby="reviews-heading">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 id="reviews-heading" className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                    <Star className="w-5 h-5 text-primary-600" />
                    Student reviews
                </h2>
                {reviews.length > 0 && <StarDisplay rating={avg} count={reviews.length} />}
            </div>
            {isLoading ? (
                <p className="text-sm text-gray-500">Loading reviews…</p>
            ) : reviews.length === 0 ? (
                <p className="text-sm text-gray-500">No reviews yet. Students can review a course once they are halfway through.</p>
            ) : (
                <ul className="divide-y divide-gray-100">
                    {reviews.map((r) => (
                        <li key={r._id} className="py-4 first:pt-0 last:pb-0">
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-100 text-sm font-semibold text-primary-700">
                                        {(r.reviewer?.name || 'S').charAt(0)}
                                    </span>
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">{r.reviewer?.name || 'Student'}</p>
                                        <StarDisplay rating={r.rating} showValue={false} />
                                    </div>
                                </div>
                                {r.date && <span className="text-xs text-gray-400">{new Date(r.date).toLocaleDateString('en-IN')}</span>}
                            </div>
                            {r.review && <p className="mt-2 whitespace-pre-wrap text-sm text-gray-600">{r.review}</p>}
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

// Helper component
function DollarSign(props: any) {
    return (
        <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="1" x2="12" y2="23" />
            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
    );
}