'use client';

import { useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useGetInstructorQuery, useGetCoursesQuery, useDeleteInstructorMutation } from '@/store/api';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ArrowLeft, User, BookOpen, Mail, Phone, Calendar, Edit, Trash2, Award } from 'lucide-react';
import Link from 'next/link';
import { formatDate } from '@/lib/utils';
import { showError, showSuccess } from '@/lib/toast';

export default function InstructorDetailPage() {
    const params = useParams();
    const router = useRouter();

    // RTK Query hooks
    const { data: instructorData, isLoading: loading } = useGetInstructorQuery(params.id as string);
    const { data: coursesData } = useGetCoursesQuery({ instructorId: params.id });
    const [deleteInstructor] = useDeleteInstructorMutation();

    // Extract data
    const instructor = useMemo(() => instructorData?.data?.data || instructorData?.data, [instructorData]);
    const courses = useMemo(() => {
        const data = coursesData?.data?.data?.data || coursesData?.data?.data || [];
        return Array.isArray(data) ? data : [];
    }, [coursesData]);

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this instructor?')) return;

        try {
            await deleteInstructor(params.id as string).unwrap();
            showSuccess('Instructor deleted successfully!');
            router.push('/instructors');
        } catch (error: any) {
            console.error('Error deleting instructor:', error);
            showError(error?.data?.message || 'Failed to delete instructor');
        }
    };

    if (loading) {
        return <div className="text-center py-12">Loading instructor details...</div>;
    }

    if (!instructor) {
        return <div className="text-center py-12">Instructor not found</div>;
    }

    const publishedCourses = courses.filter(c => c.status === 'published').length;
    const totalEnrollments = courses.reduce((sum, c) => sum + (c.enrollmentCount || 0), 0);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link href="/instructors">
                        <Button variant="ghost" size="sm">
                            <ArrowLeft className="w-4 h-4" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold">Instructor Details</h1>
                        <p className="text-gray-600 mt-1">View instructor information and courses</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <Link href={`/instructors/${instructor._id}/edit`}>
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
                {/* Instructor Info */}
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Instructor Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center gap-4">
                            <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                                {instructor.firstName?.[0]}{instructor.lastName?.[0]}
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold">
                                    {instructor.firstName} {instructor.lastName}
                                </h2>
                                <Badge variant={instructor.isActive ? 'success' : 'danger'}>
                                    {instructor.isActive ? 'Active' : 'Inactive'}
                                </Badge>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm text-gray-600 mb-1">Email</p>
                                <div className="flex items-center gap-2">
                                    <Mail className="w-4 h-4 text-gray-400" />
                                    <p className="font-medium">{instructor.email}</p>
                                </div>
                            </div>
                            {instructor.phone && (
                                <div>
                                    <p className="text-sm text-gray-600 mb-1">Phone</p>
                                    <div className="flex items-center gap-2">
                                        <Phone className="w-4 h-4 text-gray-400" />
                                        <p className="font-medium">{instructor.phone}</p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {instructor.bio && (
                            <div>
                                <p className="text-sm text-gray-600 mb-1">Bio</p>
                                <p className="text-gray-700">{instructor.bio}</p>
                            </div>
                        )}

                        {instructor.expertise && instructor.expertise.length > 0 && (
                            <div>
                                <p className="text-sm text-gray-600 mb-2">Expertise</p>
                                <div className="flex flex-wrap gap-2">
                                    {instructor.expertise.map((skill: string, index: number) => (
                                        <Badge key={index} variant="info">{skill}</Badge>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div>
                            <p className="text-sm text-gray-600 mb-1">Joined</p>
                            <div className="flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-gray-400" />
                                <p className="font-medium">{formatDate(instructor.createdAt)}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Stats */}
                <div className="space-y-4">
                    <Card>
                        <div className="flex items-center gap-4">
                            <div className="bg-blue-100 text-blue-600 p-3 rounded-lg">
                                <BookOpen className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Total Courses</p>
                                <p className="text-2xl font-bold">{courses.length}</p>
                            </div>
                        </div>
                    </Card>

                    <Card>
                        <div className="flex items-center gap-4">
                            <div className="bg-green-100 text-green-600 p-3 rounded-lg">
                                <Award className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Published</p>
                                <p className="text-2xl font-bold">{publishedCourses}</p>
                            </div>
                        </div>
                    </Card>

                    <Card>
                        <div className="flex items-center gap-4">
                            <div className="bg-orange-100 text-orange-600 p-3 rounded-lg">
                                <User className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Total Students</p>
                                <p className="text-2xl font-bold">{totalEnrollments}</p>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>

            {/* Courses */}
            <Card>
                <CardHeader>
                    <CardTitle>Courses</CardTitle>
                </CardHeader>
                <CardContent>
                    {courses.length === 0 ? (
                        <p className="text-gray-600 text-center py-8">No courses found</p>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {courses.map((course) => (
                                <Link key={course._id} href={`/courses/${course._id}`}>
                                    <div className="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer">
                                        <img
                                            src={course.thumbnail || 'https://via.placeholder.com/300x200'}
                                            alt={course.title}
                                            className="w-full h-40 object-cover rounded-lg mb-3"
                                        />
                                        <h3 className="font-semibold mb-2">{course.title}</h3>
                                        <div className="flex items-center justify-between text-sm">
                                            <Badge variant={course.status === 'published' ? 'success' : 'default'}>
                                                {course.status}
                                            </Badge>
                                            <span className="text-gray-600">
                                                {course.enrollmentCount || 0} students
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
