'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useGetSectionsQuery, useGetCoursesQuery, useDeleteSectionMutation } from '@/store/api';
import { useAuth } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Course } from '@/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { Plus, Edit, Trash2, BookOpen } from 'lucide-react';
import { showError, showSuccess } from '@/lib/toast';

export default function SectionsPage() {
    return (
        <ProtectedRoute allowedRoles={['admin', 'instructor']}>
            <SectionsPageContent />
        </ProtectedRoute>
    );
}

function SectionsPageContent() {
    const { user } = useAuth();
    const [selectedCourse, setSelectedCourse] = useState<string>('all');
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [deletingTitle, setDeletingTitle] = useState<string>('');

    // Filter courses by instructor if not admin
    const isInstructor = user?.role === 'instructor';
    // Pass instructorId to API so backend filters at query level
    const { data: sectionsData, isLoading } = useGetSectionsQuery(
        isInstructor ? { instructorId: user?._id } : {}
    );
    const { data: coursesData } = useGetCoursesQuery(
        isInstructor ? { instructorId: user?._id } : {}
    );
    const [deleteSection] = useDeleteSectionMutation();

    const sections = useMemo(() => {
        const data = sectionsData?.data || [];
        return Array.isArray(data) ? data : [];
    }, [sectionsData]);

    const courses = useMemo(() => {
        const data = coursesData?.data?.data || [];
        if (Array.isArray(data)) {
            return data.reduce((acc: any, course: Course) => {
                acc[course._id] = course;
                return acc;
            }, {});
        }
        return {};
    }, [coursesData]);

    // Filter sections to only show instructor's own course sections
    const filteredSectionsByOwnership = useMemo(() => {
        if (!isInstructor) return sections; // Admin sees all

        const instructorCourseIds = Object.keys(courses);
        return sections.filter((s: any) => {
            if (!s.courseId) return false;
            const courseId = typeof s.courseId === 'string' ? s.courseId : s.courseId._id;
            return instructorCourseIds.includes(courseId);
        });
    }, [sections, courses, isInstructor]);

    const handleDeleteClick = (id: string, title: string) => {
        setDeletingId(id);
        setDeletingTitle(title);
        setDeleteModalOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!deletingId) return;
        try {
            await deleteSection(deletingId).unwrap();
            showSuccess('Section deleted successfully!');
            setDeleteModalOpen(false);
            setDeletingId(null);
        } catch (error) {
            console.error('Error deleting section:', error);
            showError('Failed to delete section');
        }
    };

    const filteredSections =
        selectedCourse === 'all'
            ? filteredSectionsByOwnership
            : filteredSectionsByOwnership.filter((s: any) => {
                if (!s.courseId) return false;

                const courseId =
                    typeof s.courseId === 'string'
                        ? s.courseId
                        : s.courseId._id;

                return courseId === selectedCourse;
            });


    if (isLoading) {
        return <div className="text-center py-12">Loading sections...</div>;
    }

    return (
        <>

            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold">Course Sections</h1>
                        <p className="text-gray-600 mt-1">Manage course sections and their content</p>
                    </div>
                    <Link href="/sections/new">
                        <Button>
                            <Plus className="w-4 h-4 mr-2" />
                            Add Section
                        </Button>
                    </Link>
                </div>

                <Card>
                    <div className="flex gap-4 items-center">
                        <label className="text-sm font-medium">Filter by Course:</label>
                        <select
                            value={selectedCourse}
                            onChange={(e) => setSelectedCourse(e.target.value)}
                            className="px-3 py-2 border rounded-lg"
                        >
                            <option value="all">All Courses</option>
                            {(Object.values(courses) as Course[]).map((course: Course) => (
                                <option key={course._id} value={course._id}>
                                    {course.title}
                                </option>
                            ))}
                        </select>
                    </div>
                </Card>

                <div className="grid gap-4">
                    {filteredSections.length === 0 ? (
                        <Card>
                            <div className="text-center py-12">
                                <BookOpen className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                                <p className="text-gray-600">No sections found</p>
                            </div>
                        </Card>
                    ) : (
                        filteredSections.map((section) => {
                            const courseId = section.courseId
                                ? (typeof section.courseId === 'string'
                                    ? section.courseId
                                    : section.courseId._id)
                                : null;
                            const course = courseId ? courses[courseId] : null;

                            return (
                                <Card key={section._id}>
                                    <div className="flex justify-between items-start">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <h3 className="text-xl font-bold">{section.title}</h3>
                                                <Badge variant="info">Order: {section.order}</Badge>
                                            </div>
                                            {section.description && (
                                                <p className="text-gray-600 mb-3">{section.description}</p>
                                            )}
                                            {course && (
                                                <div className="flex items-center gap-2 text-sm text-gray-500">
                                                    <BookOpen className="w-4 h-4" />
                                                    <span>{course.title}</span>
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex gap-2">
                                            <Link href={`/sections/${section._id}/edit`}>
                                                <Button variant="ghost" size="sm">
                                                    <Edit className="w-4 h-4" />
                                                </Button>
                                            </Link>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleDeleteClick(section._id, section.title)}
                                            >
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
                title="Delete Section"
                message={`Are you sure you want to delete "${deletingTitle}"? This will also remove all lessons inside it. This action cannot be undone.`}
                confirmText="Delete Section"
                cancelText="Cancel"
                variant="danger"
            />
        </>
    );
}
