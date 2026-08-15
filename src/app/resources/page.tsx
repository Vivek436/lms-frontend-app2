'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useGetResourcesQuery, useGetLessonsQuery, useDeleteResourceMutation } from '@/store/api';
import { Resource, Lesson } from '@/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Plus, Download, Trash2, FileText, Video, Link as LinkIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { ConfirmModal } from '@/components/ui/ConfirmModal';

export default function ResourcesPage() {
    const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; resourceId: string | null }>({
        isOpen: false,
        resourceId: null,
    });

    // RTK Query hooks
    const { data: resourcesData, isLoading: loading } = useGetResourcesQuery({});
    const { data: lessonsData } = useGetLessonsQuery({});
    const [deleteResource, { isLoading: deleting }] = useDeleteResourceMutation();

    // Extract data
    const resources = useMemo(() => {
        const data = resourcesData?.data?.data?.data || resourcesData?.data?.data || resourcesData?.data || [];
        return Array.isArray(data) ? data : [];
    }, [resourcesData]);

    const lessons = useMemo(() => {
        const lessonsArray = lessonsData?.data?.data?.data || lessonsData?.data?.data || lessonsData?.data || [];
        if (Array.isArray(lessonsArray)) {
            return lessonsArray.reduce((acc: any, lesson: Lesson) => {
                acc[lesson._id] = lesson;
                return acc;
            }, {});
        }
        return {};
    }, [lessonsData]);

    const handleDelete = async (id: string) => {
        setDeleteModal({ isOpen: true, resourceId: id });
    };

    const confirmDelete = async () => {
        if (!deleteModal.resourceId) return;

        try {
            await deleteResource(deleteModal.resourceId).unwrap();
            toast.success('Resource deleted successfully!');
            setDeleteModal({ isOpen: false, resourceId: null });
        } catch (error) {
            console.error('Error deleting resource:', error);
            toast.error('Failed to delete resource');
        }
    };

    const handleDownload = async (resource: Resource) => {
        try {

            // If it's an external URL, open in new tab
            if (resource.type === 'link' && resource.url) {
                window.open(resource.url, '_blank');
                toast.success('Opening link...');
                return;
            }

            // For files, use backend download endpoint
            if (resource.url) {
                const downloadUrl = `${process.env.NEXT_PUBLIC_API_URL}/resources/${resource._id}/download`;

                // Create a temporary link and trigger download
                const link = document.createElement('a');
                link.href = downloadUrl;
                link.download = resource.title || 'download';
                document.body.appendChild(link);
                link.click();

                // Clean up after a short delay
                setTimeout(() => {
                    document.body.removeChild(link);
                }, 100);

                toast.success('Download started!');
            } else {
                console.error('No URL found in resource');
                toast.error('No download URL available');
            }
        } catch (error: any) {
            console.error('❌ Error downloading resource:', error);
            console.error('Error message:', error.message);
            toast.error(`Failed to download: ${error.message}`);
        }
    };

    const getResourceIcon = (type: string) => {
        switch (type) {
            case 'video': return <Video className="w-5 h-5" />;
            case 'link': return <LinkIcon className="w-5 h-5" />;
            default: return <FileText className="w-5 h-5" />;
        }
    };

    const getResourceBadge = (type: string) => {
        const variants: any = {
            pdf: 'danger',
            video: 'info',
            document: 'warning',
            link: 'success',
            other: 'default',
        };
        return variants[type] || 'default';
    };

    if (loading) {
        return <div className="text-center py-12">Loading resources...</div>;
    }

    return (
        <div className="space-y-4 sm:space-y-6 px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold">Learning Resources</h1>
                    <p className="text-gray-600 mt-1 text-sm sm:text-base">Manage course materials and downloads</p>
                </div>
                <Link href="/resources/new">
                    <Button className="w-full sm:w-auto">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Resource
                    </Button>
                </Link>
            </div>

            <div className="grid gap-3 sm:gap-4">
                {resources.length === 0 ? (
                    <Card>
                        <div className="text-center py-8 sm:py-12">
                            <FileText className="w-10 h-10 sm:w-12 sm:h-12 mx-auto text-gray-400 mb-4" />
                            <p className="text-gray-600 text-sm sm:text-base">No resources found</p>
                        </div>
                    </Card>
                ) : (
                    resources.map((resource) => {
                        // Handle lessonId - it can be a string or populated object
                        let lessonId: string | undefined;
                        let lessonTitle: string | undefined;

                        if (typeof resource.lessonId === 'string') {
                            lessonId = resource.lessonId;
                            if (lessonId) {
                                lessonTitle = lessons[lessonId]?.title;
                            }
                        } else if (resource.lessonId && typeof resource.lessonId === 'object') {
                            // lessonId is populated
                            lessonId = (resource.lessonId as any)._id;
                            lessonTitle = (resource.lessonId as any).title;
                        }

                        return (
                            <Card key={resource._id}>
                                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                                    <div className="flex gap-3 sm:gap-4 flex-1 min-w-0">
                                        <div className="text-gray-400 flex-shrink-0">
                                            {getResourceIcon(resource.type)}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-2">
                                                <h3 className="text-base sm:text-lg font-bold truncate">{resource.title}</h3>
                                                <Badge variant={getResourceBadge(resource.type)} className="self-start">
                                                    {resource.type.toUpperCase()}
                                                </Badge>
                                            </div>
                                            {resource.description && (
                                                <p className="text-gray-600 mb-2 text-sm sm:text-base line-clamp-2">{resource.description}</p>
                                            )}
                                            <div className="space-y-1">
                                                {lessonTitle && (
                                                    <p className="text-xs sm:text-sm text-gray-500 truncate">Lesson: {lessonTitle}</p>
                                                )}
                                                {!lessonTitle && lessonId && (
                                                    <p className="text-xs sm:text-sm text-gray-400 truncate">Lesson ID: {lessonId}</p>
                                                )}
                                                {resource.fileSize && (
                                                    <p className="text-xs sm:text-sm text-gray-500">
                                                        Size: {(resource.fileSize / 1024 / 1024).toFixed(2)} MB
                                                    </p>
                                                )}
                                                {resource.url && (
                                                    <p className="text-xs text-gray-400 truncate">URL: {resource.url}</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 sm:flex-shrink-0 self-end sm:self-start">
                                        {resource.url && (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleDownload(resource)}
                                                title={resource.type === 'link' ? 'Open Link' : 'Download'}
                                                className="flex-1 sm:flex-none"
                                            >
                                                {resource.type === 'link' ? (
                                                    <LinkIcon className="w-4 h-4" />
                                                ) : (
                                                    <Download className="w-4 h-4" />
                                                )}
                                                <span className="ml-2 sm:hidden">{resource.type === 'link' ? 'Open' : 'Download'}</span>
                                            </Button>
                                        )}
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => handleDelete(resource._id)}
                                            className="flex-1 sm:flex-none"
                                        >
                                            <Trash2 className="w-4 h-4 text-red-600" />
                                            <span className="ml-2 sm:hidden text-red-600">Delete</span>
                                        </Button>
                                    </div>
                                </div>
                            </Card>
                        );
                    })
                )}
            </div>

            {/* Delete Confirmation Modal */}
            <ConfirmModal
                isOpen={deleteModal.isOpen}
                onClose={() => setDeleteModal({ isOpen: false, resourceId: null })}
                onConfirm={confirmDelete}
                title="Delete Resource"
                message="Are you sure you want to delete this resource? This action cannot be undone and the file will be permanently removed."
                confirmText="Delete Resource"
                cancelText="Cancel"
                isLoading={deleting}
                variant="danger"
            />
        </div>
    );
}
