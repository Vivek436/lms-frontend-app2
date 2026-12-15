'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useGetInstructorsQuery } from '@/store/api'
import { Instructor } from '@/types'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { Plus, Search, Mail, Star } from 'lucide-react'

export default function InstructorsPage() {
    return (
        <ProtectedRoute allowedRoles={['admin']}>
            <InstructorsPageContent />
        </ProtectedRoute>
    );
}

function InstructorsPageContent() {
    const [page, setPage] = useState(1)
    const [search, setSearch] = useState('')

    // RTK Query - automatic caching and refetching
    const { data, isLoading, error } = useGetInstructorsQuery({
        page,
        limit: 12,
        ...(search && { search }),
    })

    if (isLoading) return <LoadingSpinner />
    if (error) return <div className="text-red-500">Error loading instructors</div>

    // instructorsApi hits /students?role=instructor
    // Response: { data: { data: [...], meta: {...} } }
    const instructors = data?.data?.data || [];
    const meta = data?.data?.meta;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Instructors</h1>
                <Link href="/instructors/new" className="btn btn-primary flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    Add Instructor
                </Link>
            </div>

            {/* Search */}
            <div className="card">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search instructors..."
                        className="input pl-10"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {/* Instructors Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {instructors.length === 0 ? (
                    <div className="col-span-3 text-center py-12 text-gray-500">No instructors found</div>
                ) : instructors.map((instructor: Instructor) => (
                    <InstructorCard key={instructor._id} instructor={instructor} />
                ))}
            </div>

            {/* Pagination */}
            {meta && meta.totalPages > 1 && (
                <div className="flex justify-center gap-2">
                    <button
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        disabled={page === 1}
                        className="btn btn-secondary disabled:opacity-50"
                    >
                        Previous
                    </button>
                    <span className="px-4 py-2">
                        Page {page} of {meta.totalPages}
                    </span>
                    <button
                        onClick={() => setPage(p => p + 1)}
                        disabled={page >= meta.totalPages}
                        className="btn btn-secondary disabled:opacity-50"
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    )
}

function InstructorCard({ instructor }: { instructor: Instructor }) {
    return (
        <Link href={`/instructors/${instructor._id}`} className="card hover:shadow-lg transition-shadow">
            <div className="flex items-start gap-4">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-bold text-xl">
                    {instructor.firstName[0]}{instructor.lastName[0]}
                </div>
                <div className="flex-1">
                    <h3 className="text-lg font-bold">{instructor.firstName} {instructor.lastName}</h3>
                    <div className="flex items-center gap-1 text-sm text-gray-600 mt-1">
                        <Mail className="w-3 h-3" />
                        {instructor.email}
                    </div>
                    {instructor.rating > 0 && (
                        <div className="flex items-center gap-1 mt-1">
                            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                            <span className="text-sm font-medium">{instructor.rating.toFixed(1)}</span>
                        </div>
                    )}
                </div>
            </div>

            {instructor.bio && (
                <div className="mt-3 pt-3 border-t">
                    <p className="text-sm text-gray-600 line-clamp-2">{instructor.bio}</p>
                </div>
            )}

            {instructor.expertise && instructor.expertise.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                    {instructor.expertise.slice(0, 3).map((exp, idx) => (
                        <span key={idx} className="text-xs bg-gray-100 px-2 py-1 rounded">{exp}</span>
                    ))}
                </div>
            )}
        </Link>
    )
}
