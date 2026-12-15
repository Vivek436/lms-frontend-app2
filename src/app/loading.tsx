'use client';

import { BookOpen, Loader2 } from 'lucide-react';

export default function Loading() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-primary-50 to-blue-50 flex items-center justify-center">
            <div className="text-center">
                {/* Logo with Animation */}
                <div className="mb-8">
                    <div className="relative">
                        <div className="w-20 h-20 mx-auto bg-primary-100 rounded-full flex items-center justify-center mb-4">
                            <BookOpen className="w-10 h-10 text-primary-600 animate-pulse" />
                        </div>
                        <div className="absolute inset-0 w-20 h-20 mx-auto border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
                    </div>
                </div>

                {/* Loading Text */}
                <div className="mb-6">
                    <h2 className="text-2xl font-semibold text-gray-800 mb-2">
                        Loading...
                    </h2>
                    <p className="text-gray-600">
                        Please wait while we prepare your content
                    </p>
                </div>

                {/* Progress Dots */}
                <div className="flex justify-center gap-2">
                    <div className="w-3 h-3 bg-primary-600 rounded-full animate-bounce"></div>
                    <div className="w-3 h-3 bg-primary-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-3 h-3 bg-primary-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>

                {/* Loading Spinner Alternative */}
                <div className="mt-8">
                    <Loader2 className="w-8 h-8 text-primary-600 animate-spin mx-auto" />
                </div>
            </div>
        </div>
    );
}