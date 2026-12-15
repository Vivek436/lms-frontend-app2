'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { Mail, Phone, Plus, Search, Users, X } from 'lucide-react'
import { useGetStudentsQuery, useGetEnrollmentsQuery } from '@/store/api'
import { Student, StudentStatus } from '@/types'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { useAuth } from '@/contexts/AuthContext'
import { Pagination } from '@/components/ui/Pagination'
import { Skeleton } from '@/components/LoadingSpinner'
import { EmptyState } from '@/components/EmptyState'
import { buttonClasses } from '@/components/ui/Button'
import { useDebounce } from '@/hooks/useDebounce'
import { getErrorMessage } from '@/lib/auth'
import { cn } from '@/lib/utils'

export default function StudentsPage() {
    return (
        // Instructors see the students enrolled in their courses; admins see everyone
        <ProtectedRoute allowedRoles={['admin', 'instructor']}>
            <StudentsPageContent />
        </ProtectedRoute>
    )
}

type Row = Student & { courses?: string[] }

function StudentsPageContent() {
    const { user } = useAuth()
    const isInstructor = user?.role === 'instructor'
    const [page, setPage] = useState(1)
    const [limit, setLimit] = useState(10)
    const [search, setSearch] = useState('')
    const [status, setStatus] = useState('')
    const debouncedSearch = useDebounce(search.trim())

    // New filters → back to page 1
    useEffect(() => setPage(1), [debouncedSearch, status, limit])

    // Admin: server-side search, filter and paging over every student
    const adminQuery = useGetStudentsQuery(
        {
            page,
            limit,
            role: 'student',
            ...(debouncedSearch && { search: debouncedSearch }),
            ...(status && { status }),
        },
        { skip: isInstructor }
    )

    // Instructor: the API only returns enrollments in their own courses
    const instructorQuery = useGetEnrollmentsQuery(
        { limit: 100, ...(debouncedSearch && { search: debouncedSearch }) },
        { skip: !isInstructor }
    )

    const instructorRows: Row[] = useMemo(() => {
        if (!isInstructor) return []
        const d: any = instructorQuery.data
        const list = d?.data?.data?.data || d?.data?.data || d?.data || []
        const byId = new Map<string, Row>()
        ;(Array.isArray(list) ? list : []).forEach((e: any) => {
            const s = e.studentId
            if (!s || typeof s !== 'object') return
            const row = byId.get(s._id) || { ...s, courses: [] }
            if (e.courseId?.title) row.courses!.push(e.courseId.title)
            byId.set(s._id, row)
        })
        return Array.from(byId.values())
    }, [isInstructor, instructorQuery.data])

    const { isLoading, isFetching, error, refetch } = isInstructor ? instructorQuery : adminQuery

    let rows: Row[]
    let total: number
    let totalPages: number
    if (isInstructor) {
        total = instructorRows.length
        totalPages = Math.max(1, Math.ceil(total / limit))
        rows = instructorRows.slice((page - 1) * limit, page * limit)
    } else {
        const d: any = adminQuery.data
        rows = d?.data?.data || []
        total = d?.data?.meta?.total ?? rows.length
        totalPages = d?.data?.meta?.totalPages ?? 1
    }

    const filtersActive = !!(search || status)

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">{isInstructor ? 'My students' : 'Students'}</h1>
                    <p className="mt-1 text-slate-500">
                        {isInstructor ? 'Everyone enrolled in your courses.' : 'Every student account on the platform.'}
                    </p>
                </div>
                {!isInstructor && (
                    <Link href="/students/new" className={buttonClasses('primary', 'md')}>
                        <Plus className="h-4 w-4" /> Add student
                    </Link>
                )}
            </div>

            {/* Filters */}
            <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                        type="search"
                        placeholder="Search by name or email"
                        aria-label="Search students"
                        className="h-10 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm shadow-sm focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/15"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                {!isInstructor && (
                    <select
                        aria-label="Status"
                        className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm shadow-sm focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/15"
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                    >
                        <option value="">All statuses</option>
                        <option value={StudentStatus.ACTIVE}>Active</option>
                        <option value={StudentStatus.INACTIVE}>Inactive</option>
                        <option value={StudentStatus.SUSPENDED}>Suspended</option>
                    </select>
                )}
                {filtersActive && (
                    <button
                        type="button"
                        onClick={() => { setSearch(''); setStatus('') }}
                        className={buttonClasses('ghost', 'md')}
                    >
                        <X className="h-4 w-4" /> Clear
                    </button>
                )}
            </div>

            <div className={cn('overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft transition-opacity', isFetching && !isLoading && 'opacity-60')}>
                {isLoading ? (
                    <div className="space-y-3 p-5">
                        {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
                    </div>
                ) : error ? (
                    <div className="p-8 text-center">
                        <p className="font-medium text-red-700">Couldn&apos;t load students.</p>
                        <p className="mt-1 text-sm text-slate-500">{getErrorMessage(error)}</p>
                        <button type="button" onClick={() => refetch()} className={buttonClasses('outline', 'sm', 'mt-4')}>Try again</button>
                    </div>
                ) : rows.length === 0 ? (
                    <EmptyState
                        icon={filtersActive ? Search : Users}
                        title={filtersActive ? 'No matching students' : 'No students yet'}
                        description={filtersActive ? 'Try a different name or email.' : isInstructor ? 'Students will appear here once they enroll in your courses.' : 'Students appear here when they sign up or are added.'}
                    />
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[720px] text-sm">
                            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                                <tr>
                                    <th className="px-5 py-3 font-medium">Name</th>
                                    <th className="px-5 py-3 font-medium">Contact</th>
                                    <th className="px-5 py-3 font-medium">{isInstructor ? 'Your courses' : 'Location'}</th>
                                    <th className="px-5 py-3 font-medium">Courses</th>
                                    <th className="px-5 py-3 font-medium">Status</th>
                                    <th className="px-5 py-3 font-medium"><span className="sr-only">Actions</span></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {rows.map((s) => (
                                    <tr key={s._id} className="hover:bg-slate-50">
                                        <td className="px-5 py-3">
                                            <div className="flex items-center gap-3">
                                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-100 text-xs font-semibold text-primary-700">
                                                    {(s.firstName?.[0] || '') + (s.lastName?.[0] || '')}
                                                </span>
                                                <span className="font-medium text-slate-900">{s.firstName} {s.lastName}</span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-3">
                                            <div className="space-y-1 text-slate-600">
                                                <div className="flex items-center gap-2"><Mail className="h-3.5 w-3.5 text-slate-400" />{s.email}</div>
                                                {s.phone && <div className="flex items-center gap-2"><Phone className="h-3.5 w-3.5 text-slate-400" />{s.phone}</div>}
                                            </div>
                                        </td>
                                        <td className="px-5 py-3 text-slate-600">
                                            {isInstructor
                                                ? <span className="line-clamp-2">{s.courses?.join(', ') || '—'}</span>
                                                : [s.city, s.state].filter(Boolean).join(', ') || '—'}
                                        </td>
                                        <td className="px-5 py-3 text-slate-600">
                                            {s.totalCoursesEnrolled !== undefined ? (
                                                <>
                                                    <div className="tabular-nums">{s.totalCoursesEnrolled} enrolled</div>
                                                    <div className="text-xs text-slate-400 tabular-nums">{s.totalCoursesCompleted ?? 0} completed</div>
                                                </>
                                            ) : (
                                                <span className="tabular-nums">{s.courses?.length ?? 0}</span>
                                            )}
                                        </td>
                                        <td className="px-5 py-3">{s.status ? <StatusBadge status={s.status} /> : '—'}</td>
                                        <td className="px-5 py-3 text-right">
                                            <Link href={`/students/${s._id}`} className="font-medium text-primary-600 hover:text-primary-700">
                                                View
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <Pagination
                page={page}
                totalPages={totalPages}
                total={total}
                limit={limit}
                onPageChange={setPage}
                onLimitChange={setLimit}
            />
        </div>
    )
}

function StatusBadge({ status }: { status: StudentStatus }) {
    const colors: Record<string, string> = {
        [StudentStatus.ACTIVE]: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
        [StudentStatus.INACTIVE]: 'bg-slate-100 text-slate-700 ring-slate-500/20',
        [StudentStatus.SUSPENDED]: 'bg-red-50 text-red-700 ring-red-600/20',
    }
    return (
        <span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ring-1 ring-inset', colors[status])}>
            {status}
        </span>
    )
}
