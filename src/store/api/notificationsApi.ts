import { baseApi } from './baseApi';

export interface AppNotification {
    _id: string;
    type: string;
    title: string;
    message: string;
    link?: string;
    read: boolean;
    createdAt: string;
}

const notificationsWithTags = baseApi.enhanceEndpoints({ addTagTypes: ['Notifications'] });

export const notificationsApi = notificationsWithTags.injectEndpoints({
    endpoints: (builder) => ({
        getNotifications: builder.query<AppNotification[], number | void>({
            query: (limit) => ({ url: '/notifications', params: { limit: limit || 20 } }),
            transformResponse: (res: any) => (Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []),
            providesTags: [{ type: 'Notifications', id: 'LIST' }],
        }),
        getUnreadCount: builder.query<number, void>({
            query: () => '/notifications/unread-count',
            transformResponse: (res: any) => Number(res?.data?.count ?? res?.count ?? 0),
            providesTags: [{ type: 'Notifications', id: 'COUNT' }],
        }),
        markNotificationRead: builder.mutation<void, string>({
            query: (id) => ({ url: `/notifications/${id}/read`, method: 'PATCH' }),
            invalidatesTags: [{ type: 'Notifications', id: 'LIST' }, { type: 'Notifications', id: 'COUNT' }],
        }),
        markAllNotificationsRead: builder.mutation<void, void>({
            query: () => ({ url: '/notifications/read-all', method: 'PATCH' }),
            invalidatesTags: [{ type: 'Notifications', id: 'LIST' }, { type: 'Notifications', id: 'COUNT' }],
        }),
    }),
});

export const {
    useGetNotificationsQuery,
    useGetUnreadCountQuery,
    useMarkNotificationReadMutation,
    useMarkAllNotificationsReadMutation,
} = notificationsApi;
