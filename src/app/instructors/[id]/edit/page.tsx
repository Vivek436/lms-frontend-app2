"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useGetInstructorQuery, useUpdateInstructorMutation } from "@/store/api";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { ImageUpload } from "@/components/ImageUpload";
import { ArrowLeft, Save, Upload } from "lucide-react";
import Link from "next/link";
import { showError, showSuccess } from "@/lib/toast";

export default function EditInstructorPage() {
    const params = useParams();
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const { data: instructorData, isLoading: loading } = useGetInstructorQuery(params.id as string);
    const [updateInstructor, { isLoading: updating }] = useUpdateInstructorMutation();

    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        bio: "",
        qualification: "",
        specialization: "",
        profileImage: "",
    });

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [uploadingImage, setUploadingImage] = useState(false);

    // Load instructor data when available
    useEffect(() => {
        if (instructorData?.data) {
            const instructor = instructorData.data.data || instructorData.data;
            setFormData({
                firstName: instructor.firstName || "",
                lastName: instructor.lastName || "",
                email: instructor.email || "",
                phone: instructor.phone || "",
                bio: instructor.bio || "",
                qualification: instructor.qualification || "",
                specialization: instructor.specialization || "",
                profileImage: instructor.profileImage || "",
            });
        }
    }, [instructorData]);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
    ) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        // Clear error when user starts typing
        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: "" }));
        }
    };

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

        setUploadingImage(true);

        try {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('upload_preset', 'lms_uploads'); // You'll need to set this in Cloudinary

            const response = await fetch(
                `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
                {
                    method: 'POST',
                    body: formData,
                }
            );

            if (!response.ok) {
                throw new Error('Upload failed');
            }

            const data = await response.json();

            setFormData(prev => ({ ...prev, profileImage: data.secure_url }));
            showSuccess('Image uploaded successfully!');
        } catch (error) {
            console.error('Error uploading image:', error);
            showError('Failed to upload image. Please try again.');
        } finally {
            setUploadingImage(false);
        }
    };

    const handleRemoveImage = () => {
        setFormData(prev => ({ ...prev, profileImage: "" }));
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const validate = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.firstName.trim()) newErrors.firstName = "First name is required";
        if (!formData.lastName.trim()) newErrors.lastName = "Last name is required";

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!formData.email.trim()) {
            newErrors.email = "Email is required";
        } else if (!emailRegex.test(formData.email)) {
            newErrors.email = "Invalid email format";
        }

        // Phone validation (optional but if provided should be valid)
        if (formData.phone && !/^[\d\s\+\-\(\)]+$/.test(formData.phone)) {
            newErrors.phone = "Invalid phone format";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validate()) return;

        try {
            // Remove empty optional fields
            const payload = Object.fromEntries(
                Object.entries(formData).filter(([_, value]) => value !== "")
            );

            await updateInstructor({ id: params.id as string, data: payload }).unwrap();
            showSuccess('Instructor updated successfully!');
            router.push(`/instructors/${params.id}`);
        } catch (error: any) {
            console.error('Error updating instructor:', error);
            showError(error?.data?.message || 'Failed to update instructor');
        }
    };

    if (loading) {
        return <div className="text-center py-12">Loading instructor details...</div>;
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Link href={`/instructors/${params.id}`} className="btn btn-secondary">
                    <ArrowLeft className="w-4 h-4" />
                </Link>
                <h1 className="text-3xl font-bold">Edit Instructor</h1>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="card space-y-6">
                {/* Personal Information */}
                <div className="space-y-4">
                    <h2 className="text-xl font-semibold border-b pb-2">Personal Information</h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">
                                First Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="firstName"
                                value={formData.firstName}
                                onChange={handleChange}
                                className={`input ${errors.firstName ? "border-red-500" : ""}`}
                                placeholder="e.g., Rahul"
                            />
                            {errors.firstName && (
                                <p className="text-red-500 text-sm mt-1">{errors.firstName}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1">
                                Last Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="lastName"
                                value={formData.lastName}
                                onChange={handleChange}
                                className={`input ${errors.lastName ? "border-red-500" : ""}`}
                                placeholder="e.g., Sharma"
                            />
                            {errors.lastName && (
                                <p className="text-red-500 text-sm mt-1">{errors.lastName}</p>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">
                                Email <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className={`input ${errors.email ? "border-red-500" : ""}`}
                                placeholder="rahul@example.com"
                            />
                            {errors.email && (
                                <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1">
                                Phone
                            </label>
                            <input
                                type="tel"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                className={`input ${errors.phone ? "border-red-500" : ""}`}
                                placeholder="+91 9876543210"
                            />
                            {errors.phone && (
                                <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Professional Information */}
                <div className="space-y-4">
                    <h2 className="text-xl font-semibold border-b pb-2">Professional Information</h2>

                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Bio
                        </label>
                        <textarea
                            name="bio"
                            value={formData.bio}
                            onChange={handleChange}
                            rows={4}
                            className="input"
                            placeholder="Tell us about the instructor..."
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Qualification
                        </label>
                        <input
                            type="text"
                            name="qualification"
                            value={formData.qualification}
                            onChange={handleChange}
                            className="input"
                            placeholder="e.g., M.Tech"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Specialization
                        </label>
                        <input
                            type="text"
                            name="specialization"
                            value={formData.specialization}
                            onChange={handleChange}
                            className="input"
                            placeholder="e.g., Web Development, ReactJS"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Profile Image URL
                        </label>
                        <ImageUpload
                            value={formData.profileImage}
                            onChange={(url) => setFormData(prev => ({ ...prev, profileImage: url }))}
                            placeholder="https://example.com/photo.jpg"
                            disabled={updating}
                        />
                    </div>
                </div>

                {/* Submit Buttons */}
                <div className="flex gap-4 pt-4 border-t">
                    <button
                        type="submit"
                        disabled={updating || uploadingImage}
                        className="btn btn-primary flex items-center gap-2"
                    >
                        {updating ? (
                            <>
                                <LoadingSpinner />
                                Saving Changes...
                            </>
                        ) : (
                            <>
                                <Save className="w-4 h-4" />
                                Save Changes
                            </>
                        )}
                    </button>
                    <Link href={`/instructors/${params.id}`} className="btn btn-secondary">
                        Cancel
                    </Link>
                </div>
            </form>
        </div>
    );
}