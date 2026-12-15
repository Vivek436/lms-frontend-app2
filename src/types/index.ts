export interface Course {
    _id: string;
    title: string;
    description: string;
    instructor: string | Instructor;
    category: string;
    level: 'beginner' | 'intermediate' | 'advanced';
    price: number;
    duration: number;
    thumbnail?: string;
    isPublished: boolean;
    enrollmentCount: number;
    createdAt: string;
    updatedAt: string;
    totalLessons: number;
    rating: number | string | any;
    durationHours: number;
    status: string;
}

// Enums for Course
export enum CourseLevel {
    BEGINNER = 'beginner',
    INTERMEDIATE = 'intermediate',
    ADVANCED = 'advanced',
}

export enum CourseStatus {
    PUBLISHED = 'published',
    DRAFT = 'draft',
    ARCHIVED = 'archived'
}

export interface Student {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    dateOfBirth?: string;
    enrollmentDate: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    phone: string | number;
    city: string;
    state: string;
    totalCoursesEnrolled: number;
    totalCoursesCompleted: number;
    status: any;
}

// Enums for Student
export enum StudentStatus {
    ACTIVE = 'active',
    INACTIVE = 'inactive',
    SUSPENDED = 'suspended',
}

export interface Instructor {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    bio?: string;
    expertise: string[];
    rating: number;
    totalStudents: number;
    createdAt: string;
    updatedAt: string;
}

export interface Enrollment {
    _id: string;
    student: string | Student;
    course: string | Course;
    enrollmentDate: string;
    status: 'active' | 'completed' | 'dropped';
    progress: number;
    completionDate?: string;
    createdAt: string;
    updatedAt: string;
}

// Enums for Enrollment
export enum EnrollmentStatus {
    ACTIVE = 'active',
    COMPLETED = 'completed',
    DROPPED = 'dropped',
}

export enum PaymentStatus {
    PAID = 'paid',
    PENDING = 'pending',
    FAILED = 'failed',
    REFUNDED = 'refunded',
}

export interface Section {
    _id: string;
    course: string | Course;
    title: string;
    description?: string;
    order: number;
    createdAt: string;
    updatedAt: string;
}

export interface Lesson {
    _id: string;
    section: string | Section;
    title: string;
    description?: string;
    content: string;
    type: 'video' | 'text' | 'quiz' | 'assignment';
    duration: number;
    order: number;
    videoUrl?: string;
    isPublished: boolean;
    createdAt: string;
    updatedAt: string;
}

// Enums for Lesson
export enum LessonType {
    VIDEO = 'video',
    TEXT = 'text',
    QUIZ = 'quiz',
    ASSIGNMENT = 'assignment',
}

export interface Resource {
    _id: string;
    lesson: string | Lesson;
    lessonId?: string | Lesson; // Backend sometimes uses lessonId
    title: string;
    description?: string;
    type: 'pdf' | 'video' | 'document' | 'link' | 'other';
    url?: string; // Backend uses this field
    fileUrl?: string;
    externalUrl?: string;
    fileSize?: number;
    createdAt: string;
    updatedAt: string;
}

// Enums for Resource
export enum ResourceType {
    PDF = 'pdf',
    VIDEO = 'video',
    DOCUMENT = 'document',
    LINK = 'link',
    OTHER = 'other',
}

export interface LessonProgress {
    _id: string;
    enrollment: string | Enrollment;
    lesson: string | Lesson;
    status: 'not_started' | 'in_progress' | 'completed';
    completedAt?: string;
    timeSpent: number;
    lastAccessedAt: string;
    createdAt: string;
    updatedAt: string;
}

// Enums for LessonProgress
export enum ProgressStatus {
    NOT_STARTED = 'not_started',
    IN_PROGRESS = 'in_progress',
    COMPLETED = 'completed',
}

export interface PaginationParams {
    page?: number;
    limit?: number;
    search?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}
