"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Upload, FileText, Trash2, Video, Link as LinkIcon } from "lucide-react";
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

export default function LessonEditPage() {
    const params = useParams();
    const router = useRouter();
    const lessonId = params.id as string;

    const [videoUrl, setVideoUrl] = useState("");
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);

    // RTK Query hooks
    const { data: lessonData, isLoading } = useGetLessonQuery(lessonId);
    const { data: resourcesData } = useGetResourcesByLessonQuery(lessonId);
    const [updateLesson, { isLoading: updatingLesson }] = useUpdateLessonMutation();
    const [createResource, { isLoading: creatingResource }] = useCreateResourceMutation();
    const [deleteResource, { isLoading: deletingResource }] = useDeleteResourceMutation();

    // Set video URL when lesson loads
    useEffect(() => {
        if (lessonData?.data?.videoUrl) {
            setVideoUrl(lessonData.data.videoUrl);
        }
    }, [lessonData]);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 100 * 1024 * 1024) {
            showError("File size must be less than 100MB");
            return;
        }

        const isVideo = file.type.startsWith('video/');

        try {
            setUploading(true);
            setUploadProgress(0);

            const progressInterval = setInterval(() => {
                setUploadProgress((prev) => Math.min(prev + 10, 85));
            }, 300);

            const formData = new FormData();
            formData.append('file', file);

            const token = localStorage.getItem('token');

            if (isVideo) {
                // Upload video directly to the lesson — sets lesson.videoUrl
                const response = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/lessons/${lessonId}/upload-video`,
                    {
                        method: 'POST',
                        headers: token ? { Authorization: `Bearer ${token}` } : {},
                        body: formData,
                    }
                );

                clearInterval(progressInterval);
                setUploadProgress(100);

                if (!response.ok) {
                    const errData = await response.json().catch(() => ({}));
                    throw new Error(errData?.message || 'Video upload failed');
                }

                const result = await response.json();
                // ResponseInterceptor: { data: { url, lesson } }
                const rawUrl: string =
                    result?.data?.url ||
                    result?.data?.data?.url ||
                    result?.url ||
                    '';
                // Update the displayed URL so the "Current video" section refreshes
                if (rawUrl) {
                    setVideoUrl(rawUrl);
                    showSuccess('Video uploaded and saved to lesson!');
                }
            } else {
                // Non-video files → upload as a resource attachment
                const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/resources/upload`, {
                    method: 'POST',
                    body: formData,
                });

                const uploadData = await response.json();
                clearInterval(progressInterval);
                setUploadProgress(100);

                if (!response.ok) {
                    throw new Error(uploadData.message || 'Upload failed');
                }

                const fileData = uploadData.data || uploadData;

                await createResource({
                    lessonId,
                    title: fileData.fileName || file.name,
                    type: 'document',
                    url: fileData.url || '',
                    fileSize: fileData.fileSize || file.size,
                }).unwrap();

                showSuccess('Resource uploaded successfully!');
            }

            setUploading(false);
            setUploadProgress(0);
        } catch (error: any) {
            console.error('Upload error:', error);
            showError(error?.message || 'Upload failed');
            setUploading(false);
            setUploadProgress(0);
        }
    };

    const handleVideoUrlSave = async () => {
        if (!videoUrl.trim()) {
            showError("Please enter a video URL");
            return;
        }

        try {
            await updateLesson({
                id: lessonId,
                data: { videoUrl },
            }).unwrap();
            showSuccess('Video URL saved successfully!');
        } catch (error: any) {
            console.error('Error updating lesson:', error);
            showError(error?.data?.message || 'Failed to save video URL');
        }
    };

    const handleDeleteResource = async (resourceId: string) => {
        if (!confirm("Delete this resource?")) return;

        try {
            await deleteResource(resourceId).unwrap();
            showSuccess('Resource deleted successfully!');
        } catch (error: any) {
            console.error('Error deleting resource:', error);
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

    const lesson = lessonData?.data;
    const resources = resourcesData?.data?.data || resourcesData?.data || [];

    return (
        <ProtectedRoute allowedRoles={['admin', 'instructor']}>
            <div className="max-w-4xl mx-auto space-y-6">
                <div className="flex items-center gap-4">
                    <button onClick={() => router.back()} className="btn btn-secondary">
                        <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div>
                        <h1 className="text-3xl font-bold">Edit Lesson</h1>
                        <p className="text-gray-600">{lesson?.title}</p>
                    </div>
                </div>

                {/* Video URL Section */}
                <div className="card">
                    <div className="flex items-center gap-2 mb-4">
                        <Video className="w-5 h-5 text-primary-600" />
                        <h2 className="text-xl font-bold">Video URL</h2>
                    </div>
                    <div className="space-y-3">
                        <input
                            type="url"
                            value={videoUrl}
                            onChange={(e) => setVideoUrl(e.target.value)}
                            className="input"
                            placeholder="https://youtube.com/watch?v=... or https://vimeo.com/..."
                        />
                        <button
                            onClick={handleVideoUrlSave}
                            disabled={updatingLesson}
                            className="btn btn-primary"
                        >
                            {updatingLesson ? "Saving..." : "Save Video URL"}
                        </button>
                        {lesson?.videoUrl && (
                            <div className="mt-4 p-4 bg-green-50 rounded-lg">
                                <p className="text-sm text-green-700">Current video: {lesson.videoUrl}</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* File Upload Section */}
                <div className="card">
                    <div className="flex items-center gap-2 mb-4">
                        <Upload className="w-5 h-5 text-primary-600" />
                        <h2 className="text-xl font-bold">Upload File</h2>
                    </div>

                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                        <input
                            type="file"
                            id="file-upload"
                            className="hidden"
                            onChange={handleFileUpload}
                            disabled={uploading}
                            accept=".pdf,.doc,.docx,.ppt,.pptx,.mp4,.mov,.avi,.webm"
                        />
                        <label htmlFor="file-upload" className="cursor-pointer">
                            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                            <p className="text-lg font-medium mb-2">
                                {uploading ? "Uploading..." : "Click to upload or drag and drop"}
                            </p>
                            <p className="text-sm text-gray-500">
                                Video (MP4, WebM, MOV) → saved as lesson video
                            </p>
                            <p className="text-sm text-gray-500">
                                Documents (PDF, DOC, PPT) → saved as resource attachment
                            </p>
                            <p className="text-sm text-gray-400">(Max 100MB)</p>
                        </label>

                        {uploading && (
                            <div className="mt-4">
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div
                                        className="bg-primary-600 h-2 rounded-full transition-all"
                                        style={{ width: `${uploadProgress}%` }}
                                    />
                                </div>
                                <p className="text-sm text-gray-600 mt-2">{uploadProgress}%</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Resources List */}
                <div className="card">
                    <div className="flex items-center gap-2 mb-4">
                        <FileText className="w-5 h-5 text-primary-600" />
                        <h2 className="text-xl font-bold">Uploaded Resources</h2>
                    </div>

                    {resources.length === 0 ? (
                        <p className="text-gray-500 text-center py-8">No resources uploaded yet</p>
                    ) : (
                        <div className="space-y-2">
                            {resources.map((resource: any) => (
                                <div
                                    key={resource._id}
                                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-primary-100 rounded flex items-center justify-center">
                                            {resource.type === "video" ? (
                                                <Video className="w-5 h-5 text-primary-600" />
                                            ) : (
                                                <FileText className="w-5 h-5 text-primary-600" />
                                            )}
                                        </div>
                                        <div>
                                            <p className="font-medium">{resource.title}</p>
                                            <p className="text-sm text-gray-500 capitalize">
                                                {resource.type} • {(resource.fileSize / 1024 / 1024).toFixed(2)} MB
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <a
                                            href={
                                                resource.url
                                                    ? `${process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '')}${resource.url}`
                                                    : '#'
                                            }
                                            target="_blank"
                                            rel="noopener noreferrer"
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
