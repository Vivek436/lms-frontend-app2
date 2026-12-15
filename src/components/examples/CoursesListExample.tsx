'use client';

import { useGetCoursesQuery, useDeleteCourseMutation } from '@/store/api/coursesApi';

/**
 * RTK Query Usage Example - Courses List
 * 
 * Ye component dikhata hai ki RTK Query hooks kaise use karte hain
 */
export default function CoursesListExample() {
    // Query hook use karo - automatically data fetch hoga
    const {
        data: courses,        // API se aaya hua data
        isLoading,            // Loading state
        isError,              // Error state
        error,                // Error object
        isFetching,           // Background refetch ho raha hai
        refetch,              // Manual refetch function
    } = useGetCoursesQuery({ page: 1, limit: 10 });

    // Mutation hook for delete
    const [
        deleteCourse,         // Mutation trigger function
        {
            isLoading: isDeleting,  // Delete operation loading state
            isSuccess,              // Success state
            isError: isDeleteError, // Error state
        }
    ] = useDeleteCourseMutation();

    // Delete handler
    const handleDelete = async (id: string) => {
        try {
            // Mutation call karo
            await deleteCourse(id).unwrap();
            // Success - automatically cache invalidate hoga aur list refresh hogi
            alert('Course deleted successfully!');
        } catch (err) {
            // Error handling
            console.error('Failed to delete course:', err);
            alert('Failed to delete course');
        }
    };

    // Loading state
    if (isLoading) {
        return <div className="p-4">Loading courses...</div>;
    }

    // Error state
    if (isError) {
        return (
            <div className="p-4 text-red-600">
                Error loading courses: {error?.toString()}
            </div>
        );
    }

    return (
        <div className="p-4">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">Courses</h2>
                <button
                    onClick={() => refetch()}
                    disabled={isFetching}
                    className="px-4 py-2 bg-blue-500 text-white rounded disabled:opacity-50"
                >
                    {isFetching ? 'Refreshing...' : 'Refresh'}
                </button>
            </div>

            <div className="space-y-4">
                {courses?.map((course: any) => (
                    <div key={course._id} className="border p-4 rounded">
                        <h3 className="font-semibold">{course.title}</h3>
                        <p className="text-gray-600">{course.description}</p>
                        <div className="mt-2 flex gap-2">
                            <button
                                onClick={() => handleDelete(course._id)}
                                disabled={isDeleting}
                                className="px-3 py-1 bg-red-500 text-white rounded text-sm disabled:opacity-50"
                            >
                                {isDeleting ? 'Deleting...' : 'Delete'}
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
