'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useGetLessonsQuery, useGetSectionsQuery, useDeleteLessonMutation } from '@/store/api';
import { useAuth } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Section } from '@/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { Plus, Edit, Trash2, Video, FileText, ClipboardCheck, BookOpen } from 'lucide-react';
import { formatDuration } from '@/lib/utils';
import { showError, showSuccess } from '@/lib/toast';

export default function LessonsPage() {
    return (
        <ProtectedRoute allowedRoles={['admin', 'instructor']}>
            <LessonsContent />
        </ProtectedRoute>
    );
}

function LessonsContent() {
    const { user } = useAuth();
    const isInstructor = user?.role === 'instructor';
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [deletingTitle, setDeletingTitle] = useState<string>('');

    // Step 1: Get instructor's sections (filtered by their courses)
    const { data: sectionsData } = useGetSectionsQuery(
        isInstructor ? { instructorId: user?._id } : {}
    );

    // Step 2: Build sections map + extract IDs
    const sections = useMemo(() => {
        const data = sectionsData?.data?.data || sectionsData?.data || [];
        if (!Array.isArray(data)) return {};
        return data.reduce((acc: any, s: Section) => {
            acc[s._id] = s;
            return acc;
        }, {});
    }, [sectionsData]);

    const mySectionIds = useMemo(() => Object.keys(sections), [sections]);

    // Step 3: Fetch lessons — for instructors, filter by their sectionIds at API level
    const { data: lessonsData, isLoading } = useGetLessonsQuery(
        isInstructor
            ? (mySectionIds.length > 0 ? { sectionIds: mySectionIds.join(',') } : { sectionIds: '__none__' })
            : {}
    );

    const [deleteLesson] = useDeleteLessonMutation();

    // Step 4: Extract lessons (backend already filtered for instructors)
    const lessons = useMemo(() => {
        const data = lessonsData?.data?.data || lessonsData?.data || [];
        return Array.isArray(data) ? data : [];
    }, [lessonsData]);

    const handleDeleteClick = (id: string, title: string) => {
        setDeletingId(id);
        setDeletingTitle(title);
        setDeleteModalOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!deletingId) return;
        try {
            await deleteLesson(deletingId).unwrap();
            showSuccess('Lesson deleted successfully!');
            setDeleteModalOpen(false);
            setDeletingId(null);
        } catch (error) {
            showError('Failed to delete lesson');
        }
    };

    const getLessonIcon = (type: string) => {
        switch (type) {
            case 'video': return <Video className="w-5 h-5" />;
            case 'quiz': return <ClipboardCheck className="w-5 h-5" />;
            case 'assignment': return <FileText className="w-5 h-5" />;
            default: return <BookOpen className="w-5 h-5" />;
        }
    };

    const getLessonBadge = (type: string) => {
        const variants: any = { video: 'info', text: 'default', quiz: 'warning', assignment: 'success' };
        return variants[type] || 'default';
    };

    if (isLoading) {
        return <div className="text-center py-12">Loading lessons...</div>;
    }

    return (
        <>
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold">Lessons</h1>
                        <p className="text-gray-600 mt-1">Manage course lessons and content</p>
                    </div>
                    <Link href="/lessons/new">
                        <Button>
                            <Plus className="w-4 h-4 mr-2" />
                            Add Lesson
                        </Button>
                    </Link>
                </div>

                <div className="grid gap-4">
                    {lessons.length === 0 ? (
                        <Card>
                            <div className="text-center py-12">
                                <BookOpen className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                                <p className="text-gray-600">No lessons found</p>
                            </div>
                        </Card>
                    ) : (
                        lessons.map((lesson: any) => {
                            // sectionId is populated as object from backend
                            const sectionObj = lesson.sectionId && typeof lesson.sectionId === 'object'
                                ? lesson.sectionId
                                : sections[lesson.sectionId as string];

                            return (
                                <Card key={lesson._id}>
                                    <div className="flex justify-between items-start">
                                        <div className="flex gap-4 flex-1">
                                            <div className="text-gray-400 mt-1">
                                                {getLessonIcon(lesson.type)}
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <h3 className="text-lg font-bold">{lesson.title}</h3>
                                                    <Badge variant={getLessonBadge(lesson.type)}>
                                                        {lesson.type?.toUpperCase()}
                                                    </Badge>
                                                    <Badge variant="info">Order: {lesson.order}</Badge>
                                                    {!lesson.isPublished && (
                                                        <Badge variant="warning">Draft</Badge>
                                                    )}
                                                </div>
                                                {lesson.description && (
                                                    <p className="text-gray-600 mb-2">{lesson.description}</p>
                                                )}
                                                <div className="flex gap-4 text-sm text-gray-500">
                                                    {sectionObj && <span>Section: {sectionObj.title}</span>}
                                                    <span>Duration: {formatDuration(lesson.videoDuration || lesson.duration)}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <Link href={`/lessons/${lesson._id}/edit`}>
                                                <Button variant="ghost" size="sm">
                                                    <Edit className="w-4 h-4" />
                                                </Button>
                                            </Link>
                                            <Button variant="ghost" size="sm" onClick={() => handleDeleteClick(lesson._id, lesson.title)}>
                                                <Trash2 className="w-4 h-4 text-red-600" />
                                            </Button>
                                        </div>
                                    </div>
                                </Card>
                            );
                        })
                    )}
                </div>
            </div>
            <ConfirmModal
                isOpen={deleteModalOpen}
                onClose={() => { setDeleteModalOpen(false); setDeletingId(null); }}
                onConfirm={handleDeleteConfirm}
                title="Delete Lesson"
                message={`Are you sure you want to delete "${deletingTitle}"? This action cannot be undone.`}
                confirmText="Delete Lesson"
                cancelText="Cancel"
                variant="danger"
            />
        </>
    );
}
