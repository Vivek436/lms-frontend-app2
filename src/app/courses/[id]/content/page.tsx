'use client';

import { useState, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import {
    useGetCourseQuery,
    useGetSectionsByCourseQuery,
    useDeleteSectionMutation,
    useDeleteLessonMutation,
    useClaimCourseMutation,
} from '@/store/api';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
    ArrowLeft,
    Plus,
    Edit,
    Trash2,
    BookOpen,
    Video,
    Clock,
    ChevronDown,
    ChevronUp,
    Layers,
    AlertCircle
} from 'lucide-react';
import Link from 'next/link';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { useRouter } from 'next/navigation';
import { showError, showSuccess } from '@/lib/toast';
import toast from 'react-hot-toast';

export default function CourseContentPage() {
    return (
        <ProtectedRoute allowedRoles={['admin', 'instructor']}>
            <CourseContentPageContent />
        </ProtectedRoute>
    );
}

function CourseContentPageContent() {
    const { user } = useAuth();
    const params = useParams();
    const router = useRouter();
    const courseId = params.id as string;

    const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<{ type: 'section' | 'lesson', id: string } | null>(null);

    // RTK Query hooks — use course-scoped queries for efficiency
    const { data: courseData, isLoading: fetchingCourse } = useGetCourseQuery(courseId);
    const { data: sectionsData, isLoading: fetchingSections } = useGetSectionsByCourseQuery(courseId, { skip: !courseId });
    const [deleteSection, { isLoading: deletingSection }] = useDeleteSectionMutation();
    const [deleteLesson, { isLoading: deletingLesson }] = useDeleteLessonMutation();
    const [claimCourse, { isLoading: claiming }] = useClaimCourseMutation();

    const course = courseData?.data?.data || courseData?.data;

    // Authorization check - verify instructor owns this course (always compare as strings)
    const isAdmin = user?.role === 'admin';
    const courseInstructorId = (course?.instructorId?._id || course?.instructorId)?.toString();
    const isOwner = isAdmin || (!!courseInstructorId && courseInstructorId === user?._id?.toString());

    // Sections from the course-scoped query
    const courseSections = useMemo(() => {
        const sections = sectionsData?.data?.data || sectionsData?.data || [];
        return Array.isArray(sections)
            ? [...sections].sort((a: any, b: any) => (a.order || 0) - (b.order || 0))
            : [];
    }, [sectionsData]);

    // All lessons embedded in sections (populated by backend), fallback to empty
    const getLessonsForSection = (sectionId: string) => {
        const section = courseSections.find((s: any) => s._id === sectionId);
        const lessons: any[] = section?.lessons || [];
        return [...lessons].sort((a: any, b: any) => (a.order || 0) - (b.order || 0));
    };

    // Total lesson count across all sections (only this course)
    const totalLessons = useMemo(() => {
        return courseSections.reduce((sum: number, s: any) => sum + (s.lessons?.length || 0), 0);
    }, [courseSections]);

    const toggleSection = (sectionId: string) => {
        const newExpanded = new Set(expandedSections);
        if (newExpanded.has(sectionId)) {
            newExpanded.delete(sectionId);
        } else {
            newExpanded.add(sectionId);
        }
        setExpandedSections(newExpanded);
    };

    const handleDeleteClick = (type: 'section' | 'lesson', id: string) => {
        setDeleteTarget({ type, id });
        setDeleteModalOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!deleteTarget) return;

        try {
            if (deleteTarget.type === 'section') {
                await deleteSection(deleteTarget.id).unwrap();
                showSuccess('Section deleted successfully!');
            } else {
                await deleteLesson(deleteTarget.id).unwrap();
                showSuccess('Lesson deleted successfully!');
            }
            setDeleteModalOpen(false);
            setDeleteTarget(null);
        } catch (error: any) {
            showError(error?.data?.message || `Failed to delete ${deleteTarget.type}`);
        }
    };

    const isLoading = fetchingCourse || fetchingSections;

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading course content...</p>
                </div>
            </div>
        );
    }

    // Authorization check - show error if user doesn't own this course
    if (course && !isOwner) {
        const isUnassigned = !courseInstructorId;
        const isInstructor = user?.role === 'instructor';

        if (isInstructor && isUnassigned) {
            return (
                <div className="flex items-center justify-center min-h-[400px]">
                    <div className="text-center max-w-md">
                        <AlertCircle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
                        <h2 className="text-2xl font-bold text-gray-800 mb-2">Course Not Assigned</h2>
                        <p className="text-gray-600 mb-6">
                            This course doesn't have an instructor yet. Claim it to manage its content.
                        </p>
                        <div className="flex gap-3 justify-center">
                            <Button
                                onClick={async () => {
                                    try {
                                        await claimCourse(courseId).unwrap();
                                        toast.success('Course claimed! You can now manage its content.');
                                        router.refresh();
                                    } catch (err: any) {
                                        toast.error(err?.data?.message || 'Failed to claim course');
                                    }
                                }}
                                isLoading={claiming}
                            >
                                Claim This Course
                            </Button>
                            <Link href="/courses">
                                <Button variant="secondary">Back to Courses</Button>
                            </Link>
                        </div>
                    </div>
                </div>
            );
        }

        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center max-w-md">
                    <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Access Denied</h2>
                    <p className="text-gray-600 mb-6">
                        You don't have permission to manage this course content. Only the course instructor or admin can access this.
                    </p>
                    <Link href="/courses">
                        <Button>Back to Courses</Button>
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Link href={`/courses/${courseId}`} className="btn btn-secondary p-2">
                    <ArrowLeft className="w-5 h-5" />
                </Link>
                <div className="flex-1">
                    <h1 className="text-2xl sm:text-3xl font-bold">Course Content</h1>
                    <p className="text-sm text-gray-600 mt-1">{course?.title}</p>
                </div>
                <Link href={`/sections/new?courseId=${courseId}`}>
                    <Button className="flex items-center gap-2">
                        <Plus className="w-4 h-4" />
                        <span className="hidden sm:inline">Add Section</span>
                    </Button>
                </Link>
            </div>

            {/* Course Summary */}
            <Card className="bg-gradient-to-r from-primary-50 to-purple-50 border-primary-100">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                    <div>
                        <div className="flex items-center justify-center gap-2 mb-1">
                            <Layers className="w-5 h-5 text-primary-600" />
                            <span className="text-2xl font-bold text-gray-900">{courseSections.length}</span>
                        </div>
                        <p className="text-sm text-gray-600">Sections</p>
                    </div>
                    <div>
                        <div className="flex items-center justify-center gap-2 mb-1">
                            <BookOpen className="w-5 h-5 text-purple-600" />
                            <span className="text-2xl font-bold text-gray-900">{totalLessons}</span>
                        </div>
                        <p className="text-sm text-gray-600">Total Lessons</p>
                    </div>
                    <div>
                        <div className="flex items-center justify-center gap-2 mb-1">
                            <Clock className="w-5 h-5 text-green-600" />
                            <span className="text-2xl font-bold text-gray-900">{course?.durationHours || 0}</span>
                        </div>
                        <p className="text-sm text-gray-600">Hours</p>
                    </div>
                </div>
            </Card>

            {/* Sections List */}
            {courseSections.length === 0 ? (
                <Card>
                    <div className="text-center py-12">
                        <Layers className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No sections yet</h3>
                        <p className="text-gray-600 mb-6">Get started by creating your first section</p>
                        <Link href={`/sections/new?courseId=${courseId}`}>
                            <Button className="inline-flex items-center gap-2">
                                <Plus className="w-4 h-4" />
                                Create First Section
                            </Button>
                        </Link>
                    </div>
                </Card>
            ) : (
                <div className="space-y-4">
                    {courseSections.map((section: any, index: number) => {
                        const sectionLessons = getLessonsForSection(section._id);
                        const isExpanded = expandedSections.has(section._id);

                        return (
                            <Card key={section._id} className="overflow-hidden">
                                {/* Section Header */}
                                <div
                                    className="flex items-center gap-4 p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                                    onClick={() => toggleSection(section._id)}
                                >
                                    <div className="flex-shrink-0 w-8 h-8 bg-primary-100 text-primary-600 rounded-lg flex items-center justify-center font-semibold">
                                        {index + 1}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-semibold text-gray-900 truncate">{section.title}</h3>
                                        <p className="text-sm text-gray-600">
                                            {sectionLessons.length} lesson{sectionLessons.length !== 1 ? 's' : ''}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Link
                                            href={`/sections/${section._id}/edit`}
                                            onClick={(e) => e.stopPropagation()}
                                            className="p-2 text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                                        >
                                            <Edit className="w-4 h-4" />
                                        </Link>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleDeleteClick('section', section._id);
                                            }}
                                            className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                        {isExpanded ? (
                                            <ChevronUp className="w-5 h-5 text-gray-400" />
                                        ) : (
                                            <ChevronDown className="w-5 h-5 text-gray-400" />
                                        )}
                                    </div>
                                </div>

                                {/* Section Lessons */}
                                {isExpanded && (
                                    <div className="border-t border-gray-100 bg-gray-50">
                                        {sectionLessons.length === 0 ? (
                                            <div className="p-8 text-center">
                                                <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                                                <p className="text-gray-600 mb-4">No lessons in this section</p>
                                                <Link href={`/lessons/new?sectionId=${section._id}`}>
                                                    <Button size="sm" className="inline-flex items-center gap-2">
                                                        <Plus className="w-4 h-4" />
                                                        Add Lesson
                                                    </Button>
                                                </Link>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="divide-y divide-gray-100">
                                                    {sectionLessons.map((lesson: any, lessonIndex: number) => (
                                                        <div
                                                            key={lesson._id}
                                                            className="p-4 flex items-center gap-4 hover:bg-white transition-colors"
                                                        >
                                                            <div className="flex-shrink-0 w-6 h-6 bg-white rounded-md flex items-center justify-center text-sm text-gray-600 font-medium">
                                                                {lessonIndex + 1}
                                                            </div>
                                                            <Video className="w-5 h-5 text-purple-500 flex-shrink-0" />
                                                            <div className="flex-1 min-w-0">
                                                                <h4 className="font-medium text-gray-900 truncate">{lesson.title}</h4>
                                                                {lesson.durationMinutes && (
                                                                    <p className="text-sm text-gray-600 flex items-center gap-1">
                                                                        <Clock className="w-3 h-3" />
                                                                        {lesson.durationMinutes} min
                                                                    </p>
                                                                )}
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <Link
                                                                    href={`/lessons/${lesson._id}/edit`}
                                                                    className="p-2 text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                                                                >
                                                                    <Edit className="w-4 h-4" />
                                                                </Link>
                                                                <button
                                                                    onClick={() => handleDeleteClick('lesson', lesson._id)}
                                                                    className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                                >
                                                                    <Trash2 className="w-4 h-4" />
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                                <div className="p-4 border-t border-gray-200">
                                                    <Link href={`/lessons/new?sectionId=${section._id}`}>
                                                        <Button
                                                            variant="secondary"
                                                            size="sm"
                                                            className="w-full flex items-center justify-center gap-2"
                                                        >
                                                            <Plus className="w-4 h-4" />
                                                            Add Lesson to Section
                                                        </Button>
                                                    </Link>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                )}
                            </Card>
                        );
                    })}
                </div>
            )}

            {/* Delete Confirmation Modal */}
            <ConfirmModal
                isOpen={deleteModalOpen}
                onClose={() => {
                    setDeleteModalOpen(false);
                    setDeleteTarget(null);
                }}
                onConfirm={handleDeleteConfirm}
                title={`Delete ${deleteTarget?.type === 'section' ? 'Section' : 'Lesson'}`}
                message={`Are you sure you want to delete this ${deleteTarget?.type}? This action cannot be undone.${deleteTarget?.type === 'section' ? ' All lessons in this section will also be deleted.' : ''
                    }`}
                confirmText={`Delete ${deleteTarget?.type === 'section' ? 'Section' : 'Lesson'}`}
                cancelText="Cancel"
                isLoading={deletingSection || deletingLesson}
                variant="danger"
            />
        </div>
    );
}
