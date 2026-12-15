import { baseApi } from './baseApi';

export const lessonsApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        // Get all lessons
        getLessons: builder.query({
            query: (params) => ({
                url: '/lessons',
                params,
            }),
            providesTags: (result) =>
                result?.data?.data?.data
                    ? [
                        ...result.data.data.data.map(({ _id }: any) => ({ type: 'Lessons' as const, id: _id })),
                        { type: 'Lessons', id: 'LIST' },
                    ]
                    : [{ type: 'Lessons', id: 'LIST' }],
        }),

        // Get single lesson
        getLesson: builder.query({
            query: (id) => `/lessons/${id}`,
            providesTags: (result, error, id) => [{ type: 'Lessons', id }],
        }),

        // Get lessons by section
        getLessonsBySection: builder.query({
            query: (sectionId) => `/lessons/section/${sectionId}`,
            providesTags: (result, error, sectionId) => [
                { type: 'Lessons', id: `SECTION_${sectionId}` },
                { type: 'Lessons', id: 'LIST' },
            ],
        }),

        // Create lesson
        createLesson: builder.mutation({
            query: (data) => ({
                url: '/lessons',
                method: 'POST',
                body: data,
            }),
            invalidatesTags: [
                { type: 'Lessons', id: 'LIST' },
                { type: 'Sections', id: 'LIST' },
                { type: 'Courses', id: 'LIST' },
            ],
        }),

        // Update lesson
        updateLesson: builder.mutation({
            query: ({ id, data }) => ({
                url: `/lessons/${id}`,
                method: 'PATCH',
                body: data,
            }),
            invalidatesTags: (result, error, { id }) => [
                { type: 'Lessons', id },
                { type: 'Lessons', id: 'LIST' },
                { type: 'Sections', id: 'LIST' },
            ],
        }),

        // Delete lesson
        deleteLesson: builder.mutation({
            query: (id) => ({
                url: `/lessons/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: [
                { type: 'Lessons', id: 'LIST' },
                { type: 'Sections', id: 'LIST' },
                { type: 'Courses', id: 'LIST' },
            ],
        }),

        // Reorder lessons
        reorderLessons: builder.mutation({
            query: ({ sectionId, data }) => ({
                url: `/lessons/section/${sectionId}/reorder`,
                method: 'PATCH',
                body: data,
            }),
            invalidatesTags: (result, error, { sectionId }) => [
                { type: 'Lessons', id: `SECTION_${sectionId}` },
                { type: 'Lessons', id: 'LIST' },
            ],
        }),
    }),
});

export const {
    useGetLessonsQuery,
    useGetLessonQuery,
    useGetLessonsBySectionQuery,
    useCreateLessonMutation,
    useUpdateLessonMutation,
    useDeleteLessonMutation,
    useReorderLessonsMutation,
} = lessonsApi;
