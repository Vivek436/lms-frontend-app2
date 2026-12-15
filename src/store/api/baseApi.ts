import { createApi, fetchBaseQuery, type BaseQueryFn, type FetchArgs, type FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import { getStoredToken, notifySessionExpired } from '@/lib/auth';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

// Base query with auth token.
// Content-Type is left to fetchBaseQuery: it sets JSON for plain objects and
// leaves FormData alone (forcing JSON there used to break file uploads).
const rawBaseQuery = fetchBaseQuery({
    baseUrl: `${API_BASE_URL}`,
    prepareHeaders: (headers) => {
        const token = getStoredToken();
        if (token) {
            headers.set('Authorization', `Bearer ${token}`);
        }
        return headers;
    },
});

/** Same as the base query, but a 401 ends the session and sends the user to /login. */
const baseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (args, api, extraOptions) => {
    const result = await rawBaseQuery(args, api, extraOptions);
    if (result.error?.status === 401) {
        notifySessionExpired();
    }
    return result;
};

// Create base API with tag types for cache invalidation
export const baseApi = createApi({
    reducerPath: 'api',
    baseQuery,
    tagTypes: [
        'Courses',
        'Students',
        'Instructors',
        'Enrollments',
        'Sections',
        'Lessons',
        'Resources',
        'LessonProgress',
        'Payments',
        'Stats',
        'User'
    ],
    endpoints: () => ({}),
});
