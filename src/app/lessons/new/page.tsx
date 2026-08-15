'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useGetSectionsQuery, useCreateLessonMutation } from '@/store/api';
import { useAuth } from '@/contexts/AuthContext';
import { Section } from '@/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { ArrowLeft, Plus, Trash2, CheckSquare, Square, HelpCircle, ClipboardList, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { showError, showSuccess } from '@/lib/toast';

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

// ── Quiz Builder ───────────────────────────────────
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

    const removeQuestion = (qi: number) =>
        onChange(questions.filter((_, i) => i !== qi));

    const updateQuestion = (qi: number, field: keyof QuizQuestion, value: any) => {
        const updated = questions.map((q, i) => i === qi ? { ...q, [field]: value } : q);
        onChange(updated);
    };

    const updateOption = (qi: number, oi: number, field: keyof QuizOption, value: any) => {
        const updated = questions.map((q, i) => {
            if (i !== qi) return q;
            const opts = q.options.map((o, j) => {
                if (field === 'isCorrect') {
                    // Only one correct answer allowed
                    return { ...o, isCorrect: j === oi };
                }
                return j === oi ? { ...o, [field]: value } : o;
            });
            return { ...q, options: opts };
        });
        onChange(updated);
    };

    const addOption = (qi: number) => {
        if (questions[qi].options.length >= 6) return;
        const updated = questions.map((q, i) =>
            i === qi ? { ...q, options: [...q.options, { text: '', isCorrect: false }] } : q
        );
        onChange(updated);
    };

    const removeOption = (qi: number, oi: number) => {
        if (questions[qi].options.length <= 2) return;
        const updated = questions.map((q, i) =>
            i === qi ? { ...q, options: q.options.filter((_, j) => j !== oi) } : q
        );
        onChange(updated);
    };

    return (
        <div className="space-y-6">
            {/* Passing score */}
            <div className="flex items-center gap-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <HelpCircle className="w-5 h-5 text-amber-600 shrink-0" />
                <div className="flex-1">
                    <label className="block text-sm font-medium text-amber-900 mb-1">
                        Passing Score (%)
                    </label>
                    <input
                        type="number"
                        min={0}
                        max={100}
                        value={passingScore}
                        onChange={(e) => onPassingScoreChange(Number(e.target.value))}
                        className="w-24 px-3 py-1.5 border border-amber-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                    />
                    <p className="text-xs text-amber-700 mt-1">
                        Students must score at least {passingScore}% to pass this quiz.
                    </p>
                </div>
            </div>

            {/* Questions */}
            {questions.length === 0 && (
                <div className="text-center py-8 bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg">
                    <HelpCircle className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-500 text-sm">No questions yet. Add your first question below.</p>
                </div>
            )}

            {questions.map((q, qi) => (
                <div key={qi} className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm space-y-4">
                    <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-semibold text-primary-600 bg-primary-50 px-2 py-1 rounded">
                            Q{qi + 1}
                        </span>
                        <button
                            type="button"
                            onClick={() => removeQuestion(qi)}
                            className="text-red-400 hover:text-red-600 p-1"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Question text */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Question *
                        </label>
                        <textarea
                            value={q.question}
                            onChange={(e) => updateQuestion(qi, 'question', e.target.value)}
                            rows={2}
                            placeholder="Enter your question here..."
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                        />
                    </div>

                    {/* Options */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Answer Options <span className="text-gray-400 font-normal">(click circle to mark correct)</span>
                        </label>
                        <div className="space-y-2">
                            {q.options.map((opt, oi) => (
                                <div key={oi} className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => updateOption(qi, oi, 'isCorrect', true)}
                                        className={`shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition ${opt.isCorrect
                                            ? 'border-green-500 bg-green-500 text-white'
                                            : 'border-gray-300 hover:border-green-400'
                                            }`}
                                    >
                                        {opt.isCorrect && <CheckSquare className="w-3 h-3" />}
                                    </button>
                                    <input
                                        type="text"
                                        value={opt.text}
                                        onChange={(e) => updateOption(qi, oi, 'text', e.target.value)}
                                        placeholder={`Option ${oi + 1}`}
                                        className={`flex-1 px-3 py-1.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 ${opt.isCorrect ? 'border-green-400 bg-green-50' : 'border-gray-300'}`}
                                    />
                                    {q.options.length > 2 && (
                                        <button
                                            type="button"
                                            onClick={() => removeOption(qi, oi)}
                                            className="text-gray-400 hover:text-red-500 p-1"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                        {q.options.length < 6 && (
                            <button
                                type="button"
                                onClick={() => addOption(qi)}
                                className="mt-2 text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1"
                            >
                                <Plus className="w-3 h-3" /> Add option
                            </button>
                        )}
                    </div>

                    {/* Explanation */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Explanation <span className="text-gray-400 font-normal">(shown after answering)</span>
                        </label>
                        <input
                            type="text"
                            value={q.explanation}
                            onChange={(e) => updateQuestion(qi, 'explanation', e.target.value)}
                            placeholder="Explain why this answer is correct (optional)..."
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                    </div>
                </div>
            ))}

            <button
                type="button"
                onClick={addQuestion}
                className="w-full py-3 border-2 border-dashed border-primary-300 rounded-xl text-primary-600 hover:border-primary-500 hover:bg-primary-50 transition flex items-center justify-center gap-2 text-sm font-medium"
            >
                <Plus className="w-4 h-4" />
                Add Question
            </button>
        </div>
    );
}

// ── Assignment Form ────────────────────────────────
function AssignmentForm({
    config,
    onChange,
}: {
    config: {
        instructions: string;
        maxScore: number;
        dueInDays: number;
        allowFileUpload: boolean;
        allowTextSubmission: boolean;
    };
    onChange: (c: typeof config) => void;
}) {
    const update = (field: string, value: any) =>
        onChange({ ...config, [field]: value });

    return (
        <div className="space-y-5 p-5 bg-purple-50 border border-purple-200 rounded-xl">
            <div className="flex items-center gap-2 mb-2">
                <ClipboardList className="w-5 h-5 text-purple-600" />
                <h3 className="font-semibold text-purple-900">Assignment Configuration</h3>
            </div>

            {/* Instructions */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Instructions *
                </label>
                <textarea
                    value={config.instructions}
                    onChange={(e) => update('instructions', e.target.value)}
                    rows={5}
                    placeholder="Describe the assignment clearly. Include requirements, format, examples..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none bg-white"
                />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Max Score */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Max Score
                    </label>
                    <input
                        type="number"
                        min={1}
                        value={config.maxScore}
                        onChange={(e) => update('maxScore', Number(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
                    />
                </div>

                {/* Due in days */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Due in (days from enrollment)
                    </label>
                    <input
                        type="number"
                        min={1}
                        value={config.dueInDays}
                        onChange={(e) => update('dueInDays', Number(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
                    />
                </div>
            </div>

            {/* Submission types */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Allowed Submission Types
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={config.allowTextSubmission}
                            onChange={(e) => update('allowTextSubmission', e.target.checked)}
                            className="w-4 h-4 text-purple-600 rounded"
                        />
                        <span className="text-sm text-gray-700">Text submission</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={config.allowFileUpload}
                            onChange={(e) => update('allowFileUpload', e.target.checked)}
                            className="w-4 h-4 text-purple-600 rounded"
                        />
                        <span className="text-sm text-gray-700">File upload (PDF, DOC, ZIP)</span>
                    </label>
                </div>
                {!config.allowTextSubmission && !config.allowFileUpload && (
                    <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        At least one submission type must be allowed.
                    </p>
                )}
            </div>
        </div>
    );
}

// ── Main page ──────────────────────────────────────
export default function NewLessonPage() {
    const router = useRouter();
    const { user } = useAuth();
    const isInstructor = user?.role === 'instructor';

    const { data: sectionsData } = useGetSectionsQuery(
        isInstructor ? { instructorId: user?._id } : {}
    );
    const [createLesson, { isLoading }] = useCreateLessonMutation();
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);

    const [formData, setFormData] = useState({
        section: '',
        title: '',
        description: '',
        content: '',
        type: 'text' as 'video' | 'text' | 'quiz' | 'assignment',
        duration: 30,
        order: 1,
        videoUrl: '',
        isPublished: false,
    });

    const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([emptyQuestion()]);
    const [passingScore, setPassingScore] = useState(70);
    const [assignmentConfig, setAssignmentConfig] = useState({
        instructions: '',
        maxScore: 100,
        dueInDays: 7,
        allowFileUpload: true,
        allowTextSubmission: true,
    });

    const sections = useMemo(() => {
        const data = sectionsData?.data?.data || sectionsData?.data || [];
        return Array.isArray(data) ? data : [];
    }, [sectionsData]);

    const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const validTypes = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'];
        if (!validTypes.includes(file.type)) {
            showError('Please upload a valid video file (MP4, WebM, OGG, MOV)');
            return;
        }
        if (file.size > 100 * 1024 * 1024) {
            showError(`Video must be less than 100MB`);
            return;
        }
        setFormData(prev => ({ ...prev, videoUrl: '', _videoFile: file } as any));
        showSuccess(`"${file.name}" selected. Will be uploaded when you save.`);
    };

    const validateQuiz = () => {
        for (let i = 0; i < quizQuestions.length; i++) {
            const q = quizQuestions[i];
            if (!q.question.trim()) {
                showError(`Question ${i + 1} is empty.`);
                return false;
            }
            if (q.options.some(o => !o.text.trim())) {
                showError(`Question ${i + 1} has empty option(s).`);
                return false;
            }
            if (!q.options.some(o => o.isCorrect)) {
                showError(`Question ${i + 1} needs a correct answer marked.`);
                return false;
            }
        }
        return true;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.section) { showError('Please select a section.'); return; }

        if (formData.type === 'quiz') {
            if (quizQuestions.length === 0) {
                showError('Add at least one quiz question.');
                return;
            }
            if (!validateQuiz()) return;
        }

        if (formData.type === 'assignment') {
            if (!assignmentConfig.instructions.trim()) {
                showError('Assignment instructions are required.');
                return;
            }
            if (!assignmentConfig.allowTextSubmission && !assignmentConfig.allowFileUpload) {
                showError('Enable at least one submission type.');
                return;
            }
        }

        try {
            setUploading(true);
            setUploadProgress(0);

            const payload: any = {
                sectionId: formData.section,
                title: formData.title,
                description: formData.description,
                content: formData.content,
                type: formData.type,
                videoDuration: formData.duration,
                order: formData.order,
                videoUrl: formData.videoUrl || undefined,
            };

            if (formData.type === 'quiz') {
                payload.quizQuestions = quizQuestions;
                payload.passingScore = passingScore;
            }

            if (formData.type === 'assignment') {
                payload.assignmentConfig = assignmentConfig;
            }

            const created = await createLesson(payload).unwrap();
            const lessonId: string = created?.data?._id || created?._id;

            // Upload video if selected
            const videoFile = (formData as any)._videoFile as File | undefined;
            if (videoFile && lessonId) {
                setUploadProgress(20);
                const uploadFormData = new FormData();
                uploadFormData.append('file', videoFile);
                const token = localStorage.getItem('token');
                const response = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/lessons/${lessonId}/upload-video`,
                    {
                        method: 'POST',
                        headers: token ? { Authorization: `Bearer ${token}` } : {},
                        body: uploadFormData,
                    }
                );
                setUploadProgress(90);
                if (!response.ok) {
                    const errText = await response.text();
                    showError(`Lesson created but video upload failed: ${errText}`);
                } else {
                    setUploadProgress(100);
                    showSuccess('Lesson created and video uploaded!');
                }
            } else {
                showSuccess('Lesson created successfully!');
            }

            router.push('/lessons');
        } catch (error: any) {
            showError(error?.data?.message || 'Failed to create lesson');
        } finally {
            setUploading(false);
            setUploadProgress(0);
        }
    };

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/lessons">
                    <Button variant="ghost" size="sm">
                        <ArrowLeft className="w-4 h-4" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-3xl font-bold">Create New Lesson</h1>
                    <p className="text-gray-600 mt-1">Add a new lesson to a section</p>
                </div>
            </div>

            <Card>
                <form onSubmit={handleSubmit} className="space-y-5 p-6">
                    {/* Section */}
                    <Select
                        label="Section"
                        required
                        value={formData.section}
                        onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                        options={[
                            { value: '', label: 'Select a section' },
                            ...sections.map((s: Section) => ({ value: s._id, label: s.title }))
                        ]}
                    />

                    {/* Title */}
                    <Input
                        label="Lesson Title"
                        required
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        placeholder="e.g. Introduction to Variables"
                    />

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Description
                        </label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                            rows={2}
                            placeholder="Brief description of what students will learn..."
                        />
                    </div>

                    {/* Type */}
                    <Select
                        label="Lesson Type"
                        required
                        value={formData.type}
                        onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                        options={[
                            { value: 'text', label: ' Text Content' },
                            { value: 'video', label: ' Video' },
                            { value: 'quiz', label: ' Quiz' },
                            { value: 'assignment', label: ' Assignment' },
                        ]}
                    />

                    {/* ── VIDEO ── */}
                    {formData.type === 'video' && (
                        <div className="space-y-4">
                            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 bg-gray-50">
                                <h3 className="text-base font-semibold mb-4 text-gray-900">Upload Video</h3>

                                <div className="mb-5">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        📁 Option 1: Upload from Computer
                                    </label>
                                    <input
                                        type="file"
                                        accept="video/mp4,video/webm,video/ogg,video/quicktime"
                                        onChange={handleVideoUpload}
                                        disabled={uploading}
                                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 disabled:opacity-50"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">MP4, WebM, OGG, MOV — max 100MB</p>
                                </div>

                                <div className="relative my-4">
                                    <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-300"></div></div>
                                    <div className="relative flex justify-center text-sm"><span className="px-2 bg-gray-50 text-gray-500">OR</span></div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        🔗 Option 2: YouTube / Vimeo URL
                                    </label>
                                    <Input
                                        type="text"
                                        value={formData.videoUrl}
                                        onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                                        placeholder="https://youtube.com/watch?v=..."
                                        disabled={uploading}
                                    />
                                </div>
                            </div>

                            {(formData as any)._videoFile && (
                                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm">
                                    <p className="font-medium text-blue-900">📁 {(formData as any)._videoFile.name}</p>
                                    <p className="text-blue-600 text-xs mt-0.5">Will upload when you save.</p>
                                </div>
                            )}
                            {uploading && uploadProgress > 0 && (
                                <div>
                                    <div className="flex justify-between text-xs text-gray-600 mb-1">
                                        <span>Uploading...</span><span>{uploadProgress}%</span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                        <div className="bg-primary-600 h-2 rounded-full transition-all" style={{ width: `${uploadProgress}%` }} />
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* ── TEXT ── */}
                    {formData.type === 'text' && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Lesson Content <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                required
                                value={formData.content}
                                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                                rows={10}
                                placeholder="Write lesson content here (markdown supported)..."
                            />
                        </div>
                    )}

                    {/* ── QUIZ ── */}
                    {formData.type === 'quiz' && (
                        <div>
                            <div className="flex items-center gap-2 mb-4">
                                <HelpCircle className="w-5 h-5 text-amber-500" />
                                <h3 className="font-semibold text-gray-900">Quiz Questions</h3>
                                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                                    {quizQuestions.length} question{quizQuestions.length !== 1 ? 's' : ''}
                                </span>
                            </div>
                            {/* Instructor-facing description */}
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Quiz Overview / Instructions for students
                                </label>
                                <textarea
                                    value={formData.content}
                                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                                    rows={2}
                                    placeholder="e.g. 'Answer all questions. You have unlimited attempts.'"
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

                    {/* ── ASSIGNMENT ── */}
                    {formData.type === 'assignment' && (
                        <div>
                            <div className="flex items-center gap-2 mb-4">
                                <ClipboardList className="w-5 h-5 text-purple-500" />
                                <h3 className="font-semibold text-gray-900">Assignment Details</h3>
                            </div>
                            <AssignmentForm
                                config={assignmentConfig}
                                onChange={setAssignmentConfig}
                            />
                        </div>
                    )}

                    {/* Duration + Order */}
                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            label="Duration (minutes)"
                            type="number"
                            required
                            min={1}
                            value={formData.duration}
                            onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                        />
                        <Input
                            label="Order"
                            type="number"
                            required
                            min={1}
                            value={formData.order}
                            onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) })}
                        />
                    </div>

                    {/* Publish */}
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input
                            type="checkbox"
                            id="isPublished"
                            checked={formData.isPublished}
                            onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                            className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                        />
                        <span className="text-sm font-medium text-gray-700">Publish immediately</span>
                    </label>

                    {/* Buttons */}
                    <div className="flex gap-3 pt-2">
                        <Button type="submit" isLoading={isLoading || uploading} className="flex-1">
                            {uploading ? `Saving... ${uploadProgress > 0 ? uploadProgress + '%' : ''}` : 'Create Lesson'}
                        </Button>
                        <Link href="/lessons" className="flex-1">
                            <Button type="button" variant="secondary" className="w-full">Cancel</Button>
                        </Link>
                    </div>
                </form>
            </Card>
        </div>
    );
}
