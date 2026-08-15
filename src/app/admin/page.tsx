'use client';

import { useEffect, useState, useMemo } from 'react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
    BookOpen,
    Users,
    GraduationCap,
    ClipboardList,
    TrendingUp,
    PlusCircle,
    Eye,
    BarChart3,
    Calendar,
    Award,
    Target,
    Activity,
    ChevronRight,
    Clock,
    CheckCircle,
    XCircle,
    Sparkles,
    Zap,
    Trophy,
    Globe,
    Settings,
    Bell,
    Search,
} from 'lucide-react';
import Link from 'next/link';
import { useGetAdminStatsQuery } from '@/store/api';

// Counter animation component with easing
function AnimatedCounter({ value, duration = 2000 }: { value: number; duration?: number }) {
    const [count, setCount] = useState(0);

    useEffect(() => {
        let startTime: number;
        let animationFrame: number;

        const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

        const animate = (currentTime: number) => {
            if (!startTime) startTime = currentTime;
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easedProgress = easeOutCubic(progress);

            setCount(Math.floor(easedProgress * value));

            if (progress < 1) {
                animationFrame = requestAnimationFrame(animate);
            }
        };

        animationFrame = requestAnimationFrame(animate);

        return () => cancelAnimationFrame(animationFrame);
    }, [value, duration]);

    return <span>{count.toLocaleString()}</span>;
}

export default function AdminDashboard() {
    return (
        <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboardContent />
        </ProtectedRoute>
    );
}

