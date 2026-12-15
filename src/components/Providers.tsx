'use client'

import { AuthProvider } from '@/contexts/AuthContext'
import { ReduxProvider } from '@/store/Provider'

export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <ReduxProvider>
            <AuthProvider>
                {children}
            </AuthProvider>
        </ReduxProvider>
    )
}
