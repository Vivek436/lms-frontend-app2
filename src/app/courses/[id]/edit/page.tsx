'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useGetCourseQuery, useGetInstructorsQuery, useUpdateCourseMutation, useClaimCourseMutation } from '@/store/api';
import { useAuth } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function EditCoursePage() {
    return (
        <ProtectedRoute allowedRoles={['admin', 'instructor']}>
            <EditCourseContent />
        </ProtectedRoute>
    );
}

function EditCourseContent() {
    const params = useParams();
    const router = useRouter();
    const courseId = params.id as string;
    const { user } = useAuth();
    const isInstructor = user?.role === 'instructor';
    const isAdmin = user?.role === 'admin';

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        thumbnail: '',
        instructorId: '',
        category: '',
        level: 'beginner' as 'beginner' | 'intermediate' | 'advanced',
        price: 0,
        language: 'English',
        durationHours: 0,
        prerequisites: '',
        status: 'draft' as 'draft' | 'published',
    });

    // RTK Query hooks
    const { data: courseData, isLoading: fetchingCourse } = useGetCourseQuery(courseId);
    // Only admin needs the instructor list — instructors can't change the instructor assignment
    const { data: instructorsData } = useGetInstructorsQuery({}, { skip: !isAdmin });
    const [updateCourse, { isLoading: loading }] = useUpdateCourseMutation();
    const [claimCourse, { isLoading: claiming }] = useClaimCourseMutation();

    // Extract course and check authorization
    const course = courseData?.data?.data || courseData?.data;

    // Check if instructor owns this course — compare as strings to avoid ObjectId vs string mismatch
    const courseInstructorId = (course?.instructorId?._id || course?.instructorId)?.toString();
    const isOwner = isAdmin || (isInstructor && !!courseInstructorId && courseInstructorId === user?._id?.toString());

    // Extract instructors list
    const instructors = instructorsData?.data?.data?.data || instructorsData?.data?.data || instructorsData?.data || [];

    // Populate form when course data loads
    useEffect(() => {
        if (course) {
            setFormData({
                title: course.title || '',
                description: course.description || '',
                thumbnail: course.thumbnail || '',
                instructorId: courseInstructorId || '',
                category: course.category || '',
                level: course.level || 'beginner',
                price: course.price || 0,
                language: course.language || 'English',
                durationHours: course.durationHours || 0,
                prerequisites: course.prerequisites || '',
                status: course.status || 'draft',
            });
        }
    }, [course, courseInstructorId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            await updateCourse({ id: courseId, data: formData }).unwrap();
            toast.success('Course updated successfully!');
            router.push(`/courses/${courseId}`);
        } catch (error: any) {
            console.error('Error updating course:', error);
            toast.error(error.data?.message || 'Failed to update course');
        }
    };

    if (fetchingCourse) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading course...</p>
                </div>
            </div>
        );
    }

    // Authorization check - show error if user doesn't own this course
    if (course && !isOwner) {
        // Special case: course has no instructor — instructor can claim it
        const isUnassigned = !courseInstructorId;

        if (isInstructor && isUnassigned) {
            return (
                <div className="flex items-center justify-center min-h-[400px]">
                    <div className="text-center max-w-md">
                        <AlertCircle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
                        <h2 className="text-2xl font-bold text-gray-800 mb-2">Course Not Assigned</h2>
                        <p className="text-gray-600 mb-6">
                            This course doesn't have an instructor assigned yet. You can claim it to become its instructor and start managing it.
                        </p>
                        <div className="flex gap-3 justify-center">
                            <Button
                                onClick={async () => {
                                    try {
                                        await claimCourse(courseId).unwrap();
                                        toast.success('Course claimed successfully! You are now the instructor.');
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
                        You don't have permission to edit this course. Only the course instructor or admin can edit it.
                    </p>
                    <Link href="/courses">
                        <Button>Back to Courses</Button>
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto space-y-4 sm:space-y-6">
            <div className="flex items-center gap-3 sm:gap-4">
                <Link href={`/courses/${courseId}`} className="btn btn-secondary p-2 sm:px-4 sm:py-2">
                    <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                </Link>
                <div>
                    <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold">Edit Course</h1>
                    <p className="text-xs sm:text-sm text-gray-600 mt-1">Update course information</p>
                </div>
            </div>

            <Card>
                <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
                    {/* Title */}
                    <Input
                        label="Course Title"
                        required
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        placeholder="e.g., Complete Web Development Bootcamp"
                    />

                    {/* Description */}
                    <Textarea
                        label="Description"
                        required
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Describe what students will learn..."
                        rows={4}
                    />

                    {/* Thumbnail URL */}
                    <div>
                        <Input
                            label="Thumbnail URL"
                            value={formData.thumbnail}
                            onChange={(e) => setFormData({ ...formData, thumbnail: e.target.value })}
                            placeholder="https://images.unsplash.com/photo-..."
                        />

                        {/* Thumbnail Preview */}
                        {formData.thumbnail && (
                            <div className="mt-3">
                                <p className="text-sm font-medium text-gray-700 mb-2">Preview:</p>
                                <div className="relative aspect-video w-full max-w-md bg-gray-100 rounded-lg overflow-hidden border-2 border-gray-200">
                                    <img
                                        src={formData.thumbnail}
                                        alt="Thumbnail preview"
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            e.currentTarget.style.display = 'none';
                                            e.currentTarget.nextElementSibling?.classList.remove('hidden');
                                        }}
                                    />
                                    <div className="hidden absolute inset-0 flex items-center justify-center bg-gray-100">
                                        <p className="text-gray-500 text-sm">Invalid image URL</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Instructor — only admin can reassign */}
                    {isAdmin ? (
                        <Select
                            label="Instructor"
                            required
                            value={formData.instructorId}
                            onChange={(e) => setFormData({ ...formData, instructorId: e.target.value })}
                            options={[
                                { value: '', label: 'Select an instructor' },
                                ...instructors.map((i: any) => ({
                                    value: i._id,
                                    label: `${i.firstName} ${i.lastName}`
                                }))
                            ]}
                        />
                    ) : (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Instructor</label>
                            <div className="px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-600 text-sm">
                                {course?.instructorId?.firstName
                                    ? `${course.instructorId.firstName} ${course.instructorId.lastName}`
                                    : 'You (current instructor)'}
                            </div>
                        </div>
                    )}

                    {/* Category & Level */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Input
                            label="Category"
                            required
                            value={formData.category}
                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                            placeholder="e.g., Web Development"
                        />

                        <Select
                            label="Level"
                            required
                            value={formData.level}
                            onChange={(e) => setFormData({ ...formData, level: e.target.value as any })}
                            options={[
                                { value: 'beginner', label: 'Beginner' },
                                { value: 'intermediate', label: 'Intermediate' },
                                { value: 'advanced', label: 'Advanced' },
                            ]}
                        />
                    </div>

                    {/* Price & Duration */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Input
                            label="Price (₹)"
                            type="number"
                            required
                            min="0"
                            value={formData.price}
                            onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                            placeholder="999"
                        />

                        <Input
                            label="Duration (hours)"
                            type="number"
                            required
                            min="0"
                            step="0.5"
                            value={formData.durationHours}
                            onChange={(e) => setFormData({ ...formData, durationHours: parseFloat(e.target.value) })}
                            placeholder="10"
                        />
                    </div>

                    {/* Language & Status */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Input
                            label="Language"
                            value={formData.language}
                            onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                            placeholder="English"
                        />

                        <Select
                            label="Status"
                            required
                            value={formData.status}
                            onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                            options={[
                                { value: 'draft', label: 'Draft' },
                                { value: 'published', label: 'Published' },
                            ]}
                        />
                    </div>

                    {/* Prerequisites */}
                    <Textarea
                        label="Prerequisites (Optional)"
                        value={formData.prerequisites}
                        onChange={(e) => setFormData({ ...formData, prerequisites: e.target.value })}
                        placeholder="Basic knowledge of HTML and CSS..."
                        rows={3}
                    />

                    {/* Submit Buttons */}
                    <div className="flex flex-col sm:flex-row gap-3 pt-4">
                        <Button type="submit" isLoading={loading} className="flex-1 sm:flex-initial">
                            {loading ? 'Updating...' : 'Update Course'}
                        </Button>
                        <Link href={`/courses/${courseId}`} className="flex-1 sm:flex-initial">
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
