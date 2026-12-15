import { baseApi } from './baseApi';

export interface User {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: 'admin' | 'instructor' | 'student';
    phone?: string;
    address?: string;
    bio?: string;
    profileImage?: string;
    expertise?: string;
    experience?: string;
    qualification?: string;
    department?: string;
    position?: string;
    permissions?: string[];
    status: 'active' | 'inactive';
    createdAt: string;
    updatedAt: string;
}

export interface UpdateUserRequest {
    id: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    address?: string;
    bio?: string;
    profileImage?: string;
    expertise?: string;
    experience?: string;
    qualification?: string;
    department?: string;
    position?: string;
    permissions?: string[];
}

export const usersApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        // Get user by ID
        getUserById: builder.query<{ data: User }, string>({
            query: (id) => `/users/${id}`,
            providesTags: (result, error, id) => [{ type: 'User', id }],
        }),

        // Update user profile
        updateUser: builder.mutation<{ data: User }, UpdateUserRequest>({
            query: ({ id, ...data }) => ({
                url: `/users/${id}`,
                method: 'PATCH',
                body: data,
            }),
            invalidatesTags: (result, error, { id }) => [
                { type: 'User', id },
                { type: 'User', id: 'LIST' },
            ],
        }),

        // Upload profile image
        uploadProfileImage: builder.mutation<{ data: { url: string } }, FormData>({
            query: (formData) => ({
                url: '/users/upload-profile-image',
                method: 'POST',
                body: formData,
            }),
        }),

        // Change password
        changePassword: builder.mutation<{ message: string }, {
            id: string;
            currentPassword: string;
            newPassword: string;
        }>({
            query: ({ id, ...data }) => ({
                url: `/users/${id}/change-password`,
                method: 'PATCH',
                body: data,
            }),
        }),

        // Get user profile stats (for dashboard)
        getUserStats: builder.query<{
            data: {
                totalCourses?: number;
                totalStudents?: number;
                totalEnrollments?: number;
                completedCourses?: number;
                activeCourses?: number;
                totalLessons?: number;
            }
        }, string>({
            query: (id) => `/users/${id}/stats`,
            providesTags: (result, error, id) => [{ type: 'User', id: `${id}-stats` }],
        }),
    }),
});

export const {
    useGetUserByIdQuery,
    useUpdateUserMutation,
    useUploadProfileImageMutation,
    useChangePasswordMutation,
    useGetUserStatsQuery,
} = usersApi;