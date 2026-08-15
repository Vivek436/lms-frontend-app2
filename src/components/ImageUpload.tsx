"use client";

import { useRef, useState } from "react";
import { Upload, X } from "lucide-react";
import { showError, showSuccess } from "@/lib/toast";

interface ImageUploadProps {
    value?: string;
    onChange?: (url: string) => void;
    onImageUpload?: (url: string) => void;
    currentImage?: string;
    placeholder?: string;
    className?: string;
    disabled?: boolean;
    children?: React.ReactNode;
}

export function ImageUpload({
    value,
    onChange,
    onImageUpload,
    currentImage,
    placeholder = "https://example.com/photo.jpg",
    className = "",
    disabled = false,
    children
}: ImageUploadProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [uploading, setUploading] = useState(false);

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith('image/')) {
            showError('Please select a valid image file');
            return;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            showError('Image size should be less than 5MB');
            return;
        }

        setUploading(true);

        try {
            const formData = new FormData();
            formData.append('image', file); // Changed from 'file' to 'image'


            // Get auth token from localStorage or auth context
            const token = localStorage.getItem('token');
            const headers: any = {};

            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }

            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/users/upload-profile-image`,
                {
                    method: 'POST',
                    body: formData,
                    headers
                }
            );


            if (!response.ok) {
                const errorData = await response.text();
                console.error('❌ Upload error:', errorData);
                throw new Error(`Upload failed: ${response.status}`);
            }

            const data = await response.json();

            // After fixing backend: controller returns { url } and interceptor wraps it to
            // { success, statusCode, data: { url } } — so data.data.url is the path.
            // Also handle older/fallback nesting just in case.
            const rawUrl: string =
                data?.data?.url ||   // interceptor + plain { url } controller (current)
                data?.data?.data?.url ||   // interceptor + nested { data: { url } } controller
                data?.url ||   // no interceptor
                '';

            if (!rawUrl) {
                console.error('❌ Could not find URL in response:', JSON.stringify(data));
                throw new Error('Server did not return an image URL');
            }

            // Static files are served at /uploads/ WITHOUT the /api/v1 prefix,
            // so strip that prefix from NEXT_PUBLIC_API_URL to get the base server URL.
            const baseServerUrl = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/api\/v1\/?$/, '');

            if (!rawUrl) {
                console.error('❌ Could not find URL in response:', JSON.stringify(data));
                throw new Error('Server did not return an image URL');
            }

            const imageUrl = rawUrl.startsWith('http')
                ? rawUrl
                : `${baseServerUrl}${rawUrl}`;

            // Support both patterns
            if (onChange) {
                onChange(imageUrl);
            }
            if (onImageUpload) {
                onImageUpload(imageUrl);
            }

            showSuccess('Image uploaded successfully!');
        } catch (error) {
            console.error('❌ Error uploading image:', error);
            showError('Failed to upload image. Please try again.');
        } finally {
            setUploading(false);
        }
    };

    const handleRemoveImage = () => {
        if (onChange) {
            onChange("");
        }
        if (onImageUpload) {
            onImageUpload("");
        }
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (onChange) {
            onChange(e.target.value);
        }
        if (onImageUpload) {
            onImageUpload(e.target.value);
        }
    };

    // Get current image value
    const currentImageValue = value || currentImage || "";

    // If children are provided, render as a clickable element
    if (children) {
        return (
            <div>
                <div
                    onClick={() => fileInputRef.current?.click()}
                    className="cursor-pointer"
                >
                    {children}
                </div>
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    disabled={disabled}
                />
            </div>
        );
    }

    return (
        <div className="space-y-2">
            <div className="relative">
                <input
                    type="url"
                    value={currentImageValue}
                    onChange={handleUrlChange}
                    className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent pr-20 ${className}`}
                    placeholder={placeholder}
                    disabled={disabled}
                />
                <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center gap-1">
                    {currentImageValue && (
                        <button
                            type="button"
                            onClick={handleRemoveImage}
                            className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50"
                            title="Remove image"
                            disabled={disabled}
                        >
                            <X className="w-3 h-3" />
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading || disabled}
                        className="text-blue-500 hover:text-blue-700 p-1 rounded hover:bg-blue-50 disabled:opacity-50 flex items-center justify-center min-w-[20px] min-h-[20px]"
                        title="Upload image"
                    >
                        {uploading ? (
                            <div className="w-3 h-3 flex items-center justify-center">
                                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-500"></div>
                            </div>
                        ) : (
                            <Upload className="w-3 h-3" />
                        )}
                    </button>
                </div>
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    disabled={disabled}
                />
            </div>
            {currentImageValue && (
                <div className="mt-2">
                    <img
                        src={currentImageValue}
                        alt="Preview"
                        className="w-20 h-20 object-cover rounded-full border-2 border-gray-200"
                        onError={(e) => {
                            e.currentTarget.style.display = 'none';
                        }}
                    />
                </div>
            )}
        </div>
    );
}