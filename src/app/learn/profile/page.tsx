'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useAuth } from '@/contexts/AuthContext';
import { useGetEnrollmentsByStudentQuery } from '@/store/api';
import { ImageUpload } from '@/components/ImageUpload';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { showError, showSuccess } from '@/lib/toast';
import {
    User,
    Mail,
    BookOpen,
    Award,
    Clock,
    GraduationCap,
    Target,
    TrendingUp,
    Edit2,
    Save,
    X,
    Lock,
    Phone,
    FileText,
} from 'lucide-react';

export default function StudentProfile() {
    return (
        <ProtectedRoute allowedRoles={['student']}>
            <StudentProfileContent />
        </ProtectedRoute>
    );
}

function StudentProfileContent() {
    const { user, token, updateUser, refreshUser } = useAuth();
    const { data: enrollmentsData } = useGetEnrollmentsByStudentQuery(user?._id || '', {
        skip: !user?._id,
    });

    // Always fetch fresh user data from server on mount
    // so admin changes (name, email etc.) are reflected here too
    useEffect(() => {
        refreshUser();
    }, []);

    // Edit state
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        bio: '',
        profileImage: '',
    });

    // Password change state
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [changingPassword, setChangingPassword] = useState(false);

    // Populate form when user loads
    useEffect(() => {
        if (user) {
            setFormData({
                firstName: (user as any).firstName || '',
                lastName: (user as any).lastName || '',
                email: (user as any).email || '',
                phone: (user as any).phone || '',
                bio: (user as any).bio || '',
                profileImage: (user as any).profileImage || '',
            });
        }
    }, [user]);

    const enrollments = enrollmentsData?.data?.data?.data || enrollmentsData?.data?.data || enrollmentsData?.data || [];
    const enrollmentsArr = Array.isArray(enrollments) ? enrollments : [];
    const activeEnrollments = enrollmentsArr.filter((e: any) => e.status === 'active');
    const completedEnrollments = enrollmentsArr.filter((e: any) => e.status === 'completed');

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
                        ...(token ? { Authorization: `Bearer ${token}` } : {}),
                    },
                    body: JSON.stringify({
                        firstName: formData.firstName,
                        lastName: formData.lastName,
                        phone: formData.phone,
                        bio: formData.bio,
                        profileImage: formData.profileImage,
                    }),
                }
            );

            if (!response.ok) {
                const err = await response.json().catch(() => ({}));
                throw new Error(err?.message || 'Failed to update profile');
            }

            const result = await response.json();
            const updated = result?.data || {};
            // Sync auth context + localStorage — including profileImage
            updateUser({
                firstName: updated.firstName || formData.firstName,
                lastName: updated.lastName || formData.lastName,
                phone: updated.phone ?? formData.phone,
                bio: updated.bio ?? formData.bio,
                profileImage: updated.profileImage ?? formData.profileImage,
            } as any);

            showSuccess('Profile updated successfully!');
            setIsEditing(false);
        } catch (error: any) {
            showError(error?.message || 'Failed to update profile');
        } finally {
            setIsSaving(false);
        }
    };

    const handleCancelEdit = () => {
        // Reset form to current user values
        if (user) {
            setFormData({
                firstName: (user as any).firstName || '',
                lastName: (user as any).lastName || '',
                email: (user as any).email || '',
                phone: (user as any).phone || '',
                bio: (user as any).bio || '',
                profileImage: (user as any).profileImage || '',
            });
        }
        setIsEditing(false);
    };

    const handleChangePassword = async () => {
        if (!passwordData.currentPassword || !passwordData.newPassword) {
            showError('Please fill in all password fields');
            return;
        }
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            showError('New passwords do not match');
            return;
        }
        if (passwordData.newPassword.length < 6) {
            showError('New password must be at least 6 characters');
            return;
        }

        setChangingPassword(true);
        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/users/${user?._id}/change-password`,
                {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(token ? { Authorization: `Bearer ${token}` } : {}),
                    },
                    body: JSON.stringify({
                        currentPassword: passwordData.currentPassword,
                        newPassword: passwordData.newPassword,
                    }),
                }
            );

            if (!response.ok) {
                const err = await response.json().catch(() => ({}));
                throw new Error(err?.message || 'Failed to change password');
            }

            showSuccess('Password changed successfully!');
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
            setShowPasswordForm(false);
        } catch (error: any) {
            showError(error?.message || 'Failed to change password');
        } finally {
            setChangingPassword(false);
        }
    };

    const baseServerUrl = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/api\/v1\/?$/, '');
    const avatarUrl = formData.profileImage
        ? (formData.profileImage.startsWith('http') ? formData.profileImage : `${baseServerUrl}${formData.profileImage}`)
        : null;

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
                            <h1 className="text-3xl font-bold">My Profile</h1>
                            <p className="text-gray-600 mt-1">Manage your account information</p>
                        </div>
                        {!isEditing ? (
                            <Button onClick={() => setIsEditing(true)} variant="primary">
                                <Edit2 className="w-4 h-4 mr-2" />
                                Edit Profile
                            </Button>
                        ) : (
                            <div className="flex gap-2">
                                <Button onClick={handleSave} isLoading={isSaving} variant="primary">
                                    <Save className="w-4 h-4 mr-2" />
                                    Save Changes
                                </Button>
                                <Button onClick={handleCancelEdit} variant="secondary" disabled={isSaving}>
                                    <X className="w-4 h-4 mr-2" />
                                    Cancel
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left: Profile Info */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Personal Information Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <User className="w-5 h-5 text-primary-600" />
                                    Personal Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {/* Avatar section */}
                                <div className="flex items-center gap-6">
                                    {isEditing ? (
                                        <div className="flex flex-col items-center gap-2">
                                            {avatarUrl ? (
                                                <img
                                                    src={avatarUrl}
                                                    alt="Profile"
                                                    className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
                                                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                                                />
                                            ) : (
                                                <div className="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-bold text-2xl border-4 border-white shadow-lg">
                                                    {formData.firstName[0]}{formData.lastName[0]}
                                                </div>
                                            )}
                                            <p className="text-xs text-gray-500">Profile Picture URL</p>
                                            <ImageUpload
                                                value={formData.profileImage}
                                                onChange={(url) => setFormData(prev => ({ ...prev, profileImage: url }))}
                                                placeholder="https://... or upload"
                                            />
                                        </div>
                                    ) : (
                                        <div className="relative">
                                            {avatarUrl ? (
                                                <img
                                                    src={avatarUrl}
                                                    alt="Profile"
                                                    className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
                                                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                                                />
                                            ) : (
                                                <div className="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-bold text-2xl border-4 border-white shadow-lg">
                                                    {(user as any).firstName?.[0]}{(user as any).lastName?.[0]}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {!isEditing && (
                                        <div>
                                            <h3 className="text-xl font-semibold">
                                                {(user as any).firstName} {(user as any).lastName}
                                            </h3>
                                            <p className="text-gray-600">Student</p>
                                            <Badge variant="success" className="mt-2">
                                                <GraduationCap className="w-3 h-3 mr-1" />
                                                Active Learner
                                            </Badge>
                                        </div>
                                    )}
                                </div>

                                {/* Fields */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {isEditing ? (
                                        <>
                                            <Input
                                                label="First Name"
                                                value={formData.firstName}
                                                onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                                                required
                                            />
                                            <Input
                                                label="Last Name"
                                                value={formData.lastName}
                                                onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                                                required
                                            />
                                            <div className="md:col-span-2">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Email
                                                </label>
                                                <p className="px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg text-gray-500 text-sm">
                                                    {formData.email}
                                                    <span className="ml-2 text-xs text-gray-400">(cannot be changed here)</span>
                                                </p>
                                            </div>
                                            <div className="md:col-span-2">
                                                <Input
                                                    label="Phone"
                                                    value={formData.phone}
                                                    onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                                                    placeholder="+92 300 1234567"
                                                />
                                            </div>
                                            <div className="md:col-span-2">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Bio
                                                </label>
                                                <textarea
                                                    value={formData.bio}
                                                    onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                                                    rows={3}
                                                    placeholder="Tell us a bit about yourself..."
                                                />
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                                                <p className="px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg">
                                                    {(user as any).firstName}
                                                </p>
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                                                <p className="px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg">
                                                    {(user as any).lastName}
                                                </p>
                                            </div>
                                            <div className="md:col-span-2">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                                <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg">
                                                    <Mail className="w-4 h-4 text-gray-400" />
                                                    {(user as any).email}
                                                </div>
                                            </div>
                                            {(user as any).phone && (
                                                <div className="md:col-span-2">
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                                                    <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg">
                                                        <Phone className="w-4 h-4 text-gray-400" />
                                                        {(user as any).phone}
                                                    </div>
                                                </div>
                                            )}
                                            {(user as any).bio && (
                                                <div className="md:col-span-2">
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                                                    <div className="flex items-start gap-2 px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg">
                                                        <FileText className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                                                        {(user as any).bio}
                                                    </div>
                                                </div>
                                            )}
                                        </>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Change Password Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center justify-between">
                                    <span className="flex items-center gap-2">
                                        <Lock className="w-5 h-5 text-primary-600" />
                                        Change Password
                                    </span>
                                    {!showPasswordForm && (
                                        <Button
                                            variant="secondary"
                                            onClick={() => setShowPasswordForm(true)}
                                        >
                                            Change Password
                                        </Button>
                                    )}
                                </CardTitle>
                            </CardHeader>
                            {showPasswordForm && (
                                <CardContent className="space-y-4">
                                    <Input
                                        label="Current Password"
                                        type="password"
                                        value={passwordData.currentPassword}
                                        onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                                        placeholder="Enter current password"
                                    />
                                    <Input
                                        label="New Password"
                                        type="password"
                                        value={passwordData.newPassword}
                                        onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                                        placeholder="Minimum 6 characters"
                                    />
                                    <Input
                                        label="Confirm New Password"
                                        type="password"
                                        value={passwordData.confirmPassword}
                                        onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                                        placeholder="Re-enter new password"
                                    />
                                    <div className="flex gap-2">
                                        <Button
                                            onClick={handleChangePassword}
                                            isLoading={changingPassword}
                                            variant="primary"
                                        >
                                            Update Password
                                        </Button>
                                        <Button
                                            variant="secondary"
                                            onClick={() => {
                                                setShowPasswordForm(false);
                                                setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
                                            }}
                                            disabled={changingPassword}
                                        >
                                            Cancel
                                        </Button>
                                    </div>
                                </CardContent>
                            )}
                        </Card>
                    </div>

                    {/* Right Sidebar */}
                    <div className="space-y-6">
                        {/* Learning Stats */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <TrendingUp className="w-5 h-5 text-green-500" />
                                    Learning Stats
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <BookOpen className="w-4 h-4 text-blue-500" />
                                            <span className="text-sm text-gray-600">Active Courses</span>
                                        </div>
                                        <span className="font-semibold text-blue-600">{activeEnrollments.length}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Award className="w-4 h-4 text-green-500" />
                                            <span className="text-sm text-gray-600">Completed</span>
                                        </div>
                                        <span className="font-semibold text-green-600">{completedEnrollments.length}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Target className="w-4 h-4 text-purple-500" />
                                            <span className="text-sm text-gray-600">Total Enrolled</span>
                                        </div>
                                        <span className="font-semibold text-purple-600">{enrollmentsArr.length}</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Recent Activity */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Clock className="w-5 h-5 text-orange-500" />
                                    Recent Activity
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {activeEnrollments.slice(0, 3).map((enrollment: any) => {
                                        const course = enrollment.courseId || enrollment.course;
                                        if (!course || typeof course === 'string') return null;
                                        return (
                                            <div key={enrollment._id} className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg">
                                                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                                <div className="flex-1">
                                                    <p className="text-sm font-medium">{course.title}</p>
                                                    <p className="text-xs text-gray-500">
                                                        {enrollment.progressPercent || 0}% complete
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                    {activeEnrollments.length === 0 && (
                                        <p className="text-sm text-gray-500 text-center py-4">No recent activity</p>
                                    )}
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
                                    <Link href="/learn/dashboard">
                                        <Button variant="ghost" className="w-full justify-start">
                                            <TrendingUp className="w-4 h-4 mr-2" />
                                            View Dashboard
                                        </Button>
                                    </Link>
                                    <Link href="/learn">
                                        <Button variant="ghost" className="w-full justify-start">
                                            <BookOpen className="w-4 h-4 mr-2" />
                                            My Courses
                                        </Button>
                                    </Link>
                                    <Link href="/learn/browse">
                                        <Button variant="ghost" className="w-full justify-start">
                                            <Target className="w-4 h-4 mr-2" />
                                            Browse Courses
                                        </Button>
                                    </Link>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
