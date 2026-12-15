'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
    ArrowLeft,
    ArrowRight,
    Award,
    BookOpen,
    CheckCircle2,
    ChevronDown,
    Circle,
    Clock,
    CreditCard,
    Download,
    ExternalLink,
    FileText,
    Lock,
    PlayCircle,
    RefreshCw,
    Video,
} from 'lucide-react';
import {
    useGetEnrollmentQuery,
    useGetSectionsByCourseQuery,
    useGetLessonProgressByEnrollmentQuery,
    useCreateLessonProgressMutation,
    useUpdateLessonProgressMutation,
} from '@/store/api';
import { Card } from '@/components/ui/Card';
import { Button, buttonClasses } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/LoadingSpinner';
import { VideoPlayer } from '@/components/VideoPlayer';
import { ReviewForm } from '@/components/ReviewForm';
import { api, unwrap } from '@/lib/api';
import { openResource } from '@/lib/download';
import { getErrorMessage } from '@/lib/auth';
import { showError, showSuccess } from '@/lib/toast';
import { cn } from '@/lib/utils';

type Lesson = {
    _id: string;
    title: string;
    type?: string;
    description?: string;
    content?: string;
    videoUrl?: string;
    videoDuration?: number;
    duration?: number;
    order?: number;
    isFree?: boolean;
    locked?: boolean;
};

const asArray = (d: any): any[] => (Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : Array.isArray(d?.data?.data) ? d.data.data : []);
const idOf = (v: any): string | undefined => (typeof v === 'string' ? v : v?._id);

