import { baseApi } from './baseApi';

export const statsApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        // Totals: courses, students, instructors, enrollments (admin only)
        getAdminStats: builder.query<any, void>({
            query: () => '/courses/admin/stats',
            providesTags: [{ type: 'Stats', id: 'ADMIN' }],
        }),
        // Enrollment breakdown: active/completed/dropped, completionRate, totalRevenue (admin only)
        getEnrollmentStats: builder.query<any, void>({
            query: () => '/enrollments/stats',
            providesTags: [{ type: 'Stats', id: 'ENROLLMENTS' }],
        }),
        // Course breakdown: published/draft/archived + top 5 courses (admin & instructor)
        getCourseStats: builder.query<any, void>({
            query: () => '/courses/stats',
            providesTags: [{ type: 'Stats', id: 'COURSES' }],
        }),
    }),
});

export const {
    useGetAdminStatsQuery,
    useGetEnrollmentStatsQuery,
    useGetCourseStatsQuery,
} = statsApi;
