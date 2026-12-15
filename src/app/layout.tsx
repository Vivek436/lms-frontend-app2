import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/Providers'
import { AppShell } from '@/components/AppShell'
import { NetworkStatus } from '@/components/NetworkStatus'
import { Toaster } from 'react-hot-toast'

const inter = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' })

export const metadata: Metadata = {
    title: {
        default: 'LearnHub – Learning Management System',
        template: '%s · LearnHub',
    },
    description: 'Create, manage and take online courses. Track progress, manage students and instructors in one place.',
}

export const viewport: Viewport = {
    themeColor: '#4f46e5',
    width: 'device-width',
    initialScale: 1,
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="en" className={inter.variable}>
            <body className="font-sans">
                <Providers>
                    <Toaster
                        position="top-right"
                        gutter={10}
                        toastOptions={{
                            duration: 4000,
                            style: {
                                background: '#fff',
                                color: '#0f172a',
                                padding: '12px 16px',
                                borderRadius: '14px',
                                border: '1px solid #e2e8f0',
                                boxShadow: '0 10px 30px -10px rgba(15, 23, 42, 0.25)',
                                fontSize: '14px',
                                maxWidth: '90vw',
                            },
                            success: {
                                iconTheme: { primary: '#10b981', secondary: '#fff' },
                            },
                            error: {
                                duration: 5000,
                                iconTheme: { primary: '#ef4444', secondary: '#fff' },
                            },
                        }}
                    />
                    <NetworkStatus />
                    <AppShell>{children}</AppShell>
                </Providers>
            </body>
        </html>
    )
}
