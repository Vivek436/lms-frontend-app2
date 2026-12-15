import { baseApi } from './baseApi';

export const coursesApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        // Get all courses with pagination
        getCourses: builder.query({
            query: (params) => ({
                url: '/courses',
                params,
            }),
            providesTags: (result) => {
                const list = Array.isArray(result?.data?.data)
                    ? result.data.data
                    : Array.isArray(result?.data)
                        ? result.data
                        : [];
                return [
                    ...list.map(({ _id }: any) => ({ type: 'Courses' as const, id: _id })),
                    { type: 'Courses', id: 'LIST' },
                ];
            },
        }),

        // Get single course
        getCourse: builder.query({
            query: (id) => `/courses/${id}`,
            providesTags: (result, error, id) => [{ type: 'Courses', id }],
        }),

        // Get courses by instructor
        getCoursesByInstructor: builder.query({
            query: (instructorId) => `/courses?instructorId=${instructorId}`,
            providesTags: (result, error, instructorId) => [
                { type: 'Courses', id: `INSTRUCTOR_${instructorId}` },
                { type: 'Courses', id: 'LIST' },
            ],
        }),

        // Create course
        createCourse: builder.mutation({
            query: (data) => ({
                url: '/courses',
                method: 'POST',
                body: data,
            }),
            invalidatesTags: [{ type: 'Courses', id: 'LIST' }, { type: 'Stats', id: 'ADMIN' }],
        }),

        // Update course
        updateCourse: builder.mutation({
            query: ({ id, data }) => ({
                url: `/courses/${id}`,
                method: 'PATCH',
                body: data,
            }),
            invalidatesTags: (result, error, { id }) => [
                { type: 'Courses', id },
                { type: 'Courses', id: 'LIST' },
                { type: 'Enrollments', id: 'LIST' },
                { type: 'Stats', id: 'ADMIN' },
            ],
        }),

        // Claim an unassigned course (instructor only)
        claimCourse: builder.mutation({
            query: (id) => ({
                url: `/courses/${id}/claim`,
                method: 'PATCH',
            }),
            invalidatesTags: (result, error, id) => [
                { type: 'Courses', id },
                { type: 'Courses', id: 'LIST' },
            ],
        }),

        // Delete course
        deleteCourse: builder.mutation({
            query: (id) => ({
                url: `/courses/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: [{ type: 'Courses', id: 'LIST' }, { type: 'Stats', id: 'ADMIN' }],
        }),
    }),
});

export const {
    useGetCoursesQuery,
    useGetCourseQuery,
    useGetCoursesByInstructorQuery,
    useCreateCourseMutation,
    useUpdateCourseMutation,
    useClaimCourseMutation,
    useDeleteCourseMutation,
} = coursesApi;
