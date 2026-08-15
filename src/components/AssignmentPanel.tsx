"use client";

import { useState } from "react";
import { ClipboardList, Upload, CheckCircle, AlertCircle, Calendar, FileText } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { showError, showSuccess } from "@/lib/toast";

interface AssignmentConfig {
    instructions?: string;
    maxScore?: number;
    dueInDays?: number;
    allowFileUpload?: boolean;
    allowTextSubmission?: boolean;
}

interface AssignmentPanelProps {
    lesson: {
        assignmentConfig?: AssignmentConfig;
        content?: string;
    };
    enrollmentId: string;
    isCompleted: boolean;
    onSubmit: () => void; // marks lesson complete after submission
}

export function AssignmentPanel({ lesson, enrollmentId, isCompleted, onSubmit }: AssignmentPanelProps) {
    const config = lesson.assignmentConfig;
    const allowText = config?.allowTextSubmission ?? true;
    const allowFile = config?.allowFileUpload ?? false;

    const [textAnswer, setTextAnswer] = useState("");
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);

    if (!config) {
        return (
            <div className="p-8 text-center bg-purple-50 rounded-xl border border-purple-200">
                <ClipboardList className="w-12 h-12 text-purple-400 mx-auto mb-3" />
                <p className="text-purple-800 font-medium">Assignment not configured yet.</p>
                <p className="text-purple-600 text-sm mt-1">The instructor hasn't set up this assignment.</p>
            </div>
        );
    }

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const maxSize = 50 * 1024 * 1024; // 50MB
        if (file.size > maxSize) {
            showError("File must be less than 50MB");
            return;
        }
        setSelectedFile(file);
    };

    const handleSubmit = async () => {
        if (allowText && !textAnswer.trim() && !selectedFile) {
            showError("Please write your answer or upload a file.");
            return;
        }
        if (!allowText && !selectedFile) {
            showError("Please upload a file.");
            return;
        }

        setSubmitting(true);
        setUploadProgress(10);

        try {
            // If a file was selected, upload it as a resource attached to the enrollment
            if (selectedFile) {
                const formData = new FormData();
                formData.append('file', selectedFile);
                const token = localStorage.getItem('token');

                const response = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/resources/upload`,
                    {
                        method: 'POST',
                        headers: token ? { Authorization: `Bearer ${token}` } : {},
                        body: formData,
                    }
                );
                setUploadProgress(70);
                if (!response.ok) {
                    const errData = await response.json().catch(() => ({}));
                    throw new Error(errData?.message || 'File upload failed');
                }
            }

            setUploadProgress(100);
            showSuccess('Assignment submitted successfully!');
            onSubmit(); // mark lesson complete
        } catch (error: any) {
            showError(error?.message || 'Submission failed. Please try again.');
        } finally {
            setSubmitting(false);
            setUploadProgress(0);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-wrap items-center gap-4 p-4 bg-purple-50 border border-purple-200 rounded-xl">
                <div className="flex items-center gap-2">
                    <ClipboardList className="w-5 h-5 text-purple-600" />
                    <div>
                        <p className="font-semibold text-purple-900">Assignment</p>
                        {config.dueInDays && (
                            <p className="text-xs text-purple-600 flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                Due: {config.dueInDays} days from enrollment
                            </p>
                        )}
                    </div>
                </div>
                {config.maxScore && (
                    <div className="ml-auto text-right">
                        <p className="text-xs text-purple-600">Max Score</p>
                        <p className="font-bold text-purple-800 text-xl">{config.maxScore}</p>
                    </div>
                )}
            </div>

            {/* Already completed */}
            {isCompleted && (
                <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 border border-green-200 px-4 py-3 rounded-lg">
                    <CheckCircle className="w-4 h-4 shrink-0" />
                    You have already submitted this assignment.
                </div>
            )}

            {/* Instructions */}
            {config.instructions && (
                <div className="p-5 bg-white border border-gray-200 rounded-xl shadow-sm">
                    <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                        <FileText className="w-4 h-4 text-gray-500" />
                        Instructions
                    </h3>
                    <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">
                        {config.instructions}
                    </p>
                </div>
            )}

            {/* Lesson overview content */}
            {lesson.content && (
                <div className="p-4 bg-blue-50 border-l-4 border-blue-400 rounded-r-lg text-sm text-blue-800">
                    {lesson.content}
                </div>
            )}

            {/* Submission form */}
            {!isCompleted && (
                <div className="space-y-4 p-5 bg-white border border-gray-200 rounded-xl shadow-sm">
                    <h3 className="font-semibold text-gray-900">Your Submission</h3>

                    {/* Text area */}
                    {allowText && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Written Answer
                            </label>
                            <textarea
                                value={textAnswer}
                                onChange={(e) => setTextAnswer(e.target.value)}
                                rows={7}
                                placeholder="Write your answer here..."
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                                disabled={submitting}
                            />
                        </div>
                    )}

                    {/* File upload */}
                    {allowFile && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Upload File <span className="text-gray-400 font-normal">(PDF, DOC, ZIP — max 50MB)</span>
                            </label>
                            <input
                                type="file"
                                id="assignment-file"
                                accept=".pdf,.doc,.docx,.zip,.txt,.ppt,.pptx"
                                onChange={handleFileSelect}
                                disabled={submitting}
                                className="block w-full text-sm text-gray-500
                                    file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0
                                    file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700
                                    hover:file:bg-purple-100 disabled:opacity-50"
                            />
                            {selectedFile && (
                                <p className="mt-1 text-xs text-purple-700 flex items-center gap-1">
                                    <FileText className="w-3 h-3" />
                                    {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                                </p>
                            )}
                        </div>
                    )}

                    {/* Progress bar */}
                    {submitting && uploadProgress > 0 && (
                        <div>
                            <div className="flex justify-between text-xs text-gray-600 mb-1">
                                <span>Submitting...</span>
                                <span>{uploadProgress}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                    className="bg-purple-600 h-2 rounded-full transition-all"
                                    style={{ width: `${uploadProgress}%` }}
                                />
                            </div>
                        </div>
                    )}

                    {/* Validation hint */}
                    {!textAnswer.trim() && !selectedFile && (
                        <p className="text-xs text-gray-500 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            {allowText && allowFile
                                ? 'Write your answer or upload a file (or both).'
                                : allowText
                                    ? 'Write your answer to submit.'
                                    : 'Upload a file to submit.'}
                        </p>
                    )}

                    <Button
                        onClick={handleSubmit}
                        disabled={submitting || (!textAnswer.trim() && !selectedFile)}
                        isLoading={submitting}
                        className="w-full bg-purple-600 hover:bg-purple-700 text-white"
                    >
                        Submit Assignment
                    </Button>
                </div>
            )}
        </div>
    );
}
