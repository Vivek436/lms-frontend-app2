// Redux Store Configuration with RTK Query
import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { baseApi } from './api/baseApi';

export const store = configureStore({
    reducer: {
        // RTK Query API slice ko reducer mein add karo
        [baseApi.reducerPath]: baseApi.reducer,
    },
    // RTK Query middleware add karo - ye caching, invalidation, polling handle karta hai
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().concat(baseApi.middleware),
});

// setupListeners enable karo for refetchOnFocus/refetchOnReconnect behaviors
// Ye automatically data refresh karega jab window focus hoga ya reconnect hoga
setupListeners(store.dispatch);

// TypeScript types export karo
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
