'use client';

import { useMemo, useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useGetSectionQuery, useGetCoursesQuery, useUpdateSectionMutation, useGetCourseQuery, useClaimCourseMutation } from '@/store/api';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { showError } from '@/lib/toast';
import toast from 'react-hot-toast';

export default function EditSectionPage() {
    return (
        <ProtectedRoute allowedRoles={['admin', 'instructor']}>
            <EditSectionContent />
        </ProtectedRoute>
    );
}

function EditSectionContent() {
    const { user } = useAuth();
    const router = useRouter();
    const params = useParams();
    const sectionId = params.id as string;
    const { data: sectionData, isLoading: loadingSection } = useGetSectionQuery(sectionId);
    const { data: coursesData } = useGetCoursesQuery(
        user?.role === 'instructor' ? { instructorId: user?._id } : {}
    );
    const [updateSection, { isLoading }] = useUpdateSectionMutation();
    const [claimCourse, { isLoading: claiming }] = useClaimCourseMutation();
    const [formData, setFormData] = useState({
        course: '',
        title: '',
        description: '',
        order: 1,
    });

    const section = sectionData?.data;
    const sectionCourseId = section?.courseId?._id || section?.courseId || section?.course?._id || section?.course;

    // Fetch course details for authorization check
    const { data: courseData } = useGetCourseQuery(sectionCourseId || '', {
        skip: !sectionCourseId
    });

    const course = courseData?.data?.data || courseData?.data;
    const isAdmin = user?.role === 'admin';
    const courseInstructorId = (course?.instructorId?._id || course?.instructorId)?.toString();
    const isOwner = isAdmin || (!!courseInstructorId && courseInstructorId === user?._id?.toString());

    const courses = useMemo(() => {
        const data = coursesData?.data?.data || [];
        return Array.isArray(data) ? data : [];
    }, [coursesData]);

    useEffect(() => {
        if (section) {
            setFormData({
                course: sectionCourseId || '',
                title: section.title,
                description: section.description || '',
                order: section.order,
            });
        }
    }, [section, sectionCourseId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            const payload = {
                courseId: formData.course,
                title: formData.title,
                description: formData.description,
                order: formData.order,
            };
            await updateSection({ id: sectionId, data: payload }).unwrap();
            router.push('/sections');
        } catch (error: any) {
            console.error('Error updating section:', error);
            showError(error?.data?.message || 'Failed to update section');
        }
    };

    if (loadingSection) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading section...</p>
                </div>
            </div>
        );
    }

    // Authorization check - show error if user doesn't own the course
    if (section && course && !isOwner) {
        const isUnassigned = !courseInstructorId;
        const isInstructor = user?.role === 'instructor';
        const courseCourseId = sectionCourseId;

        if (isInstructor && isUnassigned && courseCourseId) {
            return (
                <div className="flex items-center justify-center min-h-[400px]">
                    <div className="text-center max-w-md">
                        <AlertCircle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
                        <h2 className="text-2xl font-bold text-gray-800 mb-2">Course Not Assigned</h2>
                        <p className="text-gray-600 mb-6">
                            The course for this section has no instructor assigned. Claim the course to manage its sections.
                        </p>
                        <div className="flex gap-3 justify-center">
                            <Button
                                onClick={async () => {
                                    try {
                                        await claimCourse(courseCourseId as string).unwrap();
                                        toast.success('Course claimed! You can now edit this section.');
                                        router.refresh();
                                    } catch (err: any) {
                                        toast.error(err?.data?.message || 'Failed to claim course');
                                    }
                                }}
                                isLoading={claiming}
                            >
                                Claim The Course
                            </Button>
                            <Link href="/sections">
                                <Button variant="secondary">Back to Sections</Button>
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
                        You don't have permission to edit this section. Only the course instructor or admin can edit it.
                    </p>
                    <Link href="/sections">
                        <Button>Back to Sections</Button>
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/sections">
                    <Button variant="ghost" size="sm">
                        <ArrowLeft className="w-4 h-4" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-3xl font-bold">Edit Section</h1>
                    <p className="text-gray-600 mt-1">Update section details</p>
                </div>
            </div>

            <Card>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Select
                        label="Course"
                        required
                        value={formData.course}
                        onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                        options={[
                            { value: '', label: 'Select a course' },
                            ...courses.map(c => ({ value: c._id, label: c.title }))
                        ]}
                    />

                    <Input
                        label="Section Title"
                        required
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    />

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Description
                        </label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                            rows={4}
                        />
                    </div>

                    <Input
                        label="Order"
                        type="number"
                        required
                        min={1}
                        value={formData.order}
                        onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) })}
                    />

                    <div className="flex gap-3 pt-4">
                        <Button type="submit" isLoading={isLoading} className="flex-1">
                            Update Section
                        </Button>
                        <Link href="/sections" className="flex-1">
                            <Button type="button" variant="secondary" className="w-full">
                                Cancel
                            </Button>
                        </Link>
                    </div>
                </form>
            </Card>
        </div>
    );
}
