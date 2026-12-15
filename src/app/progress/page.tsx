'use client';

import { useState } from 'react';
import { useGetLessonProgressQuery, useGetStudentsQuery } from '@/store/api';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Select } from '@/components/ui/Select';
import { TrendingUp, Clock, CheckCircle, Circle } from 'lucide-react';
import { formatDuration } from '@/lib/utils';
interface Student {
    _id: string;
    firstName: string;
    lastName: string;
}

interface Lesson {
    _id: string;
    title: string;
}

interface Enrollment {
    student: Student | string;
}

interface LessonProgress {
    _id: string;
    lesson: Lesson;
    enrollment: Enrollment;
    status: 'not_started' | 'in_progress' | 'completed';
    timeSpent: number;
    completedAt?: string;
    lastAccessedAt: string;
}

export default function ProgressPage() {
    const [selectedStudent, setSelectedStudent] = useState<string>('all');

    // RTK Query hooks
    const { data: progressData, isLoading: progressLoading } = useGetLessonProgressQuery({});
    const { data: studentsData, isLoading: studentsLoading } = useGetStudentsQuery({ limit: 1000 });

    const getStatusBadge = (status: string) => {
        const variants: any = {
            not_started: 'default',
            in_progress: 'warning',
            completed: 'success',
        };
        return variants[status] || 'default';
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'completed':
                return <CheckCircle className="w-5 h-5 text-green-600" />;
            case 'in_progress':
                return <Clock className="w-5 h-5 text-yellow-600" />;
            default:
                return <Circle className="w-5 h-5 text-gray-400" />;
        }
    };

    const progress: LessonProgress[] = progressData?.data?.data || progressData?.data || [];
    const students: Student[] = studentsData?.data?.data || studentsData?.data || [];

    const filteredProgress = selectedStudent === 'all'
        ? progress
        : progress.filter((p: any) => {
            const enrollment = p.enrollment as any;
            const studentId = enrollment?.student?._id || enrollment?.student;
            return studentId === selectedStudent;
        });

    if (progressLoading || studentsLoading) {
        return <div className="text-center py-12">Loading progress data...</div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Learning Progress</h1>
                    <p className="text-gray-600 mt-1">Track student progress across lessons</p>
                </div>
            </div>

            <Card>
                <div className="flex gap-4 items-center">
                    <label className="text-sm font-medium">Filter by Student:</label>
                    <Select
                        value={selectedStudent}
                        onChange={(e) => setSelectedStudent(e.target.value)}
                        options={[
                            { value: 'all', label: 'All Students' },
                            ...students.map(s => ({
                                value: s._id,
                                label: `${s.firstName} ${s.lastName}`
                            }))
                        ]}
                    />
                </div>
            </Card>

            <div className="grid gap-4">
                {filteredProgress.length === 0 ? (
                    <Card>
                        <div className="text-center py-12">
                            <TrendingUp className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                            <p className="text-gray-600">No progress data found</p>
                        </div>
                    </Card>
                ) : (
                    filteredProgress.map((item) => {
                        const lesson = item.lesson as any;
                        const enrollment = item.enrollment as any;
                        const student = enrollment?.student;

                        return (
                            <Card key={item._id}>
                                <div className="flex items-start gap-4">
                                    <div className="mt-1">
                                        {getStatusIcon(item.status)}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <h3 className="text-lg font-bold">
                                                {lesson?.title || 'Unknown Lesson'}
                                            </h3>
                                            <Badge variant={getStatusBadge(item.status)}>
                                                {item.status.replace('_', ' ').toUpperCase()}
                                            </Badge>
                                        </div>
                                        {student && (
                                            <p className="text-sm text-gray-600 mb-2">
                                                Student: {student.firstName} {student.lastName}
                                            </p>
                                        )}
                                        <div className="flex gap-4 text-sm text-gray-500">
                                            <span>Time Spent: {formatDuration(item.timeSpent)}</span>
                                            {item.completedAt && (
                                                <span>
                                                    Completed: {new Date(item.completedAt).toLocaleDateString()}
                                                </span>
                                            )}
                                            <span>
                                                Last Accessed: {new Date(item.lastAccessedAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        );
                    })
                )}
            </div>
        </div>
    );
}
