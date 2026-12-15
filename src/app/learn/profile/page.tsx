'use client';

import Link from 'next/link';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useAuth } from '@/contexts/AuthContext';
import { useGetEnrollmentsByStudentQuery } from '@/store/api';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import {
    User,
    Mail,
    BookOpen,
    Award,
    Clock,
    GraduationCap,
    Target,
    TrendingUp
} from 'lucide-react';

export default function StudentProfile() {
    return (
        <ProtectedRoute allowedRoles={['student']}>
            <StudentProfileContent />
        </ProtectedRoute>
    );
}

function StudentProfileContent() {
    const { user } = useAuth();
    const { data: enrollmentsData } = useGetEnrollmentsByStudentQuery(user?._id || '', {
        skip: !user?._id,
    });

    const enrollments = enrollmentsData?.data?.data?.data || enrollmentsData?.data?.data || enrollmentsData?.data || [];
    const activeEnrollments = Array.isArray(enrollments) ? enrollments.filter(e => e.status === 'active') : [];
    const completedEnrollments = Array.isArray(enrollments) ? enrollments.filter(e => e.status === 'completed') : [];

    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading profile...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white shadow-sm border-b">
                <div className="container mx-auto px-4 py-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold">My Profile</h1>
                            <p className="text-gray-600 mt-1">View your account information and learning progress</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Profile Info */}
                    <div className="lg:col-span-2 space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <User className="w-5 h-5 text-primary-600" />
                                    Personal Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {/* Profile Image */}
                                <div className="flex items-center gap-6">
                                    <div className="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-bold text-2xl border-4 border-white shadow-lg">
                                        {user.firstName[0]}{user.lastName[0]}
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-semibold">{user.firstName} {user.lastName}</h3>
                                        <p className="text-gray-600">Student</p>
                                        <Badge variant="success" className="mt-2">
                                            <GraduationCap className="w-3 h-3 mr-1" />
                                            Active Learner
                                        </Badge>
                                    </div>
                                </div>

                                {/* User Information */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            First Name
                                        </label>
                                        <p className="px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg">
                                            {user.firstName}
                                        </p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Last Name
                                        </label>
                                        <p className="px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg">
                                            {user.lastName}
                                        </p>
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Email
                                        </label>
                                        <p className="px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg">
                                            {user.email}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Account Details */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <User className="w-5 h-5 text-primary-600" />
                                    Account Details
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="flex items-center gap-3">
                                        <Mail className="w-5 h-5 text-gray-400" />
                                        <div>
                                            <p className="text-sm text-gray-600">Email</p>
                                            <p className="font-medium">{user.email}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <User className="w-5 h-5 text-gray-400" />
                                        <div>
                                            <p className="text-sm text-gray-600">Role</p>
                                            <p className="font-medium capitalize">{user.role}</p>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Learning Stats */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <TrendingUp className="w-5 h-5 text-green-500" />
                                    Learning Stats
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <BookOpen className="w-4 h-4 text-blue-500" />
                                            <span className="text-sm text-gray-600">Active Courses</span>
                                        </div>
                                        <span className="font-semibold text-blue-600">{activeEnrollments.length}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Award className="w-4 h-4 text-green-500" />
                                            <span className="text-sm text-gray-600">Completed</span>
                                        </div>
                                        <span className="font-semibold text-green-600">{completedEnrollments.length}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Target className="w-4 h-4 text-purple-500" />
                                            <span className="text-sm text-gray-600">Total Enrolled</span>
                                        </div>
                                        <span className="font-semibold text-purple-600">{enrollments.length}</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Recent Activity */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Clock className="w-5 h-5 text-orange-500" />
                                    Recent Activity
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {activeEnrollments.slice(0, 3).map((enrollment) => {
                                        const course = enrollment.courseId || enrollment.course;
                                        if (!course || typeof course === 'string') return null;

                                        return (
                                            <div key={enrollment._id} className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg">
                                                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                                <div className="flex-1">
                                                    <p className="text-sm font-medium">{course.title}</p>
                                                    <p className="text-xs text-gray-500">
                                                        {enrollment.progressPercent || 0}% complete
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                    {activeEnrollments.length === 0 && (
                                        <p className="text-sm text-gray-500 text-center py-4">
                                            No recent activity
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Quick Actions */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Quick Actions</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2">
                                    <Link href="/learn/dashboard">
                                        <Button variant="ghost" className="w-full justify-start">
                                            <TrendingUp className="w-4 h-4 mr-2" />
                                            View Dashboard
                                        </Button>
                                    </Link>
                                    <Link href="/learn">
                                        <Button variant="ghost" className="w-full justify-start">
                                            <BookOpen className="w-4 h-4 mr-2" />
                                            My Courses
                                        </Button>
                                    </Link>
                                    <Link href="/learn/browse">
                                        <Button variant="ghost" className="w-full justify-start">
                                            <Target className="w-4 h-4 mr-2" />
                                            Browse Courses
                                        </Button>
                                    </Link>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
