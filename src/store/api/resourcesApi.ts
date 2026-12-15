import { baseApi } from './baseApi';

export const resourcesApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        // Get all resources
        getResources: builder.query({
            query: (params) => ({
                url: '/resources',
                params,
            }),
            providesTags: (result) =>
                result?.data?.data?.data
                    ? [
                        ...result.data.data.data.map(({ _id }: any) => ({ type: 'Resources' as const, id: _id })),
                        { type: 'Resources', id: 'LIST' },
                    ]
                    : [{ type: 'Resources', id: 'LIST' }],
        }),

        // Get single resource
        getResource: builder.query({
            query: (id) => `/resources/${id}`,
            providesTags: (result, error, id) => [{ type: 'Resources', id }],
        }),

        // Get resources by lesson
        getResourcesByLesson: builder.query({
            query: (lessonId) => `/resources/lesson/${lessonId}`,
            providesTags: (result, error, lessonId) => [
                { type: 'Resources', id: `LESSON_${lessonId}` },
                { type: 'Resources', id: 'LIST' },
            ],
        }),

        // Create resource
        createResource: builder.mutation({
            query: (data) => ({
                url: '/resources',
                method: 'POST',
                body: data,
            }),
            invalidatesTags: [{ type: 'Resources', id: 'LIST' }],
        }),

        // Update resource
        updateResource: builder.mutation({
            query: ({ id, data }) => ({
                url: `/resources/${id}`,
                method: 'PATCH',
                body: data,
            }),
            invalidatesTags: (result, error, { id }) => [
                { type: 'Resources', id },
                { type: 'Resources', id: 'LIST' },
            ],
        }),

        // Delete resource
        deleteResource: builder.mutation({
            query: (id) => ({
                url: `/resources/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: [{ type: 'Resources', id: 'LIST' }],
        }),
    }),
});

export const {
    useGetResourcesQuery,
    useGetResourceQuery,
    useGetResourcesByLessonQuery,
    useCreateResourceMutation,
    useUpdateResourceMutation,
    useDeleteResourceMutation,
} = resourcesApi;
