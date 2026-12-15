'use client';

import { useMemo, useState } from 'react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useAuth } from '@/contexts/AuthContext';
import {
    BookOpen,
    Users,
    TrendingUp,
    Plus,
    Edit,
    Eye,
    DollarSign,
    ChevronRight,
    Sparkles,
    Target,
    BarChart3,
    Rocket,
    Star,
    Trophy,
    Activity,
    Share2,
    Gift,
    GraduationCap,
    Heart,
    CheckCircle,
    Clock,
    AlertCircle,
} from 'lucide-react';
import Link from 'next/link';
import { useGetCoursesQuery, useGetEnrollmentsQuery, useGetInstructorAnalyticsQuery } from '@/store/api';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend,
} from 'recharts';

export default function InstructorDashboard() {
    return (
        <ProtectedRoute allowedRoles={['instructor']}>
            <InstructorDashboardContent />
        </ProtectedRoute>
    );
}

function InstructorDashboardContent() {
    const { user } = useAuth();
    const [activePeriod, setActivePeriod] = useState<'week' | 'month' | 'year'>('month');

    const { data: coursesData, isLoading: loadingCourses } = useGetCoursesQuery({
        instructorId: user?._id,
    });

    // The API caps a page at 100; this list feeds the trend chart and "recent" list.
    // Totals come from the analytics endpoint, which counts every enrollment.
    const { data: enrollmentsData, isLoading: loadingEnrollments } = useGetEnrollmentsQuery({
        limit: 100,
    });
    const { data: analyticsRes } = useGetInstructorAnalyticsQuery();
    const analytics = (analyticsRes as any)?.data || analyticsRes;
    const courseStats: Record<string, any> = useMemo(
        () => Object.fromEntries((analytics?.courses || []).map((c: any) => [String(c.courseId), c])),
        [analytics]
    );

    const courses = useMemo(() => {
        const data = coursesData?.data?.data || [];
        return Array.isArray(data) ? data : [];
    }, [coursesData]);

    // Filter enrollments to only this instructor's courses
    const enrollments = useMemo(() => {
        const data = enrollmentsData?.data?.data || [];
        const all = Array.isArray(data) ? data : [];
        const courseIds = courses.map((c: any) => c._id);
        return all.filter((e: any) => {
            const cid = e.courseId?._id || e.courseId || e.course?._id || e.course;
            return cid && courseIds.includes(cid);
        });
    }, [enrollmentsData, courses]);

    // ─── Aggregate stats ───────────────────────────────────────────────────────
    const stats = useMemo(() => {
        const published = courses.filter((c: any) => c.status === 'published').length;
        const revenue = enrollments.reduce((sum: number, e: any) =>
            e.paymentStatus === 'paid' ? sum + (e.amountPaid || 0) : sum, 0);
        const uniqueStudents = new Set(enrollments.map((e: any) => e.studentId?._id || e.studentId)).size;
        const totalLessons = courses.reduce((sum: number, c: any) => sum + (c.totalLessons || 0), 0);
        const completed = enrollments.filter((e: any) => e.status === 'completed').length;
        const completionRate = enrollments.length ? Math.round((completed / enrollments.length) * 100) : 0;
        const avgRating = courses.length
            ? courses.reduce((s: number, c: any) => s + (c.rating || 0), 0) / courses.length
            : 0;
        // Prefer server-side totals (not limited to one page of enrollments)
        const t = analytics?.totals;
        if (t) {
            return {
                totalCourses: courses.length,
                published,
                revenue: t.revenue,
                uniqueStudents: Math.max(uniqueStudents, 0),
                totalEnrollments: t.students,
                totalLessons,
                completed: t.completed,
                completionRate: t.students ? Math.round((t.completed / t.students) * 100) : 0,
                avgProgress: t.avgProgress,
                avgRating,
            };
        }
        return {
            totalCourses: courses.length, published, revenue, uniqueStudents, totalEnrollments: enrollments.length,
            totalLessons, completed, completionRate, avgProgress: 0, avgRating,
        };
    }, [courses, enrollments, analytics]);

    // ─── Chart: enrollments over time ──────────────────────────────────────────
    const enrollmentTrendData = useMemo(() => {
        if (!enrollments.length) return [];

        const now = new Date();
        const buckets: Record<string, { label: string; enrollments: number; revenue: number }> = {};

        if (activePeriod === 'week') {
            // Last 7 days
            for (let i = 6; i >= 0; i--) {
                const d = new Date(now);
                d.setDate(d.getDate() - i);
                const key = d.toISOString().slice(0, 10);
                const label = d.toLocaleDateString('en-IN', { weekday: 'short' });
                buckets[key] = { label, enrollments: 0, revenue: 0 };
            }
            enrollments.forEach((e: any) => {
                const key = new Date(e.enrolledAt || e.enrollmentDate || e.createdAt).toISOString().slice(0, 10);
                if (buckets[key]) {
                    buckets[key].enrollments++;
                    if (e.paymentStatus === 'paid') buckets[key].revenue += e.amountPaid || 0;
                }
            });
        } else if (activePeriod === 'month') {
            // Last 30 days grouped by week
            for (let i = 3; i >= 0; i--) {
                const label = `Week ${4 - i}`;
                buckets[String(i)] = { label, enrollments: 0, revenue: 0 };
            }
            enrollments.forEach((e: any) => {
                const date = new Date(e.enrolledAt || e.enrollmentDate || e.createdAt);
                const daysAgo = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
                if (daysAgo <= 28) {
                    const bucket = String(Math.floor(daysAgo / 7));
                    if (buckets[bucket]) {
                        buckets[bucket].enrollments++;
                        if (e.paymentStatus === 'paid') buckets[bucket].revenue += e.amountPaid || 0;
                    }
                }
            });
        } else {
            // Last 12 months
            for (let i = 11; i >= 0; i--) {
                const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
                const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
                const label = d.toLocaleDateString('en-IN', { month: 'short' });
                buckets[key] = { label, enrollments: 0, revenue: 0 };
            }
            enrollments.forEach((e: any) => {
                const d = new Date(e.enrolledAt || e.enrollmentDate || e.createdAt);
                const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
                if (buckets[key]) {
                    buckets[key].enrollments++;
                    if (e.paymentStatus === 'paid') buckets[key].revenue += e.amountPaid || 0;
                }
            });
        }

        return Object.values(buckets);
    }, [enrollments, activePeriod]);

    // ─── Chart: enrollment status pie ─────────────────────────────────────────
    const statusPieData = useMemo(() => {
        const active = enrollments.filter((e: any) => e.status === 'active').length;
        const completed = enrollments.filter((e: any) => e.status === 'completed').length;
        const dropped = enrollments.filter((e: any) => e.status === 'dropped').length;
        return [
            // Same status colours as the admin dashboard
            { name: 'Completed', value: completed, color: '#10b981' },
            { name: 'Active', value: active, color: '#4f46e5' },
            { name: 'Dropped', value: dropped, color: '#f43f5e' },
        ].filter(d => d.value > 0);
    }, [enrollments]);

    // ─── Recent enrollments (real) ─────────────────────────────────────────────
    const recentEnrollments = useMemo(() => {
        return [...enrollments]
            .sort((a: any, b: any) => new Date(b.enrolledAt || b.createdAt).getTime() - new Date(a.enrolledAt || a.createdAt).getTime())
            .slice(0, 5);
    }, [enrollments]);

    const timeAgo = (date: string) => {
        const diff = Date.now() - new Date(date).getTime();
        const mins = Math.floor(diff / 60000);
        if (mins < 60) return `${mins}m ago`;
        const hrs = Math.floor(mins / 60);
        if (hrs < 24) return `${hrs}h ago`;
        return `${Math.floor(hrs / 24)}d ago`;
    };

    if (loadingCourses || loadingEnrollments) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
                <div className="text-center">
                    <div className="relative">
                        <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary-200 border-t-primary-600 mx-auto mb-4"></div>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <Rocket className="w-6 h-6 text-primary-600 animate-pulse" />
                        </div>
                    </div>
                    <p className="text-gray-600 font-medium mt-4">Loading your dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">

                {/* Hero Header */}
                <div className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-primary-600 via-primary-700 to-primary-800 shadow-xl">
                    <div className="absolute inset-0 bg-black/10" />
                    <div className="absolute -top-24 -right-24 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
                    <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
                    <div className="relative px-6 sm:px-8 lg:px-10 py-8 lg:py-10">
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                            <div>
                                <div className="flex items-center gap-2 mb-3">
                                    <div className="px-2.5 py-1 bg-white/20 backdrop-blur rounded-lg text-xs font-semibold text-white">
                                        Instructor
                                    </div>
                                </div>
                                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-2">
                                    Welcome back, {user?.firstName}! 👋
                                </h1>
                                <p className="text-primary-100 text-sm sm:text-base">
                                    Your teaching impact at a glance
                                </p>
                            </div>
                            <Link href="/courses/new">
                                <button className="group relative px-6 py-3 bg-white text-primary-700 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all hover:scale-105 flex items-center gap-2">
                                    <Plus className="w-4 h-4" />
                                    Create New Course
                                </button>
                            </Link>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-4 border-t border-white/20">
                            <div>
                                <p className="text-white/60 text-xs">Published</p>
                                <p className="text-white text-xl font-bold">{stats.published}</p>
                            </div>
                            <div>
                                <p className="text-white/60 text-xs">Students</p>
                                <p className="text-white text-xl font-bold">{stats.uniqueStudents}</p>
                            </div>
                            <div>
                                <p className="text-white/60 text-xs">Revenue</p>
                                <p className="text-white text-xl font-bold">₹{stats.revenue.toLocaleString()}</p>
                            </div>
                            <div>
                                <p className="text-white/60 text-xs">Completion</p>
                                <p className="text-white text-xl font-bold">{stats.completionRate}%</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                    <div className="group bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-xl transition-all hover:-translate-y-1">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center group-hover:scale-110 transition">
                                <BookOpen className="w-6 h-6 text-blue-600" />
                            </div>
                        </div>
                        <p className="text-3xl font-bold text-gray-900">{stats.totalCourses}</p>
                        <p className="text-gray-500 text-sm mt-1">Total Courses</p>
                        <div className="mt-3 flex gap-2 text-xs">
                            <span className="text-green-600">✓ {stats.published} published</span>
                            <span className="text-gray-300">•</span>
                            <span className="text-orange-600">{stats.totalCourses - stats.published} draft</span>
                        </div>
                    </div>

                    <div className="group bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-xl transition-all hover:-translate-y-1">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center group-hover:scale-110 transition">
                                <Users className="w-6 h-6 text-green-600" />
                            </div>
                            <TrendingUp className="w-4 h-4 text-green-500" />
                        </div>
                        <p className="text-3xl font-bold text-gray-900">{stats.uniqueStudents}</p>
                        <p className="text-gray-500 text-sm mt-1">Total Students</p>
                        <p className="text-xs text-gray-400 mt-2">{stats.totalEnrollments} total enrollments</p>
                    </div>

                    <div className="group bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-xl transition-all hover:-translate-y-1">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center group-hover:scale-110 transition">
                                <DollarSign className="w-6 h-6 text-purple-600" />
                            </div>
                        </div>
                        <p className="text-3xl font-bold text-purple-600">₹{stats.revenue.toLocaleString()}</p>
                        <p className="text-gray-500 text-sm mt-1">Total Revenue</p>
                        <p className="text-xs text-gray-400 mt-2">From paid enrollments</p>
                    </div>

                    <div className="group bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-xl transition-all hover:-translate-y-1">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center group-hover:scale-110 transition">
                                <GraduationCap className="w-6 h-6 text-orange-600" />
                            </div>
                            <Target className="w-4 h-4 text-orange-500" />
                        </div>
                        <p className="text-3xl font-bold text-gray-900">{stats.completionRate}%</p>
                        <p className="text-gray-500 text-sm mt-1">Completion Rate</p>
                        <p className="text-xs text-gray-400 mt-2">{stats.completed} students completed</p>
                    </div>
                </div>

                {/* Charts Row */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">

                    {/* Enrollment Trend Chart */}
                    <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h3 className="text-lg font-bold text-gray-800">Enrollment Trend</h3>
                                <p className="text-sm text-gray-500 mt-0.5">New enrollments over time</p>
                            </div>
                            <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
                                {(['week', 'month', 'year'] as const).map((p) => (
                                    <button
                                        key={p}
                                        onClick={() => setActivePeriod(p)}
                                        className={`px-3 py-1.5 rounded-md text-xs font-medium transition capitalize ${activePeriod === p
                                            ? 'bg-white text-primary-600 shadow-sm'
                                            : 'text-gray-600 hover:text-gray-800'
                                            }`}
                                    >
                                        {p.charAt(0).toUpperCase() + p.slice(1)}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {enrollmentTrendData.length === 0 ? (
                            <div className="h-64 flex items-center justify-center bg-gray-50 rounded-xl">
                                <div className="text-center">
                                    <BarChart3 className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                                    <p className="text-gray-400 text-sm">No enrollment data yet</p>
                                </div>
                            </div>
                        ) : (
                            <ResponsiveContainer width="100%" height={240}>
                                <AreaChart data={enrollmentTrendData} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
                                    <defs>
                                        <linearGradient id="enrollGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                                            <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} allowDecimals={false} width={32} />
                                    <Tooltip
                                        cursor={{ stroke: '#cbd5e1', strokeWidth: 1 }}
                                        contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
                                        formatter={(value: any) => [value, 'Enrollments']}
                                    />
                                    <Area type="monotone" dataKey="enrollments" stroke="#4f46e5" strokeWidth={2} fill="url(#enrollGrad)" activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff' }} />
                                </AreaChart>
                            </ResponsiveContainer>
                        )}

                        <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-gray-100">
                            <div className="text-center">
                                <p className="text-xl font-bold text-gray-800">{stats.totalEnrollments}</p>
                                <p className="text-xs text-gray-500">Total Enrollments</p>
                            </div>
                            <div className="text-center">
                                <p className="text-xl font-bold text-gray-800">{stats.completionRate}%</p>
                                <p className="text-xs text-gray-500">Completion Rate</p>
                            </div>
                            <div className="text-center">
                                <p className="text-xl font-bold text-gray-800">₹{stats.revenue.toLocaleString()}</p>
                                <p className="text-xs text-gray-500">Total Revenue</p>
                            </div>
                        </div>
                    </div>

                    {/* Status Pie + Recent Activity */}
                    <div className="flex flex-col gap-6">
                        {/* Enrollment Status Pie */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                            <h3 className="text-base font-bold text-gray-800 mb-1">Enrollment Status</h3>
                            <p className="text-xs text-gray-500 mb-4">Breakdown of all enrollments</p>
                            {statusPieData.length === 0 ? (
                                <div className="h-32 flex items-center justify-center text-gray-400 text-sm">No data</div>
                            ) : (
                                <ResponsiveContainer width="100%" height={160}>
                                    <PieChart>
                                        <Pie
                                            data={statusPieData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={40}
                                            outerRadius={65}
                                            paddingAngle={3}
                                            dataKey="value"
                                        >
                                            {statusPieData.map((entry, i) => (
                                                <Cell key={i} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip formatter={(v: any) => [v, '']} />
                                        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                                    </PieChart>
                                </ResponsiveContainer>
                            )}
                        </div>

                        {/* Recent Enrollments (real) */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex-1">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-base font-bold text-gray-800">Recent Enrollments</h3>
                                <Activity className="w-4 h-4 text-gray-400" />
                            </div>
                            {recentEnrollments.length === 0 ? (
                                <p className="text-sm text-gray-400 text-center py-4">No enrollments yet</p>
                            ) : (
                                <div className="space-y-3">
                                    {recentEnrollments.map((e: any, idx: number) => {
                                        const name = `${e.studentId?.firstName || e.student?.firstName || 'Student'} ${e.studentId?.lastName || e.student?.lastName || ''}`.trim();
                                        const course = e.courseId?.title || e.course?.title || 'Course';
                                        const date = e.enrolledAt || e.enrollmentDate || e.createdAt;
                                        return (
                                            <div key={idx} className="flex items-center gap-3 p-2.5 rounded-xl bg-gray-50 hover:bg-gray-100 transition">
                                                <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0 text-primary-700 font-bold text-xs">
                                                    {name.charAt(0).toUpperCase()}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-xs font-semibold text-gray-800 truncate">{name}</p>
                                                    <p className="text-xs text-gray-500 truncate">{course}</p>
                                                </div>
                                                <span className="text-xs text-gray-400 whitespace-nowrap">{date ? timeAgo(date) : ''}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                            <Link href="/enrollments">
                                <button className="w-full mt-3 text-center text-xs text-primary-600 hover:text-primary-700 font-medium">
                                    View all enrollments →
                                </button>
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Course performance (all enrollments, from the analytics endpoint) */}
                {analytics?.courses?.length > 0 && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
                        <div className="mb-5">
                            <h3 className="text-lg font-bold text-gray-800">Course performance</h3>
                            <p className="text-sm text-gray-500 mt-0.5">How each of your courses is doing</p>
                        </div>
                        <div className="overflow-x-auto -mx-6 px-6">
                            <table className="w-full min-w-[640px] text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 text-left text-xs uppercase tracking-wide text-gray-500">
                                        <th className="py-2 pr-4 font-medium">Course</th>
                                        <th className="py-2 px-3 font-medium text-right">Students</th>
                                        <th className="py-2 px-3 font-medium">Avg. progress</th>
                                        <th className="py-2 px-3 font-medium text-right">Completed</th>
                                        <th className="py-2 px-3 font-medium text-right">Rating</th>
                                        <th className="py-2 pl-3 font-medium text-right">Revenue</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {analytics.courses.map((c: any) => (
                                        <tr key={String(c.courseId)} className="hover:bg-gray-50">
                                            <td className="py-3 pr-4">
                                                <Link href={`/courses/${c.courseId}`} className="font-medium text-gray-900 hover:text-primary-700 line-clamp-1">
                                                    {c.title}
                                                </Link>
                                                <span className={`text-xs ${c.status === 'published' ? 'text-emerald-600' : 'text-amber-600'} capitalize`}>{c.status}</span>
                                            </td>
                                            <td className="py-3 px-3 text-right tabular-nums text-gray-800">{c.students}</td>
                                            <td className="py-3 px-3">
                                                <div className="flex items-center gap-2">
                                                    <div className="h-1.5 w-20 rounded-full bg-gray-100">
                                                        <div className="h-1.5 rounded-full bg-primary-600" style={{ width: `${c.avgProgress}%` }} />
                                                    </div>
                                                    <span className="tabular-nums text-gray-700">{c.avgProgress}%</span>
                                                </div>
                                            </td>
                                            <td className="py-3 px-3 text-right tabular-nums text-gray-800">
                                                {c.completed} <span className="text-xs text-gray-400">({c.completionRate}%)</span>
                                            </td>
                                            <td className="py-3 px-3 text-right tabular-nums text-gray-800">
                                                {c.ratingCount ? (
                                                    <span className="inline-flex items-center gap-1">
                                                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                                                        {c.rating.toFixed(1)} <span className="text-xs text-gray-400">({c.ratingCount})</span>
                                                    </span>
                                                ) : (
                                                    <span className="text-gray-400">—</span>
                                                )}
                                            </td>
                                            <td className="py-3 pl-3 text-right tabular-nums font-medium text-gray-900">₹{c.revenue.toLocaleString('en-IN')}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* My Courses */}
                <div className="mb-8">
                    <div className="flex items-center justify-between mb-5">
                        <div>
                            <h2 className="text-xl font-bold text-gray-800">📚 My Courses</h2>
                            <p className="text-sm text-gray-500 mt-0.5">Manage your teaching content</p>
                        </div>
                        <Link href="/courses">
                            <button className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center gap-1">
                                Browse all <ChevronRight className="w-4 h-4" />
                            </button>
                        </Link>
                    </div>

                    {courses.length === 0 ? (
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
                            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-r from-primary-100 to-primary-200 flex items-center justify-center">
                                <Rocket className="w-10 h-10 text-primary-600" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 mb-2">Ready to launch?</h3>
                            <p className="text-gray-500 mb-6 max-w-md mx-auto">Create your first course and start sharing your knowledge</p>
                            <Link href="/courses/new">
                                <button className="px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl font-semibold hover:shadow-lg transition-all inline-flex items-center gap-2">
                                    <Plus className="w-4 h-4" />
                                    Create Your First Course
                                </button>
                            </Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {courses.slice(0, 3).map((course: any) => {
                                const cs = courseStats[String(course._id)];
                                const studentCount = cs?.students ?? 0;
                                const courseRevenue = cs?.revenue ?? 0;
                                const ratingLabel = cs?.ratingCount ? cs.rating.toFixed(1) : '–';
                                return (
                                    <div key={course._id} className="group bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all hover:-translate-y-1">
                                        <div className="relative h-36 bg-gradient-to-r from-primary-500 to-primary-700">
                                            <div className="absolute top-3 right-3">
                                                <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${course.status === 'published' ? 'bg-green-500 text-white' : 'bg-orange-500 text-white'}`}>
                                                    {course.status === 'published' ? 'Published' : 'Draft'}
                                                </span>
                                            </div>
                                            <div className="absolute bottom-3 left-3 flex items-center gap-2">
                                                <BookOpen className="w-4 h-4 text-white/80" />
                                                <span className="text-white/80 text-xs">{course.totalLessons || 0} lessons</span>
                                            </div>
                                        </div>
                                        <div className="p-5">
                                            <div className="flex items-center gap-2 mb-2">
                                                <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                                                <span className="text-sm font-medium text-gray-700">{ratingLabel}</span>
                                                <span className="text-xs text-gray-300">•</span>
                                                <span className="text-xs text-gray-500">{studentCount} students</span>
                                                <span className="text-xs text-gray-300">•</span>
                                                <span className="text-xs text-emerald-600">₹{courseRevenue.toLocaleString()}</span>
                                            </div>
                                            <h3 className="font-bold text-gray-800 mb-1 line-clamp-1">{course.title}</h3>
                                            <p className="text-sm text-gray-500 line-clamp-2 mb-4">{course.description}</p>
                                            <div className="flex items-center justify-between mb-4">
                                                <span className="text-xl font-bold text-primary-600">₹{course.price}</span>
                                                <span className="text-xs text-gray-400 capitalize">{course.level}</span>
                                            </div>
                                            <div className="flex gap-3">
                                                <Link href={`/courses/${course._id}`} className="flex-1">
                                                    <button className="w-full py-2 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 transition text-sm font-medium flex items-center justify-center gap-1">
                                                        <Eye className="w-3.5 h-3.5" /> Preview
                                                    </button>
                                                </Link>
                                                <Link href={`/courses/${course._id}/content`} className="flex-1">
                                                    <button className="w-full py-2 rounded-xl bg-primary-600 text-white hover:bg-primary-700 transition text-sm font-medium flex items-center justify-center gap-1">
                                                        <Edit className="w-3.5 h-3.5" /> Edit
                                                    </button>
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Bottom Tips */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div className="bg-gradient-to-r from-blue-50 to-blue-100/50 rounded-2xl p-5 border border-blue-200">
                        <div className="w-10 h-10 rounded-xl bg-blue-200 flex items-center justify-center mb-3">
                            <Gift className="w-5 h-5 text-blue-700" />
                        </div>
                        <h4 className="font-semibold text-gray-800 mb-1">Complete Your Profile</h4>
                        <p className="text-sm text-gray-600 mb-3">Add your bio and expertise to attract more students</p>
                        <Link href="/instructor/profile">
                            <button className="text-blue-700 text-sm font-medium hover:text-blue-800">Update profile →</button>
                        </Link>
                    </div>
                    <div className="bg-gradient-to-r from-purple-50 to-purple-100/50 rounded-2xl p-5 border border-purple-200">
                        <div className="w-10 h-10 rounded-xl bg-purple-200 flex items-center justify-center mb-3">
                            <Share2 className="w-5 h-5 text-purple-700" />
                        </div>
                        <h4 className="font-semibold text-gray-800 mb-1">Promote Your Courses</h4>
                        <p className="text-sm text-gray-600 mb-3">Share on social media and reach more learners</p>
                        <Link href="/courses" className="text-purple-700 text-sm font-medium hover:text-purple-800">
                            Open your courses →
                        </Link>
                    </div>
                    <div className="bg-gradient-to-r from-green-50 to-green-100/50 rounded-2xl p-5 border border-green-200">
                        <div className="w-10 h-10 rounded-xl bg-green-200 flex items-center justify-center mb-3">
                            <Heart className="w-5 h-5 text-green-700" />
                        </div>
                        <h4 className="font-semibold text-gray-800 mb-1">Track Student Progress</h4>
                        <p className="text-sm text-gray-600 mb-3">Monitor completions and engagement in real-time</p>
                        <Link href="/enrollments">
                            <button className="text-green-700 text-sm font-medium hover:text-green-800">View enrollments →</button>
                        </Link>
                    </div>
                </div>

            </div>
        </div>
    );
}
