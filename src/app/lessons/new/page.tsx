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
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { showError, showSuccess } from '@/lib/toast';

export default function NewLessonPage() {
    const router = useRouter();
    const { user } = useAuth();
    const isInstructor = user?.role === 'instructor';

    // Instructors only see sections for their own courses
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

    const sections = useMemo(() => {
        // Sections returns plain array (not paginated), wrapped as { data: [...] }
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

        const maxSize = 100 * 1024 * 1024;
        if (file.size > maxSize) {
            showError(`Video file size must be less than 100MB. Your file is ${(file.size / 1024 / 1024).toFixed(2)}MB`);
            return;
        }

        // Store the file object; it will be uploaded after the lesson is created
        setFormData(prev => ({ ...prev, videoUrl: '', _videoFile: file } as any));
        showSuccess(`"${file.name}" selected. It will be uploaded when you save the lesson.`);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            setUploading(true);
            setUploadProgress(0);

            const payload = {
                sectionId: formData.section,
                title: formData.title,
                description: formData.description,
                content: formData.content,
                type: formData.type,
                videoDuration: formData.duration,
                order: formData.order,
                videoUrl: formData.videoUrl || undefined,
            };

            // Step 1: Create the lesson
            const created = await createLesson(payload).unwrap();
            const lessonId: string = created?.data?._id || created?._id;

            // Step 2: If a local video file was selected, upload it now using the new lesson ID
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
                    // Lesson was created but video upload failed — still navigate, show warning
                    showError(`Lesson created but video upload failed: ${errText}`);
                } else {
                    setUploadProgress(100);
                    showSuccess('Lesson created and video uploaded!');
                }
            }

            router.push('/lessons');
        } catch (error: any) {
            console.error('Error creating lesson:', error);
            showError(error?.data?.message || 'Failed to create lesson');
        } finally {
            setUploading(false);
            setUploadProgress(0);
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6">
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
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Select
                        label="Section"
                        required
                        value={formData.section}
                        onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                        options={[
                            { value: '', label: 'Select a section' },
                            ...sections.map(s => ({ value: s._id, label: s.title }))
                        ]}
                    />

                    <Input
                        label="Lesson Title"
                        required
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        placeholder="Introduction to Variables"
                    />

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Description
                        </label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                            rows={3}
                            placeholder="Brief description..."
                        />
                    </div>

                    <Select
                        label="Lesson Type"
                        required
                        value={formData.type}
                        onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                        options={[
                            { value: 'text', label: 'Text Content' },
                            { value: 'video', label: 'Video' },
                            { value: 'quiz', label: 'Quiz' },
                            { value: 'assignment', label: 'Assignment' },
                        ]}
                    />

                    {formData.type === 'video' && (
                        <div className="space-y-4">
                            {/* Video Upload Options */}
                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 bg-gray-50">
                                <h3 className="text-lg font-semibold mb-4 text-gray-900">Upload Video</h3>

                                {/* Option 1: Upload from Computer */}
                                <div className="mb-6">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        📁 Option 1: Upload from Computer (Recommended)
                                    </label>
                                    <input
                                        type="file"
                                        accept="video/mp4,video/webm,video/ogg,video/quicktime"
                                        onChange={handleVideoUpload}
                                        disabled={uploading}
                                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 disabled:opacity-50"
                                    />
                                    <p className="text-xs text-gray-500 mt-2">
                                        Supported formats: MP4, WebM, OGG, MOV (Max 100MB)
                                    </p>
                                    {uploading && (
                                        <div className="mt-3">
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="text-sm text-gray-600">Uploading...</span>
                                                <span className="text-sm font-medium text-primary-600">{uploadProgress}%</span>
                                            </div>
                                            <div className="w-full bg-gray-200 rounded-full h-2">
                                                <div
                                                    className="bg-primary-600 h-2 rounded-full transition-all"
                                                    style={{ width: `${uploadProgress}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Divider */}
                                <div className="relative my-6">
                                    <div className="absolute inset-0 flex items-center">
                                        <div className="w-full border-t border-gray-300"></div>
                                    </div>
                                    <div className="relative flex justify-center text-sm">
                                        <span className="px-2 bg-gray-50 text-gray-500">OR</span>
                                    </div>
                                </div>

                                {/* Option 2: YouTube/Vimeo URL */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        🔗 Option 2: YouTube or Vimeo URL
                                    </label>
                                    <Input
                                        type="text"
                                        value={formData.videoUrl}
                                        onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                                        placeholder="https://youtube.com/watch?v=... or https://vimeo.com/..."
                                        disabled={uploading}
                                    />
                                    <p className="text-xs text-gray-500 mt-2">
                                        Paste YouTube or Vimeo video URL here
                                    </p>
                                </div>
                            </div>

                            {/* Selected file or URL indicator */}
                            {(formData as any)._videoFile && (
                                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                    <p className="text-sm font-medium text-blue-900 mb-1">📁 Video file selected</p>
                                    <p className="text-xs text-blue-700 break-all">{(formData as any)._videoFile.name}</p>
                                    <p className="text-xs text-blue-500 mt-1">Will be uploaded when you save the lesson.</p>
                                </div>
                            )}
                            {formData.videoUrl && !(formData as any)._videoFile && (
                                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                                    <p className="text-sm font-medium text-green-900 mb-1">✅ Video Ready</p>
                                    <p className="text-xs text-green-700 break-all">{formData.videoUrl}</p>
                                </div>
                            )}
                            {formData.videoUrl && !(formData as any)._videoFile && (
                                <div className="mt-3">
                                    <p className="text-sm font-medium text-gray-700 mb-2">Preview:</p>
                                    <div className="aspect-video bg-gray-100 rounded border overflow-hidden">
                                        {(() => {
                                            const url = formData.videoUrl;
                                            // YouTube
                                            if (url.includes('youtube.com') || url.includes('youtu.be')) {
                                                const videoId = url.includes('youtu.be')
                                                    ? url.split('youtu.be/')[1]?.split('?')[0]
                                                    : new URLSearchParams(url.split('?')[1]).get('v');
                                                if (videoId) {
                                                    return (
                                                        <iframe
                                                            className="w-full h-full"
                                                            src={`https://www.youtube.com/embed/${videoId}`}
                                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                            allowFullScreen
                                                        />
                                                    );
                                                }
                                            }
                                            // Vimeo
                                            if (url.includes('vimeo.com')) {
                                                const videoId = url.split('vimeo.com/')[1]?.split('?')[0];
                                                if (videoId) {
                                                    return (
                                                        <iframe
                                                            className="w-full h-full"
                                                            src={`https://player.vimeo.com/video/${videoId}`}
                                                            allow="autoplay; fullscreen; picture-in-picture"
                                                            allowFullScreen
                                                        />
                                                    );
                                                }
                                            }
                                            // Direct video link
                                            if (url.match(/\.(mp4|webm|ogg)$/i)) {
                                                return (
                                                    <video className="w-full h-full" controls>
                                                        <source src={url} />
                                                        Your browser does not support the video tag.
                                                    </video>
                                                );
                                            }
                                            return (
                                                <div className="flex items-center justify-center h-full">
                                                    <p className="text-sm text-gray-500">Video will be embedded here</p>
                                                </div>
                                            );
                                        })()}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Content
                        </label>
                        <textarea
                            required
                            value={formData.content}
                            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                            rows={8}
                            placeholder="Lesson content in markdown format..."
                        />
                    </div>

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

                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            id="isPublished"
                            checked={formData.isPublished}
                            onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                            className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                        />
                        <label htmlFor="isPublished" className="text-sm font-medium text-gray-700">
                            Publish immediately
                        </label>
                    </div>

                    <div className="flex gap-3 pt-4">
                        <Button type="submit" isLoading={isLoading || uploading} className="flex-1">
                            {uploading ? `Saving... ${uploadProgress > 0 ? uploadProgress + '%' : ''}` : 'Create Lesson'}
                        </Button>
                        <Link href="/lessons" className="flex-1">
                            <Button type="button" variant="secondary" className="w-full">
                                Cancel
                            </Button>
                        </Link>
                    </div>
                </form>
            </Card>
        </div>
    );
}
