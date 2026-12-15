import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

type AllowedRole = 'admin' | 'instructor' | 'student';

export function useRoleProtection(allowedRoles: AllowedRole[]) {
    const { user, isLoading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isLoading) {
            if (!user) {
                // Not logged in - redirect to login
                router.push('/login');
            } else if (!allowedRoles.includes(user.role as AllowedRole)) {
                // Wrong role - redirect based on role
                if (user.role === 'student') {
                    router.push('/learn');
                } else if (user.role === 'instructor') {
                    router.push('/instructor');
                } else {
                    router.push('/');
                }
            }
        }
    }, [user, isLoading, router, allowedRoles]);

    return { user, isLoading, isAuthorized: user && allowedRoles.includes(user.role as AllowedRole) };
}
