'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

interface User {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    phone?: string;
    bio?: string;
    profileImage?: string;
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    login: (email: string, password: string) => Promise<void>;
    register: (data: any) => Promise<void>;
    logout: () => void;
    updateUser: (updated: Partial<User>) => void;
    refreshUser: () => Promise<void>;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        // Load token from localStorage
        try {
            const savedToken = localStorage.getItem('token');
            const savedUser = localStorage.getItem('user');

            if (savedToken && savedUser && savedToken !== 'undefined' && savedUser !== 'undefined') {
                const parsedUser = JSON.parse(savedUser);
                setToken(savedToken);
                setUser(parsedUser);
            }
        } catch (error) {
            console.error('Error loading auth data:', error);
            // Clear invalid data
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            document.cookie = 'token=; path=/; max-age=0';
        } finally {
            setIsLoading(false);
        }
    }, []);

    const login = async (email: string, password: string) => {
        try {
            const response = await api.post('/auth/login', {
                email,
                password,
            });

            // Backend returns data in response.data.data format
            const responseData = response.data.data || response.data;
            const { user, token } = responseData;

            setUser(user);
            setToken(token);
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));

            // Set cookie for middleware
            document.cookie = `token=${token}; path=/; max-age=${7 * 24 * 60 * 60}`; // 7 days

            // Redirect based on role
            if (user.role === 'admin') {
                router.push('/admin');
            } else if (user.role === 'instructor') {
                router.push('/instructor');
            } else {
                router.push('/learn');
            }
        } catch (error: any) {
            throw new Error(error.response?.data?.message || 'Login failed');
        }
    };

    const register = async (data: any) => {
        try {
            const response = await api.post('/auth/register', data);

            // Backend returns data in response.data.data format
            const responseData = response.data.data || response.data;
            const { user, token } = responseData;

            setUser(user);
            setToken(token);
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));

            // Set cookie for middleware
            document.cookie = `token=${token}; path=/; max-age=${7 * 24 * 60 * 60}`; // 7 days

            router.push('/learn');
        } catch (error: any) {
            throw new Error(error.response?.data?.message || 'Registration failed');
        }
    };

    const logout = () => {
        setUser(null);
        setToken(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');

        // Remove cookie
        document.cookie = 'token=; path=/; max-age=0';

        router.push('/login');
    };

    // Update user in state + localStorage (called after profile save)
    const updateUser = (updated: Partial<User>) => {
        setUser((prev) => {
            if (!prev) return prev;
            const merged = { ...prev, ...updated };
            localStorage.setItem('user', JSON.stringify(merged));
            return merged;
        });
    };

    // Fetch latest user data from server and sync to state + localStorage
    const refreshUser = async () => {
        try {
            const savedToken = localStorage.getItem('token');
            const savedUser = localStorage.getItem('user');
            if (!savedToken || !savedUser) return;

            const { _id } = JSON.parse(savedUser);
            if (!_id) return;

            const apiBase = process.env.NEXT_PUBLIC_API_URL || '';
            const response = await fetch(`${apiBase}/users/${_id}`, {
                headers: { Authorization: `Bearer ${savedToken}` },
            });

            if (!response.ok) return;

            const result = await response.json();
            // ResponseInterceptor wraps: { data: { ...user } }
            const freshUser = result?.data?.data || result?.data || result;
            if (freshUser?._id) {
                const merged = { ...freshUser, role: freshUser.role || JSON.parse(savedUser).role };
                setUser(merged);
                localStorage.setItem('user', JSON.stringify(merged));
            }
        } catch {
            // Silently fail — stale data is still usable
        }
    };

    return (
        <AuthContext.Provider value={{ user, token, login, register, logout, updateUser, refreshUser, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
