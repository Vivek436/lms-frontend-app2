import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
    const token = request.cookies.get('token')?.value;
    const path = request.nextUrl.pathname;

    // Public paths that don't require authentication
    const publicPaths = ['/login', '/register'];
    const isPublicPath = publicPaths.includes(path);

    // If trying to access protected route without token, redirect to login
    if (!isPublicPath && !token) {
        return NextResponse.redirect(new URL('/login', request.url));
    }

    // If logged in and trying to access login/register, redirect to home
    if (isPublicPath && token) {
        return NextResponse.redirect(new URL('/', request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        '/learn/:path*',
        '/profile/:path*',
        '/login',
        '/register',
    ],
};
