'use client';

import {
    useGetCourseQuery,
    useGetCoursesQuery
} from '@/store/api/coursesApi';
import { useGetLessonsBySectionQuery } from '@/store/api/lessonsApi';

/**
 * Advanced RTK Query Features Example
 * 
 * Ye component advanced features dikhata hai:
 * 1. Conditional fetching (skip)
 * 2. Polling (automatic refetch)
 * 3. Cache behavior
 * 4. Dependent queries
 */
export default function AdvancedRTKExample({ courseId }: { courseId?: string }) {

    // ============================================
    // 1. CONDITIONAL FETCHING (skip option)
    // ============================================
    // Agar courseId nahi hai to query skip ho jayegi
    const {
        data: course,
        isLoading: courseLoading,
    } = useGetCourseQuery(courseId!, {
        skip: !courseId, // courseId nahi hai to fetch mat karo
    });

    // ============================================
    // 2. POLLING (Automatic Refetch)
    // ============================================
    // Har 30 seconds mein automatically refetch hoga
    const {
        data: sections,
        isLoading: sectionsLoading,
    } = useGetCoursesQuery(courseId!, {
        skip: !courseId,
        pollingInterval: 30000, // 30 seconds
        // refetchOnMountOrArgChange: true, // Mount hone par ya argument change par refetch
        // refetchOnFocus: true, // Window focus hone par refetch
        // refetchOnReconnect: true, // Internet reconnect hone par refetch
    });

    // ============================================
    // 3. DEPENDENT QUERIES
    // ============================================
    // Pehle section ki lessons fetch karo (dependent on sections data)
    const firstSectionId = sections?.[0]?._id;
    const {
        data: lessons,
        isLoading: lessonsLoading,
    } = useGetLessonsBySectionQuery(firstSectionId!, {
        skip: !firstSectionId, // Section ID milne par hi fetch karo
    });

    // ============================================
    // 4. CACHE BEHAVIOR
    // ============================================
    // RTK Query automatically cache manage karta hai
    // Same query multiple components mein use karo to sirf ek request jayegi
    // Cache invalidation tags se automatically handle hota hai

    if (!courseId) {
        return <div className="p-4">Please select a course</div>;
    }

    if (courseLoading) {
        return <div className="p-4">Loading course...</div>;
    }

    return (
        <div className="p-4 space-y-6">
            {/* Course Info */}
            <div className="border p-4 rounded">
                <h2 className="text-2xl font-bold">{course?.title}</h2>
                <p className="text-gray-600">{course?.description}</p>
            </div>

            {/* Sections with Polling */}
            <div className="border p-4 rounded">
                <h3 className="text-xl font-semibold mb-2">
                    Sections (Auto-refreshing every 30s)
                </h3>
                {sectionsLoading ? (
                    <p>Loading sections...</p>
                ) : (
                    <ul className="space-y-2">
                        {sections?.map((section: any) => (
                            <li key={section._id} className="p-2 bg-gray-50 rounded">
                                {section.title}
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            {/* Dependent Query - Lessons */}
            {firstSectionId && (
                <div className="border p-4 rounded">
                    <h3 className="text-xl font-semibold mb-2">
                        Lessons (First Section)
                    </h3>
                    {lessonsLoading ? (
                        <p>Loading lessons...</p>
                    ) : (
                        <ul className="space-y-2">
                            {lessons?.map((lesson: any) => (
                                <li key={lesson._id} className="p-2 bg-gray-50 rounded">
                                    {lesson.title} - {lesson.duration} min
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}
        </div>
    );
}
