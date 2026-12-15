import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { decodeJwt, isTokenExpired } from '@/lib/auth';

// ─── Public routes (no login needed) ─────────────────────────────────────────
const PUBLIC_ROUTES = ['/', '/login', '/register', '/forgot-password', '/reset-password', '/verify-email'];

// ─── Completely open to all logged-in users (any role can view) ───────────────
// Course detail page (/courses/[id]) is viewable by anyone logged in
// Browse page is student-only but handled below

// ─── Role-based route prefixes ────────────────────────────────────────────────
const ADMIN_ONLY = [
    '/admin',
    '/instructors',       // manage instructors (admin panel)
    '/students/new',      // admin creates students
    '/enrollments/new',   // admin creates enrollments
    '/progress',          // admin progress tracking
];

const INSTRUCTOR_AND_ADMIN = [
    '/courses/new',
    '/sections',
    '/lessons',
    '/enrollments',
    '/students',
    '/resources',
];

const INSTRUCTOR_ONLY = [
    '/instructor',        // instructor dashboard
];

const STUDENT_ONLY = [
    '/learn',
];

// ─── Helper ───────────────────────────────────────────────────────────────────
// Uses atob-based decoding from lib/auth: Buffer is not available on the Edge runtime.
function getRole(request: NextRequest): string | null {
    const token = request.cookies.get('token')?.value;
    return decodeJwt(token)?.role || null;
}

/** Logged in = has a token cookie that is well-formed and not expired. */
function isLoggedIn(request: NextRequest): boolean {
    const token = request.cookies.get('token')?.value;
    return !!token && !isTokenExpired(token);
}

function hasStaleToken(request: NextRequest): boolean {
    const token = request.cookies.get('token')?.value;
    return !!token && isTokenExpired(token);
}

// ─── Middleware ───────────────────────────────────────────────────────────────
export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Allow public assets and API routes through
    if (
        pathname.startsWith('/_next') ||
        pathname.startsWith('/api') ||
        pathname.startsWith('/favicon') ||
        pathname.startsWith('/rtk-demo') ||
        pathname.startsWith('/select-demo') ||
        pathname.includes('.')
    ) {
        return NextResponse.next();
    }

    // Allow public pages
    if (PUBLIC_ROUTES.some(r => r === '/' ? pathname === '/' : pathname === r || pathname.startsWith(r + '/'))) {
        // If already logged in and on the landing/login/register page, go straight to the dashboard
        if (isLoggedIn(request) && (pathname === '/' || pathname === '/login' || pathname === '/register' || pathname.startsWith('/login/') || pathname.startsWith('/register/'))) {
            const role = getRole(request);
            if (role === 'admin') return NextResponse.redirect(new URL('/admin', request.url));
            if (role === 'instructor') return NextResponse.redirect(new URL('/instructor', request.url));
            return NextResponse.redirect(new URL('/learn', request.url));
        }
        return NextResponse.next();
    }

    // Not logged in (or token expired) → redirect to login, remembering where they were going
    if (!isLoggedIn(request)) {
        const loginUrl = new URL('/login', request.url);
        loginUrl.searchParams.set('redirect', pathname + request.nextUrl.search);
        if (hasStaleToken(request)) loginUrl.searchParams.set('expired', '1');
        const response = NextResponse.redirect(loginUrl);
        if (hasStaleToken(request)) response.cookies.delete('token');
        return response;
    }

    const role = getRole(request);

    // Admin-only routes
    if (ADMIN_ONLY.some(r => pathname === r || pathname.startsWith(r + '/'))) {
        if (role !== 'admin') {
            return redirectByRole(role, request);
        }
    }

    // Instructor dashboard — only instructors
    if (INSTRUCTOR_ONLY.some(r => pathname === r || pathname.startsWith(r + '/'))) {
        if (role !== 'instructor') {
            return redirectByRole(role, request);
        }
    }

    // Student-only routes
    if (STUDENT_ONLY.some(r => pathname === r || pathname.startsWith(r + '/'))) {
        if (role !== 'student') {
            return redirectByRole(role, request);
        }
    }

    // Instructor + Admin routes (not students)
    if (INSTRUCTOR_AND_ADMIN.some(r => pathname === r || pathname.startsWith(r + '/'))) {
        if (role !== 'admin' && role !== 'instructor') {
            return redirectByRole(role, request);
        }
    }

    return NextResponse.next();
}

function redirectByRole(role: string | null, request: NextRequest) {
    if (role === 'admin') return NextResponse.redirect(new URL('/admin', request.url));
    if (role === 'instructor') return NextResponse.redirect(new URL('/instructor', request.url));
    if (role === 'student') return NextResponse.redirect(new URL('/learn', request.url));
    return NextResponse.redirect(new URL('/login', request.url));
}

export const config = {
    matcher: [
        /*
         * Match all routes except:
         * - _next/static (static files)
         * - _next/image (image optimization)
         * - favicon.ico
         */
        '/((?!_next/static|_next/image|favicon.ico).*)',
    ],
};
