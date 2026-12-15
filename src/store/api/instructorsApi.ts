import { baseApi } from './baseApi';

export const instructorsApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        // Get all instructors (from Student collection with role=instructor)
        getInstructors: builder.query({
            query: (params) => ({
                url: '/students',
                params: { ...params, role: 'instructor' },
            }),
            providesTags: (result) => {
                const list = result?.data?.data || result?.data || [];
                return Array.isArray(list)
                    ? [
                        ...list.map(({ _id }: any) => ({ type: 'Instructors' as const, id: _id })),
                        { type: 'Instructors' as const, id: 'LIST' },
                    ]
                    : [{ type: 'Instructors' as const, id: 'LIST' }];
            },
        }),

        // Get single instructor (by student ID)
        getInstructor: builder.query({
            query: (id) => `/students/${id}`,
            providesTags: (result, error, id) => [{ type: 'Instructors', id }],
        }),

        // Admin: Create instructor account with login credentials via auth endpoint
        createInstructor: builder.mutation({
            query: (data) => ({
                url: '/auth/create-instructor',
                method: 'POST',
                body: data,
            }),
            invalidatesTags: [{ type: 'Instructors', id: 'LIST' }, { type: 'Stats', id: 'ADMIN' }],
        }),

        // Update instructor profile
        updateInstructor: builder.mutation({
            query: ({ id, data }) => ({
                url: `/students/${id}`,
                method: 'PATCH',
                body: data,
            }),
            invalidatesTags: (result, error, { id }) => [
                { type: 'Instructors', id },
                { type: 'Instructors', id: 'LIST' },
                { type: 'Courses', id: 'LIST' },
            ],
        }),

        // Delete instructor
        deleteInstructor: builder.mutation({
            query: (id) => ({
                url: `/students/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: [{ type: 'Instructors', id: 'LIST' }, { type: 'Stats', id: 'ADMIN' }],
        }),
    }),
});

export const {
    useGetInstructorsQuery,
    useGetInstructorQuery,
    useCreateInstructorMutation,
    useUpdateInstructorMutation,
    useDeleteInstructorMutation,
} = instructorsApi;
