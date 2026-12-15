"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useGetStudentsQuery, useGetCoursesQuery, useCreateEnrollmentMutation } from "@/store/api";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { PaymentStatus } from "@/types";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import {
    ArrowLeft,
    Save,
    User,
    BookOpen,
    CreditCard,
    AlertCircle,
    CheckCircle,
    Wallet,
    TrendingUp,
    Users,
    GraduationCap,
    DollarSign,
    Calendar,
    Loader2
} from "lucide-react";
import Link from "next/link";
import { showError, showSuccess } from "@/lib/toast";

export default function NewEnrollmentPage() {
    return (
        <ProtectedRoute allowedRoles={['admin']}>
            <NewEnrollmentContent />
        </ProtectedRoute>
    );
}

function NewEnrollmentContent() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        studentId: "",
        courseId: "",
        amountPaid: "",
        paymentStatus: PaymentStatus.PAID,
        paymentReference: "",
    });

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [touched, setTouched] = useState<Record<string, boolean>>({});

    // RTK Query hooks
    const { data: studentsData, isLoading: loadingStudents } = useGetStudentsQuery({ limit: 1000 });
    const { data: coursesData, isLoading: loadingCourses } = useGetCoursesQuery({ limit: 1000 });
    const [createEnrollment, { isLoading: creatingEnrollment }] = useCreateEnrollmentMutation();

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
    ) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: "" }));
        }
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name } = e.target;
        setTouched((prev) => ({ ...prev, [name]: true }));
    };

    const validate = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.studentId) newErrors.studentId = "Please select a student";
        if (!formData.courseId) newErrors.courseId = "Please select a course";

        const amount = parseFloat(formData.amountPaid);
        if (!formData.amountPaid || isNaN(amount) || amount < 0) {
            newErrors.amountPaid = "Please enter a valid amount";
        } else if (amount === 0) {
            newErrors.amountPaid = "Amount cannot be zero";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validate()) return;

        try {
            const payload = {
                studentId: formData.studentId,
                courseId: formData.courseId,
                amountPaid: parseFloat(formData.amountPaid),
                paymentStatus: formData.paymentStatus,
                ...(formData.paymentReference && { paymentReference: formData.paymentReference }),
            };

            await createEnrollment(payload).unwrap();
            showSuccess('Enrollment created successfully!');
            router.push("/enrollments");
        } catch (error: any) {
            console.error('Error creating enrollment:', error);
            showError(error?.data?.message || 'Failed to create enrollment');
        }
    };

    if (loadingStudents || loadingCourses) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
                <div className="text-center">
                    <Loader2 className="w-8 h-8 text-primary-600 animate-spin mx-auto mb-4" />
                    <p className="text-gray-600">Loading students and courses...</p>
                </div>
            </div>
        );
    }

    const students = studentsData?.data?.data || [];
    const courses = coursesData?.data?.data || [];
    const publishedCourses = courses.filter((course: any) => course.status === "published");

    const selectedCourse = useMemo(() => {
        return courses.find((c: any) => c._id === formData.courseId);
    }, [formData.courseId, courses]);

    const selectedStudent = useMemo(() => {
        return students.find((s: any) => s._id === formData.studentId);
    }, [formData.studentId, students]);

    const getPaymentStatusColor = (status: string) => {
        switch (status) {
            case PaymentStatus.PAID: return 'text-green-600 bg-green-50 border-green-200';
            case PaymentStatus.PENDING: return 'text-yellow-600 bg-yellow-50 border-yellow-200';
            case PaymentStatus.FAILED: return 'text-red-600 bg-red-50 border-red-200';
            case PaymentStatus.REFUNDED: return 'text-gray-600 bg-gray-50 border-gray-200';
            default: return 'text-gray-600 bg-gray-50 border-gray-200';
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
                <div className="max-w-5xl mx-auto">
                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex items-center gap-3 mb-4">
                            <Link
                                href="/enrollments"
                                className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
                            >
                                <ArrowLeft className="w-5 h-5 text-gray-600" />
                            </Link>
                            <div>
                                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
                                    New Enrollment
                                </h1>
                                <p className="text-gray-500 mt-1">Enroll a student in a course</p>
                            </div>
                        </div>
                    </div>

                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-blue-100 rounded-lg">
                                    <Users className="w-5 h-5 text-blue-600" />
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Total Students</p>
                                    <p className="text-xl font-bold text-gray-900">{students.length}</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-purple-100 rounded-lg">
                                    <BookOpen className="w-5 h-5 text-purple-600" />
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Published Courses</p>
                                    <p className="text-xl font-bold text-gray-900">{publishedCourses.length}</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-green-100 rounded-lg">
                                    <TrendingUp className="w-5 h-5 text-green-600" />
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Available Seats</p>
                                    <p className="text-xl font-bold text-gray-900">Unlimited</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Form */}
                    <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                        <div className="bg-gradient-to-r from-primary-600 to-primary-800 px-6 py-4">
                            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                                <GraduationCap className="w-5 h-5" />
                                Enrollment Form
                            </h2>
                            <p className="text-primary-100 text-sm mt-1">Fill in the details to enroll a student</p>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
                            {/* Student Selection */}
                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700">
                                    Select Student <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                    <select
                                        name="studentId"
                                        value={formData.studentId}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        className={`w-full pl-9 pr-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-200 transition-all appearance-none bg-white
                                            ${errors.studentId && touched.studentId
                                                ? 'border-red-500 focus:ring-red-200'
                                                : 'border-gray-200 focus:border-primary-400'
                                            }
                                        `}
                                    >
                                        <option value="">Choose a student</option>
                                        {students.map((student: any) => (
                                            <option key={student._id} value={student._id}>
                                                {student.firstName} {student.lastName} - {student.email}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                {errors.studentId && touched.studentId && (
                                    <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                                        <AlertCircle className="w-3 h-3" />
                                        {errors.studentId}
                                    </p>
                                )}
                                {selectedStudent && !errors.studentId && (
                                    <p className="text-green-600 text-xs mt-1 flex items-center gap-1">
                                        <CheckCircle className="w-3 h-3" />
                                        Student selected: {selectedStudent.firstName} {selectedStudent.lastName}
                                    </p>
                                )}
                            </div>

                            {/* Course Selection */}
                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700">
                                    Select Course <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                    <select
                                        name="courseId"
                                        value={formData.courseId}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        className={`w-full pl-9 pr-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-200 transition-all appearance-none bg-white
                                            ${errors.courseId && touched.courseId
                                                ? 'border-red-500 focus:ring-red-200'
                                                : 'border-gray-200 focus:border-primary-400'
                                            }
                                        `}
                                    >
                                        <option value="">Choose a course</option>
                                        {publishedCourses.map((course: any) => (
                                            <option key={course._id} value={course._id}>
                                                {course.title} - ₹{course.price}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                {errors.courseId && touched.courseId && (
                                    <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                                        <AlertCircle className="w-3 h-3" />
                                        {errors.courseId}
                                    </p>
                                )}
                                {selectedCourse && !errors.courseId && (
                                    <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                                        <p className="text-xs text-gray-500">:</p>
                                        <div className="flex justify-between items-center mt-1">
                                            <span className="text-sm font-medium text-gray-700">{selectedCourse.title}</span>
                                            <span className="text-lg font-bold text-primary-600">₹{selectedCourse.price}</span>
                                        </div>
                                        <div className="flex gap-3 mt-1 text-xs text-gray-500">
                                            <span>{selectedCourse.level}</span>
                                            <span>{selectedCourse.durationHours} hours</span>
                                            <span>{selectedCourse.totalLessons} lessons</span>
                                        </div>
                                    </div>
                                )}
                                {publishedCourses.length === 0 && (
                                    <p className="text-yellow-600 text-xs mt-1">
                                        No published courses available. Please publish a course first.
                                    </p>
                                )}
                            </div>

                            {/* Payment Information */}
                            <div className="space-y-4 pt-4">
                                <div className="flex items-center gap-2 pb-2 border-b border-gray-200">
                                    <CreditCard className="w-4 h-4 text-primary-600" />
                                    <h3 className="font-semibold text-gray-800">Payment Information</h3>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    {/* Amount Paid */}
                                    <div className="space-y-2">
                                        <label className="block text-sm font-semibold text-gray-700">
                                            Amount Paid (₹) <span className="text-red-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                            <input
                                                type="number"
                                                name="amountPaid"
                                                value={formData.amountPaid}
                                                onChange={handleChange}
                                                onBlur={handleBlur}
                                                className={`w-full pl-9 pr-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-200 transition-all
                                                    ${errors.amountPaid && touched.amountPaid
                                                        ? 'border-red-500 focus:ring-red-200'
                                                        : 'border-gray-200 focus:border-primary-400'
                                                    }
                                                `}
                                                placeholder="Enter amount"
                                                min="0"
                                                step="0.01"
                                            />
                                        </div>
                                        {errors.amountPaid && touched.amountPaid && (
                                            <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                                                <AlertCircle className="w-3 h-3" />
                                                {errors.amountPaid}
                                            </p>
                                        )}
                                        {selectedCourse && formData.amountPaid && (
                                            <p className="text-xs text-gray-500">
                                                Course price: ₹{selectedCourse.price}
                                                {parseFloat(formData.amountPaid) < selectedCourse.price &&
                                                    " (Partial payment)"
                                                }
                                                {parseFloat(formData.amountPaid) > selectedCourse.price &&
                                                    " (Overpayment)"
                                                }
                                                {parseFloat(formData.amountPaid) === selectedCourse.price &&
                                                    " (Full payment)"
                                                }
                                            </p>
                                        )}
                                    </div>

                                    {/* Payment Status */}
                                    <div className="space-y-2">
                                        <label className="block text-sm font-semibold text-gray-700">
                                            Payment Status <span className="text-red-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <Wallet className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                            <select
                                                name="paymentStatus"
                                                value={formData.paymentStatus}
                                                onChange={handleChange}
                                                className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-200 transition-all appearance-none bg-white"
                                            >
                                                <option value={PaymentStatus.PAID}>✅ Paid</option>
                                                <option value={PaymentStatus.PENDING}>⏳ Pending</option>
                                                <option value={PaymentStatus.FAILED}>❌ Failed</option>
                                                <option value={PaymentStatus.REFUNDED}>↩️ Refunded</option>
                                            </select>
                                        </div>
                                        <div className={`mt-2 p-2 rounded-lg text-xs ${getPaymentStatusColor(formData.paymentStatus)}`}>
                                            {formData.paymentStatus === PaymentStatus.PAID && "✓ Payment completed successfully"}
                                            {formData.paymentStatus === PaymentStatus.PENDING && "⚠️ Awaiting payment confirmation"}
                                            {formData.paymentStatus === PaymentStatus.FAILED && "✗ Payment failed - please retry"}
                                            {formData.paymentStatus === PaymentStatus.REFUNDED && "↺ Amount refunded to student"}
                                        </div>
                                    </div>
                                </div>

                                {/* Payment Reference */}
                                <div className="space-y-2">
                                    <label className="block text-sm font-semibold text-gray-700">
                                        Payment Reference
                                        <span className="text-xs text-gray-500 ml-2">(Optional)</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="paymentReference"
                                        value={formData.paymentReference}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-200 transition-all"
                                        placeholder="e.g., TXN123456789, UPI ID, Cheque No."
                                    />
                                    <p className="text-xs text-gray-500">
                                        Transaction ID, UPI reference, or any payment identifier
                                    </p>
                                </div>
                            </div>

                            {/* Summary Card */}
                            {formData.studentId && formData.courseId && formData.amountPaid && (
                                <div className="bg-gradient-to-r from-primary-50 to-primary-100/50 rounded-xl p-5 border border-primary-100">
                                    <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4 text-green-600" />
                                        Enrollment Summary
                                    </h4>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Student:</span>
                                            <span className="font-medium text-gray-800">
                                                {selectedStudent?.firstName} {selectedStudent?.lastName}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Course:</span>
                                            <span className="font-medium text-gray-800">{selectedCourse?.title}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Amount:</span>
                                            <span className="font-bold text-primary-600">₹{parseFloat(formData.amountPaid).toLocaleString()}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Status:</span>
                                            <span className={`font-medium ${formData.paymentStatus === PaymentStatus.PAID ? 'text-green-600' :
                                                formData.paymentStatus === PaymentStatus.PENDING ? 'text-yellow-600' :
                                                    formData.paymentStatus === PaymentStatus.FAILED ? 'text-red-600' : 'text-gray-600'
                                                }`}>
                                                {formData.paymentStatus}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Action Buttons */}
                            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200">
                                <button
                                    type="submit"
                                    disabled={creatingEnrollment}
                                    className="flex-1 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl px-6 py-2.5 font-medium hover:from-primary-700 hover:to-primary-800 transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-md"
                                >
                                    {creatingEnrollment ? (
                                        <>
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            Creating Enrollment...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="w-4 h-4" />
                                            Create Enrollment
                                        </>
                                    )}
                                </button>
                                <Link href="/enrollments" className="flex-1">
                                    <button
                                        type="button"
                                        className="w-full bg-white border border-gray-200 text-gray-700 rounded-xl px-6 py-2.5 font-medium hover:bg-gray-50 transition-all"
                                    >
                                        Cancel
                                    </button>
                                </Link>
                            </div>
                        </form>
                    </div>

                    {/* Info Note */}
                    <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-4">
                        <div className="flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                            <div>
                                <p className="text-sm font-medium text-blue-800">Important Information</p>
                                <p className="text-xs text-blue-700 mt-1">
                                    Upon successful enrollment, the student will get immediate access to the course.
                                    Payment status can be updated later from the enrollment details page.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}