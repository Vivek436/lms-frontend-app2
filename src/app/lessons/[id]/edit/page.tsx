"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
    ArrowLeft, Upload, FileText, Trash2, Video,
    Link as LinkIcon, HelpCircle, ClipboardList,
    Plus, CheckSquare, AlertCircle, Save,
} from "lucide-react";
import {
    useGetLessonQuery,
    useGetResourcesByLessonQuery,
    useUpdateLessonMutation,
    useCreateResourceMutation,
    useDeleteResourceMutation,
} from "@/store/api";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { showError, showSuccess } from "@/lib/toast";

// ── Types ──────────────────────────────────────────
interface QuizOption { text: string; isCorrect: boolean; }
interface QuizQuestion { question: string; options: QuizOption[]; explanation: string; }

const emptyQuestion = (): QuizQuestion => ({
    question: '',
    options: [
        { text: '', isCorrect: true },
        { text: '', isCorrect: false },
        { text: '', isCorrect: false },
        { text: '', isCorrect: false },
    ],
    explanation: '',
});

// ── Quiz Builder (reusable) ────────────────────────
function QuizBuilder({
    questions,
    passingScore,
    onChange,
    onPassingScoreChange,
}: {
    questions: QuizQuestion[];
    passingScore: number;
    onChange: (q: QuizQuestion[]) => void;
    onPassingScoreChange: (n: number) => void;
}) {
    const addQuestion = () => onChange([...questions, emptyQuestion()]);
    const removeQuestion = (qi: number) => onChange(questions.filter((_, i) => i !== qi));

    const updateQuestion = (qi: number, field: keyof QuizQuestion, value: any) =>
        onChange(questions.map((q, i) => i === qi ? { ...q, [field]: value } : q));

    const updateOption = (qi: number, oi: number, field: keyof QuizOption, value: any) =>
        onChange(questions.map((q, i) => {
            if (i !== qi) return q;
            const opts = q.options.map((o, j) =>
                field === 'isCorrect'
                    ? { ...o, isCorrect: j === oi }
                    : j === oi ? { ...o, [field]: value } : o
            );
            return { ...q, options: opts };
        }));

    const addOption = (qi: number) => {
        if (questions[qi].options.length >= 6) return;
        onChange(questions.map((q, i) =>
            i === qi ? { ...q, options: [...q.options, { text: '', isCorrect: false }] } : q
        ));
    };

    const removeOption = (qi: number, oi: number) => {
        if (questions[qi].options.length <= 2) return;
        onChange(questions.map((q, i) =>
            i === qi ? { ...q, options: q.options.filter((_, j) => j !== oi) } : q
        ));
    };

    return (
        <div className="space-y-5">
            {/* Passing score */}
            <div className="flex items-center gap-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <HelpCircle className="w-5 h-5 text-amber-600 shrink-0" />
                <div className="flex-1">
                    <label className="block text-sm font-medium text-amber-900 mb-1">Passing Score (%)</label>
                    <input
                        type="number" min={0} max={100} value={passingScore}
                        onChange={(e) => onPassingScoreChange(Number(e.target.value))}
                        className="w-24 px-3 py-1.5 border border-amber-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                    />
                    <p className="text-xs text-amber-700 mt-1">
                        Students need at least {passingScore}% to pass.
                    </p>
                </div>
            </div>

            {questions.length === 0 && (
                <div className="text-center py-8 bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg">
                    <HelpCircle className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-500 text-sm">No questions yet.</p>
                </div>
            )}

            {questions.map((q, qi) => (
                <div key={qi} className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm space-y-4">
                    <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-semibold text-primary-600 bg-primary-50 px-2 py-1 rounded">Q{qi + 1}</span>
                        <button type="button" onClick={() => removeQuestion(qi)} className="text-red-400 hover:text-red-600 p-1">
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Question *</label>
                        <textarea
                            value={q.question}
                            onChange={(e) => updateQuestion(qi, 'question', e.target.value)}
                            rows={2}
                            placeholder="Enter question..."
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Options <span className="text-gray-400 font-normal">(click circle = correct)</span>
                        </label>
                        <div className="space-y-2">
                            {q.options.map((opt, oi) => (
                                <div key={oi} className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => updateOption(qi, oi, 'isCorrect', true)}
                                        className={`shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition ${opt.isCorrect ? 'border-green-500 bg-green-500 text-white' : 'border-gray-300 hover:border-green-400'}`}
                                    >
                                        {opt.isCorrect && <CheckSquare className="w-3 h-3" />}
                                    </button>
                                    <input
                                        type="text" value={opt.text}
                                        onChange={(e) => updateOption(qi, oi, 'text', e.target.value)}
                                        placeholder={`Option ${oi + 1}`}
                                        className={`flex-1 px-3 py-1.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 ${opt.isCorrect ? 'border-green-400 bg-green-50' : 'border-gray-300'}`}
                                    />
                                    {q.options.length > 2 && (
                                        <button type="button" onClick={() => removeOption(qi, oi)} className="text-gray-400 hover:text-red-500 p-1">
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                        {q.options.length < 6 && (
                            <button type="button" onClick={() => addOption(qi)} className="mt-2 text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1">
                                <Plus className="w-3 h-3" /> Add option
                            </button>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Explanation <span className="text-gray-400 font-normal">(shown after answering)</span>
                        </label>
                        <input
                            type="text" value={q.explanation}
                            onChange={(e) => updateQuestion(qi, 'explanation', e.target.value)}
                            placeholder="Why is this the correct answer? (optional)"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                    </div>
                </div>
            ))}

            <button
                type="button" onClick={addQuestion}
                className="w-full py-3 border-2 border-dashed border-primary-300 rounded-xl text-primary-600 hover:border-primary-500 hover:bg-primary-50 transition flex items-center justify-center gap-2 text-sm font-medium"
            >
                <Plus className="w-4 h-4" /> Add Question
            </button>
        </div>
    );
}

// ── Assignment Form ────────────────────────────────
function AssignmentForm({
    config,
    onChange,
}: {
    config: { instructions: string; maxScore: number; dueInDays: number; allowFileUpload: boolean; allowTextSubmission: boolean; };
    onChange: (c: typeof config) => void;
}) {
    const update = (field: string, value: any) => onChange({ ...config, [field]: value });

    return (
        <div className="space-y-5 p-5 bg-purple-50 border border-purple-200 rounded-xl">
            <div className="flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-purple-600" />
                <h3 className="font-semibold text-purple-900">Assignment Configuration</h3>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Instructions *</label>
                <textarea
                    value={config.instructions}
                    onChange={(e) => update('instructions', e.target.value)}
                    rows={5}
                    placeholder="Describe the assignment clearly..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none bg-white"
                />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Max Score</label>
                    <input
                        type="number" min={1} value={config.maxScore}
                        onChange={(e) => update('maxScore', Number(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Due in (days from enrollment)</label>
                    <input
                        type="number" min={1} value={config.dueInDays}
                        onChange={(e) => update('dueInDays', Number(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
                    />
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Allowed Submission Types</label>
                <div className="flex flex-col sm:flex-row gap-3">
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={config.allowTextSubmission}
                            onChange={(e) => update('allowTextSubmission', e.target.checked)}
                            className="w-4 h-4 text-purple-600 rounded" />
                        <span className="text-sm text-gray-700">Text submission</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={config.allowFileUpload}
                            onChange={(e) => update('allowFileUpload', e.target.checked)}
                            className="w-4 h-4 text-purple-600 rounded" />
                        <span className="text-sm text-gray-700">File upload (PDF, DOC, ZIP)</span>
                    </label>
                </div>
                {!config.allowTextSubmission && !config.allowFileUpload && (
                    <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> At least one must be enabled.
                    </p>
                )}
            </div>
        </div>
    );
}

// ── Main Page ──────────────────────────────────────
export default function LessonEditPage() {
    const params = useParams();
    const router = useRouter();
    const lessonId = params.id as string;

    // Video state
    const [videoUrl, setVideoUrl] = useState("");
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);

    // Quiz state
    const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
    const [passingScore, setPassingScore] = useState(70);

    // Assignment state
    const [assignmentConfig, setAssignmentConfig] = useState({
        instructions: '',
        maxScore: 100,
        dueInDays: 7,
        allowFileUpload: true,
        allowTextSubmission: true,
    });

    // RTK Query
    const { data: lessonData, isLoading } = useGetLessonQuery(lessonId);
    const { data: resourcesData } = useGetResourcesByLessonQuery(lessonId);
    const [updateLesson, { isLoading: updatingLesson }] = useUpdateLessonMutation();
    const [createResource] = useCreateResourceMutation();
    const [deleteResource, { isLoading: deletingResource }] = useDeleteResourceMutation();

    // Pre-fill all fields when lesson loads
    useEffect(() => {
        const lesson = lessonData?.data?.data || lessonData?.data;
        if (!lesson) return;

        if (lesson.videoUrl) setVideoUrl(lesson.videoUrl);

        if (lesson.type === 'quiz') {
            setPassingScore(lesson.passingScore ?? 70);
            if (lesson.quizQuestions?.length) {
                setQuizQuestions(lesson.quizQuestions.map((q: any) => ({
                    question: q.question || '',
                    options: (q.options || []).map((o: any) => ({
                        text: o.text || '',
                        isCorrect: o.isCorrect || false,
                    })),
                    explanation: q.explanation || '',
                })));
            } else {
                setQuizQuestions([emptyQuestion()]);
            }
        }

        if (lesson.type === 'assignment' && lesson.assignmentConfig) {
            setAssignmentConfig({
                instructions: lesson.assignmentConfig.instructions || '',
                maxScore: lesson.assignmentConfig.maxScore ?? 100,
                dueInDays: lesson.assignmentConfig.dueInDays ?? 7,
                allowFileUpload: lesson.assignmentConfig.allowFileUpload ?? true,
                allowTextSubmission: lesson.assignmentConfig.allowTextSubmission ?? true,
            });
        }
    }, [lessonData]);

    // ── Handlers ────────────────────────────────────

    const handleVideoUrlSave = async () => {
        if (!videoUrl.trim()) { showError("Please enter a video URL"); return; }
        try {
            await updateLesson({ id: lessonId, data: { videoUrl } }).unwrap();
            showSuccess('Video URL saved!');
        } catch (error: any) {
            showError(error?.data?.message || 'Failed to save video URL');
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 100 * 1024 * 1024) { showError("Max 100MB"); return; }

        const isVideo = file.type.startsWith('video/');
        setUploading(true);
        setUploadProgress(0);
        const progressInterval = setInterval(() => setUploadProgress(p => Math.min(p + 10, 85)), 300);
        const formData = new FormData();
        formData.append('file', file);
        const token = localStorage.getItem('token');

        try {
            if (isVideo) {
                const response = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/lessons/${lessonId}/upload-video`,
                    { method: 'POST', headers: token ? { Authorization: `Bearer ${token}` } : {}, body: formData }
                );
                clearInterval(progressInterval);
                setUploadProgress(100);
                if (!response.ok) {
                    const errData = await response.json().catch(() => ({}));
                    throw new Error(errData?.message || 'Video upload failed');
                }
                const result = await response.json();
                const rawUrl = result?.data?.url || result?.data?.data?.url || result?.url || '';
                if (rawUrl) { setVideoUrl(rawUrl); showSuccess('Video uploaded!'); }
            } else {
                const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/resources/upload`, {
                    method: 'POST', body: formData,
                });
                const uploadData = await response.json();
                clearInterval(progressInterval);
                setUploadProgress(100);
                if (!response.ok) throw new Error(uploadData.message || 'Upload failed');
                const fileData = uploadData.data || uploadData;
                await createResource({
                    lessonId, title: fileData.fileName || file.name,
                    type: 'document', url: fileData.url || '', fileSize: fileData.fileSize || file.size,
                }).unwrap();
                showSuccess('Resource uploaded!');
            }
        } catch (error: any) {
            showError(error?.message || 'Upload failed');
        } finally {
            setUploading(false);
            setUploadProgress(0);
        }
    };

    const handleSaveQuiz = async () => {
        for (let i = 0; i < quizQuestions.length; i++) {
            const q = quizQuestions[i];
            if (!q.question.trim()) { showError(`Question ${i + 1} is empty.`); return; }
            if (q.options.some(o => !o.text.trim())) { showError(`Question ${i + 1} has empty option(s).`); return; }
            if (!q.options.some(o => o.isCorrect)) { showError(`Question ${i + 1} needs a correct answer.`); return; }
        }
        try {
            await updateLesson({ id: lessonId, data: { quizQuestions, passingScore } }).unwrap();
            showSuccess('Quiz saved successfully!');
        } catch (error: any) {
            showError(error?.data?.message || 'Failed to save quiz');
        }
    };

    const handleSaveAssignment = async () => {
        if (!assignmentConfig.instructions.trim()) { showError('Instructions are required.'); return; }
        if (!assignmentConfig.allowTextSubmission && !assignmentConfig.allowFileUpload) {
            showError('Enable at least one submission type.'); return;
        }
        try {
            await updateLesson({ id: lessonId, data: { assignmentConfig } }).unwrap();
            showSuccess('Assignment saved successfully!');
        } catch (error: any) {
            showError(error?.data?.message || 'Failed to save assignment');
        }
    };

    const handleDeleteResource = async (resourceId: string) => {
        if (!confirm("Delete this resource?")) return;
        try {
            await deleteResource(resourceId).unwrap();
            showSuccess('Resource deleted!');
        } catch (error: any) {
            showError(error?.data?.message || 'Failed to delete resource');
        }
    };

    if (isLoading) {
        return (
            <ProtectedRoute allowedRoles={['admin', 'instructor']}>
                <LoadingSpinner />
            </ProtectedRoute>
        );
    }

    const lesson = lessonData?.data?.data || lessonData?.data;
    const resources = resourcesData?.data?.data || resourcesData?.data || [];
    const lessonType: string = lesson?.type || 'text';

    return (
        <ProtectedRoute allowedRoles={['admin', 'instructor']}>
            <div className="max-w-4xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <button onClick={() => router.back()} className="btn btn-secondary">
                        <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div>
                        <h1 className="text-3xl font-bold">Edit Lesson</h1>
                        <p className="text-gray-600 flex items-center gap-2">
                            {lesson?.title}
                            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full capitalize">
                                {lessonType}
                            </span>
                        </p>
                    </div>
                </div>

                {/* ── VIDEO LESSON ── */}
                {(lessonType === 'video') && (
                    <>
                        <div className="card space-y-4">
                            <div className="flex items-center gap-2 mb-2">
                                <Video className="w-5 h-5 text-primary-600" />
                                <h2 className="text-xl font-bold">Video URL</h2>
                            </div>
                            <input
                                type="url" value={videoUrl}
                                onChange={(e) => setVideoUrl(e.target.value)}
                                className="input"
                                placeholder="https://youtube.com/watch?v=... or https://vimeo.com/..."
                            />
                            <button onClick={handleVideoUrlSave} disabled={updatingLesson} className="btn btn-primary">
                                {updatingLesson ? "Saving..." : "Save Video URL"}
                            </button>
                            {lesson?.videoUrl && (
                                <div className="p-3 bg-green-50 rounded-lg">
                                    <p className="text-sm text-green-700">Current: {lesson.videoUrl}</p>
                                </div>
                            )}
                        </div>

                        <div className="card">
                            <div className="flex items-center gap-2 mb-4">
                                <Upload className="w-5 h-5 text-primary-600" />
                                <h2 className="text-xl font-bold">Upload File</h2>
                            </div>
                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                                <input type="file" id="file-upload" className="hidden"
                                    onChange={handleFileUpload} disabled={uploading}
                                    accept=".pdf,.doc,.docx,.ppt,.pptx,.mp4,.mov,.avi,.webm" />
                                <label htmlFor="file-upload" className="cursor-pointer block">
                                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                    <p className="text-lg font-medium mb-1">{uploading ? "Uploading..." : "Click to upload"}</p>
                                    <p className="text-sm text-gray-500">Video (MP4, WebM, MOV) → lesson video</p>
                                    <p className="text-sm text-gray-500">Documents (PDF, DOC, PPT) → resource attachment</p>
                                    <p className="text-xs text-gray-400 mt-1">Max 100MB</p>
                                </label>
                                {uploading && (
                                    <div className="mt-4">
                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                            <div className="bg-primary-600 h-2 rounded-full transition-all" style={{ width: `${uploadProgress}%` }} />
                                        </div>
                                        <p className="text-sm text-gray-600 mt-1">{uploadProgress}%</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                )}

                {/* ── TEXT LESSON ── */}
                {lessonType === 'text' && (
                    <div className="card space-y-4">
                        <div className="flex items-center gap-2 mb-2">
                            <FileText className="w-5 h-5 text-primary-600" />
                            <h2 className="text-xl font-bold">Lesson Content</h2>
                        </div>
                        <textarea
                            value={lesson?.content || ''}
                            onChange={async (e) => {
                                // Optimistic — save on blur instead
                            }}
                            onBlur={async (e) => {
                                try {
                                    await updateLesson({ id: lessonId, data: { content: e.target.value } }).unwrap();
                                    showSuccess('Content saved!');
                                } catch { showError('Failed to save content'); }
                            }}
                            rows={14}
                            placeholder="Write lesson content here (markdown supported)..."
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                            defaultValue={lesson?.content || ''}
                        />
                        <p className="text-xs text-gray-500">Content auto-saves when you click outside the text area.</p>
                    </div>
                )}

                {/* ── QUIZ LESSON ── */}
                {lessonType === 'quiz' && (
                    <div className="card space-y-5">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <HelpCircle className="w-5 h-5 text-amber-500" />
                                <h2 className="text-xl font-bold">Quiz Questions</h2>
                                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                                    {quizQuestions.length} question{quizQuestions.length !== 1 ? 's' : ''}
                                </span>
                            </div>
                            <button
                                onClick={handleSaveQuiz}
                                disabled={updatingLesson}
                                className="btn btn-primary flex items-center gap-2"
                            >
                                <Save className="w-4 h-4" />
                                {updatingLesson ? 'Saving...' : 'Save Quiz'}
                            </button>
                        </div>

                        {/* Quiz intro text */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Instructions shown to students
                            </label>
                            <textarea
                                defaultValue={lesson?.content || ''}
                                onBlur={async (e) => {
                                    try {
                                        await updateLesson({ id: lessonId, data: { content: e.target.value } }).unwrap();
                                    } catch { /* silent */ }
                                }}
                                rows={2}
                                placeholder="e.g. 'Answer all questions. You have unlimited attempts.'"
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                            />
                        </div>

                        <QuizBuilder
                            questions={quizQuestions}
                            passingScore={passingScore}
                            onChange={setQuizQuestions}
                            onPassingScoreChange={setPassingScore}
                        />
                    </div>
                )}

                {/* ── ASSIGNMENT LESSON ── */}
                {lessonType === 'assignment' && (
                    <div className="card space-y-5">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <ClipboardList className="w-5 h-5 text-purple-500" />
                                <h2 className="text-xl font-bold">Assignment</h2>
                            </div>
                            <button
                                onClick={handleSaveAssignment}
                                disabled={updatingLesson}
                                className="btn btn-primary flex items-center gap-2"
                            >
                                <Save className="w-4 h-4" />
                                {updatingLesson ? 'Saving...' : 'Save Assignment'}
                            </button>
                        </div>
                        <AssignmentForm config={assignmentConfig} onChange={setAssignmentConfig} />
                    </div>
                )}

                {/* ── RESOURCES (for all types) ── */}
                <div className="card">
                    <div className="flex items-center gap-2 mb-4">
                        <FileText className="w-5 h-5 text-primary-600" />
                        <h2 className="text-xl font-bold">Resource Attachments</h2>
                        <span className="text-xs text-gray-500">(PDFs, docs — visible to students)</span>
                    </div>

                    {/* Upload non-video files */}
                    {lessonType !== 'video' && (
                        <div className="mb-4">
                            <div className="border-2 border-dashed border-gray-200 rounded-lg p-5 text-center">
                                <input type="file" id="resource-upload" className="hidden"
                                    onChange={handleFileUpload} disabled={uploading}
                                    accept=".pdf,.doc,.docx,.ppt,.pptx,.zip" />
                                <label htmlFor="resource-upload" className="cursor-pointer block">
                                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                                    <p className="text-sm font-medium text-gray-700">Upload supporting file</p>
                                    <p className="text-xs text-gray-500 mt-1">PDF, DOC, PPT, ZIP — max 100MB</p>
                                </label>
                                {uploading && (
                                    <div className="mt-3">
                                        <div className="w-full bg-gray-200 rounded-full h-1.5">
                                            <div className="bg-primary-600 h-1.5 rounded-full transition-all" style={{ width: `${uploadProgress}%` }} />
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {resources.length === 0 ? (
                        <p className="text-gray-500 text-center py-6 text-sm">No resource files attached yet.</p>
                    ) : (
                        <div className="space-y-2">
                            {(Array.isArray(resources) ? resources : []).map((resource: any) => (
                                <div key={resource._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 bg-primary-100 rounded flex items-center justify-center">
                                            <FileText className="w-4 h-4 text-primary-600" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-sm">{resource.title}</p>
                                            <p className="text-xs text-gray-500 capitalize">
                                                {resource.type} · {resource.fileSize ? (resource.fileSize / 1024 / 1024).toFixed(2) + ' MB' : '—'}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <a
                                            href={resource.url?.startsWith('http') ? resource.url : `${process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '')}${resource.url}`}
                                            target="_blank" rel="noopener noreferrer"
                                            className="btn btn-secondary btn-sm"
                                        >
                                            <LinkIcon className="w-4 h-4" />
                                        </a>
                                        <button
                                            onClick={() => handleDeleteResource(resource._id)}
                                            disabled={deletingResource}
                                            className="btn bg-red-600 text-white btn-sm"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </ProtectedRoute>
    );
}
