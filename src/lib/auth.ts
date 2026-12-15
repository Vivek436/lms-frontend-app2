/**
 * Small helpers shared by AuthContext, the API clients and the route middleware.
 * Must stay free of Node-only APIs (no Buffer) because middleware runs on the Edge runtime.
 */

export const AUTH_TOKEN_KEY = 'token';
export const AUTH_USER_KEY = 'user';
/** Fired on window when the API says the session is no longer valid (401). */
export const SESSION_EXPIRED_EVENT = 'auth:session-expired';

const COOKIE_MAX_AGE = 7 * 24 * 60 * 60; // 7 days

export type JwtPayload = { id?: string; email?: string; role?: string; exp?: number; iat?: number };

/** Decodes a JWT payload without verifying it (verification is the backend's job). */
export function decodeJwt(token: string | null | undefined): JwtPayload | null {
    if (!token) return null;
    try {
        const part = token.split('.')[1];
        if (!part) return null;
        // JWT uses base64url: swap the url-safe characters back and restore padding
        let base64 = part.replace(/-/g, '+').replace(/_/g, '/');
        while (base64.length % 4) base64 += '=';
        const json = decodeURIComponent(
            atob(base64)
                .split('')
                .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                .join('')
        );
        return JSON.parse(json);
    } catch {
        return null;
    }
}

/** True when the token is missing, malformed, or past its `exp` claim. */
export function isTokenExpired(token: string | null | undefined, skewSeconds = 10): boolean {
    const payload = decodeJwt(token);
    if (!payload) return true;
    if (!payload.exp) return false; // token without expiry
    return payload.exp * 1000 <= Date.now() + skewSeconds * 1000;
}

export function setAuthCookie(token: string) {
    const secure = typeof location !== 'undefined' && location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${AUTH_TOKEN_KEY}=${token}; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax${secure}`;
}

export function clearStoredAuth() {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
    document.cookie = `${AUTH_TOKEN_KEY}=; path=/; max-age=0; SameSite=Lax`;
}

export function getStoredToken(): string | null {
    if (typeof window === 'undefined') return null;
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    return token && token !== 'undefined' && token !== 'null' ? token : null;
}

/** Called by the API layers when a request comes back 401 while we think we're logged in. */
export function notifySessionExpired() {
    if (typeof window === 'undefined') return;
    if (!getStoredToken()) return; // already logged out, nothing to do
    clearStoredAuth();
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
}

/** Where each role lands after logging in. */
export function homePathForRole(role?: string | null) {
    if (role === 'admin') return '/admin';
    if (role === 'instructor') return '/instructor';
    return '/learn';
}

/**
 * Only follow ?redirect= values that are same-site paths (prevents open redirects
 * like ?redirect=https://evil.example).
 */
export function safeRedirectPath(value: string | null | undefined): string | null {
    if (!value) return null;
    if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return null;
    if (value === '/login' || value === '/register') return null;
    return value;
}

/** Turns any backend/axios error into one readable sentence. */
export function getErrorMessage(error: any, fallback = 'Something went wrong. Please try again.'): string {
    if (!error) return fallback;
    if (typeof error === 'string') return error;

    // axios error with no response = backend unreachable
    if (error.isAxiosError && !error.response) {
        return 'Cannot reach the server. Check your connection and try again.';
    }
    // RTK Query fetch error
    if (error.status === 'FETCH_ERROR') {
        return 'Cannot reach the server. Check your connection and try again.';
    }

    const data = error.response?.data ?? error.data;
    const message = data?.message ?? data?.error ?? error.message;

    if (Array.isArray(message)) return message.filter(Boolean).join('. ') || fallback;
    if (typeof message === 'string' && message.trim()) return message;
    return fallback;
}
