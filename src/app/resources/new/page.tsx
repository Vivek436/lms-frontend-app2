'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useGetLessonsQuery, useCreateResourceMutation } from '@/store/api';
import { Lesson } from '@/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { ArrowLeft, Upload } from 'lucide-react';
import Link from 'next/link';
import { showError, showSuccess } from '@/lib/toast';

export default function NewResourcePage() {
    const router = useRouter();
    const { data: lessonsData } = useGetLessonsQuery({});
    const [createResource, { isLoading }] = useCreateResourceMutation();
    const [file, setFile] = useState<File | null>(null);
    const [formData, setFormData] = useState({
        lesson: '',
        title: '',
        description: '',
        type: 'pdf' as 'pdf' | 'video' | 'document' | 'link' | 'other',
        externalUrl: '',
    });

    const lessons = useMemo(() => {
        const data = lessonsData?.data?.data || [];
        return Array.isArray(data) ? data : [];
    }, [lessonsData]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.lesson) {
            showError('Please select a lesson');
            return;
        }

        if (!formData.title.trim()) {
            showError('Please enter a resource title');
            return;
        }

        if (formData.type === 'link') {
            if (!formData.externalUrl.trim()) {
                showError('Please enter a valid URL');
                return;
            }
            try {
                new URL(formData.externalUrl);
            } catch {
                showError('Please enter a valid URL (e.g., https://example.com)');
                return;
            }
        } else {
            if (!file) {
                showError('Please select a file to upload');
                return;
            }
        }

        try {
            let url = '';
            let fileSize = 0;
            let fileName = '';

            if (formData.type !== 'link' && file) {
                // Note: Implement file upload in RTK Query if needed
                // For now, this is a placeholder
                // const uploadResponse = await uploadFile(uploadData).unwrap();
                // url = uploadResponse.url;
                // fileSize = uploadResponse.fileSize;
                // fileName = uploadResponse.fileName;
            } else if (formData.type === 'link') {
                url = formData.externalUrl;
            }

            const resourceData = {
                lessonId: formData.lesson,
                title: formData.title,
                description: formData.description,
                type: formData.type,
                url,
                ...(fileSize && { fileSize }),
                ...(fileName && { fileName }),
            };

            await createResource(resourceData).unwrap();
            showSuccess('Resource created successfully!');
            router.push('/resources');
        } catch (error: any) {
            console.error('Error creating resource:', error);
            showError(error?.data?.message || 'Failed to create resource');
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-4 sm:space-y-6">
            <div className="flex items-center gap-3 sm:gap-4">
                <Link href="/resources">
                    <Button variant="ghost" size="sm" className="p-2 sm:px-4 sm:py-2">
                        <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold">Add New Resource</h1>
                    <p className="text-xs sm:text-sm text-gray-600 mt-1">Upload learning materials</p>
                </div>
            </div>

            <Card>
                <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
                    <Select
                        label="Lesson"
                        required
                        value={formData.lesson}
                        onChange={(e) => setFormData({ ...formData, lesson: e.target.value })}
                        options={[
                            { value: '', label: 'Select a lesson' },
                            ...lessons.map(l => ({ value: l._id, label: l.title }))
                        ]}
                    />

                    <Input
                        label="Resource Title"
                        required
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        placeholder="Course Syllabus PDF"
                    />

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Description
                        </label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className="w-full px-3 py-2 sm:px-4 sm:py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm sm:text-base"
                            rows={3}
                            placeholder="Brief description..."
                        />
                    </div>

                    <Select
                        label="Resource Type"
                        required
                        value={formData.type}
                        onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                        options={[
                            { value: 'pdf', label: 'PDF Document' },
                            { value: 'video', label: 'Video' },
                            { value: 'document', label: 'Document' },
                            { value: 'link', label: 'External Link' },
                            { value: 'other', label: 'Other' },
                        ]}
                    />

                    {formData.type === 'link' ? (
                        <Input
                            label="External URL"
                            type="url"
                            required
                            value={formData.externalUrl}
                            onChange={(e) => setFormData({ ...formData, externalUrl: e.target.value })}
                            placeholder="https://example.com/resource"
                        />
                    ) : (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Upload File {formData.type !== 'video' && <span className="text-red-500">*</span>}
                            </label>
                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 sm:p-6 text-center hover:border-primary-400 transition-colors">
                                <Upload className="w-6 h-6 sm:w-8 sm:h-8 mx-auto text-gray-400 mb-2" />
                                <input
                                    type="file"
                                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                                    className="hidden"
                                    id="file-upload"
                                />
                                <label htmlFor="file-upload" className="cursor-pointer">
                                    <span className="text-primary-600 hover:underline text-sm sm:text-base">
                                        Choose a file
                                    </span>
                                    <span className="text-gray-600 text-sm sm:text-base"> or drag and drop</span>
                                </label>
                                {file && (
                                    <p className="mt-2 text-xs sm:text-sm text-gray-600 truncate px-4">
                                        Selected: {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                                    </p>
                                )}
                            </div>
                        </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-3 pt-4">
                        <Button type="submit" isLoading={isLoading} className="flex-1">
                            {isLoading ? 'Creating...' : 'Create Resource'}
                        </Button>
                        <Link href="/resources" className="flex-1">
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
