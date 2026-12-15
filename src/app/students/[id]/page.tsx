'use client';

import { useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useGetStudentQuery, useGetEnrollmentsByStudentQuery, useDeleteStudentMutation } from '@/store/api';
import { Student, Enrollment } from '@/types';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ArrowLeft, Mail, Phone, MapPin, Calendar, BookOpen, Award, Edit, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function StudentDetailPage() {
    const params = useParams();
    const router = useRouter();

    // RTK Query hooks
    const { data: studentData, isLoading: loading } = useGetStudentQuery(params.id as string);
    const { data: enrollmentsData } = useGetEnrollmentsByStudentQuery(params.id as string);
    const [deleteStudent] = useDeleteStudentMutation();

    // Extract data
    const student = useMemo(() => studentData?.data?.data || studentData?.data, [studentData]);
    const enrollments = useMemo(() => {
        const data = enrollmentsData?.data?.data?.data || enrollmentsData?.data?.data || enrollmentsData?.data || [];
        return Array.isArray(data) ? data : [];
    }, [enrollmentsData]);

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this student?')) return;

        try {
            await deleteStudent(params.id as string).unwrap();
            toast.success('Student deleted successfully!');
            router.push('/students');
        } catch (error) {
            console.error('Error deleting student:', error);
            toast.error('Failed to delete student');
        }
    };

    const getStatusBadge = (status: string) => {
        const variants: any = {
            active: 'success',
            completed: 'info',
            dropped: 'danger',
        };
        return variants[status] || 'default';
    };

    if (loading) {
        return <div className="text-center py-12">Loading student details...</div>;
    }

    if (!student) {
        return <div className="text-center py-12">Student not found</div>;
    }

    // Filter valid enrollments (course not deleted/null)
    const validEnrollments = enrollments.filter((e: any) => {
        const course = e.courseId || e.course;
        return course && typeof course === 'object' && course.title;
    });

    const activeEnrollments = validEnrollments.filter(e => e.status === 'active').length;
    const completedEnrollments = validEnrollments.filter(e => e.status === 'completed').length;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link href="/students">
                        <Button variant="ghost" size="sm">
                            <ArrowLeft className="w-4 h-4" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold">
                            {student.firstName} {student.lastName}
                        </h1>
                        <p className="text-gray-600 mt-1">Student Profile</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <Link href={`/students/${student._id}/edit`}>
                        <Button variant="secondary">
                            <Edit className="w-4 h-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                    <Button variant="danger" onClick={handleDelete}>
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Profile Card */}
                <Card>
                    <div className="text-center">
                        <div className="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-bold text-3xl mx-auto mb-4">
                            {student.firstName?.[0] || '?'}{student.lastName?.[0] || '?'}
                        </div>
                        <h2 className="text-xl font-bold mb-1">
                            {student.firstName} {student.lastName}
                        </h2>
                        <div className="space-y-2 mt-4">
                            <div className="flex items-center justify-center gap-2 text-gray-600">
                                <Mail className="w-4 h-4" />
                                <span className="text-sm">{student.email}</span>
                            </div>
                            {(student as any).phone && (
                                <div className="flex items-center justify-center gap-2 text-gray-600">
                                    <Phone className="w-4 h-4" />
                                    <span className="text-sm">{(student as any).phone}</span>
                                </div>
                            )}
                            {(student as any).city && (student as any).state && (
                                <div className="flex items-center justify-center gap-2 text-gray-600">
                                    <MapPin className="w-4 h-4" />
                                    <span className="text-sm">{(student as any).city}, {(student as any).state}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="mt-6 pt-6 border-t space-y-3">
                        <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Enrollment Date</span>
                            <span className="text-sm font-medium">{formatDate(student.enrollmentDate)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Status</span>
                            <Badge variant={student.isActive ? 'success' : 'default'}>
                                {student.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                        </div>
                        {student.dateOfBirth && (
                            <div className="flex justify-between">
                                <span className="text-sm text-gray-600">Date of Birth</span>
                                <span className="text-sm font-medium">{formatDate(student.dateOfBirth)}</span>
                            </div>
                        )}
                    </div>
                </Card>

                {/* Stats & Enrollments */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-4">
                        <Card>
                            <div className="flex items-center gap-4">
                                <div className="bg-blue-100 text-blue-600 p-3 rounded-lg">
                                    <BookOpen className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600">Total Courses</p>
                                    <p className="text-2xl font-bold">{validEnrollments.length}</p>
                                </div>
                            </div>
                        </Card>

                        <Card>
                            <div className="flex items-center gap-4">
                                <div className="bg-green-100 text-green-600 p-3 rounded-lg">
                                    <Calendar className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600">Active</p>
                                    <p className="text-2xl font-bold">{activeEnrollments}</p>
                                </div>
                            </div>
                        </Card>

                        <Card>
                            <div className="flex items-center gap-4">
                                <div className="bg-purple-100 text-purple-600 p-3 rounded-lg">
                                    <Award className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600">Completed</p>
                                    <p className="text-2xl font-bold">{completedEnrollments}</p>
                                </div>
                            </div>
                        </Card>
                    </div>

                    {/* Enrollments */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Course Enrollments</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {validEnrollments.length === 0 ? (
                                <p className="text-gray-600 text-center py-8">No enrollments yet</p>
                            ) : (
                                <div className="space-y-3">
                                    {validEnrollments.map((enrollment) => {
                                        // courseId is the populated object from backend
                                        const course = (enrollment as any).courseId || enrollment.course;
                                        const courseObj = (course && typeof course === 'object') ? course : null;
                                        return (
                                            <div
                                                key={enrollment._id}
                                                className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                                            >
                                                <div className="flex-1">
                                                    {courseObj ? (
                                                        <Link
                                                            href={`/courses/${courseObj._id}`}
                                                            className="font-semibold text-primary-600 hover:underline"
                                                        >
                                                            {courseObj.title}
                                                        </Link>
                                                    ) : (
                                                        <h4 className="font-semibold text-gray-400">Course Unavailable</h4>
                                                    )}
                                                    <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                                                        <span>Enrolled: {formatDate((enrollment as any).enrolledAt || enrollment.enrollmentDate)}</span>
                                                        {(enrollment as any).progressPercent > 0 && (
                                                            <span>Progress: {(enrollment as any).progressPercent}%</span>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <Badge variant={getStatusBadge(enrollment.status)}>
                                                        {enrollment.status?.toUpperCase() || 'UNKNOWN'}
                                                    </Badge>
                                                    <Link href={`/enrollments/${enrollment._id}`}>
                                                        <Button variant="ghost" size="sm">
                                                            View
                                                        </Button>
                                                    </Link>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
