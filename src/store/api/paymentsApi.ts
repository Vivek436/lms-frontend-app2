import { baseApi } from './baseApi';

export const paymentsApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        // Create checkout session
        createCheckoutSession: builder.mutation({
            // The student comes from the login token; extra fields are rejected by the API.
            query: (data: { courseId: string; studentId?: string }) => ({
                url: '/payments/create-checkout-session',
                method: 'POST',
                body: { courseId: data.courseId },
            }),
        }),

        // Verify payment
        verifyPayment: builder.mutation({
            query: (sessionId: string) => ({
                url: '/payments/verify-payment',
                method: 'POST',
                body: { sessionId },
            }),
            invalidatesTags: [
                { type: 'Enrollments', id: 'LIST' },
                { type: 'Payments', id: 'LIST' },
                { type: 'Stats', id: 'ADMIN' },
            ],
        }),

        // Get session status
        getSessionStatus: builder.query({
            query: (sessionId: string) => ({
                url: '/payments/session-status',
                params: { session_id: sessionId },
            }),
        }),
    }),
});

export const {
    useCreateCheckoutSessionMutation,
    useVerifyPaymentMutation,
    useGetSessionStatusQuery,
} = paymentsApi;
