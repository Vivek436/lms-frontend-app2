# Admin vs Instructor - Role Differences

## Overview
Is LMS application me 3 main roles hain:
1. **Admin** - System administrator (full control)
2. **Instructor** - Course creator/teacher (limited to their courses)
3. **Student** - Course learner (can only view and learn)

----

## 🔴 ADMIN (Administrator)

### Access Level: **FULL SYSTEM ACCESS**

### Permissions:

#### 1. **Courses Management**
- ✅ View ALL courses (sabhi instructors ke)
- ✅ Create new courses
- ✅ Edit ANY course (kisi ka bhi)
- ✅ Delete ANY course
- ✅ Publish/Unpublish ANY course
- ✅ Manage course content (sections, lessons)
- ✅ View course statistics

#### 2. **Students Management**
- ✅ View ALL students
- ✅ Create new students
- ✅ Edit student details
- ✅ Delete students
- ✅ View student progress
- ✅ Manage student enrollments

#### 3. **Instructors Management**
- ✅ View ALL instructors
- ✅ Create new instructors
- ✅ Edit instructor details
- ✅ Delete instructors
- ✅ Activate/Deactivate instructors
- ✅ Assign courses to instructors

#### 4. **Enrollments Management**
- ✅ View ALL enrollments
- ✅ Create manual enrollments
- ✅ Edit enrollment status
- ✅ Delete enrollments
- ✅ View enrollment statistics
- ✅ Filter by student/course/status

#### 5. **Sections & Lessons**
- ✅ View ALL sections and lessons
- ✅ Create sections for ANY course
- ✅ Edit ANY section/lesson
- ✅ Delete ANY section/lesson
- ✅ Reorder sections/lessons

#### 6. **Resources Management**
- ✅ View ALL resources
- ✅ Upload resources for ANY lesson
- ✅ Delete ANY resource
- ✅ Download resources

#### 7. **Progress Tracking**
- ✅ View ALL student progress
- ✅ View system-wide statistics
- ✅ Generate reports

#### 8. **System Settings**
- ✅ Manage system configuration
- ✅ View all notifications
- ✅ Access all features

### Navbar Items (Admin):
```
- Home
- Courses (all courses)
- Students (all students)
- Instructors (all instructors)
- Enrollments (all enrollments)
- Sections (all sections)
- Lessons (all lessons)
- Resources (all resources)
- Progress (all progress)
```

### Use Case:
- **Platform owner/manager**
- **System administrator**
- **Full control over entire LMS**
- **Can manage all users and content**

---

## 🟢 INSTRUCTOR (Teacher/Course Creator)

### Access Level: **LIMITED TO OWN COURSES**

### Permissions:

#### 1. **Courses Management**
- ✅ View ONLY their own courses
- ✅ Create new courses (assigned to them)
- ✅ Edit ONLY their own courses
- ✅ Delete ONLY their own courses
- ✅ Publish/Unpublish their own courses
- ❌ Cannot view/edit other instructors' courses

#### 2. **Students Management**
- ✅ View students enrolled in THEIR courses
- ❌ Cannot create new students
- ❌ Cannot edit student details
- ❌ Cannot delete students
- ✅ View progress of students in THEIR courses

#### 3. **Instructors Management**
- ❌ Cannot view other instructors
- ❌ Cannot create instructors
- ❌ Cannot edit instructors
- ❌ Cannot delete instructors

#### 4. **Enrollments Management**
- ✅ View enrollments for THEIR courses only
- ❌ Cannot create manual enrollments
- ✅ Can view student progress in their courses
- ❌ Cannot delete enrollments
- ✅ Filter by student/course (their courses only)

#### 5. **Sections & Lessons**
- ✅ View sections/lessons of THEIR courses
- ✅ Create sections for THEIR courses
- ✅ Edit sections/lessons of THEIR courses
- ✅ Delete sections/lessons of THEIR courses
- ✅ Reorder sections/lessons in THEIR courses

#### 6. **Resources Management**
- ✅ View resources of THEIR lessons
- ✅ Upload resources for THEIR lessons
- ✅ Delete resources from THEIR lessons
- ✅ Download resources

#### 7. **Progress Tracking**
- ✅ View progress of students in THEIR courses
- ✅ View statistics for THEIR courses
- ❌ Cannot view system-wide statistics

#### 8. **System Settings**
- ❌ No access to system settings
- ✅ View notifications related to their courses
- ❌ Limited feature access

### Navbar Items (Instructor):
```
- Dashboard (instructor dashboard)
- My Courses (only their courses)
- Create Course
- Sections (only their course sections)
- Lessons (only their course lessons)
- Students (only students in their courses)
```

### Use Case:
- **Course creator/teacher**
- **Content creator**
- **Manages only their own courses**
- **Teaches students in their courses**

---

## 🔵 STUDENT (Learner)

### Access Level: **VIEW & LEARN ONLY**

### Permissions:

#### 1. **Courses**
- ✅ Browse published courses
- ✅ View course details
- ✅ Enroll in courses (free or paid)
- ❌ Cannot create/edit/delete courses

