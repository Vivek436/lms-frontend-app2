'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { api } from '@/lib/api';
import {
    AUTH_TOKEN_KEY,
    AUTH_USER_KEY,
    SESSION_EXPIRED_EVENT,
    clearStoredAuth,
    getErrorMessage,
    getStoredToken,
    homePathForRole,
    isTokenExpired,
    safeRedirectPath,
    setAuthCookie,
} from '@/lib/auth';
import { store } from '@/store/store';
import { baseApi } from '@/store/api/baseApi';

interface User {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    phone?: string;
    [key: string]: any;
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    /** `redirectTo` is followed only if it's a safe in-app path; otherwise the role's home page is used. */
    login: (email: string, password: string, redirectTo?: string | null) => Promise<void>;
    register: (data: any) => Promise<void>;
    logout: () => void;
    /** Update the cached user after a profile edit */
    updateUser: (patch: Partial<User>) => void;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

    const resetSession = useCallback(() => {
        clearStoredAuth();
        setUser(null);
        setToken(null);
        // Drop cached API data so the next user never sees the previous user's data
        store.dispatch(baseApi.util.resetApiState());
    }, []);

    // Restore the session from localStorage, skipping expired tokens
    useEffect(() => {
        try {
            const savedToken = getStoredToken();
            const savedUser = localStorage.getItem(AUTH_USER_KEY);

            if (savedToken && savedUser && savedUser !== 'undefined') {
                if (isTokenExpired(savedToken)) {
                    clearStoredAuth();
                } else {
                    setToken(savedToken);
                    setUser(JSON.parse(savedUser));
                    setAuthCookie(savedToken); // keep cookie in sync for the middleware
                    // Refresh the cached profile in the background (e.g. email verified elsewhere).
                    api.get('/auth/profile')
                        .then((res) => {
                            const fresh = res.data?.data || res.data;
                            if (fresh?._id) {
                                setUser(fresh);
                                localStorage.setItem(AUTH_USER_KEY, JSON.stringify(fresh));
                            }
                        })
                        .catch(() => { /* a 401 is handled by the API layer */ });
                }
            } else if (savedToken || savedUser) {
                clearStoredAuth();
            }
        } catch (error) {
            console.error('Error loading auth data:', error);
            clearStoredAuth();
        } finally {
            setIsLoading(false);
        }
    }, []);

    // The API layer fires this when a request returns 401
    useEffect(() => {
        const onExpired = () => {
            resetSession();
            toast.error('Your session has expired. Please log in again.', { id: 'session-expired' });
            const here = window.location.pathname;
            const redirect = here && here !== '/' && here !== '/login' ? `?redirect=${encodeURIComponent(here)}` : '';
            router.replace(`/login${redirect}`);
        };
        window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
        return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
    }, [resetSession, router]);

    // Keep tabs in sync: logging out in one tab logs out the others
    useEffect(() => {
        const onStorage = (e: StorageEvent) => {
            if (e.key === AUTH_TOKEN_KEY && !e.newValue) {
                setUser(null);
                setToken(null);
                router.replace('/login');
            }
        };
        window.addEventListener('storage', onStorage);
        return () => window.removeEventListener('storage', onStorage);
    }, [router]);

    const persistSession = (nextUser: User, nextToken: string) => {
        // Clear anything cached from a previous session first
        store.dispatch(baseApi.util.resetApiState());
        setUser(nextUser);
        setToken(nextToken);
        localStorage.setItem(AUTH_TOKEN_KEY, nextToken);
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(nextUser));
        setAuthCookie(nextToken);
    };

    const login = async (email: string, password: string, redirectTo?: string | null) => {
        try {
            const response = await api.post('/auth/login', { email: email.trim().toLowerCase(), password });

            // Backend wraps data as { data: {...} }
            const responseData = response.data.data || response.data;
            const { user: nextUser, token: nextToken } = responseData;
            if (!nextUser || !nextToken) throw new Error('Unexpected response from server');

            persistSession(nextUser, nextToken);

            const target = safeRedirectPath(redirectTo) || homePathForRole(nextUser.role);
            router.replace(target);
        } catch (error: any) {
            const message = error?.response?.status === 401 ? getErrorMessage(error, 'Invalid email or password') : getErrorMessage(error, 'Login failed');
            throw new Error(message);
        }
    };

    const register = async (data: any) => {
        try {
            const payload = { ...data, email: String(data.email || '').trim().toLowerCase() };
            if (!payload.phone) delete payload.phone; // don't send empty optional fields
            const response = await api.post('/auth/register', payload);

            const responseData = response.data.data || response.data;
            const { user: nextUser, token: nextToken } = responseData;
            if (!nextUser || !nextToken) throw new Error('Unexpected response from server');

            persistSession(nextUser, nextToken);
            toast.success(`Welcome to LearnHub, ${nextUser.firstName}!`);
            router.replace(homePathForRole(nextUser.role));
        } catch (error: any) {
            throw new Error(getErrorMessage(error, 'Registration failed'));
        }
    };

    const logout = useCallback(() => {
        resetSession();
        router.push('/login');
    }, [resetSession, router]);

    const updateUser = useCallback((patch: Partial<User>) => {
        setUser((prev) => {
            if (!prev) return prev;
            const next = { ...prev, ...patch };
            localStorage.setItem(AUTH_USER_KEY, JSON.stringify(next));
            return next;
        });
    }, []);

    const value = useMemo(
        () => ({ user, token, login, register, logout, updateUser, isLoading }),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [user, token, isLoading, logout, updateUser]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
