'use client';

import { useMemo } from 'react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useAuth } from '@/contexts/AuthContext';
import { useGetEnrollmentsByStudentQuery, useGetLessonProgressByStudentQuery } from '@/store/api';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import {
    BookOpen,
    Clock,
    Award,
    TrendingUp,
    Play,
    Calendar,
    Target,
    Trophy,
    Star,
    ChevronRight
} from 'lucide-react';
import Link from 'next/link';

export default function StudentDashboard() {
    return (
        <ProtectedRoute allowedRoles={['student']}>
            <StudentDashboardContent />
        </ProtectedRoute>
    );
}

function StudentDashboardContent() {
    const { user } = useAuth();

    // RTK Query - get student data
    const { data: enrollmentsData, isLoading: enrollmentsLoading } = useGetEnrollmentsByStudentQuery(user?._id || '', {
        skip: !user?._id,
    });
    const { data: progressData, isLoading: progressLoading } = useGetLessonProgressByStudentQuery(user?._id || '', {
        skip: !user?._id,
    });

    // Extract data
    const enrollments = useMemo(() => {
        const data = enrollmentsData?.data?.data?.data || enrollmentsData?.data?.data || enrollmentsData?.data || [];
        return Array.isArray(data) ? data : [];
    }, [enrollmentsData]);

    const lessonProgress = useMemo(() => {
        const data = progressData?.data?.data?.data || progressData?.data?.data || progressData?.data || [];
        return Array.isArray(data) ? data : [];
    }, [progressData]);

    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading...</p>
                </div>
            </div>
        );
    }

    if (enrollmentsLoading || progressLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading dashboard...</p>
                </div>
            </div>
        );
    }

    // Calculate stats - only count enrollments where course is actually populated (not deleted)
    const validEnrollments = enrollments.filter(e => {
        const course = (e as any).courseId || (e as any).course;
        return course && typeof course === 'object' && course.title;
    });

    const activeEnrollments = validEnrollments.filter(e => e.status === 'active');
    const completedEnrollments = validEnrollments.filter(e => e.status === 'completed');
    const totalLessonsCompleted = lessonProgress.filter(p => p.status === 'completed').length;
    const totalStudyTime = lessonProgress.reduce((acc, p) => acc + (p.timeSpent || 0), 0);
    const averageProgress = validEnrollments.length > 0
        ? Math.round(validEnrollments.reduce((acc, e) => acc + (e.progressPercent || 0), 0) / validEnrollments.length)
        : 0;

    // Recent activity
