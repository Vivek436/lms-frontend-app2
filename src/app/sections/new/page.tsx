'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useGetCoursesQuery, useCreateSectionMutation } from '@/store/api';
import { useAuth } from '@/contexts/AuthContext';
import { Course } from '@/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { showError } from '@/lib/toast';

export default function NewSectionPage() {
    const router = useRouter();
    const { user } = useAuth();
    const isInstructor = user?.role === 'instructor';

    // Instructors only see their own courses; admins see all
    const { data: coursesData } = useGetCoursesQuery(
        isInstructor ? { instructorId: user?._id } : {}
    );
    const [createSection, { isLoading }] = useCreateSectionMutation();
    const [formData, setFormData] = useState({
        course: '',
        title: '',
        description: '',
        order: 1,
    });

    const courses = useMemo(() => {
        // Courses returns paginated { data: { data: [...] } }
        const data = coursesData?.data?.data || coursesData?.data || [];
        return Array.isArray(data) ? data : [];
    }, [coursesData]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            const payload = {
                courseId: formData.course,
                title: formData.title,
                description: formData.description,
                order: formData.order,
            };
            await createSection(payload).unwrap();
            router.push('/sections');
        } catch (error: any) {
            console.error('Error creating section:', error);
            showError(error?.data?.message || 'Failed to create section');
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/sections">
                    <Button variant="ghost" size="sm">
                        <ArrowLeft className="w-4 h-4" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-3xl font-bold">Create New Section</h1>
                    <p className="text-gray-600 mt-1">Add a new section to a course</p>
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
                        placeholder="Introduction to Programming"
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
                            placeholder="Brief description of this section..."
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
                            Create Section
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
