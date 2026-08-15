import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/Providers'
import { Navbar } from '@/components/Navbar'
import { NetworkStatus } from '@/components/NetworkStatus'
import { Toaster } from 'react-hot-toast'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
    title: 'LMS - Learning Management System',
    description: 'Complete Learning Management System with courses, students, and instructors',
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="en">
            <body className={inter.className}>
                <Providers>
                    <Toaster
                        position="top-right"
                        toastOptions={{
                            duration: 4000,
                            style: {
                                background: '#fff',
                                color: '#1f2937',
                                padding: '12px 16px',
                                borderRadius: '8px',
                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                                fontSize: '14px',
                                maxWidth: '90vw',
                            },
                            success: {
                                iconTheme: {
                                    primary: '#10b981',
                                    secondary: '#fff',
                                },
                                style: {
                                    border: '1px solid #10b981',
                                },
                            },
                            error: {
                                iconTheme: {
                                    primary: '#ef4444',
                                    secondary: '#fff',
                                },
                                style: {
                                    border: '1px solid #ef4444',
                                },
                            },
                        }}
                    />
                    <div className="print:hidden">
                        <NetworkStatus />
                    </div>
                    <div className="min-h-screen bg-gray-50">
                        <div className="print:hidden">
                            <Navbar />
                        </div>
                        <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 max-w-7xl">
                            {children}
                        </main>
                    </div>
                </Providers>
            </body>
        </html>
    )
}
