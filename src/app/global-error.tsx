'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import {
    RefreshCw,
    Home,
    AlertCircle,
    Server,
    Wifi
} from 'lucide-react';

interface GlobalErrorProps {
    error: Error & { digest?: string };
    reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
    useEffect(() => {
        // Log error to console and potentially to error reporting service
        console.error('Global Error:', error);

        // You can add error reporting service here
        // Example: Sentry.captureException(error);
    }, [error]);

    const isNetworkError = error.message.includes('fetch') ||
        error.message.includes('network') ||
        error.message.includes('connection');

    const isServerError = error.message.includes('500') ||
        error.message.includes('server') ||
        error.message.includes('internal');

    return (
        <html>
            <body>
                <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-50 flex items-center justify-center px-4">
                    <div className="max-w-2xl w-full text-center">
                        {/* Error Icon */}
                        <div className="mb-8">
                            <div className="relative">
                                <div className="w-32 h-32 mx-auto bg-red-100 rounded-full flex items-center justify-center mb-6">
                                    {isNetworkError ? (
                                        <Wifi className="w-16 h-16 text-red-500" />
                                    ) : isServerError ? (
                                        <Server className="w-16 h-16 text-red-500" />
                                    ) : (
                                        <AlertCircle className="w-16 h-16 text-red-500" />
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Error Message */}
                        <div className="mb-8">
                            <h1 className="text-4xl font-bold text-gray-800 mb-4">
                                {isNetworkError ? 'Connection Problem' :
                                    isServerError ? 'Server Error' :
                                        'Application Error'}
                            </h1>
                            <p className="text-xl text-gray-600 mb-4">
                                {isNetworkError ?
                                    'Unable to connect to our servers. Please check your internet connection.' :
                                    isServerError ?
                                        'Our servers are experiencing issues. We\'re working to fix this.' :
                                        'Something unexpected happened. We\'re sorry for the inconvenience.'
                                }
                            </p>

                            {/* Error Details (only in development) */}
                            {process.env.NODE_ENV === 'development' && (
                                <div className="bg-gray-100 rounded-lg p-4 mb-6 text-left">
                                    <h3 className="font-semibold text-gray-800 mb-2">Error Details:</h3>
                                    <pre className="text-sm text-red-600 overflow-auto max-h-32 whitespace-pre-wrap">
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

                            <Button
                                onClick={() => window.location.href = '/'}
                                variant="secondary"
                                className="flex items-center gap-2"
                            >
                                <Home className="w-4 h-4" />
                                Go to Home
                            </Button>
                        </div>

                        {/* Status Information */}
                        <div className="bg-white rounded-lg shadow-lg p-6">
                            <h2 className="text-lg font-semibold text-gray-800 mb-4">
                                What can you do?
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                                <div className="space-y-2">
                                    <h3 className="font-medium text-gray-700">Immediate Steps:</h3>
                                    <ul className="text-sm text-gray-600 space-y-1">
                                        <li>• Refresh the page</li>
                                        <li>• Check your internet connection</li>
                                        <li>• Try a different browser</li>
                                        <li>• Clear browser cache and cookies</li>
                                    </ul>
                                </div>
                                <div className="space-y-2">
                                    <h3 className="font-medium text-gray-700">Still having issues?</h3>
                                    <ul className="text-sm text-gray-600 space-y-1">
                                        <li>• Wait a few minutes and try again</li>
                                        <li>• Contact our support team</li>
                                        <li>• Check our status page</li>
                                        <li>• Try accessing from a different device</li>
                                    </ul>
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="mt-8 text-sm text-gray-500">
                            <p>
                                Error occurred at: {new Date().toLocaleString()} •
                                {error.digest && ` Error ID: ${error.digest}`}
                            </p>
                            <p className="mt-2">
                                If this problem persists, please contact our support team with the error details above.
                            </p>
                        </div>
                    </div>
                </div>
            </body>
        </html>
    );
}
