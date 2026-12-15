'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { AlertCircle, RefreshCw, Home, Bug } from 'lucide-react';

interface Props {
    children: ReactNode;
    fallback?: ReactNode;
}

interface State {
    hasError: boolean;
    error?: Error;
    errorInfo?: ErrorInfo;
}

export class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('ErrorBoundary caught an error:', error, errorInfo);
        this.setState({ error, errorInfo });
    }

    render() {
        if (this.state.hasError) {
            if (this.props.fallback) {
                return this.props.fallback;
            }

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
                                Oops! Something went wrong
                            </h1>
                            <p className="text-xl text-gray-600 mb-4">
                                We encountered an unexpected error. Don't worry, it's not your fault!
                            </p>

                            {/* Error Details (only in development) */}
                            {process.env.NODE_ENV === 'development' && this.state.error && (
                                <div className="bg-gray-100 rounded-lg p-4 mb-6 text-left max-w-2xl mx-auto">
                                    <h3 className="font-semibold text-gray-800 mb-2">Error Details:</h3>
                                    <pre className="text-sm text-red-600 overflow-auto max-h-32 whitespace-pre-wrap">
                                        {this.state.error.message}
                                    </pre>
                                    {this.state.errorInfo && (
                                        <details className="mt-2">
                                            <summary className="cursor-pointer text-sm text-gray-600">
                                                Stack Trace
                                            </summary>
                                            <pre className="text-xs text-gray-500 mt-2 overflow-auto max-h-40 whitespace-pre-wrap">
                                                {this.state.errorInfo.componentStack}
                                            </pre>
                                        </details>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
                            <Button
                                onClick={() => {
                                    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
                                    window.location.reload();
                                }}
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

                        {/* Help Information */}
                        <div className="bg-white rounded-lg shadow-lg p-6">
                            <h2 className="text-lg font-semibold text-gray-800 mb-4">
                                What happened?
                            </h2>
                            <div className="text-left space-y-4">
                                <p className="text-gray-600">
                                    A JavaScript error occurred while rendering this page. This could be due to:
                                </p>
                                <ul className="text-sm text-gray-600 space-y-1 ml-4">
                                    <li>• A temporary network issue</li>
                                    <li>• Browser compatibility problems</li>
                                    <li>• Corrupted cached data</li>
                                    <li>• An unexpected server response</li>
                                </ul>
                                <p className="text-gray-600">
                                    Try refreshing the page or clearing your browser cache. If the problem persists,
                                    please contact our support team.
                                </p>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="mt-8 text-sm text-gray-500">
                            <p>
                                Error ID: {Date.now().toString(36)} •
                                Time: {new Date().toLocaleString()}
                            </p>
                        </div>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

// Hook version for functional components
export function useErrorBoundary() {
    const [error, setError] = React.useState<Error | null>(null);

    const resetError = React.useCallback(() => {
        setError(null);
    }, []);

    const captureError = React.useCallback((error: Error) => {
        setError(error);
    }, []);

    React.useEffect(() => {
        if (error) {
            throw error;
        }
    }, [error]);

    return { captureError, resetError };
}
