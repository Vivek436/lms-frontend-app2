'use client';

import { useState } from 'react';
import { useCreateCourseMutation } from '@/store/api/coursesApi';

/**
 * RTK Query Mutation Example - Create Course
 * 
 * Ye component dikhata hai ki mutations kaise use karte hain
 */
export default function CreateCourseExample() {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        instructor: '',
        duration: 0,
        level: 'beginner' as 'beginner' | 'intermediate' | 'advanced',
        price: 0,
    });

    // Mutation hook
    const [createCourse, { isLoading, isSuccess, isError, error }] = useCreateCourseMutation();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            // Mutation trigger karo
            const result = await createCourse(formData).unwrap();

            // Success - result mein created course milega
            console.log('Course created:', result);
            alert('Course created successfully!');

            // Form reset karo
            setFormData({
                title: '',
                description: '',
                instructor: '',
                duration: 0,
                level: 'beginner',
                price: 0,
            });
        } catch (err) {
            // Error handling
            console.error('Failed to create course:', err);
        }
    };

    return (
        <div className="p-4 max-w-2xl">
            <h2 className="text-2xl font-bold mb-4">Create New Course</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block mb-1 font-medium">Title</label>
                    <input
                        type="text"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        className="w-full border rounded px-3 py-2"
                        required
                    />
                </div>

                <div>
                    <label className="block mb-1 font-medium">Description</label>
                    <textarea
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        className="w-full border rounded px-3 py-2"
                        rows={4}
                        required
                    />
                </div>

                <div>
                    <label className="block mb-1 font-medium">Instructor ID</label>
                    <input
                        type="text"
                        value={formData.instructor}
                        onChange={(e) => setFormData({ ...formData, instructor: e.target.value })}
                        className="w-full border rounded px-3 py-2"
                        required
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block mb-1 font-medium">Duration (hours)</label>
                        <input
                            type="number"
                            value={formData.duration}
                            onChange={(e) => setFormData({ ...formData, duration: Number(e.target.value) })}
                            className="w-full border rounded px-3 py-2"
                            required
                        />
                    </div>

                    <div>
                        <label className="block mb-1 font-medium">Price</label>
                        <input
                            type="number"
                            value={formData.price}
                            onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                            className="w-full border rounded px-3 py-2"
                            required
                        />
                    </div>
                </div>

                <div>
                    <label className="block mb-1 font-medium">Level</label>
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

                {isError && (
                    <div className="p-3 bg-red-100 text-red-700 rounded">
                        Error: {error?.toString()}
                    </div>
                )}

                {isSuccess && (
                    <div className="p-3 bg-green-100 text-green-700 rounded">
                        Course created successfully!
                    </div>
                )}

                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-blue-500 text-white py-2 rounded font-medium disabled:opacity-50"
                >
                    {isLoading ? 'Creating...' : 'Create Course'}
                </button>
            </form>
        </div>
    );
}
