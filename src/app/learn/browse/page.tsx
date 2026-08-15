'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useAuth } from '@/contexts/AuthContext';
import {
    useGetCoursesQuery,
    useCreateEnrollmentMutation,
    useGetEnrollmentsByStudentQuery,
    useCreateCheckoutSessionMutation
} from '@/store/api';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import {
    BookOpen,
    Clock,
    Users,
    ArrowLeft,
    CheckCircle,
    CreditCard
} from 'lucide-react';
import Link from 'next/link';
import { showError, showSuccess } from '@/lib/toast';

// Helper function to format currency
const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
    }).format(amount);
};

export default function BrowseCoursesPage() {
    return (
        <ProtectedRoute allowedRoles={['student']}>
            <BrowseCoursesContent />
        </ProtectedRoute>
    );
}

function BrowseCoursesContent() {
    const { user, isLoading: authLoading } = useAuth();
    const router = useRouter();
    const [enrolling, setEnrolling] = useState<string | null>(null);

    const { data: coursesData, isLoading: coursesLoading } = useGetCoursesQuery({});
    const { data: enrollmentsData } = useGetEnrollmentsByStudentQuery(user?._id || '', {
        skip: !user?._id,
    });
    const [createEnrollment] = useCreateEnrollmentMutation();
    const [createCheckoutSession] = useCreateCheckoutSessionMutation();

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
            return;
        }
    }, [user, authLoading, router]);

    // Extract and filter published courses
    const courses = useMemo(() => {
        const data = coursesData?.data?.data?.data || coursesData?.data?.data || coursesData?.data || [];
        const allCourses = Array.isArray(data) ? data : [];
        return allCourses.filter((course: any) => course.status === 'published');
    }, [coursesData]);

    // Extract enrolled course IDs
    const enrolledCourseIds = useMemo(() => {
        const data = enrollmentsData?.data?.data?.data || enrollmentsData?.data?.data || enrollmentsData?.data || [];
        const enrollments = Array.isArray(data) ? data : [];
        return new Set(
            enrollments.map((e: any) => {
                const courseRef = e.courseId || e.course;
                return typeof courseRef === 'string' ? courseRef : courseRef?._id;
            }).filter(Boolean)
        );
    }, [enrollmentsData]);

    const handleEnroll = async (courseId: string, price: number) => {
        if (!user) return;

        setEnrolling(courseId);
        try {
            // If course is free, enroll directly
            if (price === 0) {
                await createEnrollment({
                    studentId: user._id,
                    courseId: courseId,
                    status: 'active',
                    paymentStatus: 'paid',
                    amountPaid: 0,
                }).unwrap();
                showSuccess('Successfully enrolled in course!');
            } else {
                // Create Stripe checkout session
                const response = await createCheckoutSession({
                    studentId: user._id,
                    courseId: courseId,
                }).unwrap();

                const data = response.data || response;

                // Redirect to Stripe checkout
                if (data.url) {
                    window.location.href = data.url;
                } else {
                    console.error('❌ No checkout URL');
                    showError('Failed to create checkout session');
                }
            }
        } catch (error: any) {
            console.error('Error enrolling:', error);
            showError(error.data?.message || 'Failed to enroll in course');
        } finally {
            setEnrolling(null);
        }
    };

    if (authLoading || coursesLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading courses...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white shadow-sm border-b">
                <div className="container mx-auto px-4 py-4">
                    <div className="flex items-center gap-4">
                        <Link href="/learn">
                            <Button variant="ghost" size="sm">
                                <ArrowLeft className="w-4 h-4" />
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-2xl font-bold">Browse Courses</h1>
                            <p className="text-sm text-gray-600">Discover and enroll in new courses</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8">
                {courses.length === 0 ? (
                    <Card>
                        <div className="text-center py-12">
                            <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                            <h3 className="text-xl font-bold mb-2">No courses available</h3>
                            <p className="text-gray-600">Check back later for new courses</p>
                        </div>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {courses.map((course) => {
                            const isEnrolled = enrolledCourseIds.has(course._id);
                            const instructor = typeof course.instructorId === 'string' ? null : course.instructorId;

                            return (
                                <Card key={course._id} className="hover:shadow-lg transition-shadow">
                                    <div className="aspect-video bg-gradient-to-br from-primary-500 to-primary-700 rounded-t-lg flex items-center justify-center relative overflow-hidden">
                                        {course.thumbnail ? (
                                            <img
                                                src={course.thumbnail}
                                                alt={course.title}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <BookOpen className="w-16 h-16 text-white opacity-50" />
                                        )}
                                        {isEnrolled && (
                                            <div className="absolute top-3 right-3 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1">
                                                <CheckCircle className="w-4 h-4" />
                                                Enrolled
                                            </div>
                                        )}
                                    </div>
                                    <CardContent className="p-6">
                                        <div className="flex items-start justify-between mb-3">
                                            <div className="flex-1">
                                                <h3 className="font-bold text-lg line-clamp-2 mb-2">{course.title}</h3>
                                                <div className="flex items-center gap-2 mb-2">
                                                    <Badge variant="info">{course.level}</Badge>
                                                    <Badge variant="default">{course.category}</Badge>
                                                </div>
                                            </div>
                                        </div>

                                        <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                                            {course.description}
                                        </p>

                                        <div className="space-y-2 mb-4 text-sm text-gray-600">
                                            {instructor && (
                                                <div className="flex items-center gap-2">
                                                    <Users className="w-4 h-4" />
                                                    <span>{instructor.firstName} {instructor.lastName}</span>
                                                </div>
                                            )}
                                            <div className="flex items-center gap-2">
                                                <Clock className="w-4 h-4" />
                                                <span>{course.duration || 0} minutes</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Users className="w-4 h-4" />
                                                <span>{course.enrollmentCount || 0} students enrolled</span>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between pt-4 border-t">
                                            <div>
                                                <p className="text-2xl font-bold text-primary-600">
                                                    {course.price === 0 ? 'Free' : formatCurrency(course.price)}
                                                </p>
                                            </div>
                                            {isEnrolled ? (
                                                <Link href="/learn">
                                                    <Button variant="secondary">
                                                        Go to Course
                                                    </Button>
                                                </Link>
                                            ) : (
                                                <Button
                                                    onClick={() => handleEnroll(course._id, course.price)}
                                                    disabled={enrolling !== null}
                                                >
                                                    {enrolling === course._id ? (
                                                        'Processing...'
                                                    ) : (
                                                        <>
                                                            {course.price > 0 && <CreditCard className="w-4 h-4 mr-2" />}
                                                            {course.price === 0 ? 'Enroll Free' : 'Buy Now'}
                                                        </>
                                                    )}
                                                </Button>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