function AdminDashboardContent() {
    const { user } = useAuth();
    const { data: statsData, isLoading: loading } = useGetAdminStatsQuery();

    const stats = useMemo(() => {
        const data = statsData?.data || {};
        return {
            totalCourses: data.totalCourses ?? 0,
            totalStudents: data.totalStudents ?? 0,
            totalInstructors: data.totalInstructors ?? 0,
            totalEnrollments: data.totalEnrollments ?? 0,
            // These come from enrollment stats endpoint — null means not yet loaded
            completionRate: data.completionRate ?? null,
            activeUsers: data.activeUsers ?? null,
            revenue: data.revenue ?? null,
            satisfaction: data.satisfaction ?? null,
        };
    }, [statsData]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-50">
                <div className="text-center">
                    <div className="relative">
                        <div className="animate-spin rounded-full h-20 w-20 border-4 border-primary-200 border-t-primary-600 mx-auto mb-6"></div>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <Sparkles className="w-8 h-8 text-primary-600 animate-pulse" />
                        </div>
                    </div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">Loading Dashboard</h3>
                    <p className="text-gray-500">Preparing your insights...</p>
                </div>
            </div>
        );
    }

    const statCards = [
        {
            title: 'Total Courses',
            value: stats.totalCourses,
            icon: BookOpen,
            gradient: 'from-blue-500 to-blue-600',
            bgGradient: 'from-blue-50 to-blue-100',
            iconBg: 'bg-blue-500',
            link: '/courses',
            trend: '+12%',
            trendUp: true,
            description: 'Active courses available',
        },
        {
            title: 'Active Students',
            value: stats.totalStudents,
            icon: Users,
            gradient: 'from-emerald-500 to-emerald-600',
            bgGradient: 'from-emerald-50 to-emerald-100',
            iconBg: 'bg-emerald-500',
            link: '/students',
            trend: '+8%',
            trendUp: true,
            description: 'Enrolled learners',
        },
        {
            title: 'Expert Instructors',
            value: stats.totalInstructors,
            icon: GraduationCap,
            gradient: 'from-purple-500 to-purple-600',
            bgGradient: 'from-purple-50 to-purple-100',
            iconBg: 'bg-purple-500',
            link: '/instructors',
            trend: '+5%',
            trendUp: true,
            description: 'Teaching professionals',
        },
        {
            title: 'Total Enrollments',
            value: stats.totalEnrollments,
            icon: ClipboardList,
            gradient: 'from-orange-500 to-orange-600',
            bgGradient: 'from-orange-50 to-orange-100',
            iconBg: 'bg-orange-500',
            link: '/enrollments',
            trend: '+23%',
            trendUp: true,
            description: 'Course registrations',
        },
    ];

    const quickActions = [
        { label: 'Create New Course', href: '/courses/new', icon: PlusCircle, gradient: 'from-blue-500 to-blue-600', description: 'Build engaging content' },
        { label: 'Add Student', href: '/students/new', icon: Users, gradient: 'from-emerald-500 to-emerald-600', description: 'Enroll new learner' },
        { label: 'Add Instructor', href: '/instructors/new', icon: GraduationCap, gradient: 'from-purple-500 to-purple-600', description: 'Expand teaching team' },
        { label: 'Process Enrollment', href: '/enrollments/new', icon: ClipboardList, gradient: 'from-orange-500 to-orange-600', description: 'Manage registrations' },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
            {/* Top Navigation Bar */}
            <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-gray-200/50">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center">
                                    <Sparkles className="w-5 h-5 text-white" />
                                </div>
                                <span className="font-semibold text-gray-800">Admin Portal</span>
                            </div>
                            <div className="hidden lg:flex items-center gap-2">
                                <div className="relative">
                                    <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Search..."
                                        className="pl-9 pr-4 py-1.5 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-400 w-64"
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors relative">
                                <Bell className="w-5 h-5 text-gray-600" />
                                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                            </button>
                            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                                <Settings className="w-5 h-5 text-gray-600" />
                            </button>
                            <div className="h-8 w-px bg-gray-200"></div>
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                                    {user?.firstName?.[0]}{user?.lastName?.[0]}
                                </div>
                                <span className="hidden md:inline text-sm font-medium text-gray-700">{user?.firstName}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
                {/* Welcome Hero Section */}
                <div className="mb-8 lg:mb-10">
                    <div className="relative overflow-hidden bg-gradient-to-r from-primary-600 via-primary-700 to-primary-800 rounded-2xl shadow-2xl">
                        <div className="absolute inset-0 bg-black/20"></div>
                        <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/10 rounded-full blur-3xl"></div>
                        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-white/10 rounded-full blur-3xl"></div>
                        <div className="relative p-6 sm:p-8 lg:p-10">
                            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                                <div>
                                    <div className="flex items-center gap-2 mb-3">
                                        <Trophy className="w-5 h-5 text-yellow-400" />
                                        <span className="text-yellow-400 font-medium text-sm">Admin Access</span>
                                    </div>
                                    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-3">
                                        Welcome back, {user?.firstName}! 👋
                                    </h1>
                                    <p className="text-primary-100 text-sm sm:text-base max-w-2xl">
                                        Monitor your platform's performance, manage content, and track student progress all in one place.
                                    </p>
                                </div>
                                <div className="flex flex-col sm:flex-row gap-3">
                                    <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2.5">
                                        <Calendar className="w-4 h-4 text-white/80" />
                                        <span className="text-sm text-white">
                                            {new Date().toLocaleDateString('en-US', {
                                                weekday: 'long',
                                                month: 'long',
                                                day: 'numeric',
                                                year: 'numeric'
                                            })}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2.5">
                                        <Clock className="w-4 h-4 text-white/80" />
                                        <span className="text-sm text-white">
                                            {new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Stats Grid - 4 columns responsive */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6 mb-8 lg:mb-10">
                    {statCards.map((stat, index) => {
                        const Icon = stat.icon;
                        return (
                            <Link key={stat.title} href={stat.link}>
                                <Card className="group relative overflow-hidden hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 cursor-pointer border-0 shadow-xl">
                                    <div className={`absolute inset-0 bg-gradient-to-br ${stat.bgGradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>
                                    <CardContent className="relative p-5 md:p-6">
                                        <div className="flex items-start justify-between mb-4">
                                            <div className={`w-12 h-12 bg-gradient-to-br ${stat.gradient} rounded-xl flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform duration-300`}>
                                                <Icon className="w-6 h-6 text-white" />
                                            </div>
                                            <div className="flex items-center gap-1 bg-green-50 px-2 py-1 rounded-full">
                                                <span className="text-xs font-semibold text-green-600">{stat.trend}</span>
                                                <TrendingUp className="w-3 h-3 text-green-600" />
                                            </div>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500 mb-1">{stat.title}</p>
                                            <p className="text-3xl md:text-4xl font-bold text-gray-800 mb-1">
                                                <AnimatedCounter value={stat.value} />
                                            </p>
                                            <p className="text-xs text-gray-400 mt-2">{stat.description}</p>
                                        </div>
                                        <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                            <ChevronRight className="w-5 h-5 text-primary-600" />
                                        </div>
                                    </CardContent>
                                </Card>
                            </Link>
                        );
                    })}
                </div>

                {/* Quick Actions & Performance Metrics */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 mb-8 lg:mb-10">
                    {/* Quick Actions */}
                    <Card className="lg:col-span-2 shadow-xl border-0 overflow-hidden">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                        <Zap className="w-5 h-5 text-primary-600" />
                                        Quick Actions
                                    </h2>
                                    <p className="text-sm text-gray-500 mt-1">Frequently used operations</p>
                                </div>
                                <button className="text-xs text-primary-600 hover:text-primary-700 font-medium">
                                    View All →
                                </button>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {quickActions.map((action) => {
                                    const Icon = action.icon;
                                    return (
                                        <Link key={action.label} href={action.href}>
                                            <div className={`group relative overflow-hidden bg-gradient-to-r ${action.gradient} rounded-xl p-4 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl`}>
                                                <div className="absolute inset-0 bg-white/20 transform translate-x-full group-hover:translate-x-0 transition-transform duration-500"></div>
                                                <div className="relative flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                                                        <Icon className="w-5 h-5 text-white" />
                                                    </div>
                                                    <div className="flex-1">
                                                        <h3 className="text-white font-semibold text-sm">{action.label}</h3>
                                                        <p className="text-white/80 text-xs">{action.description}</p>
                                                    </div>
                                                    <ChevronRight className="w-5 h-5 text-white/60 group-hover:translate-x-1 transition-transform" />
                                                </div>
                                            </div>
                                        </Link>
                                    );
                                })}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Performance Metrics */}
                    <Card className="shadow-xl border-0 bg-gradient-to-br from-primary-50 to-purple-50 overflow-hidden">
                        <CardContent className="p-6">
                            <div className="text-center">
                                <div className="inline-flex p-3 bg-gradient-to-br from-primary-500 to-purple-500 rounded-2xl mb-4 shadow-lg">
                                    <Trophy className="w-8 h-8 text-white" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-800 mb-2">Platform Performance</h3>
                                <div className="grid grid-cols-2 gap-4 mt-6">
                                    <div>
                                        <div className="text-3xl font-bold text-primary-600">
                                            {stats.completionRate !== null ? `${stats.completionRate}%` : '—'}
                                        </div>
                                        <p className="text-xs text-gray-600 mt-1">Completion Rate</p>
                                        <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2">
                                            <div className="bg-primary-600 h-1.5 rounded-full transition-all" style={{ width: `${stats.completionRate ?? 0}%` }}></div>
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-3xl font-bold text-emerald-600">
                                            {stats.satisfaction !== null ? `${stats.satisfaction}%` : '—'}
                                        </div>
                                        <p className="text-xs text-gray-600 mt-1">Satisfaction</p>
                                        <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2">
                                            <div className="bg-emerald-600 h-1.5 rounded-full transition-all" style={{ width: `${stats.satisfaction ?? 0}%` }}></div>
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-6 pt-6 border-t border-white/30">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-600">Active Users</span>
                                        <span className="font-semibold text-gray-800">
                                            {stats.activeUsers !== null ? `${stats.activeUsers}%` : '—'}
                                        </span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                                        <div className="bg-purple-600 h-2 rounded-full transition-all" style={{ width: `${stats.activeUsers ?? 0}%` }}></div>
                                    </div>
                                    {stats.completionRate === null && (
                                        <p className="text-xs text-gray-400 mt-4">
                                            Performance metrics will appear once the platform has enrollment data.
                                        </p>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Management Sections - Three column grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                    {/* Course Management */}
                    <Card className="group hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 border-0 shadow-xl overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-blue-500 to-blue-600 group-hover:w-2 transition-all duration-300"></div>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between mb-5">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                                        <BookOpen className="w-5 h-5 text-white" />
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-800">Course Management</h3>
                                </div>
                                <Globe className="w-4 h-4 text-gray-400" />
                            </div>
                            <div className="space-y-2">
                                <Link href="/courses">
                                    <Button variant="ghost" className="w-full justify-between group/btn hover:bg-blue-50 transition-all">
                                        <span className="flex items-center gap-2">
                                            <Eye className="w-4 h-4" />
                                            View All Courses
                                        </span>
                                        <ChevronRight className="w-4 h-4 opacity-0 group-hover/btn:opacity-100 transition-opacity" />
                                    </Button>
                                </Link>
                                <Link href="/sections">
                                    <Button variant="ghost" className="w-full justify-between group/btn hover:bg-blue-50 transition-all">
                                        <span className="flex items-center gap-2">
                                            <Layers className="w-4 h-4" />
                                            Manage Sections
                                        </span>
                                        <ChevronRight className="w-4 h-4 opacity-0 group-hover/btn:opacity-100 transition-opacity" />
                                    </Button>
                                </Link>
                                <Link href="/lessons">
                                    <Button variant="ghost" className="w-full justify-between group/btn hover:bg-blue-50 transition-all">
                                        <span className="flex items-center gap-2">
                                            <BookMarked className="w-4 h-4" />
                                            Manage Lessons
                                        </span>
                                        <ChevronRight className="w-4 h-4 opacity-0 group-hover/btn:opacity-100 transition-opacity" />
                                    </Button>
                                </Link>
                                <Link href="/resources">
                                    <Button variant="ghost" className="w-full justify-between group/btn hover:bg-blue-50 transition-all">
                                        <span className="flex items-center gap-2">
                                            <FileText className="w-4 h-4" />
                                            Manage Resources
                                        </span>
                                        <ChevronRight className="w-4 h-4 opacity-0 group-hover/btn:opacity-100 transition-opacity" />
                                    </Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>

                    {/* User Management */}
                    <Card className="group hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 border-0 shadow-xl overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-emerald-500 to-emerald-600 group-hover:w-2 transition-all duration-300"></div>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between mb-5">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center">
                                        <Users className="w-5 h-5 text-white" />
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-800">User Management</h3>
                                </div>
                                <Users className="w-4 h-4 text-gray-400" />
                            </div>
                            <div className="space-y-2">
                                <Link href="/students">
                                    <Button variant="ghost" className="w-full justify-between group/btn hover:bg-emerald-50 transition-all">
                                        <span className="flex items-center gap-2">
                                            <Eye className="w-4 h-4" />
                                            All Students
                                        </span>
                                        <ChevronRight className="w-4 h-4 opacity-0 group-hover/btn:opacity-100 transition-opacity" />
                                    </Button>
                                </Link>
                                <Link href="/instructors">
                                    <Button variant="ghost" className="w-full justify-between group/btn hover:bg-emerald-50 transition-all">
                                        <span className="flex items-center gap-2">
                                            <GraduationCap className="w-4 h-4" />
                                            All Instructors
                                        </span>
                                        <ChevronRight className="w-4 h-4 opacity-0 group-hover/btn:opacity-100 transition-opacity" />
                                    </Button>
                                </Link>
                                <Link href="/enrollments">
                                    <Button variant="ghost" className="w-full justify-between group/btn hover:bg-emerald-50 transition-all">
                                        <span className="flex items-center gap-2">
                                            <ClipboardList className="w-4 h-4" />
                                            Enrollments
                                        </span>
                                        <ChevronRight className="w-4 h-4 opacity-0 group-hover/btn:opacity-100 transition-opacity" />
                                    </Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Analytics Section */}
                    <Card className="group hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 border-0 shadow-xl overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-purple-500 to-purple-600 group-hover:w-2 transition-all duration-300"></div>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between mb-5">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
                                        <BarChart3 className="w-5 h-5 text-white" />
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-800">Analytics</h3>
                                </div>
                                <TrendingUp className="w-4 h-4 text-gray-400" />
                            </div>
                            <div className="space-y-2">
                                <Link href="/progress">
                                    <Button variant="ghost" className="w-full justify-between group/btn hover:bg-purple-50 transition-all">
                                        <span className="flex items-center gap-2">
                                            <Activity className="w-4 h-4" />
                                            Student Progress
                                        </span>
                                        <ChevronRight className="w-4 h-4 opacity-0 group-hover/btn:opacity-100 transition-opacity" />
                                    </Button>
                                </Link>
                                <Link href="/enrollments">
                                    <Button variant="ghost" className="w-full justify-between group/btn hover:bg-purple-50 transition-all">
                                        <span className="flex items-center gap-2">
                                            <ClipboardList className="w-4 h-4" />
                                            Enrollment Reports
                                        </span>
                                        <ChevronRight className="w-4 h-4 opacity-0 group-hover/btn:opacity-100 transition-opacity" />
                                    </Button>
                                </Link>
                                <Link href="/analytics">
                                    <Button variant="ghost" className="w-full justify-between group/btn hover:bg-purple-50 transition-all">
                                        <span className="flex items-center gap-2">
                                            <Target className="w-4 h-4" />
                                            Advanced Analytics
                                        </span>
                                        <ChevronRight className="w-4 h-4 opacity-0 group-hover/btn:opacity-100 transition-opacity" />
                                    </Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Platform Summary Section */}
                <Card className="mt-8 shadow-xl border-0 overflow-hidden">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                    <BarChart3 className="w-5 h-5 text-primary-600" />
                                    Platform Summary
                                </h3>
                                <p className="text-sm text-gray-500 mt-1">Live data from your LMS</p>
                            </div>
                            <Link href="/enrollments">
                                <button className="text-sm text-primary-600 hover:text-primary-700 font-medium">View Enrollments →</button>
                            </Link>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="bg-blue-50 rounded-xl p-4 text-center">
                                <p className="text-2xl font-bold text-blue-600">{stats.totalCourses}</p>
                                <p className="text-xs text-gray-600 mt-1">Total Courses</p>
                            </div>
                            <div className="bg-emerald-50 rounded-xl p-4 text-center">
                                <p className="text-2xl font-bold text-emerald-600">{stats.totalStudents}</p>
                                <p className="text-xs text-gray-600 mt-1">Students</p>
                            </div>
                            <div className="bg-purple-50 rounded-xl p-4 text-center">
                                <p className="text-2xl font-bold text-purple-600">{stats.totalInstructors}</p>
                                <p className="text-xs text-gray-600 mt-1">Instructors</p>
                            </div>
                            <div className="bg-orange-50 rounded-xl p-4 text-center">
                                <p className="text-2xl font-bold text-orange-600">{stats.totalEnrollments}</p>
                                <p className="text-xs text-gray-600 mt-1">Enrollments</p>
                            </div>
                        </div>
                        {stats.completionRate !== null && (
                            <div className="mt-4 pt-4 border-t border-gray-100">
                                <div className="flex items-center justify-between text-sm text-gray-600">
                                    <span>Overall Completion Rate</span>
                                    <span className="font-semibold text-primary-600">{stats.completionRate}%</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                                    <div className="bg-primary-600 h-2 rounded-full transition-all" style={{ width: `${stats.completionRate}%` }}></div>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Footer */}
                <div className="mt-10 pt-8 border-t border-gray-200">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                        <p className="text-xs text-gray-500">
                            © {new Date().getFullYear()} LearnHub. All rights reserved.
                        </p>
                        <div className="flex items-center gap-4">
                            <Link href="/privacy" className="text-xs text-gray-500 hover:text-gray-700">Privacy Policy</Link>
                            <Link href="/terms" className="text-xs text-gray-500 hover:text-gray-700">Terms of Service</Link>
                            <Link href="/help" className="text-xs text-gray-500 hover:text-gray-700">Help Center</Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// SVG Icons
function Layers(props: any) {
    return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></svg>;
}

function BookMarked(props: any) {
    return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" /><polyline points="10 2 10 10 12.5 8 15 10 15 2" /></svg>;
}

function FileText(props: any) {
    return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></svg>;
}