const recentProgress = [...lessonProgress]
    .sort(
        (a, b) =>
            new Date(b.updatedAt).getTime() -
            new Date(a.updatedAt).getTime()
    )
    .slice(0, 5);

    // Achievements
    const achievements = [
        {
            id: 1,
            title: 'First Course',
            description: 'Enrolled in your first course',
            icon: BookOpen,
            earned: validEnrollments.length > 0,
            color: 'bg-blue-500'
        },
        {
            id: 2,
            title: 'Quick Learner',
            description: 'Completed 10 lessons',
            icon: Target,
            earned: totalLessonsCompleted >= 10,
            color: 'bg-green-500'
        },
        {
            id: 3,
            title: 'Course Finisher',
            description: 'Completed your first course',
            icon: Trophy,
            earned: completedEnrollments.length > 0,
            color: 'bg-yellow-500'
        },
        {
            id: 4,
            title: 'Dedicated Student',
            description: 'Studied for 10+ hours',
            icon: Clock,
            earned: totalStudyTime >= 600, // 10 hours in minutes
            color: 'bg-purple-500'
        }
    ];

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white shadow-sm border-b">
                <div className="container mx-auto px-4 py-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold">Welcome back, {user.firstName}! 👋</h1>
                            <p className="text-gray-600 mt-1">Continue your learning journey</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <Link href="/learn/browse">
                                <Button>
                                    <BookOpen className="w-4 h-4 mr-2" />
                                    Browse Courses
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600 mb-1">Active Courses</p>
                                    <p className="text-3xl font-bold text-blue-600">{activeEnrollments.length}</p>
                                </div>
                                <div className="bg-blue-100 p-3 rounded-lg">
                                    <BookOpen className="w-6 h-6 text-blue-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600 mb-1">Completed</p>
                                    <p className="text-3xl font-bold text-green-600">{completedEnrollments.length}</p>
                                </div>
                                <div className="bg-green-100 p-3 rounded-lg">
                                    <Award className="w-6 h-6 text-green-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600 mb-1">Lessons Done</p>
                                    <p className="text-3xl font-bold text-purple-600">{totalLessonsCompleted}</p>
                                </div>
                                <div className="bg-purple-100 p-3 rounded-lg">
                                    <Target className="w-6 h-6 text-purple-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600 mb-1">Study Time</p>
                                    <p className="text-3xl font-bold text-orange-600">{Math.round(totalStudyTime / 60)}h</p>
                                </div>
                                <div className="bg-orange-100 p-3 rounded-lg">
                                    <Clock className="w-6 h-6 text-orange-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Continue Learning */}
                    <div className="lg:col-span-2 space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Play className="w-5 h-5 text-primary-600" />
                                    Continue Learning
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {activeEnrollments.length === 0 ? (
                                    <div className="text-center py-8">
                                        <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                                        <h3 className="text-lg font-semibold mb-2">No active courses</h3>
                                        <p className="text-gray-600 mb-4">Start learning by enrolling in a course</p>
                                        <Link href="/learn/browse">
                                            <Button>Browse Courses</Button>
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {activeEnrollments.slice(0, 3).map((enrollment) => {
                                            const course = enrollment.courseId || enrollment.course;
                                            if (!course || typeof course === 'string') return null;

                                            const courseTitle = course.title || 'Untitled Course';
                                            const courseThumbnail = course.thumbnail;
                                            const progressPercent = enrollment.progressPercent || 0;

                                            return (
                                                <div key={enrollment._id} className="flex items-center gap-4 p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                                                    <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center overflow-hidden">
                                                        {courseThumbnail ? (
                                                            <img
                                                                src={courseThumbnail}
                                                                alt={courseTitle}
                                                                className="w-full h-full object-cover rounded-lg"
                                                            />
                                                        ) : (
                                                            <BookOpen className="w-8 h-8 text-white" />
                                                        )}
                                                    </div>
                                                    <div className="flex-1">
                                                        <h4 className="font-semibold">{courseTitle}</h4>
                                                        <div className="flex items-center gap-4 mt-2">
                                                            <div className="flex-1">
                                                                <div className="flex justify-between text-sm mb-1">
                                                                    <span className="text-gray-600">Progress</span>
                                                                    <span className="font-medium">{progressPercent}%</span>
                                                                </div>
                                                                <div className="w-full bg-gray-200 rounded-full h-2">
                                                                    <div
                                                                        className="bg-primary-600 h-2 rounded-full"
                                                                        style={{ width: `${progressPercent}%` }}
                                                                    />
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <Link href={`/learn/${enrollment._id}`}>
                                                        <Button size="sm">
                                                            Continue
                                                            <ChevronRight className="w-4 h-4 ml-1" />
                                                        </Button>
                                                    </Link>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Recent Activity */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Calendar className="w-5 h-5 text-primary-600" />
                                    Recent Activity
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {recentProgress.length === 0 ? (
                                    <p className="text-gray-600 text-center py-4">No recent activity</p>
                                ) : (
                                    <div className="space-y-3">
                                        {recentProgress.map((progress) => (
                                            <div key={progress._id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                                <div className="flex-1">
                                                    <p className="font-medium">Completed lesson</p>
                                                    <p className="text-sm text-gray-600">
                                                        {new Date(progress.updatedAt).toLocaleDateString()}
                                                    </p>
                                                </div>
                                                <Badge variant="success">
                                                    <Award className="w-3 h-3 mr-1" />
                                                    +10 XP
                                                </Badge>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Achievements */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Trophy className="w-5 h-5 text-yellow-500" />
                                    Achievements
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {achievements.map((achievement) => {
                                        const Icon = achievement.icon;
                                        return (
                                            <div
                                                key={achievement.id}
                                                className={`flex items-center gap-3 p-3 rounded-lg ${achievement.earned ? 'bg-yellow-50 border border-yellow-200' : 'bg-gray-50'
                                                    }`}
                                            >
                                                <div className={`${achievement.color} p-2 rounded-lg ${achievement.earned ? '' : 'opacity-50'}`}>
                                                    <Icon className="w-4 h-4 text-white" />
                                                </div>
                                                <div className="flex-1">
                                                    <p className={`font-medium ${achievement.earned ? 'text-yellow-800' : 'text-gray-600'}`}>
                                                        {achievement.title}
                                                    </p>
                                                    <p className={`text-xs ${achievement.earned ? 'text-yellow-600' : 'text-gray-500'}`}>
                                                        {achievement.description}
                                                    </p>
                                                </div>
                                                {achievement.earned && (
                                                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Learning Streak */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <TrendingUp className="w-5 h-5 text-green-500" />
                                    Learning Streak
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-center">
                                    <div className="text-4xl font-bold text-green-600 mb-2">7</div>
                                    <p className="text-gray-600 mb-4">Days in a row</p>
                                    <div className="flex justify-center gap-1">
                                        {[1, 2, 3, 4, 5, 6, 7].map((day) => (
                                            <div
                                                key={day}
                                                className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center"
                                            >
                                                <div className="w-2 h-2 bg-white rounded-full"></div>
                                            </div>
                                        ))}
                                    </div>
                                    <p className="text-sm text-gray-500 mt-2">Keep it up! 🔥</p>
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
                                    <Link href="/learn/browse">
                                        <Button variant="ghost" className="w-full justify-start">
                                            <BookOpen className="w-4 h-4 mr-2" />
                                            Browse Courses
                                        </Button>
                                    </Link>
                                    <Link href="/learn">
                                        <Button variant="ghost" className="w-full justify-start">
                                            <Play className="w-4 h-4 mr-2" />
                                            My Courses
                                        </Button>
                                    </Link>
                                    <Link href="/learn/certificates">
                                        <Button variant="ghost" className="w-full justify-start">
                                            <Award className="w-4 h-4 mr-2" />
                                            Certificates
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