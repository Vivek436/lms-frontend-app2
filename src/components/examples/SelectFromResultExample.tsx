'use client';

import { useGetCoursesQuery } from '@/store/api/coursesApi';
import { useMemo } from 'react';

/**
 * selectFromResult Example
 * 
 * selectFromResult se aap:
 * 1. Query result ko transform kar sakte ho
 * 2. Sirf specific data select kar sakte ho
 * 3. Unnecessary re-renders avoid kar sakte ho
 */

// ============================================
// Example 1: Filter Data (Basic)
// ============================================
export function FilteredCoursesExample() {
    // Sirf published courses chahiye
    const { publishedCourses, isLoading } = useGetCoursesQuery(undefined, {
        selectFromResult: ({ data, isLoading }) => ({
            publishedCourses: data?.filter((course: any) => course.isPublished) ?? [],
            isLoading,
        }),
    });

    return (
        <div className="p-4 border rounded">
            <h3 className="font-semibold mb-2">Published Courses Only</h3>
            {isLoading ? (
                <p>Loading...</p>
            ) : (
                <div className="space-y-2">
                    {publishedCourses.map((course: any) => (
                        <div key={course._id} className="p-2 bg-green-50 rounded">
                            {course.title}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

// ============================================
// Example 2: Count/Statistics
// ============================================
export function CourseStatsExample() {
    const { totalCourses, publishedCount, draftCount, isLoading } = useGetCoursesQuery(undefined, {
        selectFromResult: ({ data, isLoading }) => ({
            totalCourses: data?.length ?? 0,
            publishedCount: data?.filter((c: any) => c.isPublished).length ?? 0,
            draftCount: data?.filter((c: any) => !c.isPublished).length ?? 0,
            isLoading,
        }),
    });

    return (
        <div className="p-4 border rounded">
            <h3 className="font-semibold mb-2">Course Statistics</h3>
            {isLoading ? (
                <p>Loading...</p>
            ) : (
                <div className="grid grid-cols-3 gap-4">
                    <div className="text-center">
                        <div className="text-2xl font-bold">{totalCourses}</div>
                        <div className="text-sm text-gray-600">Total</div>
                    </div>
                    <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{publishedCount}</div>
                        <div className="text-sm text-gray-600">Published</div>
                    </div>
                    <div className="text-center">
                        <div className="text-2xl font-bold text-gray-600">{draftCount}</div>
                        <div className="text-sm text-gray-600">Draft</div>
                    </div>
                </div>
            )}
        </div>
    );
}

// ============================================
// Example 3: Find Specific Item
// ============================================
export function FindCourseByTitleExample({ searchTitle }: { searchTitle: string }) {
    const { foundCourse, isLoading } = useGetCoursesQuery(undefined, {
        selectFromResult: ({ data, isLoading }) => ({
            foundCourse: data?.find((course: any) =>
                course.title.toLowerCase().includes(searchTitle.toLowerCase())
            ),
            isLoading,
        }),
    });

    return (
        <div className="p-4 border rounded">
            <h3 className="font-semibold mb-2">Search: "{searchTitle}"</h3>
            {isLoading ? (
                <p>Loading...</p>
            ) : foundCourse ? (
                <div className="p-2 bg-blue-50 rounded">
                    <div className="font-semibold">{foundCourse.title}</div>
                    <div className="text-sm text-gray-600">{foundCourse.description}</div>
                </div>
            ) : (
                <p className="text-gray-500">No course found</p>
            )}
        </div>
    );
}

// ============================================
// Example 4: Sort Data
// ============================================
export function SortedCoursesExample() {
    const { sortedByPrice, isLoading } = useGetCoursesQuery(undefined, {
        selectFromResult: ({ data, isLoading }) => ({
            sortedByPrice: data
                ? [...data].sort((a, b) => a.price - b.price)
                : [],
            isLoading,
        }),
    });

    return (
        <div className="p-4 border rounded">
            <h3 className="font-semibold mb-2">Courses Sorted by Price</h3>
            {isLoading ? (
                <p>Loading...</p>
            ) : (
                <div className="space-y-2">
                    {sortedByPrice.map(course => (
                        <div key={course._id} className="p-2 bg-gray-50 rounded flex justify-between">
                            <span>{course.title}</span>
                            <span className="font-semibold">${course.price}</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

// ============================================
// Example 5: Group By Category
// ============================================
export function GroupedCoursesExample() {
    const { coursesByLevel, isLoading } = useGetCoursesQuery(undefined, {
        selectFromResult: ({ data, isLoading }) => {
            const grouped = {
                beginner: data?.filter((c: any) => c.level === 'beginner') ?? [],
                intermediate: data?.filter((c: any) => c.level === 'intermediate') ?? [],
                advanced: data?.filter((c: any) => c.level === 'advanced') ?? [],
            };

            return {
                coursesByLevel: grouped,
                isLoading,
            };
        },
    });

    return (
        <div className="p-4 border rounded">
            <h3 className="font-semibold mb-4">Courses by Level</h3>
            {isLoading ? (
                <p>Loading...</p>
            ) : (
                <div className="space-y-4">
                    <div>
                        <h4 className="font-medium text-green-600 mb-2">
                            Beginner ({coursesByLevel.beginner.length})
                        </h4>
                        <div className="space-y-1 ml-4">
                            {coursesByLevel.beginner.map((course: any) => (
                                <div key={course._id} className="text-sm">{course.title}</div>
                            ))}
                        </div>
                    </div>

                    <div>
                        <h4 className="font-medium text-blue-600 mb-2">
                            Intermediate ({coursesByLevel.intermediate.length})
                        </h4>
                        <div className="space-y-1 ml-4">
                            {coursesByLevel.intermediate.map((course: any) => (
                                <div key={course._id} className="text-sm">{course.title}</div>
                            ))}
                        </div>
                    </div>

                    <div>
                        <h4 className="font-medium text-red-600 mb-2">
                            Advanced ({coursesByLevel.advanced.length})
                        </h4>
                        <div className="space-y-1 ml-4">
                            {coursesByLevel.advanced.map((course: any) => (
                                <div key={course._id} className="text-sm">{course.title}</div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// ============================================
// Example 6: Performance Optimization
// ============================================
export function OptimizedCourseListExample({ courseId }: { courseId: string }) {
    // ❌ BAD: Ye component har baar re-render hoga jab bhi courses list change hogi
    // const { data: courses } = useGetCoursesQuery();
    // const selectedCourse = courses?.find(c => c._id === courseId);

    // ✅ GOOD: Ye component sirf tab re-render hoga jab selected course change hoga
    const { selectedCourse, isLoading } = useGetCoursesQuery(undefined, {
        selectFromResult: ({ data, isLoading }) => ({
            selectedCourse: data?.find((c: any) => c._id === courseId),
            isLoading,
        }),
    });

    return (
        <div className="p-4 border rounded">
            <h3 className="font-semibold mb-2">Selected Course (Optimized)</h3>
            {isLoading ? (
                <p>Loading...</p>
            ) : selectedCourse ? (
                <div className="p-3 bg-purple-50 rounded">
                    <div className="font-semibold">{selectedCourse.title}</div>
                    <div className="text-sm text-gray-600 mt-1">{selectedCourse.description}</div>
                    <div className="text-sm mt-2">
                        <span className="text-gray-500">Price:</span> ${selectedCourse.price}
                    </div>
                </div>
            ) : (
                <p className="text-gray-500">Course not found</p>
            )}
        </div>
    );
}

// ============================================
// Example 7: Complex Transformation
// ============================================
export function CourseAnalyticsExample() {
    const { analytics, isLoading } = useGetCoursesQuery(undefined, {
        selectFromResult: ({ data, isLoading }) => {
            if (!data) {
                return { analytics: null, isLoading };
            }

            const totalRevenue = data.reduce((sum: any, course: any) => sum + course.price, 0);
            const avgPrice = totalRevenue / data.length;
            const mostExpensive = data.reduce((max: any, course: any) =>
                course.price > max.price ? course : max
                , data[0]);
            const cheapest = data.reduce((min: any, course: any) =>
                course.price < min.price ? course : min
                , data[0]);

            return {
                analytics: {
                    totalCourses: data.length,
                    totalRevenue,
                    avgPrice: avgPrice.toFixed(2),
                    mostExpensive: mostExpensive.title,
                    mostExpensivePrice: mostExpensive.price,
                    cheapest: cheapest.title,
                    cheapestPrice: cheapest.price,
                },
                isLoading,
            };
        },
    });

    return (
        <div className="p-4 border rounded">
            <h3 className="font-semibold mb-4">Course Analytics</h3>
            {isLoading ? (
                <p>Loading...</p>
            ) : analytics ? (
                <div className="space-y-3">
                    <div className="flex justify-between">
                        <span className="text-gray-600">Total Courses:</span>
                        <span className="font-semibold">{analytics.totalCourses}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-600">Total Revenue:</span>
                        <span className="font-semibold text-green-600">${analytics.totalRevenue}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-600">Average Price:</span>
                        <span className="font-semibold">${analytics.avgPrice}</span>
                    </div>
                    <div className="border-t pt-2">
                        <div className="text-sm text-gray-600 mb-1">Most Expensive:</div>
                        <div className="font-medium">{analytics.mostExpensive}</div>
                        <div className="text-sm text-green-600">${analytics.mostExpensivePrice}</div>
                    </div>
                    <div className="border-t pt-2">
                        <div className="text-sm text-gray-600 mb-1">Cheapest:</div>
                        <div className="font-medium">{analytics.cheapest}</div>
                        <div className="text-sm text-green-600">${analytics.cheapestPrice}</div>
                    </div>
                </div>
            ) : (
                <p className="text-gray-500">No data available</p>
            )}
        </div>
    );
}

// ============================================
// Main Demo Component
// ============================================
export default function SelectFromResultDemo() {
    return (
        <div className="max-w-6xl mx-auto p-6">
            <h1 className="text-3xl font-bold mb-2">selectFromResult Examples</h1>
            <p className="text-gray-600 mb-8">
                selectFromResult se aap query results ko transform aur optimize kar sakte ho
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FilteredCoursesExample />
                <CourseStatsExample />
                <FindCourseByTitleExample searchTitle="React" />
                <SortedCoursesExample />
                <GroupedCoursesExample />
                <OptimizedCourseListExample courseId="some-id" />
                <CourseAnalyticsExample />
            </div>

            {/* Info Box */}
            <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-blue-900 mb-2">selectFromResult Benefits:</h3>
                <ul className="text-sm text-blue-800 space-y-1">
                    <li>✅ Data ko transform kar sakte ho (filter, sort, group)</li>
                    <li>✅ Sirf specific data select kar sakte ho</li>
                    <li>✅ Unnecessary re-renders avoid ho jate hain</li>
                    <li>✅ Performance optimization</li>
                    <li>✅ Derived state calculations</li>
                    <li>✅ Multiple components mein same query, different views</li>
                </ul>
            </div>
        </div>
    );
}
