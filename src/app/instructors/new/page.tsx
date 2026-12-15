"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCreateInstructorMutation } from "@/store/api";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { ArrowLeft, Save, Eye, EyeOff, AlertCircle, CheckCircle, UserPlus, Lock, Mail, User, Phone } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";

export default function NewInstructorPage() {
    return (
        <ProtectedRoute allowedRoles={['admin']}>
            <NewInstructorContent />
        </ProtectedRoute>
    );
}

function NewInstructorContent() {
    const router = useRouter();
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [created, setCreated] = useState<{ email: string; password: string } | null>(null);

    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        confirmPassword: "",
        phone: "",
    });

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [createInstructor, { isLoading }] = useCreateInstructorMutation();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: "" }));
    };

    const validate = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.firstName.trim()) newErrors.firstName = "First name is required";
        if (!formData.lastName.trim()) newErrors.lastName = "Last name is required";

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!formData.email.trim()) newErrors.email = "Email is required";
        else if (!emailRegex.test(formData.email)) newErrors.email = "Invalid email format";

        if (!formData.password) newErrors.password = "Password is required";
        else if (formData.password.length < 6) newErrors.password = "Minimum 6 characters";

        if (!formData.confirmPassword) newErrors.confirmPassword = "Please confirm password";
        else if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = "Passwords don't match";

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
            const { confirmPassword, ...payload } = formData;
            await createInstructor(payload).unwrap();
            // Show credentials to admin before redirecting
            setCreated({ email: formData.email, password: formData.password });
            toast.success('Instructor account created!');
        } catch (error: any) {
            toast.error(error?.data?.message || 'Failed to create instructor');
        }
    };

    // ── Success screen: show credentials to admin ──────────────────────────────
    if (created) {
        return (
            <div className="max-w-lg mx-auto mt-10">
                <div className="bg-white rounded-2xl shadow-xl border border-green-100 p-8 text-center">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <CheckCircle className="w-8 h-8 text-green-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Instructor Account Created!</h2>
                    <p className="text-gray-500 mb-6">Share these credentials with the instructor. They can change the password after logging in.</p>

                    <div className="bg-gray-50 rounded-xl p-5 text-left space-y-3 mb-6">
                        <div>
                            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Login Email</p>
                            <p className="font-mono font-semibold text-gray-900 bg-white px-3 py-2 rounded-lg border border-gray-200">{created.email}</p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Temporary Password</p>
                            <p className="font-mono font-semibold text-gray-900 bg-white px-3 py-2 rounded-lg border border-gray-200">{created.password}</p>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <button
                            onClick={() => { setCreated(null); setFormData({ firstName: "", lastName: "", email: "", password: "", confirmPassword: "", phone: "" }); }}
                            className="flex-1 py-2.5 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition font-medium"
                        >
                            Create Another
                        </button>
                        <Link href="/instructors" className="flex-1">
                            <button className="w-full py-2.5 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition font-medium">
                                View Instructors
                            </button>
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    // ── Create form ────────────────────────────────────────────────────────────
    return (
        <div className="max-w-2xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
                <Link href="/instructors" className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                    <ArrowLeft className="w-5 h-5 text-gray-600" />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Create Instructor Account</h1>
                    <p className="text-sm text-gray-500 mt-0.5">Admin only — instructor can login with these credentials</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 space-y-6">

                {/* Info Banner */}
                <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                    <UserPlus className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                    <div>
                        <p className="text-sm font-semibold text-blue-800">How this works</p>
                        <p className="text-xs text-blue-600 mt-0.5">
                            Create an account with email + password. After submitting, share these credentials with the instructor so they can login and start creating courses.
                        </p>
                    </div>
                </div>

                {/* Name */}
                <div>
                    <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">Personal Info</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">First Name <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    type="text" name="firstName" value={formData.firstName} onChange={handleChange}
                                    className={`w-full pl-9 pr-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-200 transition ${errors.firstName ? 'border-red-400' : 'border-gray-200 focus:border-primary-400'}`}
                                    placeholder="Rahul"
                                />
                            </div>
                            {errors.firstName && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.firstName}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Last Name <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    type="text" name="lastName" value={formData.lastName} onChange={handleChange}
                                    className={`w-full pl-9 pr-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-200 transition ${errors.lastName ? 'border-red-400' : 'border-gray-200 focus:border-primary-400'}`}
                                    placeholder="Sharma"
                                />
                            </div>
                            {errors.lastName && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.lastName}</p>}
                        </div>
                    </div>
                </div>

                {/* Email + Phone */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email <span className="text-red-500">*</span></label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="email" name="email" value={formData.email} onChange={handleChange}
                                className={`w-full pl-9 pr-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-200 transition ${errors.email ? 'border-red-400' : 'border-gray-200 focus:border-primary-400'}`}
                                placeholder="rahul@example.com"
                            />
                        </div>
                        {errors.email && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.email}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Phone <span className="text-gray-400 text-xs">(optional)</span></label>
                        <div className="relative">
                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="tel" name="phone" value={formData.phone} onChange={handleChange}
                                className={`w-full pl-9 pr-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-200 transition ${errors.phone ? 'border-red-400' : 'border-gray-200 focus:border-primary-400'}`}
                                placeholder="+91 9876543210"
                            />
                        </div>
                        {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                    </div>
                </div>

                {/* Credentials */}
                <div>
                    <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">Login Credentials</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Password <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    type={showPassword ? "text" : "password"} name="password" value={formData.password} onChange={handleChange}
                                    className={`w-full pl-9 pr-10 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-200 transition ${errors.password ? 'border-red-400' : 'border-gray-200 focus:border-primary-400'}`}
                                    placeholder="Min. 6 characters"
                                />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                            {errors.password && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.password}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    type={showConfirm ? "text" : "password"} name="confirmPassword" value={formData.confirmPassword} onChange={handleChange}
                                    className={`w-full pl-9 pr-10 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-200 transition ${errors.confirmPassword ? 'border-red-400' : 'border-gray-200 focus:border-primary-400'}`}
                                    placeholder="Repeat password"
                                />
                                <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                            {errors.confirmPassword && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.confirmPassword}</p>}
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-2 border-t border-gray-100">
                    <Link href="/instructors">
                        <button type="button" className="px-5 py-2.5 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition font-medium">
                            Cancel
                        </button>
                    </Link>
                    <button
                        type="submit" disabled={isLoading}
                        className="ml-auto flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl hover:from-primary-700 hover:to-primary-800 transition font-medium disabled:opacity-60 shadow-md"
                    >
                        {isLoading ? <><LoadingSpinner />Creating...</> : <><Save className="w-4 h-4" />Create Instructor</>}
                    </button>
                </div>
            </form>
        </div>
    );
}
