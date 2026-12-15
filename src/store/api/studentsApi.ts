import { baseApi } from './baseApi';

export const studentsApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        // Get all students
        getStudents: builder.query({
            query: (params) => ({
                url: '/students',
                params,
            }),
            providesTags: (result) =>
                result?.data?.data?.data
                    ? [
                        ...result.data.data.data.map(({ _id }: any) => ({ type: 'Students' as const, id: _id })),
                        { type: 'Students', id: 'LIST' },
                    ]
                    : [{ type: 'Students', id: 'LIST' }],
        }),

        // Get single student
        getStudent: builder.query({
            query: (id) => `/students/${id}`,
            providesTags: (result, error, id) => [{ type: 'Students', id }],
        }),

        // Create student
        createStudent: builder.mutation({
            query: (data) => ({
                url: '/students',
                method: 'POST',
                body: data,
            }),
            invalidatesTags: [{ type: 'Students', id: 'LIST' }, { type: 'Stats', id: 'ADMIN' }],
        }),

        // Update student
        updateStudent: builder.mutation({
            query: ({ id, data }) => ({
                url: `/students/${id}`,
                method: 'PATCH',
                body: data,
            }),
            invalidatesTags: (result, error, { id }) => [
                { type: 'Students', id },
                { type: 'Students', id: 'LIST' },
                { type: 'Enrollments', id: 'LIST' },
            ],
        }),

        // Delete student
        deleteStudent: builder.mutation({
            query: (id) => ({
                url: `/students/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: [{ type: 'Students', id: 'LIST' }, { type: 'Stats', id: 'ADMIN' }],
        }),
    }),
});

export const {
    useGetStudentsQuery,
    useGetStudentQuery,
    useCreateStudentMutation,
    useUpdateStudentMutation,
    useDeleteStudentMutation,
} = studentsApi;
