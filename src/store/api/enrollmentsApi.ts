import { baseApi } from './baseApi';

export const enrollmentsApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        // Get all enrollments
        getEnrollments: builder.query({
            query: (params) => ({
                url: '/enrollments',
                params,
            }),
            providesTags: (result) =>
                result?.data?.data?.data
                    ? [
                        ...result.data.data.data.map(({ _id }: any) => ({ type: 'Enrollments' as const, id: _id })),
                        { type: 'Enrollments', id: 'LIST' },
                    ]
                    : [{ type: 'Enrollments', id: 'LIST' }],
        }),

        // Get single enrollment
        getEnrollment: builder.query({
            query: (id) => `/enrollments/${id}`,
            providesTags: (result, error, id) => [{ type: 'Enrollments', id }],
        }),

        // Get enrollments by student
        getEnrollmentsByStudent: builder.query({
            query: (studentId) => `/enrollments/student/${studentId}`,
            providesTags: (result, error, studentId) => [
                { type: 'Enrollments', id: `STUDENT_${studentId}` },
                { type: 'Enrollments', id: 'LIST' },
            ],
        }),

        // Lesson progress stats for an enrollment
        getEnrollmentProgress: builder.query({
            query: (id) => `/lesson-progress/stats/${id}`,
            providesTags: (result, error, id) => [
                { type: 'Enrollments', id },
                { type: 'LessonProgress', id: `ENROLLMENT_${id}` },
            ],
        }),

        // Create enrollment
        createEnrollment: builder.mutation({
            query: (data) => ({
                url: '/enrollments',
                method: 'POST',
                body: data,
            }),
            invalidatesTags: [
                { type: 'Enrollments', id: 'LIST' },
                { type: 'Stats', id: 'ADMIN' },
            ],
        }),

        // Update enrollment
        updateEnrollment: builder.mutation({
            query: ({ id, data }) => ({
                url: `/enrollments/${id}`,
                method: 'PATCH',
                body: data,
            }),
            invalidatesTags: (result, error, { id }) => [
                { type: 'Enrollments', id },
                { type: 'Enrollments', id: 'LIST' },
                // Invalidate all student enrollment caches to ensure My Learning updates
                'Enrollments',
            ],
        }),

        // Rate & review (enrolled student, after ≥ 50% progress)
        submitReview: builder.mutation({
            query: ({ id, rating, review }: { id: string; rating: number; review?: string; courseId?: string }) => ({
                url: `/enrollments/${id}/review`,
                method: 'PATCH',
                body: review ? { rating, review } : { rating },
            }),
            invalidatesTags: (result, error, { id, courseId }) => [
                { type: 'Enrollments', id },
                { type: 'Enrollments', id: 'LIST' },
                { type: 'Enrollments', id: 'RATINGS' },
                ...(courseId ? [{ type: 'Enrollments' as const, id: `REVIEWS_${courseId}` }] : []),
                { type: 'Courses', id: 'LIST' },
            ],
        }),

        // Issue (or fetch) the completion certificate
        issueCertificate: builder.mutation({
            query: (id: string) => ({
                url: `/enrollments/${id}/certificate`,
                method: 'POST',
            }),
            invalidatesTags: (result, error, id) => [{ type: 'Enrollments', id }],
        }),

        // Public reviews for a course
        getCourseReviews: builder.query({
            query: (courseId: string) => `/enrollments/course/${courseId}/reviews`,
            providesTags: (result, error, courseId) => [{ type: 'Enrollments', id: `REVIEWS_${courseId}` }],
        }),

        // { [courseId]: { rating, count } }
        getRatingsSummary: builder.query<any, void>({
            query: () => '/enrollments/ratings/summary',
            providesTags: [{ type: 'Enrollments', id: 'RATINGS' }],
        }),

        // Per-course numbers for the logged-in instructor
        getInstructorAnalytics: builder.query<any, void>({
            query: () => '/enrollments/instructor/analytics',
            providesTags: [{ type: 'Enrollments', id: 'LIST' }, { type: 'Stats', id: 'INSTRUCTOR' }],
        }),

        // Delete enrollment
        deleteEnrollment: builder.mutation({
            query: (id) => ({
                url: `/enrollments/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: [
                { type: 'Enrollments', id: 'LIST' },
                { type: 'Stats', id: 'ADMIN' },
            ],
        }),
    }),
});

export const {
    useGetEnrollmentsQuery,
    useGetEnrollmentQuery,
    useGetEnrollmentsByStudentQuery,
    useGetEnrollmentProgressQuery,
    useCreateEnrollmentMutation,
    useUpdateEnrollmentMutation,
    useDeleteEnrollmentMutation,
    useSubmitReviewMutation,
    useIssueCertificateMutation,
    useGetCourseReviewsQuery,
    useGetRatingsSummaryQuery,
    useGetInstructorAnalyticsQuery,
} = enrollmentsApi;
