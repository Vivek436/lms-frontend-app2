'use client';

import { useCallback } from 'react';
import { toast } from 'react-hot-toast';

interface ErrorHandlerOptions {
    showToast?: boolean;
    logError?: boolean;
    fallbackMessage?: string;
}

export function useErrorHandler() {
    const handleError = useCallback((
        error: Error | unknown,
        options: ErrorHandlerOptions = {}
    ) => {
        const {
            showToast = true,
            logError = true,
            fallbackMessage = 'Something went wrong. Please try again.'
        } = options;

        // Extract error message
        let errorMessage = fallbackMessage;

        if (error instanceof Error) {
            errorMessage = error.message;
        } else if (typeof error === 'string') {
            errorMessage = error;
        } else if (error && typeof error === 'object' && 'message' in error) {
            errorMessage = (error as any).message;
        }

        // Log error for debugging
        if (logError) {
            console.error('Error handled:', error);
        }

        // Show toast notification
        if (showToast) {
            toast.error(errorMessage);
        }

        return errorMessage;
    }, []);

    const handleApiError = useCallback((error: any) => {
        let message = 'An error occurred while processing your request.';

        // Handle RTK Query errors
        if (error?.data?.message) {
            message = error.data.message;
        } else if (error?.error) {
            message = error.error;
        } else if (error?.message) {
            message = error.message;
        }

        // Handle network errors
        if (error?.status === 'FETCH_ERROR') {
            message = 'Network error. Please check your connection.';
        } else if (error?.status === 401) {
            message = 'You are not authorized. Please login again.';
        } else if (error?.status === 403) {
            message = 'You do not have permission to perform this action.';
        } else if (error?.status === 404) {
            message = 'The requested resource was not found.';
        } else if (error?.status === 500) {
            message = 'Server error. Please try again later.';
        }

        toast.error(message);
        console.error('API Error:', error);

        return message;
    }, []);

    const handleSuccess = useCallback((message: string = 'Operation completed successfully!') => {
        toast.success(message);
    }, []);

    return {
        handleError,
        handleApiError,
        handleSuccess
    };
}