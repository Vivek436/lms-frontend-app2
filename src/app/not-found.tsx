'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import {
    Home,
    ArrowLeft,
    Search,
    BookOpen,
    AlertTriangle,
    ExternalLink,
    Users,
    GraduationCap
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function NotFound() {
    const { user } = useAuth();
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState('');

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            // Navigate to appropriate search page based on user role
            if (user?.role === 'student') {
                router.push(`/learn/browse?search=${encodeURIComponent(searchQuery.trim())}`);
            } else if (user?.role === 'admin' || user?.role === 'instructor') {
                router.push(`/courses?search=${encodeURIComponent(searchQuery.trim())}`);
            } else {
                router.push(`/?search=${encodeURIComponent(searchQuery.trim())}`);
            }
        }
    };

    // Role-based home routes
    const getHomeRoute = () => {
        if (!user) return '/';

        switch (user.role) {
            case 'admin':
                return '/';
            case 'instructor':
                return '/instructor';
            case 'student':
                return '/learn';
            default:
                return '/';
        }
    };

    const getRecommendedLinks = () => {
        if (!user) {
            return [
                { href: '/login', label: 'Login', icon: Home, description: 'Sign in to your account' },
                { href: '/register', label: 'Register', icon: BookOpen, description: 'Create a new account' }
            ];
        }

        switch (user.role) {
            case 'admin':
                return [
                    { href: '/', label: 'Dashboard', icon: Home, description: 'Admin dashboard' },
                    { href: '/courses', label: 'Courses', icon: BookOpen, description: 'Manage all courses' },
                    { href: '/students', label: 'Students', icon: Users, description: 'Manage students' },
                    { href: '/instructors', label: 'Instructors', icon: GraduationCap, description: 'Manage instructors' }
                ];
            case 'instructor':
                return [
                    { href: '/instructor', label: 'Dashboard', icon: Home, description: 'Instructor dashboard' },
                    { href: '/courses', label: 'My Courses', icon: BookOpen, description: 'View your courses' },
                    { href: '/courses/new', label: 'Create Course', icon: Search, description: 'Create new course' }
                ];
            case 'student':
                return [
                    { href: '/learn', label: 'My Learning', icon: Home, description: 'Your enrolled courses' },
                    { href: '/learn/dashboard', label: 'Dashboard', icon: BookOpen, description: 'Learning progress' },
                    { href: '/learn/browse', label: 'Browse Courses', icon: Search, description: 'Find new courses' }
                ];
            default:
                return [
                    { href: '/', label: 'Home', icon: Home, description: 'Go to homepage' }
                ];
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center px-4">
            <div className="max-w-4xl w-full text-center">
                {/* 404 Animation */}
                <div className="mb-8">
                    <div className="relative">
                        <div className="text-8xl md:text-9xl font-bold text-gray-200 select-none">
                            404
                        </div>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <AlertTriangle className="w-16 h-16 md:w-24 md:h-24 text-orange-500 animate-bounce" />
                        </div>
                    </div>
                </div>

                {/* Error Message */}
                <div className="mb-8">
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
                        Oops! Page Not Found
                    </h1>
                    <p className="text-lg md:text-xl text-gray-600 mb-2">
                        The page you're looking for doesn't exist.
                    </p>
                    <p className="text-gray-500">
                        It might have been moved, deleted, or you entered the wrong URL.
                    </p>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
                    <Button
                        onClick={() => window.history.back()}
                        variant="secondary"
                        className="flex items-center gap-2"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Go Back
                    </Button>

                    <Link href={getHomeRoute()}>
                        <Button className="flex items-center gap-2 w-full sm:w-auto">
                            <Home className="w-4 h-4" />
                            Go to {user?.role === 'student' ? 'Learning' : user?.role === 'instructor' ? 'Dashboard' : 'Home'}
                        </Button>
                    </Link>
                </div>

                {/* Search Section */}
                <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">
                        Search for what you need:
                    </h2>
                    <form onSubmit={handleSearch} className="flex gap-3">
                        <Input
                            type="text"
                            placeholder={`Search ${user?.role === 'student' ? 'courses' : 'content'}...`}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="flex-1"
                        />
                        <Button type="submit" className="flex items-center gap-2">
                            <Search className="w-4 h-4" />
                            Search
                        </Button>
                    </form>
                </div>

                {/* Recommended Links */}
                <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
                    <h2 className="text-lg font-semibold text-gray-800 mb-6">
                        Maybe you're looking for:
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {getRecommendedLinks().map((link) => {
                            const Icon = link.icon;
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className="flex flex-col items-center gap-3 p-4 rounded-lg border border-gray-200 hover:border-primary-300 hover:bg-primary-50 transition-colors group"
                                >
                                    <div className="w-12 h-12 bg-gray-100 group-hover:bg-primary-100 rounded-lg flex items-center justify-center">
                                        <Icon className="w-6 h-6 text-gray-500 group-hover:text-primary-600" />
                                    </div>
                                    <div className="text-center">
                                        <span className="font-medium text-gray-700 group-hover:text-primary-700 block">
                                            {link.label}
                                        </span>
                                        <span className="text-sm text-gray-500 group-hover:text-primary-600">
                                            {link.description}
                                        </span>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </div>

                {/* Common Issues */}
                <div className="bg-white rounded-lg shadow-lg p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">
                        Common Issues & Solutions
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
                        <div className="space-y-3">
                            <h3 className="font-medium text-gray-700 flex items-center gap-2">
                                <AlertTriangle className="w-4 h-4 text-orange-500" />
                                Quick Fixes:
                            </h3>
                            <ul className="text-sm text-gray-600 space-y-2 ml-6">
                                <li>• Check the URL for typos</li>
                                <li>• Refresh the page (Ctrl+R)</li>
                                <li>• Clear browser cache</li>
                                <li>• Try a different browser</li>
                                <li>• Check your internet connection</li>
                            </ul>
                        </div>
                        <div className="space-y-3">
                            <h3 className="font-medium text-gray-700 flex items-center gap-2">
                                <ExternalLink className="w-4 h-4 text-blue-500" />
                                Still having issues?
                            </h3>
                            <ul className="text-sm text-gray-600 space-y-2 ml-6">
                                <li>• Contact support team</li>
                                <li>• Report this issue</li>
                                <li>• Try again later</li>
                                <li>• Use a different device</li>
                                <li>• Check system status</li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-8 text-sm text-gray-500">
                    <p>
                        If this problem persists, please contact our support team. We're here to help! 🚀
                    </p>
                </div>
            </div>
        </div>
    );
}
