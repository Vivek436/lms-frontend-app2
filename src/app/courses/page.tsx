"use client";

import { useState, useEffect } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import Link from "next/link";
import { useGetCoursesQuery, useDeleteCourseMutation } from "@/store/api";
import { Course, CourseLevel, CourseStatus } from "@/types";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { showSuccess, showError } from "@/lib/toast";
import { useAuth } from "@/contexts/AuthContext";
import {
  Plus,
  Search,
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Trash2,
  Edit,
  Eye,
  Copy,
  Archive,
  Globe,
  Lock,
  TrendingUp,
  BookOpen,
  Clock,
  Star,
  MoreVertical,
} from "lucide-react";

export default function CoursesPage() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("");
  const [status, setStatus] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [deleteCourse] = useDeleteCourseMutation();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  // Check if user is instructor - if yes, filter by their ID
  const isInstructor = user?.role === 'instructor';
  const instructorId = isInstructor ? user?._id : null;
  const debouncedSearch = useDebounce(search.trim());

  // RTK Query - automatic caching and refetching
  // If instructor, filter by their ID automatically (backend also enforces this)
  const { data, isLoading, error, refetch } = useGetCoursesQuery(
    {
      page,
      limit: 12,
      ...(debouncedSearch && { search: debouncedSearch }),
      ...(level && { level }),
      ...(status && { status }),
      ...(instructorId && { instructorId }), // Filter by instructor ID if instructor role
    },
    {
      refetchOnMountOrArgChange: true,
    }
  );
  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, level, status]);

  const handleDeleteClick = (course: Course) => {
    setSelectedCourse(course);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedCourse) return;

    setDeletingId(selectedCourse._id);
    try {
      await deleteCourse(selectedCourse._id).unwrap();
      showSuccess('Course deleted successfully!');
      setShowDeleteModal(false);
      setSelectedCourse(null);
    } catch (error: any) {
      console.error("Failed to delete course:", error);
      showError(error?.data?.message || 'Failed to delete course');
    } finally {
      setDeletingId(null);
    }
  };

  const handleDuplicate = (course: Course) => {
    // In a real app, you would call an API to duplicate
    alert(`Duplicate course: ${course.title}\nThis would create a copy in a real application.`);
  };

  const handleArchive = (course: Course) => {
    // In a real app, you would call an API to archive
    alert(`Archive course: ${course.title}\nThis would archive the course in a real application.`);
  };

  const activeFiltersCount = [search, level, status].filter(Boolean).length;

  if (isLoading) return <LoadingSpinner message="Loading courses..." fullScreen />;
  if (error) return (
    <div className="min-h-screen flex items-center justify-center bg-red-50">
      <div className="text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-red-700 mb-2">Error Loading Courses</h3>
        <p className="text-red-600">Unable to fetch courses. Please try again later.</p>
        <button
          onClick={() => refetch()}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    </div>
  );

  const courses = data?.data?.data || [];
  const meta = data?.data?.meta;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
        {/* Header Section */}
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
                Course Management
              </h1>
              <p className="text-gray-500 mt-1 text-sm">Manage and organize your learning content</p>
            </div>
            <Link
              href="/courses/new"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl hover:from-primary-700 hover:to-primary-800 transition-all duration-200 shadow-md hover:shadow-lg font-medium text-sm sm:text-base"
            >
              <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
              Create New Course
            </Link>
          </div>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <p className="text-xs text-gray-500 mb-1">Total Courses</p>
            <p className="text-2xl font-bold text-gray-800">{meta?.total || 0}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <p className="text-xs text-gray-500 mb-1">Published</p>
            <p className="text-2xl font-bold text-green-600">
              {courses.filter((c: Course) => c.status === CourseStatus.PUBLISHED).length}
            </p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <p className="text-xs text-gray-500 mb-1">Draft</p>
            <p className="text-2xl font-bold text-yellow-600">
              {courses.filter((c: Course) => c.status === CourseStatus.DRAFT).length}
            </p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <p className="text-xs text-gray-500 mb-1">Total Enrollments</p>
            <p className="text-2xl font-bold text-primary-600">
              {courses.reduce((sum: number, c: Course) => sum + (c.enrollmentCount || 0), 0)}
            </p>
          </div>
        </div>

        {/* Search and Filter Bar */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search courses by title, description, or instructor..."
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 transition-all"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
                </button>
              )}
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center justify-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors lg:hidden"
            >
              <Filter className="w-4 h-4" />
              Filters
              {activeFiltersCount > 0 && (
                <span className="ml-1 px-1.5 py-0.5 bg-primary-600 text-white text-xs rounded-full">
                  {activeFiltersCount}
                </span>
              )}
            </button>

            <div className="hidden lg:flex gap-3">
              <select
                className="px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-400 bg-white"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
              >
                <option value="">All Levels</option>
                <option value={CourseLevel.BEGINNER}>Beginner</option>
                <option value={CourseLevel.INTERMEDIATE}>Intermediate</option>
                <option value={CourseLevel.ADVANCED}>Advanced</option>
              </select>

              <select
                className="px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-400 bg-white"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="">All Status</option>
                <option value={CourseStatus.PUBLISHED}>Published</option>
                <option value={CourseStatus.DRAFT}>Draft</option>
                <option value={CourseStatus.ARCHIVED}>Archived</option>
              </select>

              {activeFiltersCount > 0 && (
                <button
                  onClick={() => {
                    setSearch("");
                    setLevel("");
                    setStatus("");
                  }}
                  className="px-4 py-2.5 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Clear all
                </button>
              )}
            </div>
          </div>

          {/* Mobile Filters */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-gray-100 lg:hidden space-y-3">
              <select
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-400 bg-white"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
              >
                <option value="">All Levels</option>
                <option value={CourseLevel.BEGINNER}>Beginner</option>
                <option value={CourseLevel.INTERMEDIATE}>Intermediate</option>
                <option value={CourseLevel.ADVANCED}>Advanced</option>
              </select>

              <select
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-400 bg-white"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="">All Status</option>
                <option value={CourseStatus.PUBLISHED}>Published</option>
                <option value={CourseStatus.DRAFT}>Draft</option>
                <option value={CourseStatus.ARCHIVED}>Archived</option>
              </select>

              {activeFiltersCount > 0 && (
                <button
                  onClick={() => {
                    setSearch("");
                    setLevel("");
                    setStatus("");
                  }}
                  className="w-full px-4 py-2.5 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Clear all filters
                </button>
              )}
            </div>
          )}

          {/* Active Filters Display */}
          {activeFiltersCount > 0 && (
            <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-gray-100">
              {search && (
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-primary-50 text-primary-700 text-xs rounded-lg">
                  Search: {search}
                  <button onClick={() => setSearch("")}>
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {level && (
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-primary-50 text-primary-700 text-xs rounded-lg">
                  Level: {level}
                  <button onClick={() => setLevel("")}>
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {status && (
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-primary-50 text-primary-700 text-xs rounded-lg">
                  Status: {status}
                  <button onClick={() => setStatus("")}>
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
            </div>
          )}
        </div>

        {/* Courses Grid */}
        {courses.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl shadow-sm">
            <div className="inline-flex p-4 bg-gray-100 rounded-full mb-4">
              <BookOpen className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">No courses found</h3>
            <p className="text-gray-500 mb-4">Try adjusting your search or filters</p>
            <button
              onClick={() => {
                setSearch("");
                setLevel("");
                setStatus("");
              }}
              className="px-4 py-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 mb-8">
              {courses.map((course: Course) => (
                <CourseCard
                  key={course._id}
                  course={course}
                  onDelete={handleDeleteClick}
                  onDuplicate={handleDuplicate}
                  onArchive={handleArchive}
                  isDeleting={deletingId === course._id}
                  currentUserId={user?._id}
                  currentUserRole={user?.role}
                />
              ))}
            </div>

            {/* Pagination */}
            {meta && meta.totalPages > 1 && (
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-4 border-t border-gray-200">
                <div className="text-sm text-gray-500">
                  Showing {((page - 1) * 12) + 1} - {Math.min(page * 12, meta.total)} of {meta.total} courses
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="flex items-center gap-1 px-3 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(5, meta.totalPages) }, (_, i) => {
                      let pageNum;
                      if (meta.totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (page <= 3) {
                        pageNum = i + 1;
                      } else if (page >= meta.totalPages - 2) {
                        pageNum = meta.totalPages - 4 + i;
                      } else {
                        pageNum = page - 2 + i;
                      }

                      return (
                        <button
                          key={pageNum}
                          onClick={() => setPage(pageNum)}
                          className={`w-9 h-9 rounded-lg transition-colors ${page === pageNum
                            ? "bg-primary-600 text-white"
                            : "hover:bg-gray-100 text-gray-700"
                            }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                    disabled={page >= meta.totalPages}
                    className="flex items-center gap-1 px-3 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setSelectedCourse(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Course"
        message={`Are you sure you want to delete "${selectedCourse?.title}"? This action cannot be undone and all associated data will be permanently removed.`}
        confirmText="Delete Course"
        cancelText="Cancel"
        isLoading={!!deletingId}
        variant="danger"
      />
    </div>
  );
}

function CourseCard({
  course,
  onDelete,
  onDuplicate,
  onArchive,
  isDeleting,
  currentUserId,
  currentUserRole
}: {
  course: Course;
  onDelete: (course: Course) => void;
  onDuplicate: (course: Course) => void;
  onArchive: (course: Course) => void;
  isDeleting: boolean;
  currentUserId?: string;
  currentUserRole?: string;
}) {
  const [showMenu, setShowMenu] = useState(false);

  // Check if current user can edit/delete this course
  const courseInstructorId = typeof course.instructor === 'string'
    ? course.instructor
    : course.instructor?._id;

  const isAdmin = currentUserRole === 'admin';
  const isOwner = isAdmin || courseInstructorId === currentUserId;

  const statusColors: { [key: string]: string } = {
    [CourseStatus.PUBLISHED]: "bg-green-100 text-green-800",
    [CourseStatus.DRAFT]: "bg-yellow-100 text-yellow-800",
    [CourseStatus.ARCHIVED]: "bg-gray-100 text-gray-800",
  };

  const levelColors: { [key: string]: string } = {
    [CourseLevel.BEGINNER]: "bg-blue-100 text-blue-800",
    [CourseLevel.INTERMEDIATE]: "bg-purple-100 text-purple-800",
    [CourseLevel.ADVANCED]: "bg-orange-100 text-orange-800",
  };

  return (
    <div className="group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 overflow-hidden">
      {/* Status Badge */}
      <div className="absolute top-3 left-3 z-10 flex gap-2">
        <span className={`px-2 py-1 rounded-lg text-xs font-medium ${statusColors[course.status]}`}>
          {course.status}
        </span>
        <span className={`px-2 py-1 rounded-lg text-xs font-medium ${levelColors[course.level]}`}>
          {course.level}
        </span>
      </div>

      {/* Menu Button - Only show if user is owner */}
      {isOwner && (
        <div className="absolute top-3 right-3 z-10">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-1.5 bg-white rounded-lg shadow-sm hover:bg-gray-50 transition-colors"
          >
            <MoreVertical className="w-4 h-4 text-gray-600" />
          </button>

          {showMenu && (
            <>
              <div className="fixed inset-0 z-20" onClick={() => setShowMenu(false)} />
              <div className="absolute right-0 top-8 mt-1 w-48 bg-white rounded-xl shadow-xl border border-gray-100 py-1 z-30">
                <Link href={`/courses/${course._id}`}>
                  <button className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                    <Eye className="w-4 h-4" />
                    View Details
                  </button>
                </Link>
                <Link href={`/courses/${course._id}/edit`}>
                  <button className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                    <Edit className="w-4 h-4" />
                    Edit Course
                  </button>
                </Link>
                <button
                  onClick={() => {
                    onDuplicate(course);
                    setShowMenu(false);
                  }}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <Copy className="w-4 h-4" />
                  Duplicate
                </button>
                <button
                  onClick={() => {
                    onArchive(course);
                    setShowMenu(false);
                  }}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <Archive className="w-4 h-4" />
                  Archive
                </button>
                <div className="border-t border-gray-100 my-1"></div>
                <button
                  onClick={() => {
                    onDelete(course);
                    setShowMenu(false);
                  }}
                  disabled={isDeleting}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              </div>
            </>
          )}
        </div>
      )}

      <Link href={`/courses/${course._id}`}>
        <div className="p-5 pt-12">
          <h3 className="text-lg font-bold text-gray-800 mb-2 line-clamp-2 group-hover:text-primary-600 transition-colors">
            {course.title}
          </h3>
          <p className="text-gray-600 text-sm mb-4 line-clamp-2">
            {course.description}
          </p>

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-2xl font-bold text-primary-600">₹{course.price.toLocaleString()}</span>
              <div className="flex items-center gap-1">
                <TrendingUp className="w-3 h-3 text-gray-400" />
                <span className="text-xs text-gray-500">{course.enrollmentCount || 0} enrolled</span>
              </div>
            </div>

            <div className="flex justify-between items-center text-xs text-gray-500 pt-2 border-t border-gray-100">
              <div className="flex items-center gap-1">
                <BookOpen className="w-3 h-3" />
                <span>{course.totalLessons || 0} lessons</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>{course.durationHours || 0}h</span>
              </div>
              <div className="flex items-center gap-1">
                <Star className="w-3 h-3 text-yellow-400 fill-current" />
                <span>{course.rating?.toFixed(1) || "0.0"}</span>
              </div>
            </div>

            {course.status === CourseStatus.PUBLISHED ? (
              <div className="flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-1 rounded-lg">
                <Globe className="w-3 h-3" />
                Public
              </div>
            ) : course.status === CourseStatus.DRAFT ? (
              <div className="flex items-center gap-1 text-xs text-yellow-600 bg-yellow-50 px-2 py-1 rounded-lg">
                <Lock className="w-3 h-3" />
                Draft
              </div>
            ) : null}
          </div>
        </div>
      </Link>
    </div>
  );
}

