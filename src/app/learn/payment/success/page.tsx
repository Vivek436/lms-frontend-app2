'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useGetSessionStatusQuery } from '@/store/api';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function PaymentSuccessPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const sessionId = searchParams.get('session_id');
    const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
    const [paymentDetails, setPaymentDetails] = useState<any>(null);

    const { data: sessionData, isLoading, error } = useGetSessionStatusQuery(
        sessionId || '',
        { skip: !sessionId }
    );

    useEffect(() => {
        if (!sessionId) {
            setStatus('error');
            return;
        }

        if (isLoading) {
            setStatus('loading');
        } else if (error) {
            console.error('❌ Payment verification error:', error);
            setStatus('error');
        } else if (sessionData) {
            const data = sessionData.data || sessionData;
            setPaymentDetails(data);
            setStatus('success');

            setTimeout(() => {
                router.push('/learn');
            }, 3000);
        }
    }, [sessionId, isLoading, error, sessionData, router]);

    if (status === 'loading') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Card className="max-w-md w-full p-8">
                    <div className="text-center">
                        <Loader2 className="w-16 h-16 text-primary-600 mx-auto mb-4 animate-spin" />
                        <h2 className="text-2xl font-bold mb-2">Verifying Payment...</h2>
                        <p className="text-gray-600">Please wait while we confirm your payment</p>
                    </div>
                </Card>
            </div>
        );
    }

    if (status === 'error') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Card className="max-w-md w-full p-8">
                    <div className="text-center">
                        <AlertCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
                        <h2 className="text-2xl font-bold mb-2">Payment Verification Failed</h2>
                        <p className="text-gray-600 mb-6">
                            We couldn't verify your payment. Please contact support if you were charged.
                        </p>
                        <div className="flex gap-3 justify-center">
                            <Link href="/learn/browse">
                                <Button variant="secondary">Back to Courses</Button>
                            </Link>
                            <Link href="/learn">
                                <Button>My Learning</Button>
                            </Link>
                        </div>
                    </div>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <Card className="max-w-md w-full p-8">
                <div className="text-center">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <CheckCircle className="w-10 h-10 text-green-600" />
                    </div>
                    <h2 className="text-2xl font-bold mb-2">Payment Successful!</h2>
                    <p className="text-gray-600 mb-6">
                        You have successfully enrolled in the course
                    </p>

                    {paymentDetails?.notification && (
                        <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Course:</span>
                                    <span className="font-medium">{paymentDetails.notification.course.title}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Amount Paid:</span>
                                    <span className="font-medium">₹{paymentDetails.notification.course.price}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Payment Date:</span>
                                    <span className="font-medium">
                                        {new Date(paymentDetails.notification.paymentDate).toLocaleDateString()}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Reference:</span>
                                    <span className="font-medium text-xs">{paymentDetails.notification.paymentReference}</span>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                        <p className="text-sm text-blue-800">
                            <strong>Note:</strong> The instructor and admin have been notified of your enrollment.
                        </p>
                    </div>

                    <div className="flex gap-3 justify-center">
                        <Link href="/learn/browse">
                            <Button variant="secondary">Browse More Courses</Button>
                        </Link>
                        <Link href="/learn">
                            <Button>Start Learning</Button>
                        </Link>
                    </div>
                </div>
            </Card>
        </div>
    );
}
