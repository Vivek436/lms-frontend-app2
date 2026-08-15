'use client';

import { useState } from 'react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useAuth } from '@/contexts/AuthContext';
import { useGetCoursesQuery, useGetStudentsQuery, useGetInstructorsQuery } from '@/store/api';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import {
    User,
    Mail,
    Calendar,
    BookOpen,
    Award,
    Edit3,
    Save,
    X,
    Shield,
    Star,
    Users,
    BarChart3,
    Activity,
    Target,
    Settings,
    Database
} from 'lucide-react';
import { showSuccess, showError } from '@/lib/toast';

export default function AdminProfile() {
    return (
        <ProtectedRoute allowedRoles={['admin']}>
            <AdminProfileContent />
        </ProtectedRoute>
    );
}

function AdminProfileContent() {
    const { user } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [formData, setFormData] = useState({
        firstName: user?.firstName || '',
        lastName: user?.lastName || '',
        email: user?.email || '',
    });

    // Get system stats
    const { data: coursesData } = useGetCoursesQuery({ page: 1, limit: 1000 });
    const { data: studentsData } = useGetStudentsQuery({ page: 1, limit: 1000 });
    const { data: instructorsData } = useGetInstructorsQuery({ page: 1, limit: 1000 });

    const courses = coursesData?.data?.data || [];
    const students = studentsData?.data?.data || [];
    const instructors = instructorsData?.data?.data || instructorsData?.data || [];

    const activeCourses = Array.isArray(courses) ? courses.filter(c => c.status === 'published') : [];
    const activeStudents = Array.isArray(students) ? students.filter(s => s.status === 'active') : [];

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = async () => {
        if (!user?._id) return;
        setIsSaving(true);
        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/users/${user._id}`,
                {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${localStorage.getItem('token')}`,
                    },
                    body: JSON.stringify(formData),
                }
            );
            if (!response.ok) throw new Error('Update failed');
            showSuccess('Profile updated successfully!');
            setIsEditing(false);
        } catch (error) {
            showError('Failed to update profile');
        } finally {
            setIsSaving(false);
        }
    };

    const handleCancel = () => {
        setFormData({
            firstName: user?.firstName || '',
            lastName: user?.lastName || '',
            email: user?.email || '',
        });
        setIsEditing(false);
    };

    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading profile...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white shadow-sm border-b">
                <div className="container mx-auto px-4 py-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold">Admin Profile</h1>
                            <p className="text-gray-600 mt-1">Manage your administrator profile</p>
                        </div>
                        <div className="flex items-center gap-3">
                            {!isEditing ? (
                                <Button onClick={() => setIsEditing(true)}>
                                    <Edit3 className="w-4 h-4 mr-2" />
                                    Edit Profile
                                </Button>
                            ) : (
                                <div className="flex gap-2">
                                    <Button onClick={handleSave} isLoading={isSaving} disabled={isSaving}>
                                        <Save className="w-4 h-4 mr-2" />
                                        {isSaving ? 'Saving...' : 'Save'}
                                    </Button>
                                    <Button variant="secondary" onClick={handleCancel} disabled={isSaving}>
                                        <X className="w-4 h-4 mr-2" />
                                        Cancel
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Profile Info */}
                    <div className="lg:col-span-2 space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <User className="w-5 h-5 text-primary-600" />
                                    Personal Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {/* Profile Avatar */}
                                <div className="flex items-center gap-6">
                                    <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center text-red-600 font-bold text-2xl border-4 border-white shadow-lg">
                                        {user.firstName[0]}{user.lastName[0]}
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-semibold">{user.firstName} {user.lastName}</h3>
                                        <p className="text-gray-600">System Administrator</p>
                                        <div className="flex gap-2 mt-2">
                                            <Badge variant="danger">
                                                <Shield className="w-3 h-3 mr-1" />
                                                Admin
                                            </Badge>
                                            <Badge variant="success">
                                                <Star className="w-3 h-3 mr-1" />
                                                Super User
                                            </Badge>
                                        </div>
                                    </div>
                                </div>

                                {/* Form Fields */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <Input
                                        label="First Name"
                                        name="firstName"
                                        value={formData.firstName}
                                        onChange={handleInputChange}
                                        disabled={!isEditing}
                                    />
                                    <Input
                                        label="Last Name"
                                        name="lastName"
                                        value={formData.lastName}
                                        onChange={handleInputChange}
                                        disabled={!isEditing}
                                    />
                                </div>

                                <Input
                                    label="Email"
                                    name="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    disabled={!isEditing}
                                />
                            </CardContent>
                        </Card>

                        {/* Account Details */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Calendar className="w-5 h-5 text-primary-600" />
                                    Account Details
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="flex items-center gap-3">
                                        <Mail className="w-5 h-5 text-gray-400" />
                                        <div>
                                            <p className="text-sm text-gray-600">Email</p>
                                            <p className="font-medium">{user.email}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Calendar className="w-5 h-5 text-gray-400" />
                                        <div>
                                            <p className="text-sm text-gray-600">Admin Since</p>
                                            <p className="font-medium">
                                                {(user as any).createdAt
                                                    ? new Date((user as any).createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
                                                    : 'N/A'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* System Stats */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <BarChart3 className="w-5 h-5 text-blue-500" />
                                    System Overview
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <BookOpen className="w-4 h-4 text-blue-500" />
                                            <span className="text-sm text-gray-600">Total Courses</span>
                                        </div>
                                        <span className="font-semibold text-blue-600">{courses.length}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Users className="w-4 h-4 text-green-500" />
                                            <span className="text-sm text-gray-600">Active Students</span>
                                        </div>
                                        <span className="font-semibold text-green-600">{activeStudents.length}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Award className="w-4 h-4 text-purple-500" />
                                            <span className="text-sm text-gray-600">Instructors</span>
                                        </div>
                                        <span className="font-semibold text-purple-600">{instructors.length}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Target className="w-4 h-4 text-orange-500" />
                                            <span className="text-sm text-gray-600">Active Courses</span>
                                        </div>
                                        <span className="font-semibold text-orange-600">{activeCourses.length}</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* System Health */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Activity className="w-5 h-5 text-green-500" />
                                    System Health
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600">Database</span>
                                        <Badge variant="success">Online</Badge>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600">API Services</span>
                                        <Badge variant="success">Healthy</Badge>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600">File Storage</span>
                                        <Badge variant="success">Available</Badge>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Quick Actions */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Quick Actions</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2">
                                    <a href="/admin">
                                        <Button variant="ghost" className="w-full justify-start">
                                            <BarChart3 className="w-4 h-4 mr-2" />
                                            Dashboard
                                        </Button>
                                    </a>
                                    <a href="/students">
                                        <Button variant="ghost" className="w-full justify-start">
                                            <Users className="w-4 h-4 mr-2" />
                                            Manage Users
                                        </Button>
                                    </a>
                                    <a href="/courses">
                                        <Button variant="ghost" className="w-full justify-start">
                                            <BookOpen className="w-4 h-4 mr-2" />
                                            Manage Courses
                                        </Button>
                                    </a>
                                    <a href="/enrollments">
                                        <Button variant="ghost" className="w-full justify-start">
                                            <Database className="w-4 h-4 mr-2" />
                                            View Reports
                                        </Button>
                                    </a>
                                    <Button variant="ghost" className="w-full justify-start">
                                        <Settings className="w-4 h-4 mr-2" />
                                        System Settings
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