export default function CoursePlayerPage() {
    const { enrollmentId } = useParams() as { enrollmentId: string };

    const {
        data: enrollmentRes,
        isLoading: enrollmentLoading,
        isError: enrollmentError,
        error: enrollmentErr,
        refetch: refetchEnrollment,
    } = useGetEnrollmentQuery(enrollmentId, { skip: !enrollmentId });
    const enrollment = enrollmentRes?.data;
    const course = enrollment?.courseId && typeof enrollment.courseId === 'object' ? enrollment.courseId : null;
    const courseId = idOf(enrollment?.courseId);
    const hasAccess = enrollment ? enrollment.hasAccess !== false : true;

    const { data: sectionsRes, isLoading: sectionsLoading } = useGetSectionsByCourseQuery(courseId, { skip: !courseId });
    const { data: progressRes, isLoading: progressLoading } = useGetLessonProgressByEnrollmentQuery(enrollmentId, {
        skip: !enrollmentId,
    });

    const [createLessonProgress] = useCreateLessonProgressMutation();
    const [updateLessonProgress] = useUpdateLessonProgressMutation();

    const sections = useMemo(
        () => [...asArray(sectionsRes?.data ?? sectionsRes)].sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0)),
        [sectionsRes]
    );

    // ── Lessons (one request per section) ─────────────────────
    const [lessonsBySection, setLessonsBySection] = useState<Record<string, Lesson[]>>({});
    const [lessonsLoading, setLessonsLoading] = useState(false);
    const [lessonsError, setLessonsError] = useState(false);

    const loadLessons = useCallback(async () => {
        if (sections.length === 0) return;
        setLessonsLoading(true);
        setLessonsError(false);
        try {
            const results = await Promise.all(
                sections.map(async (s: any) => {
                    const res = await api.get(`/lessons/section/${s._id}`);
                    const list: Lesson[] = asArray(unwrap(res));
                    return [s._id, [...list].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))] as const;
                })
            );
            setLessonsBySection(Object.fromEntries(results));
        } catch {
            setLessonsError(true);
        } finally {
            setLessonsLoading(false);
        }
    }, [sections]);

    useEffect(() => {
        loadLessons();
    }, [loadLessons]);

    // Lessons in course order, for prev/next and "resume"
    const flatLessons = useMemo(
        () => sections.flatMap((s: any) => (lessonsBySection[s._id] || []).map((l) => ({ ...l, sectionId: s._id }))),
        [sections, lessonsBySection]
    );

    // ── Progress (lessonId → record) ──────────────────────────
    const [progress, setProgress] = useState<Record<string, any>>({});
    useEffect(() => {
        const map: Record<string, any> = {};
        asArray(progressRes?.data ?? progressRes).forEach((p: any) => {
            const lessonId = idOf(p.lessonId);
            if (lessonId) map[lessonId] = p;
        });
        setProgress(map);
    }, [progressRes]);

    const isCompleted = useCallback(
        (lessonId: string) => progress[lessonId]?.status === 'completed' || progress[lessonId]?.isCompleted === true,
        [progress]
    );

    // ── Current lesson ────────────────────────────────────────
    const [currentId, setCurrentId] = useState<string | null>(null);
    const [expanded, setExpanded] = useState<Set<string>>(new Set());
    const playerTopRef = useRef<HTMLDivElement>(null);

    // Pick where to start once: the lesson last worked on, else the first unfinished one
    useEffect(() => {
        if (currentId || flatLessons.length === 0 || progressLoading) return;
        const records = Object.values(progress);
        const lastTouched = records
            .filter((p: any) => p.status !== 'completed' && !p.isCompleted)
            .sort((a: any, b: any) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())[0];
        const resumeId = idOf(lastTouched?.lessonId);
        const start =
            flatLessons.find((l) => l._id === resumeId) ||
            flatLessons.find((l) => !isCompleted(l._id) && !l.locked) ||
            flatLessons[0];
        setCurrentId(start._id);
        setExpanded(new Set([start.sectionId]));
    }, [flatLessons, progress, progressLoading, currentId, isCompleted]);

    const currentIndex = flatLessons.findIndex((l) => l._id === currentId);
    const currentLesson = currentIndex >= 0 ? flatLessons[currentIndex] : null;
    const prevLesson = currentIndex > 0 ? flatLessons[currentIndex - 1] : null;
    const nextLesson = currentIndex >= 0 && currentIndex < flatLessons.length - 1 ? flatLessons[currentIndex + 1] : null;

    const goTo = (lesson: (typeof flatLessons)[number] | null) => {
        if (!lesson) return;
        setCurrentId(lesson._id);
        setExpanded((prev) => new Set([...prev, lesson.sectionId]));
        // On small screens the player is above the list: bring it into view
        if (window.innerWidth < 1024) playerTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    // ── Resources for the current lesson ──────────────────────
    const [resources, setResources] = useState<any[]>([]);
    const [downloadingId, setDownloadingId] = useState<string | null>(null);
    useEffect(() => {
        setResources([]);
        if (!currentLesson || currentLesson.locked) return;
        let cancelled = false;
        api.get(`/resources/lesson/${currentLesson._id}`)
            .then((res) => !cancelled && setResources(asArray(unwrap(res))))
            .catch(() => !cancelled && setResources([]));
        return () => {
            cancelled = true;
        };
    }, [currentLesson?._id, currentLesson?.locked]); // eslint-disable-line react-hooks/exhaustive-deps

    const download = async (resource: any) => {
        setDownloadingId(resource._id);
        try {
            await openResource(resource);
        } catch (err) {
            showError(getErrorMessage(err, 'Could not download this file'));
        } finally {
            setDownloadingId(null);
        }
    };

    // ── Saving video position (quietly, no cache refresh) ─────
    const savingRef = useRef<Record<string, Promise<any> | undefined>>({});
    const progressRef = useRef(progress);
    progressRef.current = progress;
    const savePosition = useCallback(
        async (lessonId: string, seconds: number) => {
            if (!hasAccess) return;
            try {
                // Wait for an in-flight "create" so we don't create two records
                await savingRef.current[lessonId]?.catch(() => undefined);
                const record = progressRef.current[lessonId];
                const request = record?._id
                    ? api.patch(`/lesson-progress/${record._id}`, { lastPosition: seconds, watchedDuration: seconds })
                    : api.post('/lesson-progress', { enrollmentId, lessonId, status: 'in-progress', lastPosition: seconds });
                savingRef.current[lessonId] = request;
                const saved = unwrap<any>(await request);
                if (saved?._id) {
                    const merged = { ...progressRef.current[lessonId], ...saved };
                    progressRef.current = { ...progressRef.current, [lessonId]: merged };
                    setProgress((prev) => ({ ...prev, [lessonId]: { ...prev[lessonId], ...saved } }));
                }
            } catch {
                /* position saving is best-effort */
            } finally {
                savingRef.current[lessonId] = undefined;
            }
        },
        [enrollmentId, hasAccess]
    );

    // ── Mark complete ─────────────────────────────────────────
    const [completing, setCompleting] = useState(false);
    const markComplete = async (opts: { advance?: boolean } = {}) => {
        if (!currentLesson || completing || isCompleted(currentLesson._id)) return;
        setCompleting(true);
        try {
            const existing = progress[currentLesson._id];
            const saved = existing?._id
                ? await updateLessonProgress({ id: existing._id, data: { status: 'completed', enrollmentId } }).unwrap()
                : await createLessonProgress({ enrollmentId, lessonId: currentLesson._id, status: 'completed' }).unwrap();
            const record = saved?.data || saved;
            setProgress((prev) => ({
                ...prev,
                [currentLesson._id]: { ...prev[currentLesson._id], ...record, status: 'completed', isCompleted: true },
            }));

            // The server recalculates course progress; fetch the new numbers
            const fresh = await refetchEnrollment();
            const finished = fresh.data?.data?.status === 'completed';
            if (finished) {
                showSuccess('🎉 Congratulations! You completed the course.');
            } else {
                showSuccess('Lesson completed');
                if (opts.advance !== false && nextLesson) goTo(nextLesson);
            }
        } catch (err) {
            showError(getErrorMessage(err, 'Failed to mark lesson as complete'));
        } finally {
            setCompleting(false);
        }
    };

    // ── Derived numbers ───────────────────────────────────────
    const totalLessons = flatLessons.length;
    const completedLessons = flatLessons.filter((l) => isCompleted(l._id)).length;
    const progressPercent =
        typeof enrollment?.progressPercent === 'number'
            ? enrollment.progressPercent
            : totalLessons
                ? Math.round((completedLessons / totalLessons) * 100)
                : 0;
    const courseDone = enrollment?.status === 'completed';
    const canReview = hasAccess && (courseDone || progressPercent >= 50);

    // ── Render states ─────────────────────────────────────────
    if (enrollmentLoading || (courseId && sectionsLoading) || progressLoading || (lessonsLoading && flatLessons.length === 0)) {
        return <PlayerSkeleton />;
    }

    if (enrollmentError || !enrollment) {
        const status = (enrollmentErr as any)?.status;
        return (
            <CenteredCard
                icon={BookOpen}
                title={status === 403 ? "You don't have access to this course" : 'Course not found'}
                text={status === 403 ? 'This enrollment belongs to another account.' : 'We could not load this enrollment.'}
            />
        );
    }

    if (sections.length === 0 || (totalLessons === 0 && !lessonsError)) {
        return (
            <CenteredCard
                icon={BookOpen}
                title="Lessons are on their way"
                text="The instructor hasn't published any lessons for this course yet. Please check back soon."
            />
        );
    }

    if (lessonsError && totalLessons === 0) {
        return (
            <CenteredCard icon={RefreshCw} title="Couldn't load lessons" text="Check your connection and try again.">
                <Button onClick={loadLessons} className="mt-6">Try again</Button>
            </CenteredCard>
        );
    }

    const courseTitle = course?.title || 'Course';
    const instructor = course?.instructorId && typeof course.instructorId === 'object' ? course.instructorId : null;

    return (
        <div className="-mt-6 sm:-mt-8">
            {/* Header – docks just below the main navbar */}
            <div className="sticky top-16 z-30 -mx-4 sm:-mx-6 lg:-mx-8 border-b border-slate-200 bg-white/90 backdrop-blur-lg">
                <div className="px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                            <Link
                                href="/learn"
                                aria-label="Back to My Learning"
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50"
                            >
                                <ArrowLeft className="h-4 w-4" />
                            </Link>
                            <div className="min-w-0">
                                <h1 className="truncate text-base font-bold text-slate-900 sm:text-xl">{courseTitle}</h1>
                                <p className="text-sm text-slate-500">
                                    {completedLessons} of {totalLessons} lessons · {progressPercent}% complete
                                </p>
                            </div>
                        </div>
                        {courseDone && (
                            <Link href={`/certificate/${enrollmentId}`} className={buttonClasses('success', 'sm')}>
                                <Award className="h-4 w-4" /> Certificate
                            </Link>
                        )}
                    </div>
                    <div
                        className="mt-3 h-1.5 w-full rounded-full bg-slate-100"
                        role="progressbar"
                        aria-label="Course progress"
                        aria-valuenow={progressPercent}
                        aria-valuemin={0}
                        aria-valuemax={100}
                    >
                        <div
                            className={cn('h-1.5 rounded-full transition-all', courseDone ? 'bg-emerald-500' : 'bg-primary-600')}
                            style={{ width: `${progressPercent}%` }}
                        />
                    </div>
                </div>
            </div>

            {!hasAccess && (
                <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center">
                    <CreditCard className="h-5 w-5 shrink-0 text-amber-600" />
                    <div className="flex-1 text-sm text-amber-900">
                        <p className="font-semibold">Payment pending</p>
                        <p>Free preview lessons are open. Complete your payment to unlock the full course.</p>
                    </div>
                    <Link href="/learn/browse" className={buttonClasses('primary', 'sm')}>
                        Complete payment
                    </Link>
                </div>
            )}

            <div className="grid grid-cols-1 gap-6 py-6 lg:grid-cols-3">
                {/* Player (first on mobile) */}
                <div ref={playerTopRef} className="scroll-mt-40 space-y-6 lg:order-2 lg:col-span-2">
                    {courseDone && (
                        <Card className="border-emerald-200 bg-gradient-to-br from-emerald-50 to-white">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100">
                                    <Award className="h-6 w-6 text-emerald-600" />
                                </span>
                                <div className="flex-1">
                                    <h2 className="text-lg font-bold text-slate-900">You completed this course!</h2>
                                    <p className="text-sm text-slate-600">Your certificate is ready to view, print or save as PDF.</p>
                                </div>
                                <Link href={`/certificate/${enrollmentId}`} className={buttonClasses('success')}>
                                    View certificate
                                </Link>
                            </div>
                        </Card>
                    )}

                    {currentLesson && (
                        <Card className="p-4 sm:p-6">
                            <div className="mb-4">
                                <p className="text-sm font-medium text-primary-600">
                                    Lesson {currentIndex + 1} of {totalLessons}
                                </p>
                                <h2 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">{currentLesson.title}</h2>
                                <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-500">
                                    {(currentLesson.videoDuration || currentLesson.duration) ? (
                                        <span className="inline-flex items-center gap-1">
                                            <Clock className="h-4 w-4" />
                                            {currentLesson.videoDuration || currentLesson.duration} min
                                        </span>
                                    ) : null}
                                    {currentLesson.type && <Badge className="capitalize">{currentLesson.type}</Badge>}
                                    {currentLesson.isFree && <Badge variant="info">Free preview</Badge>}
                                    {isCompleted(currentLesson._id) && (
                                        <Badge variant="success">
                                            <CheckCircle2 className="mr-1 h-3 w-3" /> Completed
                                        </Badge>
                                    )}
                                </div>
                            </div>

                            {/* Media */}
                            {currentLesson.locked ? (
                                <div className="mb-6 flex aspect-video flex-col items-center justify-center rounded-xl bg-slate-900 p-6 text-center text-white">
                                    <Lock className="mb-3 h-10 w-10 text-slate-300" />
                                    <p className="text-lg font-semibold">This lesson is locked</p>
                                    <p className="mt-1 max-w-sm text-sm text-slate-300">Complete your payment to watch every lesson in this course.</p>
                                    <Link href="/learn/browse" className={buttonClasses('primary', 'sm', 'mt-4')}>
                                        Complete payment
                                    </Link>
                                </div>
                            ) : currentLesson.type === 'video' && currentLesson.videoUrl ? (
                                <div className="mb-6">
                                    <VideoPlayer
                                        key={currentLesson._id}
                                        videoUrl={currentLesson.videoUrl}
                                        title={currentLesson.title}
                                        initialTime={progress[currentLesson._id]?.lastPosition || 0}
                                        onProgress={(seconds) => savePosition(currentLesson._id, seconds)}
                                        onEnded={() => markComplete({ advance: false })}
                                    />
                                </div>
                            ) : currentLesson.type === 'video' ? (
                                <div className="mb-6 flex aspect-video flex-col items-center justify-center rounded-xl bg-slate-100 text-center">
                                    <Video className="mb-3 h-12 w-12 text-slate-400" />
                                    <p className="font-medium text-slate-700">Video coming soon</p>
                                    <p className="mt-1 text-sm text-slate-500">The instructor hasn&apos;t uploaded this video yet.</p>
                                </div>
                            ) : null}

                            {currentLesson.description && (
                                <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
                                    <h3 className="mb-1.5 text-sm font-semibold text-slate-900">About this lesson</h3>
                                    <p className="leading-relaxed text-slate-700">{currentLesson.description}</p>
                                </div>
                            )}

                            {!currentLesson.locked && currentLesson.content && (
                                <div className="mb-6">
                                    <h3 className="mb-3 text-lg font-semibold text-slate-900">Lesson notes</h3>
                                    <div className="whitespace-pre-wrap leading-relaxed text-slate-700">{currentLesson.content}</div>
                                </div>
                            )}

                            {/* Navigation */}
                            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                                <Button variant="outline" onClick={() => goTo(prevLesson)} disabled={!prevLesson}>
                                    <ArrowLeft className="h-4 w-4" /> Previous
                                </Button>
                                {!currentLesson.locked && (
                                    <Button
                                        variant={isCompleted(currentLesson._id) ? 'success' : 'primary'}
                                        onClick={() => markComplete()}
                                        isLoading={completing}
                                        disabled={isCompleted(currentLesson._id)}
                                    >
                                        <CheckCircle2 className="h-4 w-4" />
                                        {isCompleted(currentLesson._id) ? 'Completed' : nextLesson ? 'Complete & continue' : 'Mark complete'}
                                    </Button>
                                )}
                                <Button variant="outline" onClick={() => goTo(nextLesson)} disabled={!nextLesson}>
                                    Next <ArrowRight className="h-4 w-4" />
                                </Button>
                            </div>
                        </Card>
                    )}

                    {resources.length > 0 && (
                        <Card className="p-4 sm:p-6">
                            <div className="mb-4 flex items-center gap-2">
                                <FileText className="h-5 w-5 text-primary-600" />
                                <h3 className="text-lg font-bold text-slate-900">Resources</h3>
                                <Badge variant="info">{resources.length}</Badge>
                            </div>
                            <ul className="divide-y divide-slate-100">
                                {resources.map((r: any) => {
                                    const external = /^https?:\/\//i.test(r.url || '');
                                    return (
                                        <li key={r._id} className="flex items-center gap-3 py-3">
                                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                                                <FileText className="h-5 w-5" />
                                            </span>
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate font-medium text-slate-900">{r.title}</p>
                                                <p className="text-xs text-slate-500">
                                                    <span className="capitalize">{r.type}</span>
                                                    {r.fileSize ? ` · ${(r.fileSize / 1024 / 1024).toFixed(2)} MB` : ''}
                                                </p>
                                            </div>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => download(r)}
                                                isLoading={downloadingId === r._id}
                                                disabled={!r.url}
                                            >
                                                {external ? <ExternalLink className="h-4 w-4" /> : <Download className="h-4 w-4" />}
                                                {external ? 'Open' : 'Download'}
                                            </Button>
                                        </li>
                                    );
                                })}
                            </ul>
                        </Card>
                    )}

                    {canReview && (
                        <ReviewForm
                            enrollmentId={enrollmentId}
                            courseId={courseId}
                            initialRating={enrollment.rating}
                            initialReview={enrollment.review}
                        />
                    )}
                </div>

                {/* Curriculum */}
                <aside className="lg:order-1 lg:col-span-1">
                    <Card className="p-0 lg:sticky lg:top-44">
                        <div className="border-b border-slate-100 p-4">
                            <h2 className="flex items-center gap-2 font-bold text-slate-900">
                                <BookOpen className="h-5 w-5 text-primary-600" /> Course content
                            </h2>
                            {instructor && (
                                <p className="mt-1 text-sm text-slate-500">
                                    by {instructor.firstName} {instructor.lastName}
                                </p>
                            )}
                        </div>
                        <div className="max-h-[70vh] overflow-y-auto p-2">
                            {sections.map((section: any, sIndex: number) => {
                                const list = lessonsBySection[section._id] || [];
                                const open = expanded.has(section._id);
                                const done = list.filter((l) => isCompleted(l._id)).length;
                                return (
                                    <div key={section._id} className="mb-1">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setExpanded((prev) => {
                                                    const next = new Set(prev);
                                                    if (next.has(section._id)) next.delete(section._id);
                                                    else next.add(section._id);
                                                    return next;
                                                })
                                            }
                                            aria-expanded={open}
                                            className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-slate-50"
                                        >
                                            <ChevronDown className={cn('h-4 w-4 shrink-0 text-slate-400 transition-transform', !open && '-rotate-90')} />
                                            <span className="flex-1 text-sm font-semibold text-slate-800">
                                                {sIndex + 1}. {section.title}
                                            </span>
                                            <span className="text-xs tabular-nums text-slate-500">
                                                {done}/{list.length}
                                            </span>
                                        </button>
                                        {open && (
                                            <ul className="ml-2 border-l border-slate-100 pl-2">
                                                {list.map((lesson, lIndex) => {
                                                    const active = lesson._id === currentId;
                                                    const doneLesson = isCompleted(lesson._id);
                                                    return (
                                                        <li key={lesson._id}>
                                                            <button
                                                                type="button"
                                                                onClick={() => goTo({ ...lesson, sectionId: section._id })}
                                                                aria-current={active ? 'true' : undefined}
                                                                className={cn(
                                                                    'flex w-full items-start gap-2.5 rounded-lg px-3 py-2 text-left transition-colors',
                                                                    active ? 'bg-primary-50 text-primary-800' : 'hover:bg-slate-50'
                                                                )}
                                                            >
                                                                {lesson.locked ? (
                                                                    <Lock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-label="Locked" />
                                                                ) : doneLesson ? (
                                                                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-label="Completed" />
                                                                ) : active ? (
                                                                    <PlayCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" />
                                                                ) : (
                                                                    <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />
                                                                )}
                                                                <span className="min-w-0 flex-1">
                                                                    <span className={cn('block text-sm', active && 'font-semibold')}>
                                                                        {lIndex + 1}. {lesson.title}
                                                                    </span>
                                                                    <span className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                                                                        {lesson.type && <span className="capitalize">{lesson.type}</span>}
                                                                        {(lesson.videoDuration || lesson.duration) ? (
                                                                            <span>· {lesson.videoDuration || lesson.duration} min</span>
                                                                        ) : null}
                                                                        {lesson.isFree && !hasAccess && <span className="text-sky-600">· Preview</span>}
                                                                    </span>
                                                                </span>
                                                            </button>
                                                        </li>
                                                    );
                                                })}
                                                {list.length === 0 && <li className="px-3 py-2 text-xs text-slate-400">No lessons yet</li>}
                                            </ul>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </Card>
                </aside>
            </div>
        </div>
    );
}

function CenteredCard({
    icon: Icon,
    title,
    text,
    children,
}: {
    icon: React.ComponentType<{ className?: string }>;
    title: string;
    text: string;
    children?: React.ReactNode;
}) {
    return (
        <div className="flex min-h-[60vh] items-center justify-center">
            <Card className="max-w-lg text-center">
                <Icon className="mx-auto mb-4 h-12 w-12 text-slate-400" />
                <h2 className="text-xl font-bold text-slate-900">{title}</h2>
                <p className="mt-2 text-slate-600">{text}</p>
                {children}
                <Link href="/learn" className={buttonClasses('outline', 'md', 'mt-6')}>
                    Back to My Learning
                </Link>
            </Card>
        </div>
    );
}

function PlayerSkeleton() {
    return (
        <div className="space-y-6" aria-busy="true" aria-label="Loading course">
            <Skeleton className="h-16 w-full" />
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div className="space-y-4 lg:order-2 lg:col-span-2">
                    <Skeleton className="aspect-video w-full rounded-2xl" />
                    <Skeleton className="h-6 w-2/3" />
                    <Skeleton className="h-4 w-1/2" />
                </div>
                <div className="space-y-2 lg:order-1">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <Skeleton key={i} className="h-11 w-full" />
                    ))}
                </div>
            </div>
        </div>
    );
}
