import { baseApi } from './baseApi';

export const sectionsApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        // Get all sections
        getSections: builder.query({
            query: (params) => ({
                url: '/sections',
                params,
            }),
            providesTags: (result) =>
                result?.data?.data?.data
                    ? [
                        ...result.data.data.data.map(({ _id }: any) => ({ type: 'Sections' as const, id: _id })),
                        { type: 'Sections', id: 'LIST' },
                    ]
                    : [{ type: 'Sections', id: 'LIST' }],
        }),

        // Get single section
        getSection: builder.query({
            query: (id) => `/sections/${id}`,
            providesTags: (result, error, id) => [{ type: 'Sections', id }],
        }),

        // Get sections by course
        getSectionsByCourse: builder.query({
            query: (courseId) => `/sections/course/${courseId}`,
            providesTags: (result, error, courseId) => [
                { type: 'Sections', id: `COURSE_${courseId}` },
                { type: 'Sections', id: 'LIST' },
            ],
        }),

        // Create section
        createSection: builder.mutation({
            query: (data) => ({
                url: '/sections',
                method: 'POST',
                body: data,
            }),
            invalidatesTags: [
                { type: 'Sections', id: 'LIST' },
                { type: 'Courses', id: 'LIST' },
            ],
        }),

        // Update section
        updateSection: builder.mutation({
            query: ({ id, data }) => ({
                url: `/sections/${id}`,
                method: 'PATCH',
                body: data,
            }),
            invalidatesTags: (result, error, { id }) => [
                { type: 'Sections', id },
                { type: 'Sections', id: 'LIST' },
            ],
        }),

        // Delete section
        deleteSection: builder.mutation({
            query: (id) => ({
                url: `/sections/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: [
                { type: 'Sections', id: 'LIST' },
                { type: 'Courses', id: 'LIST' },
            ],
        }),

        // Reorder sections
        reorderSections: builder.mutation({
            query: ({ courseId, data }) => ({
                url: `/sections/course/${courseId}/reorder`,
                method: 'PATCH',
                body: data,
            }),
            invalidatesTags: (result, error, { courseId }) => [
                { type: 'Sections', id: `COURSE_${courseId}` },
                { type: 'Sections', id: 'LIST' },
            ],
        }),
    }),
});

export const {
    useGetSectionsQuery,
    useGetSectionQuery,
    useGetSectionsByCourseQuery,
    useCreateSectionMutation,
    useUpdateSectionMutation,
    useDeleteSectionMutation,
    useReorderSectionsMutation,
} = sectionsApi;
