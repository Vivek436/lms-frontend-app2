'use client';

import { useState } from 'react';
import {
    useGetCoursesQuery,
    useCreateCourseMutation,
    useUpdateCourseMutation,
    useDeleteCourseMutation
} from '@/store/api/coursesApi';

/**
 * RTK Query Demo Page
 * 
 * Ye page complete CRUD operations dikhata hai using RTK Query
 */
export default function RTKDemoPage() {
    const [showForm, setShowForm] = useState(false);
    const [editingCourse, setEditingCourse] = useState<any>(null);

    // Query - Get all courses
    const {
        data: courses,
        isLoading,
        isError,
        error,
        refetch,
        isFetching
    } = useGetCoursesQuery({ page: 1, limit: 10 });

    // Mutations
    const [createCourse, { isLoading: isCreating }] = useCreateCourseMutation();
    const [updateCourse, { isLoading: isUpdating }] = useUpdateCourseMutation();
    const [deleteCourse, { isLoading: isDeleting }] = useDeleteCourseMutation();

    // Form state
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        instructor: '507f1f77bcf86cd799439011', // Dummy instructor ID
        duration: 10,
        level: 'beginner' as 'beginner' | 'intermediate' | 'advanced',
        price: 0,
    });

    // Handle create/update
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            if (editingCourse) {
                // Update existing course
                await updateCourse({
                    id: editingCourse._id,
                    data: formData
                }).unwrap();
                alert('Course updated successfully!');
            } else {
                // Create new course
                await createCourse(formData).unwrap();
                alert('Course created successfully!');
            }

            // Reset form
            setFormData({
                title: '',
                description: '',
                instructor: '507f1f77bcf86cd799439011',
                duration: 10,
                level: 'beginner',
                price: 0,
            });
            setShowForm(false);
            setEditingCourse(null);
        } catch (err: any) {
            alert(`Error: ${err?.data?.message || 'Something went wrong'}`);
        }
    };

    // Handle edit
    const handleEdit = (course: any) => {
        setEditingCourse(course);
        setFormData({
            title: course.title,
            description: course.description,
            instructor: course.instructor,
            duration: course.duration,
            level: course.level,
            price: course.price,
        });
        setShowForm(true);
    };

    // Handle delete
    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this course?')) return;

        try {
            await deleteCourse(id).unwrap();
            alert('Course deleted successfully!');
        } catch (err: any) {
            alert(`Error: ${err?.data?.message || 'Failed to delete'}`);
        }
    };

    return (
        <div className="max-w-6xl mx-auto p-6">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold mb-2">RTK Query Demo</h1>
                <p className="text-gray-600">
                    Complete CRUD operations using RTK Query with automatic caching and state management
                </p>
            </div>

            {/* Actions */}
            <div className="flex gap-4 mb-6">
                <button
                    onClick={() => {
                        setShowForm(!showForm);
                        setEditingCourse(null);
                        setFormData({
                            title: '',
                            description: '',
                            instructor: '507f1f77bcf86cd799439011',
                            duration: 10,
                            level: 'beginner',
                            price: 0,
                        });
                    }}
                    className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                    {showForm ? 'Cancel' : 'Create New Course'}
                </button>

                <button
                    onClick={() => refetch()}
                    disabled={isFetching}
                    className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 disabled:opacity-50"
                >
                    {isFetching ? 'Refreshing...' : 'Refresh'}
                </button>
            </div>

            {/* Create/Edit Form */}
            {showForm && (
                <div className="bg-white p-6 rounded-lg shadow-md mb-6">
                    <h2 className="text-xl font-semibold mb-4">
                        {editingCourse ? 'Edit Course' : 'Create New Course'}
                    </h2>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Title</label>
                            <input
                                type="text"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                className="w-full border rounded px-3 py-2"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1">Description</label>
                            <textarea
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                className="w-full border rounded px-3 py-2"
                                rows={3}
                                required
                            />
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Duration (hours)</label>
                                <input
                                    type="number"
                                    value={formData.duration}
                                    onChange={(e) => setFormData({ ...formData, duration: Number(e.target.value) })}
                                    className="w-full border rounded px-3 py-2"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Price</label>
                                <input
                                    type="number"
                                    value={formData.price}
                                    onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                                    className="w-full border rounded px-3 py-2"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Level</label>
                                <select
                                    value={formData.level}
                                    onChange={(e) => setFormData({ ...formData, level: e.target.value as any })}
                                    className="w-full border rounded px-3 py-2"
                                >
                                    <option value="beginner">Beginner</option>
                                    <option value="intermediate">Intermediate</option>
                                    <option value="advanced">Advanced</option>
                                </select>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isCreating || isUpdating}
                            className="w-full bg-green-500 text-white py-2 rounded hover:bg-green-600 disabled:opacity-50"
                        >
                            {isCreating || isUpdating
                                ? (editingCourse ? 'Updating...' : 'Creating...')
                                : (editingCourse ? 'Update Course' : 'Create Course')
                            }
                        </button>
                    </form>
                </div>
            )}

            {/* Courses List */}
            <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold mb-4">Courses List</h2>

                {isLoading && (
                    <div className="text-center py-8">
                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                        <p className="mt-2 text-gray-600">Loading courses...</p>
                    </div>
                )}

                {isError && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                        Error loading courses: {error?.toString()}
                    </div>
                )}

                {courses && courses.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                        No courses found. Create your first course!
                    </div>
                )}

                {courses && courses.length > 0 && (
                    <div className="space-y-4">
                        {courses.map((course: any) => (
                            <div
                                key={course._id}
                                className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                            >
                                <div className="flex justify-between items-start">
                                    <div className="flex-1">
                                        <h3 className="text-lg font-semibold">{course.title}</h3>
                                        <p className="text-gray-600 mt-1">{course.description}</p>
                                        <div className="flex gap-4 mt-2 text-sm text-gray-500">
                                            <span>Duration: {course.duration}h</span>
                                            <span>Level: {course.level}</span>
                                            <span>Price: ${course.price}</span>
                                            <span className={course.isPublished ? 'text-green-600' : 'text-gray-400'}>
                                                {course.isPublished ? 'Published' : 'Draft'}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex gap-2 ml-4">
                                        <button
                                            onClick={() => handleEdit(course)}
                                            className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(course._id)}
                                            disabled={isDeleting}
                                            className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600 disabled:opacity-50"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Info Box */}
            <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-blue-900 mb-2">RTK Query Features in Action:</h3>
                <ul className="text-sm text-blue-800 space-y-1">
                    <li>✅ Automatic loading states (isLoading, isFetching)</li>
                    <li>✅ Automatic error handling</li>
                    <li>✅ Data caching (try navigating away and back)</li>
                    <li>✅ Automatic cache invalidation (create/update/delete auto-refreshes list)</li>
                    <li>✅ No manual state management needed</li>
                    <li>✅ TypeScript support with full type safety</li>
                </ul>
            </div>
        </div>
    );
}