#### 2. **Learning**
- ✅ View enrolled courses
- ✅ Watch lessons
- ✅ Track own progress
- ✅ Mark lessons as complete
- ✅ Download resources

#### 3. **Profile**
- ✅ View own profile
- ✅ View own enrollments
- ✅ View own progress
- ❌ Cannot view other students

### Navbar Items (Student):
```
- My Learning (enrolled courses)
- Browse Courses (available courses)
```

### Use Case:
- **Course learner**
- **Watches videos and learns**
- **Tracks own progress**

---

## 📊 Comparison Table

| Feature | Admin | Instructor | Student |
|---------|-------|------------|---------|
| **View All Courses** | ✅ Yes | ❌ No (only own) | ❌ No (only enrolled) |
| **Create Courses** | ✅ Yes | ✅ Yes | ❌ No |
| **Edit Any Course** | ✅ Yes | ❌ No (only own) | ❌ No |
| **Delete Any Course** | ✅ Yes | ❌ No (only own) | ❌ No |
| **Manage Students** | ✅ Yes (all) | ⚠️ Limited (own courses) | ❌ No |
| **Manage Instructors** | ✅ Yes | ❌ No | ❌ No |
| **View All Enrollments** | ✅ Yes | ❌ No (only own courses) | ❌ No (only own) |
| **Create Sections/Lessons** | ✅ Yes (any course) | ✅ Yes (own courses) | ❌ No |
| **Upload Resources** | ✅ Yes (any lesson) | ✅ Yes (own lessons) | ❌ No |
| **View System Stats** | ✅ Yes | ❌ No | ❌ No |
| **System Settings** | ✅ Yes | ❌ No | ❌ No |

---

## 🔐 Authentication & Authorization

### How It Works:

#### 1. **Login**
```typescript
// User logs in with email/password
// Backend returns JWT token with role
{
  token: "jwt_token_here",
  user: {
    _id: "user_id",
    email: "user@example.com",
    role: "admin" | "instructor" | "student",
    firstName: "John",
    lastName: "Doe"
  }
}
```

#### 2. **Role-Based Routing**
```typescript
// Navbar shows different items based on role
const navItems = user?.role === 'admin'
    ? adminNavItems
    : user?.role === 'instructor'
        ? instructorNavItems
        : studentNavItems
```

#### 3. **Backend Protection**
```typescript
// Backend guards protect routes
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'instructor')
@Get('courses')
getCourses() {
  // Only admin and instructor can access
}
```

---

## 🎯 Real-World Example

### Scenario: Creating a Course

#### Admin:
1. Logs in as admin
2. Goes to "Courses" → "Create Course"
3. Fills form, selects ANY instructor
4. Creates course
5. Can edit/delete ANY course
6. Can see ALL courses in system

#### Instructor:
1. Logs in as instructor
2. Goes to "My Courses" → "Create Course"
3. Fills form (automatically assigned to them)
4. Creates course
5. Can ONLY edit/delete THEIR courses
6. Can ONLY see THEIR courses

#### Student:
1. Logs in as student
2. Goes to "Browse Courses"
3. Sees published courses
4. Enrolls in course (free or paid)
5. Goes to "My Learning"
6. Watches lessons and learns
7. ❌ Cannot create/edit courses

---

## 🚀 Summary

### Admin = **Boss** 👑
- Full control
- Manages everything
- Can do anything
- Sees everything

### Instructor = **Teacher** 👨‍🏫
- Creates courses
- Teaches students
- Limited to own courses
- Cannot manage system

### Student = **Learner** 👨‍🎓
- Enrolls in courses
- Watches lessons
- Tracks progress
- Cannot create content

---

## 💡 Key Differences

1. **Scope of Access**
   - Admin: Entire system
   - Instructor: Own courses only
   - Student: Enrolled courses only

2. **Management Rights**
   - Admin: Can manage users, courses, everything
   - Instructor: Can manage own courses only
   - Student: Can only view and learn

3. **Visibility**
   - Admin: Sees all data
   - Instructor: Sees own courses and enrolled students
   - Student: Sees enrolled courses only

4. **Creation Rights**
   - Admin: Can create users, courses, enrollments
   - Instructor: Can create courses, sections, lessons
   - Student: Cannot create anything

---

## 🔧 Technical Implementation

### Role Check in Frontend:
```typescript
// src/hooks/useRoleProtection.ts
const { user } = useAuth();

if (user?.role !== 'admin' && user?.role !== 'instructor') {
  router.push('/learn'); // Redirect students
}
```

### Role Check in Backend:
```typescript
// lms-nestjs/src/auth/guards/roles.guard.ts
@Roles('admin', 'instructor')
@UseGuards(JwtAuthGuard, RolesGuard)
```

---

## 📝 Conclusion

**Admin** aur **Instructor** me main difference yeh hai:

- **Admin** = System ka malik, sab kuch control karta hai
- **Instructor** = Apne courses ka malik, sirf apne courses manage karta hai

Admin ko **pura system** dikhta hai, Instructor ko sirf **apne courses** dikhte hain!
