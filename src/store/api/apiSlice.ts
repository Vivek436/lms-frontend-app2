// Base API Slice - Ye main configuration hai
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

// Base query with authentication
const baseQuery = fetchBaseQuery({
    baseUrl: `${API_BASE_URL}`,
    // Har request mein token automatically add hoga
    prepareHeaders: (headers) => {
        const token = localStorage.getItem('token');
        if (token && token !== 'undefined') {
            headers.set('authorization', `Bearer ${token}`);
        }
        headers.set('Content-Type', 'application/json');
        return headers;
    },
});

// Main API Slice
export const apiSlice = createApi({
    reducerPath: 'api', // Redux state mein ye naam se store hoga
    baseQuery,
    // Tag types define karo - ye caching aur invalidation ke liye use hote hain
    tagTypes: [
        'Course',
        'Student',
        'Instructor',
        'Enrollment',
        'Section',
        'Lesson',
        'Resource',
        'LessonProgress'
    ],
    // Endpoints ko alag files mein define karenge using injectEndpoints
    endpoints: () => ({}),
});
