"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useGetInstructorsQuery, useCreateCourseMutation } from "@/store/api";
import { useAuth } from "@/contexts/AuthContext";
import { CourseLevel } from "@/types";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import {
    ArrowLeft,
    Save,
    X,
    CheckCircle,
    AlertCircle,
    Eye,
    Globe,
    Lock,
    BookOpen,
    Clock,
    DollarSign,
    Users,
    Languages,
    GraduationCap
} from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";

export default function NewCoursePage() {
    const router = useRouter();
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin';
    const isInstructor = user?.role === 'instructor';

    const [currentStep, setCurrentStep] = useState(1);
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        level: CourseLevel.BEGINNER,
        category: "",
        price: "",
        durationHours: "",
        totalLessons: "",
        language: "Hindi",
        prerequisites: "",
        instructorId: "",  // will be auto-set for instructors
        isPublished: false,
        thumbnail: "",
    });

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [touched, setTouched] = useState<Record<string, boolean>>({});

    // Auto-set instructorId when instructor is logged in
    useEffect(() => {
        if (isInstructor && user?._id) {
            setFormData(prev => ({ ...prev, instructorId: user._id }));
        }
    }, [isInstructor, user?._id]);

    // Only fetch instructors list if admin (instructor doesn't need it)
    const { data: instructorsData, isLoading: loadingInstructors, error: instructorsError } = useGetInstructorsQuery(
        { limit: 100 },
        { skip: !isAdmin }
    );
    const [createCourse, { isLoading: creating }] = useCreateCourseMutation();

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

    const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name } = e.target;
        setTouched((prev) => ({ ...prev, [name]: true }));
    };

    const validateStep = (step: number) => {
        const newErrors: Record<string, string> = {};

        if (step === 1) {
            if (!formData.title.trim()) newErrors.title = "Course title is required";
            else if (formData.title.length < 5) newErrors.title = "Title must be at least 5 characters";
            else if (formData.title.length > 100) newErrors.title = "Title must be less than 100 characters";

            if (!formData.description.trim()) newErrors.description = "Description is required";
            else if (formData.description.length < 20) newErrors.description = "Description must be at least 20 characters";

            if (!formData.category.trim()) newErrors.category = "Category is required";
        }

        if (step === 2) {
            const price = parseFloat(formData.price);
            if (!formData.price || isNaN(price) || price < 0) {
                newErrors.price = "Valid price is required";
            } else if (price < 0) newErrors.price = "Price cannot be negative";
            else if (price > 100000) newErrors.price = "Price cannot exceed ₹100,000";

            const duration = parseInt(formData.durationHours);
            if (!formData.durationHours || isNaN(duration) || duration <= 0) {
                newErrors.durationHours = "Valid duration is required";
            } else if (duration > 500) newErrors.durationHours = "Duration cannot exceed 500 hours";

            const lessons = parseInt(formData.totalLessons);
            if (!formData.totalLessons || isNaN(lessons) || lessons <= 0) {
                newErrors.totalLessons = "Valid lesson count is required";
            } else if (lessons > 500) newErrors.totalLessons = "Lesson count cannot exceed 500";
        }

        if (step === 3) {
            // For instructors, their ID is auto-used — no validation needed
            // For admins, they must select an instructor
            if (!isInstructor && !formData.instructorId) {
                newErrors.instructorId = "Please select an instructor";
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleNext = () => {
        if (validateStep(currentStep)) {
            setCurrentStep((prev) => prev + 1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const handlePrevious = () => {
        setCurrentStep((prev) => prev - 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const validate = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.title.trim()) newErrors.title = "Title is required";
        if (!formData.description.trim()) newErrors.description = "Description is required";
        if (!formData.category.trim()) newErrors.category = "Category is required";
        // For admins, instructor must be selected; instructors use their own ID
        if (!isInstructor && !formData.instructorId) newErrors.instructorId = "Instructor is required";

        const price = parseFloat(formData.price);
        if (!formData.price || isNaN(price) || price < 0) {
            newErrors.price = "Valid price is required";
        }

        const duration = parseInt(formData.durationHours);
        if (!formData.durationHours || isNaN(duration) || duration <= 0) {
            newErrors.durationHours = "Valid duration is required";
        }

        const lessons = parseInt(formData.totalLessons);
        if (!formData.totalLessons || isNaN(lessons) || lessons <= 0) {
            newErrors.totalLessons = "Valid lesson count is required";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validate()) return;

        const payload = {
            title: formData.title,
            description: formData.description,
            level: formData.level,
            category: formData.category,
            price: parseFloat(formData.price),
            durationHours: parseInt(formData.durationHours),
            totalLessons: parseInt(formData.totalLessons),
            language: formData.language,
            prerequisites: formData.prerequisites || undefined,
            // For instructors, always use their own ID regardless of form state
            instructorId: isInstructor ? user?._id : formData.instructorId,
            thumbnail: formData.thumbnail || undefined,
            status: formData.isPublished ? 'published' : 'draft',
        };

        try {
            await createCourse(payload).unwrap();
            toast.success('Course created successfully!');
            router.push("/courses");
        } catch (error: any) {
            const message = error.data?.message || "Failed to create course";
            toast.error(message);
        }
    };

    if (isAdmin && loadingInstructors) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
                <div className="text-center">
                    <LoadingSpinner />
                    <p className="mt-4 text-gray-600">Loading instructors...</p>
                </div>
            </div>
        );
    }

    if (isAdmin && instructorsError) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
                <div className="text-center">
                    <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">Failed to Load Instructors</h3>
                    <p className="text-gray-600 mb-4">Unable to fetch instructor list</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    const steps = [
        { number: 1, title: "Basic Info", icon: BookOpen },
        { number: 2, title: "Course Details", icon: Clock },
        { number: 3, title: "Instructor & More", icon: Users },
        { number: 4, title: "Review", icon: CheckCircle },
    ];

    const isStepValid = (step: number) => {
        if (step === 1) return formData.title && formData.description && formData.category;
        if (step === 2) return formData.price && formData.durationHours && formData.totalLessons;
        if (step === 3) return isInstructor ? true : !!formData.instructorId;
        return true;
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
                <div className="max-w-5xl mx-auto">
                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex items-center gap-3 mb-4">
                            <Link
                                href="/courses"
                                className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
                            >
                                <ArrowLeft className="w-5 h-5 text-gray-600" />
                            </Link>
                            <div>
                                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
                                    Create New Course
                                </h1>
                                <p className="text-gray-500 mt-1">Share your knowledge with the world</p>
                            </div>
                        </div>

                        {/* Progress Steps */}
                        <div className="mt-6">
                            <div className="flex items-center justify-between">
                                {steps.map((step, index) => (
                                    <div key={step.number} className="flex-1 relative">
                                        <div className="flex flex-col items-center">
                                            <button
                                                onClick={() => currentStep > step.number && setCurrentStep(step.number)}
                                                disabled={currentStep < step.number}
                                                className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300
                                                    ${currentStep >= step.number
                                                        ? 'bg-primary-600 text-white shadow-lg'
                                                        : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                                    }
                                                    ${isStepValid(step.number) && currentStep > step.number
                                                        ? 'ring-2 ring-primary-300 ring-offset-2'
                                                        : ''
                                                    }
                                                `}
                                            >
                                                {currentStep > step.number ? <CheckCircle className="w-5 h-5" /> : step.number}
                                            </button>
                                            <span className="text-xs font-medium mt-2 text-gray-600 hidden sm:block">{step.title}</span>
                                        </div>
                                        {index < steps.length - 1 && (
                                            <div className={`absolute top-5 left-1/2 w-full h-0.5 -translate-y-1/2 transition-all duration-300
                                                ${currentStep > step.number ? 'bg-primary-600' : 'bg-gray-200'}
                                            `} />
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit}>
                        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                            {/* Step 1: Basic Information */}
                            {currentStep === 1 && (
                                <div className="p-6 sm:p-8 space-y-6">
                                    <div className="flex items-center gap-2 pb-4 border-b border-gray-200">
                                        <BookOpen className="w-5 h-5 text-primary-600" />
                                        <h2 className="text-xl font-bold text-gray-800">Basic Information</h2>
                                    </div>

                                    <div className="space-y-5">
                                        {/* Course Title */}
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                Course Title <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                name="title"
                                                value={formData.title}
                                                onChange={handleChange}
                                                onBlur={handleBlur}
                                                className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-200 transition-all
                                                    ${errors.title && touched.title
                                                        ? 'border-red-500 focus:ring-red-200'
                                                        : 'border-gray-200 focus:border-primary-400'
                                                    }
                                                `}
                                                placeholder="e.g., Complete React Development Course 2024"
                                            />
                                            {errors.title && touched.title && (
                                                <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                                                    <AlertCircle className="w-3 h-3" />
                                                    {errors.title}
                                                </p>
                                            )}
                                            <p className="text-xs text-gray-500 mt-1">5-100 characters. Make it engaging and descriptive.</p>
                                        </div>

                                        {/* Description */}
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                Description <span className="text-red-500">*</span>
                                            </label>
                                            <textarea
                                                name="description"
                                                value={formData.description}
                                                onChange={handleChange}
                                                onBlur={handleBlur}
                                                rows={5}
                                                className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-200 transition-all resize-none
                                                    ${errors.description && touched.description
                                                        ? 'border-red-500 focus:ring-red-200'
                                                        : 'border-gray-200 focus:border-primary-400'
                                                    }
                                                `}
                                                placeholder="Provide a comprehensive overview of your course..."
                                            />
                                            {errors.description && touched.description && (
                                                <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                                                    <AlertCircle className="w-3 h-3" />
                                                    {errors.description}
                                                </p>
                                            )}
                                            <p className="text-xs text-gray-500 mt-1">
                                                {formData.description.length}/2000 characters minimum 20
                                            </p>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                            {/* Category */}
                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                    Category <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    type="text"
                                                    name="category"
                                                    value={formData.category}
                                                    onChange={handleChange}
                                                    onBlur={handleBlur}
                                                    className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-200 transition-all
                                                        ${errors.category && touched.category
                                                            ? 'border-red-500'
                                                            : 'border-gray-200 focus:border-primary-400'
                                                        }
                                                    `}
                                                    placeholder="e.g., Programming, Design, Marketing"
                                                />
                                                {errors.category && touched.category && (
                                                    <p className="text-red-500 text-sm mt-1">{errors.category}</p>
                                                )}
                                            </div>

                                            {/* Language */}
                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                    Language
                                                </label>
                                                <div className="relative">
                                                    <Languages className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                    <input
                                                        type="text"
                                                        name="language"
                                                        value={formData.language}
                                                        onChange={handleChange}
                                                        className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-200 transition-all"
                                                        placeholder="e.g., Hindi, English"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Thumbnail URL */}
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                Thumbnail Image URL
                                            </label>
                                            <div className="flex gap-3">
                                                <input
                                                    type="url"
                                                    name="thumbnail"
                                                    value={formData.thumbnail}
                                                    onChange={handleChange}
                                                    className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-200 transition-all"
                                                    placeholder="https://example.com/course-thumbnail.jpg"
                                                />
                                                {formData.thumbnail && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setFormData({ ...formData, thumbnail: "" })}
                                                        className="px-3 py-2 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
                                                    >
                                                        <X className="w-5 h-5 text-gray-600" />
                                                    </button>
                                                )}
                                            </div>
                                            {formData.thumbnail && (
                                                <div className="mt-3">
                                                    <img
                                                        src={formData.thumbnail}
                                                        alt="Thumbnail preview"
                                                        className="w-40 h-24 object-cover rounded-xl border border-gray-200"
                                                        onError={(e) => {
                                                            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/160x96?text=Invalid+URL';
                                                        }}
                                                    />
                                                </div>
                                            )}
                                            <p className="text-xs text-gray-500 mt-1">
                                                Use a high-quality image from Unsplash, Imgur, or any image hosting service
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Step 2: Course Details */}
                            {currentStep === 2 && (
                                <div className="p-6 sm:p-8 space-y-6">
                                    <div className="flex items-center gap-2 pb-4 border-b border-gray-200">
                                        <Clock className="w-5 h-5 text-primary-600" />
                                        <h2 className="text-xl font-bold text-gray-800">Course Details</h2>
                                    </div>

                                    <div className="space-y-5">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                            {/* Level */}
                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                    Difficulty Level
                                                </label>
                                                <div className="relative">
                                                    <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                    <select
                                                        name="level"
                                                        value={formData.level}
                                                        onChange={handleChange}
                                                        className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-200 transition-all appearance-none bg-white"
                                                    >
                                                        <option value={CourseLevel.BEGINNER}>🌟 Beginner</option>
                                                        <option value={CourseLevel.INTERMEDIATE}>📈 Intermediate</option>
                                                        <option value={CourseLevel.ADVANCED}>🚀 Advanced</option>
                                                    </select>
                                                </div>
                                            </div>

                                            {/* Price */}
                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                    Price (₹) <span className="text-red-500">*</span>
                                                </label>
                                                <div className="relative">
                                                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                    <input
                                                        type="number"
                                                        name="price"
                                                        value={formData.price}
                                                        onChange={handleChange}
                                                        onBlur={handleBlur}
                                                        className={`w-full pl-9 pr-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-200 transition-all
                                                            ${errors.price && touched.price
                                                                ? 'border-red-500'
                                                                : 'border-gray-200 focus:border-primary-400'
                                                            }
                                                        `}
                                                        placeholder="0 for free courses"
                                                        min="0"
                                                        step="0.01"
                                                    />
                                                </div>
                                                {errors.price && touched.price && (
                                                    <p className="text-red-500 text-sm mt-1">{errors.price}</p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                            {/* Duration */}
                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                    Duration (Hours) <span className="text-red-500">*</span>
                                                </label>
                                                <div className="relative">
                                                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                    <input
                                                        type="number"
                                                        name="durationHours"
                                                        value={formData.durationHours}
                                                        onChange={handleChange}
                                                        onBlur={handleBlur}
                                                        className={`w-full pl-9 pr-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-200 transition-all
                                                            ${errors.durationHours && touched.durationHours
                                                                ? 'border-red-500'
                                                                : 'border-gray-200 focus:border-primary-400'
                                                            }
                                                        `}
                                                        placeholder="Total hours"
                                                        min="1"
                                                        step="0.5"
                                                    />
                                                </div>
                                                {errors.durationHours && touched.durationHours && (
                                                    <p className="text-red-500 text-sm mt-1">{errors.durationHours}</p>
                                                )}
                                            </div>

                                            {/* Total Lessons */}
                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                    Total Lessons <span className="text-red-500">*</span>
                                                </label>
                                                <div className="relative">
                                                    <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                    <input
                                                        type="number"
                                                        name="totalLessons"
                                                        value={formData.totalLessons}
                                                        onChange={handleChange}
                                                        onBlur={handleBlur}
                                                        className={`w-full pl-9 pr-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-200 transition-all
                                                            ${errors.totalLessons && touched.totalLessons
                                                                ? 'border-red-500'
                                                                : 'border-gray-200 focus:border-primary-400'
                                                            }
                                                        `}
                                                        placeholder="Number of lessons"
                                                        min="1"
                                                    />
                                                </div>
                                                {errors.totalLessons && touched.totalLessons && (
                                                    <p className="text-red-500 text-sm mt-1">{errors.totalLessons}</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Step 3: Instructor & Prerequisites */}
                            {currentStep === 3 && (
                                <div className="p-6 sm:p-8 space-y-6">
                                    <div className="flex items-center gap-2 pb-4 border-b border-gray-200">
                                        <Users className="w-5 h-5 text-primary-600" />
                                        <h2 className="text-xl font-bold text-gray-800">Instructor & Prerequisites</h2>
                                    </div>

                                    <div className="space-y-5">
                                        {/* Instructor — auto-assigned for instructors, dropdown for admin */}
                                        {isAdmin ? (
                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                    Select Instructor <span className="text-red-500">*</span>
                                                </label>
                                                <select
                                                    name="instructorId"
                                                    value={formData.instructorId}
                                                    onChange={handleChange}
                                                    onBlur={handleBlur}
                                                    className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-200 transition-all appearance-none bg-white
                                                        ${errors.instructorId && touched.instructorId
                                                            ? 'border-red-500'
                                                            : 'border-gray-200 focus:border-primary-400'
                                                        }
                                                    `}
                                                >
                                                    <option value="">Choose an instructor</option>
                                                    {(instructorsData?.data?.data || instructorsData?.data || []).map((instructor: any) => (
                                                        <option key={instructor._id} value={instructor._id}>
                                                            {instructor.firstName} {instructor.lastName} - {instructor.email}
                                                        </option>
                                                    ))}
                                                </select>
                                                {errors.instructorId && touched.instructorId && (
                                                    <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                                                        <AlertCircle className="w-3 h-3" />
                                                        {errors.instructorId}
                                                    </p>
                                                )}
                                            </div>
                                        ) : (
                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-2">Instructor</label>
                                                <div className="flex items-center gap-4 p-4 bg-primary-50 border border-primary-200 rounded-xl">
                                                    <div className="w-12 h-12 bg-primary-600 rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                                                        {user?.firstName?.[0]}{user?.lastName?.[0]}
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="font-semibold text-gray-800">{user?.firstName} {user?.lastName}</p>
                                                        <p className="text-sm text-gray-500">{user?.email}</p>
                                                        <span className="inline-block mt-1 text-xs bg-primary-600 text-white px-2 py-0.5 rounded-full">
                                                            You are the instructor
                                                        </span>
                                                    </div>
                                                    <CheckCircle className="w-5 h-5 text-primary-600 flex-shrink-0" />
                                                </div>
                                            </div>
                                        )}

                                        {/* Prerequisites */}
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                Prerequisites
                                                <span className="text-xs text-gray-500 ml-2">(Optional but recommended)</span>
                                            </label>
                                            <textarea
                                                name="prerequisites"
                                                value={formData.prerequisites}
                                                onChange={handleChange}
                                                rows={3}
                                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-200 transition-all resize-none"
                                                placeholder="List any required knowledge or skills..."
                                            />
                                            <p className="text-xs text-gray-500 mt-1">e.g., Basic HTML & CSS knowledge, JavaScript fundamentals</p>
                                        </div>

                                        {/* Publish Option */}
                                        <div className="bg-gray-50 rounded-xl p-5">
                                            <div className="flex items-start gap-3">
                                                <input
                                                    type="checkbox"
                                                    id="isPublished"
                                                    checked={formData.isPublished}
                                                    onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                                                    className="mt-1 w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                                                />
                                                <div className="flex-1">
                                                    <label htmlFor="isPublished" className="text-sm font-semibold text-gray-800 cursor-pointer">
                                                        Publish immediately
                                                    </label>
                                                    <p className="text-xs text-gray-500 mt-0.5">
                                                        Course will be visible to students immediately after creation
                                                    </p>
                                                    <div className="flex items-center gap-2 mt-2">
                                                        {formData.isPublished ? (
                                                            <span className="inline-flex items-center gap-1 text-xs text-green-600">
                                                                <Globe className="w-3 h-3" />
                                                                Public - Visible to all students
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1 text-xs text-yellow-600">
                                                                <Lock className="w-3 h-3" />
                                                                Draft - Only you can see it
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Step 4: Review */}
                            {currentStep === 4 && (
                                <div className="p-6 sm:p-8 space-y-6">
                                    <div className="flex items-center gap-2 pb-4 border-b border-gray-200">
                                        <CheckCircle className="w-5 h-5 text-primary-600" />
                                        <h2 className="text-xl font-bold text-gray-800">Review & Submit</h2>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="bg-gray-50 rounded-xl p-5">
                                            <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                                                <BookOpen className="w-4 h-4 text-primary-600" />
                                                Course Overview
                                            </h3>
                                            <div className="space-y-2 text-sm">
                                                <div className="flex justify-between py-1">
                                                    <span className="text-gray-600">Title:</span>
                                                    <span className="font-medium text-gray-800">{formData.title || "Not provided"}</span>
                                                </div>
                                                <div className="flex justify-between py-1">
                                                    <span className="text-gray-600">Category:</span>
                                                    <span className="font-medium text-gray-800">{formData.category || "Not provided"}</span>
                                                </div>
                                                <div className="flex justify-between py-1">
                                                    <span className="text-gray-600">Level:</span>
                                                    <span className="font-medium text-gray-800">{formData.level}</span>
                                                </div>
                                                <div className="flex justify-between py-1">
                                                    <span className="text-gray-600">Language:</span>
                                                    <span className="font-medium text-gray-800">{formData.language}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-gray-50 rounded-xl p-5">
                                            <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                                                <DollarSign className="w-4 h-4 text-primary-600" />
                                                Pricing & Structure
                                            </h3>
                                            <div className="space-y-2 text-sm">
                                                <div className="flex justify-between py-1">
                                                    <span className="text-gray-600">Price:</span>
                                                    <span className="font-bold text-primary-600">₹{parseFloat(formData.price).toLocaleString() || "0"}</span>
                                                </div>
                                                <div className="flex justify-between py-1">
                                                    <span className="text-gray-600">Duration:</span>
                                                    <span className="font-medium text-gray-800">{formData.durationHours} hours</span>
                                                </div>
                                                <div className="flex justify-between py-1">
                                                    <span className="text-gray-600">Lessons:</span>
                                                    <span className="font-medium text-gray-800">{formData.totalLessons} lessons</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-gray-50 rounded-xl p-5">
                                            <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                                                <Users className="w-4 h-4 text-primary-600" />
                                                Status
                                            </h3>
                                            <div className="flex items-center gap-2">
                                                {formData.isPublished ? (
                                                    <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-green-100 text-green-700 rounded-lg text-sm font-medium">
                                                        <Globe className="w-3 h-3" />
                                                        Will be published immediately
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-yellow-100 text-yellow-700 rounded-lg text-sm font-medium">
                                                        <Lock className="w-3 h-3" />
                                                        Will be saved as draft
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Navigation Buttons */}
                            <div className="flex justify-between gap-4 p-6 sm:p-8 bg-gray-50 border-t border-gray-200">
                                {currentStep > 1 && (
                                    <button
                                        type="button"
                                        onClick={handlePrevious}
                                        className="px-6 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-all font-medium"
                                    >
                                        Previous
                                    </button>
                                )}

                                {currentStep < 4 && (
                                    <button
                                        type="button"
                                        onClick={handleNext}
                                        disabled={!isStepValid(currentStep)}
                                        className="ml-auto px-6 py-2.5 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl hover:from-primary-700 hover:to-primary-800 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                                    >
                                        Continue
                                    </button>
                                )}

                                {currentStep === 4 && (
                                    <button
                                        type="submit"
                                        disabled={creating}
                                        className="ml-auto px-6 py-2.5 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl hover:from-primary-700 hover:to-primary-800 transition-all font-medium disabled:opacity-50 flex items-center gap-2 shadow-md"
                                    >
                                        {creating ? (
                                            <>
                                                <LoadingSpinner />
                                                Creating...
                                            </>
                                        ) : (
                                            <>
                                                <Save className="w-4 h-4" />
                                                Create Course
                                            </>
                                        )}
                                    </button>
                                )}
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}