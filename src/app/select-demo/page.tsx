'use client';

import { useState } from 'react';
import { useGetCoursesQuery } from '@/store/api/coursesApi';

/**
 * selectFromResult Demo Page
 * 
 * Ye page dikhata hai ki selectFromResult kaise use karte hain
 * aur kaise performance optimize hoti hai
 */
export default function SelectFromResultDemoPage() {
    const [selectedLevel, setSelectedLevel] = useState<'all' | 'beginner' | 'intermediate' | 'advanced'>('all');
    const [sortBy, setSortBy] = useState<'title' | 'price'>('title');
    const [searchTerm, setSearchTerm] = useState('');

    // ============================================
    // Example 1: Filtered & Sorted Courses
    // ============================================
    const {
        filteredCourses,
        isLoading: coursesLoading
    } = useGetCoursesQuery(undefined, {
        selectFromResult: ({ data, isLoading }) => {
            let filtered = data ?? [];

            // Filter by level
            if (selectedLevel !== 'all') {
                filtered = filtered.filter((c: any) => c.level === selectedLevel);
            }

            // Filter by search term
            if (searchTerm) {
                filtered = filtered.filter((c: any) =>
                    c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    c.description.toLowerCase().includes(searchTerm.toLowerCase())
                );
            }

            // Sort
            const sorted = [...filtered].sort((a, b) => {
                if (sortBy === 'title') {
                    return a.title.localeCompare(b.title);
                } else {
                    return a.price - b.price;
                }
            });

            return {
                filteredCourses: sorted,
                isLoading,
            };
        },
    });

    // ============================================
    // Example 2: Statistics
    // ============================================
    const { stats } = useGetCoursesQuery(undefined, {
        selectFromResult: ({ data }) => ({
            stats: {
                total: data?.length ?? 0,
                published: data?.filter((c: any) => c.isPublished).length ?? 0,
                draft: data?.filter((c: any) => !c.isPublished).length ?? 0,
                beginner: data?.filter((c: any) => c.level === 'beginner').length ?? 0,
                intermediate: data?.filter((c: any) => c.level === 'intermediate').length ?? 0,
                advanced: data?.filter((c: any) => c.level === 'advanced').length ?? 0,
                totalRevenue: data?.reduce((sum: any, c: any) => sum + c.price, 0) ?? 0,
                avgPrice: data?.length ? (data.reduce((sum: any, c: any) => sum + c.price, 0) / data.length).toFixed(2) : '0',
            },
        }),
    });

    // ============================================
    // Example 3: Price Range
    // ============================================
    const { priceRange } = useGetCoursesQuery(undefined, {
        selectFromResult: ({ data }) => {
            if (!data || data.length === 0) {
                return { priceRange: { min: 0, max: 0 } };
            }

            const prices = data.map((c: any) => c.price);
            return {
                priceRange: {
                    min: Math.min(...prices),
                    max: Math.max(...prices),
                },
            };
        },
    });

    return (
        <div className="max-w-7xl mx-auto p-6">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold mb-2">selectFromResult Demo</h1>
                <p className="text-gray-600">
                    Real-time filtering, sorting, aur statistics with performance optimization
                </p>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-white p-4 rounded-lg shadow">
                    <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
                    <div className="text-sm text-gray-600">Total Courses</div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                    <div className="text-2xl font-bold text-green-600">{stats.published}</div>
                    <div className="text-sm text-gray-600">Published</div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                    <div className="text-2xl font-bold text-gray-600">{stats.draft}</div>
                    <div className="text-sm text-gray-600">Draft</div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                    <div className="text-2xl font-bold text-purple-600">${stats.avgPrice}</div>
                    <div className="text-sm text-gray-600">Avg Price</div>
                </div>
            </div>

            {/* Level Distribution */}
            <div className="bg-white p-6 rounded-lg shadow mb-8">
                <h3 className="font-semibold mb-4">Courses by Level</h3>
                <div className="grid grid-cols-3 gap-4">
                    <div className="text-center">
                        <div className="text-3xl font-bold text-green-600">{stats.beginner}</div>
                        <div className="text-sm text-gray-600">Beginner</div>
                    </div>
                    <div className="text-center">
                        <div className="text-3xl font-bold text-blue-600">{stats.intermediate}</div>
                        <div className="text-sm text-gray-600">Intermediate</div>
                    </div>
                    <div className="text-center">
                        <div className="text-3xl font-bold text-red-600">{stats.advanced}</div>
                        <div className="text-sm text-gray-600">Advanced</div>
                    </div>
                </div>
            </div>

            {/* Price Range */}
            <div className="bg-white p-6 rounded-lg shadow mb-8">
                <h3 className="font-semibold mb-4">Price Range</h3>
                <div className="flex justify-between items-center">
                    <div>
                        <div className="text-sm text-gray-600">Minimum</div>
                        <div className="text-2xl font-bold text-green-600">${priceRange.min}</div>
                    </div>
                    <div className="flex-1 mx-8">
                        <div className="h-2 bg-gradient-to-r from-green-500 to-red-500 rounded"></div>
                    </div>
                    <div>
                        <div className="text-sm text-gray-600">Maximum</div>
                        <div className="text-2xl font-bold text-red-600">${priceRange.max}</div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-6 rounded-lg shadow mb-6">
                <h3 className="font-semibold mb-4">Filters & Sorting</h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Search */}
                    <div>
                        <label className="block text-sm font-medium mb-2">Search</label>
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search courses..."
                            className="w-full border rounded px-3 py-2"
                        />
                    </div>

                    {/* Level Filter */}
                    <div>
                        <label className="block text-sm font-medium mb-2">Level</label>
                        <select
                            value={selectedLevel}
                            onChange={(e) => setSelectedLevel(e.target.value as any)}
                            className="w-full border rounded px-3 py-2"
                        >
                            <option value="all">All Levels</option>
                            <option value="beginner">Beginner</option>
                            <option value="intermediate">Intermediate</option>
                            <option value="advanced">Advanced</option>
                        </select>
                    </div>

                    {/* Sort */}
                    <div>
                        <label className="block text-sm font-medium mb-2">Sort By</label>
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value as any)}
                            className="w-full border rounded px-3 py-2"
                        >
                            <option value="title">Title (A-Z)</option>
                            <option value="price">Price (Low to High)</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Courses List */}
            <div className="bg-white p-6 rounded-lg shadow">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-semibold">
                        Courses ({filteredCourses.length})
                    </h3>
                    {coursesLoading && (
                        <span className="text-sm text-gray-500">Loading...</span>
                    )}
                </div>

                {coursesLoading ? (
                    <div className="text-center py-8">
                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                    </div>
                ) : filteredCourses.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                        No courses found matching your filters
                    </div>
                ) : (
                    <div className="space-y-3">
                        {filteredCourses.map((course) => (
                            <div
                                key={course._id}
                                className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                            >
                                <div className="flex justify-between items-start">
                                    <div className="flex-1">
                                        <h4 className="font-semibold text-lg">{course.title}</h4>
                                        <p className="text-gray-600 text-sm mt-1">{course.description}</p>
                                        <div className="flex gap-4 mt-2 text-sm">
                                            <span className={`px-2 py-1 rounded ${course.level === 'beginner' ? 'bg-green-100 text-green-700' :
                                                course.level === 'intermediate' ? 'bg-blue-100 text-blue-700' :
                                                    'bg-red-100 text-red-700'
                                                }`}>
                                                {course.level}
                                            </span>
                                            <span className="text-gray-500">
                                                {course.duration}h
                                            </span>
                                            <span className={course.isPublished ? 'text-green-600' : 'text-gray-400'}>
                                                {course.isPublished ? '✓ Published' : '○ Draft'}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="ml-4 text-right">
                                        <div className="text-2xl font-bold text-blue-600">
                                            ${course.price}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Info Box */}
            <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-blue-900 mb-2">selectFromResult in Action:</h3>
                <ul className="text-sm text-blue-800 space-y-1">
                    <li>✅ Real-time filtering by level and search term</li>
                    <li>✅ Dynamic sorting by title or price</li>
                    <li>✅ Live statistics calculation</li>
                    <li>✅ Price range detection</li>
                    <li>✅ Single API call, multiple transformations</li>
                    <li>✅ Optimized re-renders (only when filtered data changes)</li>
                </ul>
            </div>
        </div>
    );
}
