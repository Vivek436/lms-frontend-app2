'use client';

import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter, useParams } from 'next/navigation';
import {
    useGetEnrollmentQuery,
    useGetSectionsByCourseQuery,
    useGetLessonsBySectionQuery,
    useGetResourcesByLessonQuery,
    useGetLessonProgressByEnrollmentQuery,
    useCreateLessonProgressMutation,
    useUpdateLessonProgressMutation,
    useUpdateEnrollmentMutation,
} from '@/store/api';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { VideoPlayer } from '@/components/VideoPlayer';
import { showError, showSuccess } from '@/lib/toast';
import {
    BookOpen,
    ArrowLeft,
    CheckCircle,
    Circle,
    ChevronDown,
    ChevronRight,
    Clock,
    Award,
    FileText,
    Download,
    Video,
    PlayCircle,
} from 'lucide-react';
import Link from 'next/link';

export default function CoursePlayerPage() {
    const { user, isLoading: authLoading } = useAuth();
    const router = useRouter();
    const params = useParams();
    const enrollmentId = params.enrollmentId as string;

    // RTK Query hooks
    const { data: enrollmentData, isLoading: enrollmentLoading, refetch: refetchEnrollment } = useGetEnrollmentQuery(enrollmentId, {
        skip: !enrollmentId,
    });
    const courseId = enrollmentData?.data?.courseId?._id || enrollmentData?.data?.courseId;
    const { data: sectionsData, isLoading: sectionsLoading } = useGetSectionsByCourseQuery(courseId, {
        skip: !courseId,
    });
    const { data: progressData, isLoading: progressLoading } = useGetLessonProgressByEnrollmentQuery(enrollmentId, {
        skip: !enrollmentId,
    });

    // Mutations
    const [createLessonProgress] = useCreateLessonProgressMutation();
    const [updateLessonProgress] = useUpdateLessonProgressMutation();
    const [updateEnrollment] = useUpdateEnrollmentMutation();

    // Local state
    const [sections, setSections] = useState<any[]>([]);
    const [lessons, setLessons] = useState<{ [key: string]: any[] }>({});
    const [progress, setProgress] = useState<{ [key: string]: any }>({});
    const [currentLesson, setCurrentLesson] = useState<any>(null);
    const [resources, setResources] = useState<any[]>([]);
    const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());
    // const [loading, setLoading] = useState(true);

    // Process enrollment data
    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
            return;
        }
    }, [user, authLoading, router]);

    // Process sections data
    useEffect(() => {
        if (sectionsData?.data) {
            const sectionsArray = Array.isArray(sectionsData.data) ? sectionsData.data : sectionsData.data.data || [];
            const sortedSections = [...sectionsArray].sort((a: any, b: any) => a.order - b.order);
            setSections(sortedSections);

            if (sortedSections.length > 0) {
                setExpandedSections(new Set([sortedSections[0]._id]));
            }

            // Fetch lessons for each section
            fetchAllLessons(sortedSections);
        }
    }, [sectionsData]);

    // Process progress data
    useEffect(() => {
        if (progressData?.data) {
            const progressArray = Array.isArray(progressData.data) ? progressData.data : progressData.data.data || [];
            const progressMap: { [key: string]: any } = {};
            progressArray.forEach((p: any) => {
                const lessonId = typeof p.lessonId === 'string' ? p.lessonId : p.lessonId?._id || p.lesson?._id;
                if (lessonId) {
                    progressMap[lessonId] = p;
                }
            });
            setProgress(progressMap);
        }
    }, [progressData]);

    // Set first lesson when sections and lessons are loaded
    useEffect(() => {
        if (sections.length > 0 && Object.keys(lessons).length > 0 && !currentLesson) {
            const firstSection = sections[0];
            const firstLesson = lessons[firstSection._id]?.[0];
            if (firstLesson) {
                setCurrentLesson(firstLesson);
                fetchLessonResources(firstLesson._id);
            }
            // setLoading(false);
        }
    }, [sections, lessons, currentLesson]);

    const fetchAllLessons = async (sectionsArray: any[]) => {
        const API_BASE = process.env.NEXT_PUBLIC_API_URL;
        try {
            const lessonResponses = await Promise.all(
                sectionsArray.map(async (section) => {
                    try {
                        const token = localStorage.getItem('token');
                        const response = await fetch(
                            `${API_BASE}/lessons/section/${section._id}`,
                            { headers: token ? { Authorization: `Bearer ${token}` } : {} }
                        );

                        const result = await response.json();

                        const sectionLessons = Array.isArray(result.data)
                            ? result.data
                            : result.data?.data || [];

                        return {
                            sectionId: section._id,
                            lessons: [...sectionLessons].sort(
                                (a: any, b: any) => a.order - b.order
                            ),
                        };
                    } catch (error) {
                        console.error(
                            `Error fetching lessons for ${section.title}`,
                            error
                        );

                        return {
                            sectionId: section._id,
                            lessons: [],
                        };
                    }
                })
            );

            const lessonsMap: { [key: string]: any[] } = {};

            lessonResponses.forEach((item) => {
                lessonsMap[item.sectionId] = item.lessons;
            });

            setLessons(lessonsMap);
        } catch (error) {
            console.error(error);
        }
    };

    const fetchLessonResources = async (lessonId: string) => {
        const API_BASE = process.env.NEXT_PUBLIC_API_URL;
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE}/resources/lesson/${lessonId}`,
                { headers: token ? { Authorization: `Bearer ${token}` } : {} }
            );
            const result = await response.json();
            const resourcesArray = Array.isArray(result.data) ? result.data : result.data?.data || [];
            setResources(resourcesArray);
        } catch (error) {
            console.error('Error fetching resources:', error);
            setResources([]);
        }
    };

    const handleLessonClick = (lesson: any) => {
        setCurrentLesson(lesson);
        fetchLessonResources(lesson._id);
    };

    const markAsComplete = async () => {
        if (!currentLesson || !user) return;

        try {
            const existingProgress = progress[currentLesson._id];

            if (existingProgress) {
                // Server automatically recalculates enrollment progress after this
                await updateLessonProgress({
                    id: existingProgress._id,
                    data: { status: 'completed' },
                }).unwrap();
            } else {
                // Server automatically recalculates enrollment progress after this
                await createLessonProgress({
                    enrollmentId: enrollmentId,
                    studentId: user._id,
                    lessonId: currentLesson._id,
                    status: 'completed',
                }).unwrap();
            }

            // Update local UI state for instant visual feedback
            setProgress(prev => ({
                ...prev,
                [currentLesson._id]: {
                    ...prev[currentLesson._id],
                    status: 'completed',
                    lessonId: currentLesson._id,
                },
            }));

            showSuccess('Lesson marked as complete!');

            // Refetch enrollment to get server-calculated progress (live lesson count from DB)
            const updated = await refetchEnrollment();
            const freshEnrollment =
                (updated as any)?.data?.data?.data ||
                (updated as any)?.data?.data ||
                (updated as any)?.data;

            const freshStatus = freshEnrollment?.status;
            const freshProgress = freshEnrollment?.progressPercent ?? 0;

            if (freshStatus === 'completed' || freshProgress === 100) {
                showSuccess('Congratulations! Course completed successfully!');
                setTimeout(() => router.push('/learn'), 2000);
            }
        } catch (error: any) {
            showError(error?.data?.message || 'Failed to mark lesson as complete');
        }
    };
            setProgress(updatedProgress);

            // Calculate progress
            let totalLessons = 0;
            let completedLessons = 0;

            sections.forEach(section => {
                const sectionLessons = lessons[section._id] || [];
                totalLessons += sectionLessons.length;
                sectionLessons.forEach((lesson: any) => {
                    if (updatedProgress[lesson._id]?.status === 'completed') {
                        completedLessons++;
                    }
                });
            });


            const progressPercent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

            // Update enrollment with status change if 100% complete
            const updateData: any = {
                progressPercent: progressPercent,
                lessonsCompleted: completedLessons,
            };

            // If all lessons completed, mark enrollment as completed
            if (progressPercent === 100) {
                updateData.status = 'completed';
            }

            await updateEnrollment({
                id: enrollmentId,
                data: updateData,
            }).unwrap();

            // Refetch enrollment data to update UI
            await refetchEnrollment();

            // If course completed, show success message and redirect to My Learning
            if (progressPercent === 100) {
                showSuccess('🎉 Congratulations! Course completed successfully!');
                setTimeout(() => {
                    router.push('/learn');
                }, 2000);
            }
        } catch (error: any) {
            console.error('❌ Error marking lesson as complete:', error);
            showError(error?.data?.message || 'Failed to mark lesson as complete');
        }
    };

    const goToNextLesson = () => {
        if (!currentLesson) return;

        for (const section of sections) {
            const sectionLessons = lessons[section._id] || [];
            const currentIndex = sectionLessons.findIndex((l: any) => l._id === currentLesson._id);

            if (currentIndex !== -1) {
                if (currentIndex < sectionLessons.length - 1) {
                    handleLessonClick(sectionLessons[currentIndex + 1]);
                    return;
                }

                const sectionIndex = sections.findIndex((s: any) => s._id === section._id);
                if (sectionIndex < sections.length - 1) {
                    const nextSection = sections[sectionIndex + 1];
                    const nextSectionLessons = lessons[nextSection._id] || [];
                    if (nextSectionLessons.length > 0) {
                        handleLessonClick(nextSectionLessons[0]);
                        setExpandedSections(prev => new Set([...prev, nextSection._id]));
                    }
                }
                return;
            }
        }
    };

    const goToPreviousLesson = () => {
        if (!currentLesson) return;

        for (const section of sections) {
            const sectionLessons = lessons[section._id] || [];
            const currentIndex = sectionLessons.findIndex((l: any) => l._id === currentLesson._id);

            if (currentIndex !== -1) {
                if (currentIndex > 0) {
                    handleLessonClick(sectionLessons[currentIndex - 1]);
                    return;
                }

                const sectionIndex = sections.findIndex((s: any) => s._id === section._id);
                if (sectionIndex > 0) {
                    const prevSection = sections[sectionIndex - 1];
                    const prevSectionLessons = lessons[prevSection._id] || [];
                    if (prevSectionLessons.length > 0) {
                        handleLessonClick(prevSectionLessons[prevSectionLessons.length - 1]);
                        setExpandedSections(prev => new Set([...prev, prevSection._id]));
                    }
                }
                return;
            }
        }
    };

    const toggleSection = (sectionId: string) => {
        setExpandedSections(prev => {
            const newSet = new Set(prev);
            if (newSet.has(sectionId)) {
                newSet.delete(sectionId);
            } else {
                newSet.add(sectionId);
            }
            return newSet;
        });
    };

    const isLessonCompleted = (lessonId: string) => {
        return progress[lessonId]?.status === 'completed';
    };

    const calculateProgress = () => {
        let totalLessons = 0;
        let completedLessons = 0;

        sections.forEach(section => {
            const sectionLessons = lessons[section._id] || [];
            totalLessons += sectionLessons.length;
            sectionLessons.forEach((lesson: any) => {
                if (isLessonCompleted(lesson._id)) {
                    completedLessons++;
                }
            });
        });

        return totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
    };

    if (
        authLoading ||
        enrollmentLoading ||
        sectionsLoading ||
        progressLoading
    ) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading course...</p>
                </div>
            </div>
        );
    }

    const enrollment = enrollmentData?.data;

    if (!enrollment) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Card>
                    <CardContent className="text-center py-12">
                        <p className="text-gray-600 mb-4">Enrollment not found</p>
                        <Link href="/learn">
                            <Button>Back to Dashboard</Button>
                        </Link>
                    </CardContent>
                </Card>
            </div>
        );
    }
    if (sections.length === 0) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Card className="max-w-lg">
                    <CardContent className="text-center py-12">
                        <BookOpen className="w-16 h-16 mx-auto text-gray-400 mb-4" />

                        <h2 className="text-2xl font-bold">
                            Course is under preparation
                        </h2>

                        <p className="text-gray-600 mt-3">
                            The instructor hasn't added any sections yet.
                            Please check back later.
                        </p>

                        <Link href="/learn">
                            <Button className="mt-6">
                                Back to My Learning
                            </Button>
                        </Link>
                    </CardContent>
                </Card>
            </div>
        );
    }
    const totalLessons = sections.reduce(
        (acc, section) => acc + (lessons[section._id]?.length || 0),
        0
    );
    if (totalLessons === 0) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Card className="max-w-lg">
                    <CardContent className="text-center py-12">

                        <BookOpen className="w-16 h-16 mx-auto text-gray-400 mb-4" />

                        <h2 className="text-2xl font-bold">
                            Lessons are not available yet
                        </h2>

                        <p className="text-gray-600 mt-3">
                            The instructor has created this course but hasn't added
                            any lessons yet.
                        </p>

                        <Link href="/learn">
                            <Button className="mt-6">
                                Back to My Learning
                            </Button>
                        </Link>

                    </CardContent>
                </Card>
            </div>
        );
    }
  


    const courseTitle = enrollment?.courseId?.title || enrollment?.course?.title || 'Course';
    const progressPercentage = enrollment?.progressPercent ?? calculateProgress();

    return (
        // <div className="min-h-screen bg-gray-50">
        <div className="min-h-screen w-full overflow-x-hidden bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b sticky top-0 z-10">
                <div className="container mx-auto px-4 py-4">
                    {/* <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Link href="/learn">
                                <Button variant="secondary" size="sm">
                                    <ArrowLeft className="w-4 h-4 mr-2" />
                                    Back
                                </Button>
                            </Link>
                            <div>
                                <h1 className="text-xl font-bold">{courseTitle}</h1>
                                <p className="text-sm text-gray-600">
                                    {progressPercentage}% Complete
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <Award className="w-5 h-5 text-yellow-500" />
                            <span className="text-sm font-medium">
                                {enrollment?.lessonsCompleted || 0} / {
                                    sections.reduce((acc, section) => acc + (lessons[section._id]?.length || 0), 0)
                                } Lessons
                            </span>
                        </div>
                    </div> */}
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
                            <Link href="/learn" className="flex-shrink-0">
                                <Button variant="secondary" size="sm">
                                    <ArrowLeft className="w-4 h-4 mr-2" />
                                    Back
                                </Button>
                            </Link>

                            <div className="min-w-0">
                                <h1 className="text-lg sm:text-xl font-bold truncate">
                                    {courseTitle}
                                </h1>
                                <p className="text-sm text-gray-600">
                                    {progressPercentage}% Complete
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 text-sm">
                            <Award className="w-5 h-5 text-yellow-500 flex-shrink-0" />
                            <span className="font-medium">
                                {enrollment?.lessonsCompleted || 0} / {
                                    sections.reduce(
                                        (acc, section) =>
                                            acc + (lessons[section._id]?.length || 0),
                                        0
                                    )
                                } Lessons
                            </span>
                        </div>
                    </div>
                    <div className="mt-3">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                                className="bg-primary-600 h-2 rounded-full transition-all"
                                style={{ width: `${progressPercentage}%` }}
                            ></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* <div className="container mx-auto px-4 py-6"> */}
            <div className="container mx-auto w-full px-3 py-4 sm:px-4 sm:py-6">
                {/* <div className="grid grid-cols-1 lg:grid-cols-3 gap-6"> */}
                <div className="grid min-w-0 grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3">
                    {/* Course Content Sidebar */}
                    {/* <div className="lg:col-span-1"> */}
                    <div className="min-w-0 lg:col-span-1">
                        <Card>
                            <CardContent className="p-4">
                                <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                                    <BookOpen className="w-5 h-5" />
                                    Course Content
                                </h2>
                                <div className="space-y-2">
                                    {sections.map((section, sectionIndex) => {
                                        const sectionLessons = lessons[section._id] || [];
                                        const isExpanded = expandedSections.has(section._id);
                                        const completedCount = sectionLessons.filter((l: any) =>
                                            isLessonCompleted(l._id)
                                        ).length;

                                        return (
                                            <div key={section._id} className="border rounded-lg">
                                                <button
                                                    onClick={() => toggleSection(section._id)}
                                                    className="w-full p-3 flex items-center justify-between hover:bg-gray-50 transition-colors"
                                                >
                                                    <div className="flex items-center gap-2">
                                                        {isExpanded ? (
                                                            <ChevronDown className="w-4 h-4" />
                                                        ) : (
                                                            <ChevronRight className="w-4 h-4" />
                                                        )}
                                                        <span className="font-medium text-sm">
                                                            {sectionIndex + 1}. {section.title}
                                                        </span>
                                                    </div>
                                                    <span className="text-xs text-gray-500">
                                                        {completedCount}/{sectionLessons.length}
                                                    </span>
                                                </button>

                                                {isExpanded && (
                                                    <div className="border-t">
                                                        {sectionLessons.map((lesson: any, lessonIndex: number) => {
                                                            const isCompleted = isLessonCompleted(lesson._id);
                                                            const isCurrent = currentLesson?._id === lesson._id;

                                                            return (
                                                                <button
                                                                    key={lesson._id}
                                                                    onClick={() => handleLessonClick(lesson)}
                                                                    className={`w-full p-3 flex items-center gap-3 hover:bg-gray-50 transition-colors ${isCurrent ? 'bg-primary-50 border-l-4 border-primary-600' : ''
                                                                        }`}
                                                                >
                                                                    {isCompleted ? (
                                                                        <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                                                                    ) : (
                                                                        <Circle className="w-4 h-4 text-gray-400 flex-shrink-0" />
                                                                    )}
                                                                    <div className="flex-1 text-left">
                                                                        <p className={`text-sm ${isCurrent ? 'font-medium text-primary-600' : ''
                                                                            }`}>
                                                                            {lessonIndex + 1}. {lesson.title}
                                                                        </p>
                                                                        <div className="flex items-center gap-2 mt-1">
                                                                            <Clock className="w-3 h-3 text-gray-400" />
                                                                            <span className="text-xs text-gray-500">
                                                                                {lesson.videoDuration || lesson.duration || 0} min
                                                                            </span>
                                                                            <Badge variant="default" className="text-xs">
                                                                                {lesson.type}
                                                                            </Badge>
                                                                        </div>
                                                                    </div>
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Lesson Player */}
                    {/* <div className="lg:col-span-2 space-y-6"> */}
                    <div className="min-w-0 space-y-4 sm:space-y-6 lg:col-span-2">
                        {!currentLesson ? (
                            <Card>
                                <CardContent className="text-center py-12">
                                    <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                                    <p className="text-gray-600">Select a lesson to start learning</p>
                                </CardContent>
                            </Card>
                        ) : (
                            <>
                                {/* Video/Content Player */}
                                <Card>
                                    {/* <CardContent className="p-6"> */}
                                    <CardContent className="p-4 sm:p-6">
                                        <div className="mb-4">
                                            {/* <h2 className="text-2xl font-bold mb-2">{currentLesson.title}</h2> */}
                                            <h2 className="text-xl sm:text-2xl font-bold mb-2 break-words">
                                                {currentLesson.title}
                                            </h2>
                                            <div className="flex items-center gap-4 text-sm text-gray-600">
                                                <span className="flex items-center gap-1">
                                                    <Clock className="w-4 h-4" />
                                                    {currentLesson.videoDuration || currentLesson.duration || 0} minutes
                                                </span>
                                                <Badge variant="default" className="capitalize">
                                                    {currentLesson.type}
                                                </Badge>
                                                {isLessonCompleted(currentLesson._id) && (
                                                    <Badge variant="success">
                                                        <CheckCircle className="w-3 h-3 mr-1" />
                                                        Completed
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>

                                        {/* Video Player */}
                                        {currentLesson.type === 'video' && currentLesson.videoUrl ? (
                                            <div className="mb-6">
                                                <VideoPlayer
                                                    videoUrl={currentLesson.videoUrl}
                                                    title={currentLesson.title}
                                                />
                                            </div>
                                        ) : currentLesson.type === 'video' ? (
                                            <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center mb-6">
                                                <div className="text-center">
                                                    <Video className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                                                    <p className="text-gray-600 font-medium">No video available</p>
                                                    <p className="text-sm text-gray-500 mt-2">The instructor hasn't uploaded a video yet</p>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="aspect-video bg-gradient-to-br from-primary-50 to-primary-100 rounded-lg flex items-center justify-center mb-6">
                                                <div className="text-center">
                                                    <FileText className="w-16 h-16 text-primary-600 mx-auto mb-4" />
                                                    <p className="text-primary-900 font-medium">{currentLesson.type} Lesson</p>
                                                    <p className="text-sm text-primary-700 mt-2">Read the content below</p>
                                                </div>
                                            </div>
                                        )}

                                        {/* Lesson Description */}
                                        {currentLesson.description && (
                                            <div className="mb-6 p-4 bg-blue-50 border-l-4 border-blue-500 rounded-r-lg">
                                                <h3 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
                                                    <BookOpen className="w-5 h-5" />
                                                    About this lesson
                                                </h3>
                                                <p className="text-blue-800 leading-relaxed">{currentLesson.description}</p>
                                            </div>
                                        )}

                                        {/* Lesson Content */}
                                        {currentLesson.content && (
                                            <div className="mb-6 p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
                                                <h3 className="font-semibold text-gray-900 mb-4 text-lg">Lesson Content</h3>
                                                <div className="prose prose-blue max-w-none">
                                                    <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{currentLesson.content}</p>
                                                </div>
                                            </div>
                                        )}

                                        {/* Navigation Buttons */}
                                        {/* <div className="flex items-center justify-between pt-6 border-t">
                                            <Button
                                                variant="secondary"
                                                onClick={goToPreviousLesson}
                                                className="flex items-center gap-2"
                                            >
                                                <ArrowLeft className="w-4 h-4" />
                                                Previous
                                            </Button>

                                            <Button
                                                onClick={markAsComplete}
                                                disabled={isLessonCompleted(currentLesson._id)}
                                                className={`flex items-center gap-2 ${isLessonCompleted(currentLesson._id) ? 'bg-green-600 hover:bg-green-700' : 'bg-primary-600 hover:bg-primary-700'}`}
                                            >
                                                {isLessonCompleted(currentLesson._id) ? (
                                                    <>
                                                        <CheckCircle className="w-5 h-5" />
                                                        Completed
                                                    </>
                                                ) : (
                                                    <>
                                                        <CheckCircle className="w-5 h-5" />
                                                        Mark Complete
                                                    </>
                                                )}
                                            </Button>

                                            <Button
                                                onClick={goToNextLesson}
                                                className="flex items-center gap-2"
                                            >
                                                Next
                                                <PlayCircle className="w-4 h-4" />
                                            </Button>
                                        </div> */}
                                        <div className="flex flex-col gap-3 pt-6 border-t sm:flex-row sm:items-center sm:justify-between">
                                            <Button
                                                variant="secondary"
                                                onClick={goToPreviousLesson}
                                                className="w-full sm:w-auto flex items-center justify-center gap-2"
                                            >
                                                <ArrowLeft className="w-4 h-4" />
                                                Previous
                                            </Button>

                                            <Button
                                                onClick={markAsComplete}
                                                disabled={isLessonCompleted(currentLesson._id)}
                                                className={`w-full sm:w-auto flex items-center justify-center gap-2 ${isLessonCompleted(currentLesson._id)
                                                    ? 'bg-green-600 hover:bg-green-700'
                                                    : 'bg-primary-600 hover:bg-primary-700'
                                                    }`}
                                            >
                                                {isLessonCompleted(currentLesson._id) ? (
                                                    <>
                                                        <CheckCircle className="w-5 h-5" />
                                                        Completed
                                                    </>
                                                ) : (
                                                    <>
                                                        <CheckCircle className="w-5 h-5" />
                                                        Mark Complete
                                                    </>
                                                )}
                                            </Button>

                                            <Button
                                                onClick={goToNextLesson}
                                                className="w-full sm:w-auto flex items-center justify-center gap-2"
                                            >
                                                Next
                                                <PlayCircle className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Resources */}
                                {resources.length > 0 && (
                                    <Card>
                                        {/* <CardContent className="p-6"> */}
                                        <CardContent className="p-4 sm:p-6">
                                            <div className="flex items-center gap-2 mb-4">
                                                <FileText className="w-5 h-5 text-primary-600" />
                                                <h3 className="text-xl font-bold">Downloadable Resources</h3>
                                                <Badge variant="info">{resources.length}</Badge>
                                            </div>

                                            <div className="grid gap-3">
                                                {resources.map((resource: any) => (
                                                    <div
                                                        key={resource._id}
                                                        className="flex flex-col gap-3 p-4 bg-gradient-to-r from-gray-50 to-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow sm:flex-row sm:items-center sm:justify-between"
                                                    >
                                                        {/* <div className="flex items-center gap-4"> */}
                                                        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                                                            <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center shadow-sm">
                                                                <FileText className="w-6 h-6 text-white" />
                                                            </div>
                                                            <div>
                                                                {/* <p className="font-semibold text-gray-900">{resource.title}</p> */}
                                                                <p className="font-semibold text-gray-900 break-words">
                                                                    {resource.title}
                                                                </p>
                                                                <div className="flex items-center gap-3 mt-1">
                                                                    <Badge variant="default" className="text-xs capitalize">
                                                                        {resource.type}
                                                                    </Badge>
                                                                    {resource.fileSize && (
                                                                        <span className="text-xs text-gray-500">
                                                                            {(resource.fileSize / 1024 / 1024).toFixed(2)} MB
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <a
                                                            href={resource.url ? `${process.env.NEXT_PUBLIC_API_URL}${resource.url}` : '#'}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="btn btn-primary flex w-full items-center justify-center gap-2 sm:w-auto"
                                                        >
                                                            <Download className="w-4 h-4" />
                                                            Download
                                                        </a>
                                                    </div>
                                                ))}
                                            </div>
                                        </CardContent>
                                    </Card>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
