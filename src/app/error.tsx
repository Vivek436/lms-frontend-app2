'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import {
    RefreshCw,
    Home,
    AlertCircle,
    Bug
} from 'lucide-react';
import Link from 'next/link';

interface ErrorProps {
    error: Error & { digest?: string };
    reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
    useEffect(() => {
        // Log error to console for debugging
        console.error('Application Error:', error);
    }, [error]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center px-4">
            <div className="max-w-2xl w-full text-center">
                {/* Error Icon */}
                <div className="mb-8">
                    <div className="relative">
                        <div className="w-32 h-32 mx-auto bg-red-100 rounded-full flex items-center justify-center mb-6">
                            <AlertCircle className="w-16 h-16 text-red-500" />
                        </div>
                        <div className="absolute -top-2 -right-2">
                            <Bug className="w-8 h-8 text-orange-500 animate-pulse" />
                        </div>
                    </div>
                </div>

                {/* Error Message */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold text-gray-800 mb-4">
                        Something went wrong!
                    </h1>
                    <p className="text-xl text-gray-600 mb-4">
                        We encountered an unexpected error while loading this page.
                    </p>

                    {/* Error Details (only in development) */}
                    {process.env.NODE_ENV === 'development' && (
                        <div className="bg-gray-100 rounded-lg p-4 mb-6 text-left">
                            <h3 className="font-semibold text-gray-800 mb-2">Error Details:</h3>
                            <pre className="text-sm text-red-600 overflow-auto max-h-32">
                                {error.message}
                            </pre>
                            {error.digest && (
                                <p className="text-xs text-gray-500 mt-2">
                                    Error ID: {error.digest}
                                </p>
                            )}
                        </div>
                    )}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
                    <Button
                        onClick={reset}
                        className="flex items-center gap-2"
                    >
                        <RefreshCw className="w-4 h-4" />
                        Try Again
                    </Button>

                    <Link href="/">
                        <Button
                            variant="secondary"
                            className="flex items-center gap-2 w-full sm:w-auto"
                        >
                            <Home className="w-4 h-4" />
                            Go to Home
                        </Button>
                    </Link>
                </div>

                {/* Help Information */}
                <div className="bg-white rounded-lg shadow-lg p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">
                        What can you do?
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                        <div className="space-y-2">
                            <h3 className="font-medium text-gray-700">Quick Fixes:</h3>
                            <ul className="text-sm text-gray-600 space-y-1">
                                <li>• Refresh the page</li>
                                <li>• Clear your browser cache</li>
                                <li>• Try a different browser</li>
                                <li>• Check your internet connection</li>
                            </ul>
                        </div>
                        <div className="space-y-2">
                            <h3 className="font-medium text-gray-700">Still having issues?</h3>
                            <ul className="text-sm text-gray-600 space-y-1">
                                <li>• Contact support team</li>
                                <li>• Report this bug</li>
                                <li>• Try again later</li>
                                <li>• Use a different device</li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-8 text-sm text-gray-500">
                    <p>
                        If this problem persists, please contact our support team with the error details above.
                    </p>
                </div>
            </div>
        </div>
    );
}
