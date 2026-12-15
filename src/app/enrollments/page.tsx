"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useGetEnrollmentsQuery, useGetEnrollmentStatsQuery, useGetInstructorAnalyticsQuery } from "@/store/api";
import { useDebounce } from "@/hooks/useDebounce";
import { useRoleProtection } from "@/hooks/useRoleProtection";
import { useAuth } from "@/contexts/AuthContext";
import { Enrollment, EnrollmentStatus, PaymentStatus } from "@/types";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import {
    Plus,
    Search,
    Filter,
    X,
    ChevronLeft,
    ChevronRight,
    AlertCircle,
    Users,
    BookOpen,
    TrendingUp,
    DollarSign,
    Clock,
    CheckCircle,
    XCircle,
    Eye,
    Download,
    Calendar,
    BarChart3
} from "lucide-react";

export default function EnrollmentsPage() {
    const { isLoading: authLoading, isAuthorized } = useRoleProtection(['admin', 'instructor']);
    const { user } = useAuth();
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [paymentStatus, setPaymentStatus] = useState("");
    const [showFilters, setShowFilters] = useState(false);

    const isInstructor = user?.role === 'instructor';
    const debouncedSearch = useDebounce(search.trim());

    // The API already limits instructors to enrollments in their own courses
    const params = {
        page,
        limit: 10,
        ...(debouncedSearch && { search: debouncedSearch }),
        ...(status && { status }),
        ...(paymentStatus && { paymentStatus }),
    };

    const { data, isLoading, isFetching, error, refetch } = useGetEnrollmentsQuery(params);

    // Totals for the stat tiles (all enrollments, not just this page)
    const { data: adminStatsRes } = useGetEnrollmentStatsQuery(undefined, { skip: !user || isInstructor });
    const { data: analyticsRes } = useGetInstructorAnalyticsQuery(undefined, { skip: !isInstructor });

    const stats = useMemo(() => {
        if (isInstructor) {
            const a: any = (analyticsRes as any)?.data || analyticsRes;
            const t = a?.totals || { students: 0, completed: 0, revenue: 0 };
            const active = (a?.courses || []).reduce((s: number, c: any) => s + (c.active || 0), 0);
            return {
                total: t.students,
                active,
                completed: t.completed,
                completionRate: t.students ? Math.round((t.completed / t.students) * 100) : 0,
                totalRevenue: t.revenue,
            };
        }
        const s: any = (adminStatsRes as any)?.data || adminStatsRes || {};
        return {
            total: s.totalEnrollments || 0,
            active: s.active || 0,
            completed: s.completed || 0,
            completionRate: s.completionRate || 0,
            totalRevenue: s.totalRevenue || 0,
        };
    }, [isInstructor, analyticsRes, adminStatsRes]);

    // Reset page when filters change
    const handleFilterChange = (setter: any, value: string) => {
        setter(value);
        setPage(1);
    };

    const activeFiltersCount = [search, status, paymentStatus].filter(Boolean).length;

    if (authLoading || isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
                <div className="text-center">
                    <LoadingSpinner />
                    <p className="text-gray-600 mt-4">Loading enrollments...</p>
                </div>
            </div>
        );
    }

    if (!isAuthorized) return null;

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
                <div className="text-center max-w-md">
                    <div className="bg-red-100 rounded-full p-4 w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                        <AlertCircle className="w-10 h-10 text-red-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">Failed to Load Enrollments</h3>
                    <p className="text-gray-600 mb-6">
                        {(error as any)?.data?.message || (error as any)?.message || 'Unable to fetch enrollments'}
                    </p>
                    <button onClick={() => refetch()} className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    const enrollments: any[] = data?.data?.data || [];
    const meta = {
        total: data?.data?.meta?.total ?? enrollments.length,
        totalPages: data?.data?.meta?.totalPages ?? 1,
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
                            {isInstructor ? 'My Students' : 'Enrollment Management'}
                        </h1>
                        <p className="text-gray-500 mt-1">
                            {isInstructor ? 'Students enrolled in your courses' : 'Track and manage student enrollments'}
                        </p>
                    </div>
                    {/* Only admins can create new enrollments — students enroll themselves */}
                    {!isInstructor && (
                        <Link href="/enrollments/new">
                            <button className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl hover:from-primary-700 hover:to-primary-800 transition-all shadow-md font-medium">
                                <Plus className="w-4 h-4" />
                                New Enrollment
                            </button>
                        </Link>
                    )}
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
                    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                        <div className="flex items-center gap-2 mb-2">
                            <Users className="w-4 h-4 text-blue-500" />
                            <span className="text-xs text-gray-500">Total</span>
                        </div>
                        <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                    </div>
                    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                        <div className="flex items-center gap-2 mb-2">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            <span className="text-xs text-gray-500">Active</span>
                        </div>
                        <p className="text-2xl font-bold text-green-600">{stats.active}</p>
                    </div>
                    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                        <div className="flex items-center gap-2 mb-2">
                            <Award className="w-4 h-4 text-blue-500" />
                            <span className="text-xs text-gray-500">Completed</span>
                        </div>
                        <p className="text-2xl font-bold text-blue-600">{stats.completed}</p>
                    </div>
                    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                        <div className="flex items-center gap-2 mb-2">
                            <TrendingUp className="w-4 h-4 text-purple-500" />
                            <span className="text-xs text-gray-500">Completion rate</span>
                        </div>
                        <p className="text-2xl font-bold text-purple-600">{stats.completionRate}%</p>
                    </div>
                    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                        <div className="flex items-center gap-2 mb-2">
                            <DollarSign className="w-4 h-4 text-orange-500" />
                            <span className="text-xs text-gray-500">Revenue</span>
                        </div>
                        <p className="text-lg font-bold text-orange-600">₹{stats.totalRevenue.toLocaleString()}</p>
                    </div>
                </div>

                {/* Search and Filter Bar */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
                    <div className="flex flex-col lg:flex-row gap-3">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by student name, email, or course..."
                                className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 transition-all"
                                value={search}
                                onChange={(e) => handleFilterChange(setSearch, e.target.value)}
                            />
                            {search && (
                                <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2">
                                    <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
                                </button>
                            )}
                        </div>

                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className="flex items-center justify-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors lg:hidden"
                        >
                            <Filter className="w-4 h-4" />
                            Filters
                            {activeFiltersCount > 0 && (
                                <span className="ml-1 px-1.5 py-0.5 bg-primary-600 text-white text-xs rounded-full">
                                    {activeFiltersCount}
                                </span>
                            )}
                        </button>

                        <div className="hidden lg:flex gap-3">
                            <select
                                className="px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-400 bg-white"
                                value={status}
                                onChange={(e) => handleFilterChange(setStatus, e.target.value)}
                            >
                                <option value="">All Status</option>
                                <option value={EnrollmentStatus.ACTIVE}>Active</option>
                                <option value={EnrollmentStatus.COMPLETED}>Completed</option>
                                <option value={EnrollmentStatus.DROPPED}>Dropped</option>
                            </select>

                            <select
                                className="px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-400 bg-white"
                                value={paymentStatus}
                                onChange={(e) => handleFilterChange(setPaymentStatus, e.target.value)}
                            >
                                <option value="">All Payments</option>
                                <option value={PaymentStatus.PAID}>Paid</option>
                                <option value={PaymentStatus.PENDING}>Pending</option>
                                <option value={PaymentStatus.FAILED}>Failed</option>
                                <option value={PaymentStatus.REFUNDED}>Refunded</option>
                            </select>

                            {activeFiltersCount > 0 && (
                                <button
                                    onClick={() => {
                                        setSearch("");
                                        setStatus("");
                                        setPaymentStatus("");
                                    }}
                                    className="px-4 py-2.5 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
                                >
                                    Clear all
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Mobile Filters */}
                    {showFilters && (
                        <div className="mt-4 pt-4 border-t border-gray-100 lg:hidden space-y-3">
                            <select
                                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-400 bg-white"
                                value={status}
                                onChange={(e) => handleFilterChange(setStatus, e.target.value)}
                            >
                                <option value="">All Status</option>
                                <option value={EnrollmentStatus.ACTIVE}>Active</option>
                                <option value={EnrollmentStatus.COMPLETED}>Completed</option>
                                <option value={EnrollmentStatus.DROPPED}>Dropped</option>
                            </select>

                            <select
                                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-400 bg-white"
                                value={paymentStatus}
                                onChange={(e) => handleFilterChange(setPaymentStatus, e.target.value)}
                            >
                                <option value="">All Payments</option>
                                <option value={PaymentStatus.PAID}>Paid</option>
                                <option value={PaymentStatus.PENDING}>Pending</option>
                                <option value={PaymentStatus.FAILED}>Failed</option>
                                <option value={PaymentStatus.REFUNDED}>Refunded</option>
                            </select>

                            {activeFiltersCount > 0 && (
                                <button
                                    onClick={() => {
                                        setSearch("");
                                        setStatus("");
                                        setPaymentStatus("");
                                    }}
                                    className="w-full px-4 py-2.5 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
                                >
                                    Clear all filters
                                </button>
                            )}
                        </div>
                    )}

                    {/* Active Filters Display */}
                    {activeFiltersCount > 0 && (
                        <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-gray-100">
                            {search && (
                                <span className="inline-flex items-center gap-1 px-2 py-1 bg-primary-50 text-primary-700 text-xs rounded-lg">
                                    Search: {search}
                                    <button onClick={() => setSearch("")}>
                                        <X className="w-3 h-3" />
                                    </button>
                                </span>
                            )}
                            {status && (
                                <span className="inline-flex items-center gap-1 px-2 py-1 bg-primary-50 text-primary-700 text-xs rounded-lg">
                                    Status: {status}
                                    <button onClick={() => setStatus("")}>
                                        <X className="w-3 h-3" />
                                    </button>
                                </span>
                            )}
                            {paymentStatus && (
                                <span className="inline-flex items-center gap-1 px-2 py-1 bg-primary-50 text-primary-700 text-xs rounded-lg">
                                    Payment: {paymentStatus}
                                    <button onClick={() => setPaymentStatus("")}>
                                        <X className="w-3 h-3" />
                                    </button>
                                </span>
                            )}
                        </div>
                    )}
                </div>

                {/* Enrollments Table */}
                {enrollments.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
                        <div className="inline-flex p-4 bg-gray-100 rounded-full mb-4">
                            <BookOpen className="w-8 h-8 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-2">No enrollments found</h3>
                        <p className="text-gray-500 mb-4">
                            {activeFiltersCount > 0 ? "Try adjusting your filters" : isInstructor ? "No students enrolled in your courses yet" : "Create your first enrollment to get started"}
                        </p>
                        {activeFiltersCount > 0 ? (
                            <button
                                onClick={() => {
                                    setSearch("");
                                    setStatus("");
                                    setPaymentStatus("");
                                }}
                                className="px-4 py-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                            >
                                Clear all filters
                            </button>
                        ) : !isInstructor ? (
                            <Link href="/enrollments/new">
                                <button className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">
                                    New Enrollment
                                </button>
                            </Link>
                        ) : null}
                    </div>
                ) : (
                    <>
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="bg-gray-50 border-b border-gray-200">
                                            <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Student</th>
                                            <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Course</th>
                                            <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Progress</th>
                                            <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Payment</th>
                                            <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Status</th>
                                            <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Enrolled</th>
                                            <th className="text-center py-4 px-4 text-sm font-semibold text-gray-700">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {enrollments.map((enrollment: any) => (
                                            <tr key={enrollment._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                                                <td className="py-3 px-4">
                                                    <div>
                                                        <p className="font-medium text-gray-900">
                                                            {[enrollment.studentId?.firstName || enrollment.student?.firstName, enrollment.studentId?.lastName || enrollment.student?.lastName].filter(Boolean).join(' ')}
                                                        </p>
                                                        <p className="text-xs text-gray-500 mt-0.5">
                                                            {enrollment.studentId?.email || enrollment.student?.email}
                                                        </p>
                                                    </div>
                                                </td>
                                                <td className="py-3 px-4">
                                                    <div>
                                                        <p className="font-medium text-gray-900">
                                                            {enrollment.courseId?.title || enrollment.course?.title}
                                                        </p>
                                                        <p className="text-xs text-gray-500 mt-0.5">
                                                            ₹{enrollment.amountPaid?.toLocaleString() || 0}
                                                        </p>
                                                    </div>
                                                </td>
                                                <td className="py-3 px-4">
                                                    <div className="space-y-1 min-w-[120px]">
                                                        <div className="flex items-center gap-2">
                                                            <div className="flex-1 bg-gray-200 rounded-full h-1.5">
                                                                <div
                                                                    className="bg-primary-600 h-1.5 rounded-full transition-all"
                                                                    style={{ width: `${enrollment.progressPercent || 0}%` }}
                                                                />
                                                            </div>
                                                            <span className="text-xs font-medium text-gray-700">
                                                                {enrollment.progressPercent || 0}%
                                                            </span>
                                                        </div>
                                                        <p className="text-xs text-gray-500">
                                                            {enrollment.lessonsCompleted || 0} / {enrollment.courseId?.totalLessons || enrollment.course?.totalLessons || 0} lessons
                                                        </p>
                                                    </div>
                                                </td>
                                                <td className="py-3 px-4">
                                                    <PaymentBadge status={enrollment.paymentStatus} />
                                                </td>
                                                <td className="py-3 px-4">
                                                    <StatusBadge status={enrollment.status} />
                                                </td>
                                                <td className="py-3 px-4">
                                                    <div className="flex items-center gap-1">
                                                        <Calendar className="w-3 h-3 text-gray-400" />
                                                        <span className="text-xs text-gray-600">
                                                            {new Date(enrollment.enrolledAt || enrollment.enrollmentDate).toLocaleDateString()}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="py-3 px-4 text-center">
                                                    <Link href={`/enrollments/${enrollment._id}`}>
                                                        <button className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors group">
                                                            <Eye className="w-4 h-4 text-gray-500 group-hover:text-primary-600" />
                                                        </button>
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Pagination */}
                        {meta && meta.totalPages > 1 && (
                            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-6 pt-4">
                                <div className="text-sm text-gray-500">
                                    Showing {((page - 1) * 10) + 1} - {Math.min(page * 10, meta.total)} of {meta.total} enrollments
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                                        disabled={page === 1}
                                        className="flex items-center gap-1 px-3 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                    >
                                        <ChevronLeft className="w-4 h-4" />
                                        Previous
                                    </button>
                                    <div className="flex items-center gap-1">
                                        {Array.from({ length: Math.min(5, meta.totalPages) }, (_, i) => {
                                            let pageNum;
                                            if (meta.totalPages <= 5) {
                                                pageNum = i + 1;
                                            } else if (page <= 3) {
                                                pageNum = i + 1;
                                            } else if (page >= meta.totalPages - 2) {
                                                pageNum = meta.totalPages - 4 + i;
                                            } else {
                                                pageNum = page - 2 + i;
                                            }

                                            return (
                                                <button
                                                    key={pageNum}
                                                    onClick={() => setPage(pageNum)}
                                                    className={`w-9 h-9 rounded-lg transition-colors ${page === pageNum
                                                        ? "bg-primary-600 text-white"
                                                        : "hover:bg-gray-100 text-gray-700"
                                                        }`}
                                                >
                                                    {pageNum}
                                                </button>
                                            );
                                        })}
                                    </div>
                                    <button
                                        onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                                        disabled={page >= meta.totalPages}
                                        className="flex items-center gap-1 px-3 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                    >
                                        Next
                                        <ChevronRight className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

function StatusBadge({ status }: { status: string }) {
    const config: { [key: string]: { color: string; bg: string; icon: any; label: string } } = {
        [EnrollmentStatus.ACTIVE]: {
            color: "text-green-700",
            bg: "bg-green-50",
            icon: CheckCircle,
            label: "Active"
        },
        [EnrollmentStatus.COMPLETED]: {
            color: "text-blue-700",
            bg: "bg-blue-50",
            icon: Award,
            label: "Completed"
        },
        [EnrollmentStatus.DROPPED]: {
            color: "text-gray-700",
            bg: "bg-gray-50",
            icon: XCircle,
            label: "Dropped"
        },
    };

    const { color, bg, icon: Icon, label } = config[status] || config[EnrollmentStatus.ACTIVE];

    return (
        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium ${bg} ${color}`}>
            <Icon className="w-3 h-3" />
            {label}
        </span>
    );
}

function PaymentBadge({ status }: { status: string }) {
    const config: { [key: string]: { color: string; bg: string; icon: any; label: string } } = {
        [PaymentStatus.PAID]: {
            color: "text-green-700",
            bg: "bg-green-50",
            icon: CheckCircle,
            label: "Paid"
        },
        [PaymentStatus.PENDING]: {
            color: "text-yellow-700",
            bg: "bg-yellow-50",
            icon: Clock,
            label: "Pending"
        },
        [PaymentStatus.FAILED]: {
            color: "text-red-700",
            bg: "bg-red-50",
            icon: XCircle,
            label: "Failed"
        },
        [PaymentStatus.REFUNDED]: {
            color: "text-gray-700",
            bg: "bg-gray-50",
            icon: DollarSign,
            label: "Refunded"
        },
    };

    const { color, bg, icon: Icon, label } = config[status] || config[PaymentStatus.PENDING];

    return (
        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium ${bg} ${color}`}>
            <Icon className="w-3 h-3" />
            {label}
        </span>
    );
}

// Helper icon components
function Award(props: any) {
    return (
        <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="8" r="6" />
            <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
        </svg>
    );
}