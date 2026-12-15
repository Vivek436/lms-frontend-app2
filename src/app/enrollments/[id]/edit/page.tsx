'use client';

import { useMemo, useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useGetEnrollmentQuery, useGetStudentsQuery, useGetCoursesQuery, useUpdateEnrollmentMutation } from '@/store/api';
import { Student, Course, EnrollmentStatus } from '@/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { 
    ArrowLeft, 
    Save, 
    User, 
    BookOpen, 
    RefreshCw,
    AlertCircle,
    CheckCircle,
    XCircle,
    Clock,
    GraduationCap,
    Calendar,
    Loader2
} from 'lucide-react';
import Link from 'next/link';
import { showError, showSuccess } from '@/lib/toast';

export default function EditEnrollmentPage() {
    const params = useParams();
    const router = useRouter();
    const enrollmentId = params.id as string;

    const { data: enrollmentData, isLoading: loadingEnrollment, error: enrollmentError, refetch } = useGetEnrollmentQuery(enrollmentId);
    const { data: studentsData, isLoading: loadingStudents } = useGetStudentsQuery({ limit: 1000 });
    const { data: coursesData, isLoading: loadingCourses } = useGetCoursesQuery({ limit: 1000 });
    const [updateEnrollment, { isLoading: isUpdating }] = useUpdateEnrollmentMutation();
    
    const [formData, setFormData] = useState({
        student: '',
        course: '',
        status: 'active' as 'active' | 'completed' | 'dropped',
    });
    
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [showSuccessMessage, setShowSuccessMessage] = useState(false);

    const students = useMemo(() => {
        const data = studentsData?.data?.data || [];
        return Array.isArray(data) ? data : [];
    }, [studentsData]);

    const courses = useMemo(() => {
        const data = coursesData?.data?.data || [];
        return Array.isArray(data) ? data : [];
    }, [coursesData]);

    // Get enrollment details for display
    const enrollment = useMemo(() => {
        return enrollmentData?.data || null;
    }, [enrollmentData]);

    useEffect(() => {
        if (enrollmentData?.data) {
            const enrollment = enrollmentData.data;
            const studentId = enrollment.studentId?._id || enrollment.studentId || enrollment.student?._id || enrollment.student;
            const courseId = enrollment.courseId?._id || enrollment.courseId || enrollment.course?._id || enrollment.course;

            setFormData({
                student: studentId,
                course: courseId,
                status: enrollment.status,
            });
        }
    }, [enrollmentData]);

    const validateForm = () => {
        const newErrors: Record<string, string> = {};
        
        if (!formData.status) {
            newErrors.status = "Please select a status";
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!validateForm()) return;

        if (!enrollmentId) {
            showError('No enrollment ID found');
            return;
        }

        try {
            const payload = {
                status: formData.status,
            };

            await updateEnrollment({ id: enrollmentId, data: payload }).unwrap();
            showSuccess('Enrollment updated successfully!');
            setShowSuccessMessage(true);
            setTimeout(() => {
                router.push(`/enrollments/${enrollmentId}`);
            }, 1500);
        } catch (error: any) {
            console.error('Error updating enrollment:', error);
            showError(error?.data?.message || 'Failed to update enrollment');
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case EnrollmentStatus.ACTIVE:
                return { icon: CheckCircle, color: 'green', label: 'Active' };
            case EnrollmentStatus.COMPLETED:
                return { icon: Award, color: 'blue', label: 'Completed' };
            case EnrollmentStatus.DROPPED:
                return { icon: XCircle, color: 'red', label: 'Dropped' };
            default:
                return { icon: Clock, color: 'gray', label: status };
        }
    };

    const getStudentName = () => {
        const student = students.find(s => s._id === formData.student);
        return student ? `${student.firstName} ${student.lastName}` : 'Loading...';
    };

    const getCourseTitle = () => {
        const course = courses.find(c => c._id === formData.course);
        return course ? course.title : 'Loading...';
    };

    if (loadingEnrollment || loadingStudents || loadingCourses) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
                <div className="text-center">
                    <div className="relative">
                        <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary-200 border-t-primary-600 mx-auto mb-4"></div>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <Loader2 className="w-8 h-8 text-primary-600 animate-pulse" />
                        </div>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-800 mt-4">Loading Enrollment Details</h3>
                    <p className="text-gray-500 text-sm mt-1">Please wait...</p>
                </div>
            </div>
        );
    }

    if (enrollmentError) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
                <div className="text-center max-w-md">
                    <div className="bg-red-100 rounded-full p-4 w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                        <AlertCircle className="w-10 h-10 text-red-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">Failed to Load Enrollment</h3>
                    <p className="text-gray-600 mb-6">
                        Unable to fetch enrollment details. Please check if the enrollment ID is correct.
                    </p>
                    <div className="flex gap-3 justify-center">
                        <Button onClick={() => refetch()} variant="secondary">
                            Try Again
                        </Button>
                        <Link href="/enrollments">
                            <Button>Back to Enrollments</Button>
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    if (!enrollmentId) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
                <div className="text-center">
                    <div className="bg-yellow-100 rounded-full p-4 w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                        <AlertCircle className="w-10 h-10 text-yellow-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">Invalid Enrollment ID</h3>
                    <p className="text-gray-600 mb-6">The enrollment ID provided is invalid.</p>
                    <Link href="/enrollments">
                        <Button>Back to Enrollments</Button>
                    </Link>
                </div>
            </div>
        );
    }

    const currentStatus = getStatusBadge(formData.status);
    const StatusIcon = currentStatus.icon;

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
                <div className="max-w-4xl mx-auto">
                    {/* Success Message */}
                    {showSuccessMessage && (
                        <div className="mb-6 bg-green-50 border border-green-200 rounded-xl p-4 animate-slide-down">
                            <div className="flex items-center gap-3">
                                <CheckCircle className="w-5 h-5 text-green-600" />
                                <div>
                                    <p className="text-green-800 font-medium">Enrollment Updated Successfully!</p>
                                    <p className="text-green-600 text-sm">Redirecting to enrollment details...</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex items-center gap-3 mb-4">
                            <Link 
                                href={`/enrollments/${enrollmentId}`}
                                className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
                            >
                                <ArrowLeft className="w-5 h-5 text-gray-600" />
                            </Link>
                            <div>
                                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
                                    Edit Enrollment
                                </h1>
                                <p className="text-gray-500 mt-1">Update enrollment status and details</p>
                            </div>
                        </div>

                        {/* Enrollment Summary Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                        <User className="w-5 h-5 text-blue-600" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Student</p>
                                        <p className="font-semibold text-gray-800">{getStudentName()}</p>
                                        <p className="text-xs text-gray-400 mt-1">ID: {formData.student?.slice(-8) || 'N/A'}</p>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                                        <BookOpen className="w-5 h-5 text-purple-600" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Course</p>
                                        <p className="font-semibold text-gray-800 line-clamp-1">{getCourseTitle()}</p>
                                        <p className="text-xs text-gray-400 mt-1">ID: {formData.course?.slice(-8) || 'N/A'}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Edit Form */}
                    <Card className="shadow-xl border-0 overflow-hidden">
                        <div className="bg-gradient-to-r from-primary-600 to-primary-800 px-6 py-4">
                            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                                <RefreshCw className="w-5 h-5" />
                                Update Enrollment Status
                            </h2>
                            <p className="text-primary-100 text-sm mt-1">Only the enrollment status can be modified</p>
                        </div>
                        
                        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
                            {/* Student - Read Only Display */}
                            <div className="bg-gray-50 rounded-xl p-5">
                                <label className="block text-sm font-semibold text-gray-700 mb-3">
                                    Student Information
                                    <span className="text-xs text-gray-500 ml-2">(Read-only)</span>
                                </label>
                                <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200">
                                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                                        {getStudentName().charAt(0)}
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-medium text-gray-800">{getStudentName()}</p>
                                        <p className="text-xs text-gray-500">Student ID: {formData.student?.slice(-8) || 'N/A'}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Course - Read Only Display */}
                            <div className="bg-gray-50 rounded-xl p-5">
                                <label className="block text-sm font-semibold text-gray-700 mb-3">
                                    Course Information
                                    <span className="text-xs text-gray-500 ml-2">(Read-only)</span>
                                </label>
                                <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200">
                                    <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
                                        <GraduationCap className="w-5 h-5 text-white" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-medium text-gray-800 line-clamp-1">{getCourseTitle()}</p>
                                        <p className="text-xs text-gray-500">Course ID: {formData.course?.slice(-8) || 'N/A'}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Status - Editable */}
                            <div className="bg-gray-50 rounded-xl p-5">
                                <label className="block text-sm font-semibold text-gray-700 mb-3">
                                    Enrollment Status
                                    <span className="text-red-500 ml-1">*</span>
                                </label>
                                
                                <div className="space-y-4">
                                    {/* Current Status Display */}
                                    <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200">
                                        <div className={`w-10 h-10 bg-${currentStatus.color}-100 rounded-lg flex items-center justify-center`}>
                                            <StatusIcon className={`w-5 h-5 text-${currentStatus.color}-600`} />
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500">Current Status</p>
                                            <p className={`font-semibold text-${currentStatus.color}-600`}>
                                                {currentStatus.label}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Status Selection */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Change Status To
                                        </label>
                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                            {[
                                                { value: EnrollmentStatus.ACTIVE, label: 'Active', icon: CheckCircle, color: 'green' },
                                                { value: EnrollmentStatus.COMPLETED, label: 'Completed', icon: Award, color: 'blue' },
                                                { value: EnrollmentStatus.DROPPED, label: 'Dropped', icon: XCircle, color: 'red' },
                                            ].map((statusOption) => {
                                                const Icon = statusOption.icon;
                                                const isSelected = formData.status === statusOption.value;
                                                return (
                                                    <button
                                                        key={statusOption.value}
                                                        type="button"
                                                        onClick={() => setFormData({ ...formData, status: statusOption.value as any })}
                                                        className={`p-4 rounded-xl border-2 transition-all duration-200 text-left
                                                            ${isSelected 
                                                                ? `border-${statusOption.color}-500 bg-${statusOption.color}-50` 
                                                                : 'border-gray-200 hover:border-gray-300 bg-white'
                                                            }
                                                        `}
                                                    >
                                                        <div className="flex items-center gap-2">
                                                            <Icon className={`w-5 h-5 text-${statusOption.color}-600`} />
                                                            <span className={`font-medium ${isSelected ? `text-${statusOption.color}-700` : 'text-gray-700'}`}>
                                                                {statusOption.label}
                                                            </span>
                                                        </div>
                                                        {isSelected && (
                                                            <CheckCircle className="w-4 h-4 text-green-500 mt-2 ml-auto" />
                                                        )}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        {errors.status && (
                                            <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                                                <AlertCircle className="w-3 h-3" />
                                                {errors.status}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Info Box */}
                            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                                <div className="flex items-start gap-3">
                                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                        <Calendar className="w-4 h-4 text-blue-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-blue-800">Enrollment Information</p>
                                        <p className="text-xs text-blue-600 mt-1">
                                            Enrollment ID: {enrollmentId}<br />
                                            Created: {enrollment?.createdAt ? new Date(enrollment.createdAt).toLocaleDateString() : 'N/A'}<br />
                                            Last Updated: {enrollment?.updatedAt ? new Date(enrollment.updatedAt).toLocaleDateString() : 'N/A'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200">
                                <Button 
                                    type="submit" 
                                    isLoading={isUpdating}
                                    className="flex-1 bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-md hover:shadow-lg"
                                >
                                    {isUpdating ? (
                                        <>
                                            <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                                            Updating...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="w-4 h-4 mr-2" />
                                            Update Enrollment
                                        </>
                                    )}
                                </Button>
                                <Link href={`/enrollments/${enrollmentId}`} className="flex-1">
                                    <Button type="button" variant="secondary" className="w-full">
                                        Cancel
                                    </Button>
                                </Link>
                            </div>
                        </form>
                    </Card>

                    {/* Warning Note */}
                    <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                        <div className="flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                            <div>
                                <p className="text-sm font-medium text-yellow-800">Important Note</p>
                                <p className="text-xs text-yellow-700 mt-1">
                                    Only the enrollment status can be modified. Student and course assignments cannot be changed 
                                    once an enrollment is created. To change the student or course, please delete this enrollment 
                                    and create a new one.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Helper component for Award icon
function Award(props: any) {
    return (
        <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="8" r="6"/>
            <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>
        </svg>
    );
}