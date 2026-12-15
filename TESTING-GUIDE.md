# Testing Guide - Course Content Features

## Quick Start

### 1. Start Backend (NestJS)
```bash
cd lms-nestjs/lms-nestjs
npm run start:dev
```

Backend will run on: `http://localhost:3000`
Swagger docs: `http://localhost:3000/api/docs`

### 2. Start Frontend (Next.js)
```bash
npm run dev
```

Frontend will run on: `http://localhost:3001`

## Testing Workflow

### Step 1: Create a Course
1. Go to `http://localhost:3001/courses`
2. Click "Add New Course"
3. Fill in course details
4. Click "Create Course"

### Step 2: Add Course Content
1. Click on the created course
2. Click "Manage Content" button
3. Add sections (e.g., "Introduction", "Advanced Topics")
4. Add lessons to each section

### Step 3: Upload Lesson Content
1. Click "Edit" button on any lesson
2. **Add Video URL**:
   - YouTube: `https://www.youtube.com/watch?v=dQw4w9WgXcQ`
   - Vimeo: `https://vimeo.com/123456789`
   - Direct: Any `.mp4` URL
3. **Upload Resources**:
   - Click upload area or drag files
   - Supported: PDF, DOC, PPT, Videos
   - Max size: 100MB
4. View uploaded resources with download links

### Step 4: Create Student & Enrollment
1. Go to `http://localhost:3001/students`
2. Create a new student
3. Go to `http://localhost:3001/enrollments`
4. Create enrollment (select student and course)

### Step 5: Test Learning Experience
1. Go to enrollment detail page
2. Click "Start Learning" button
3. **Learning Page Features**:
   - Select lessons from sidebar
   - Watch videos in player
   - Download resources
   - Mark lessons as complete
   - Track progress automatically

### Step 6: Verify Progress Tracking
1. Mark several lessons as complete
2. Check progress stats at top of learning page
3. Go back to enrollment detail page
4. Verify progress percentage updated

## API Testing (Swagger)

Visit: `http://localhost:3000/api/docs`

### Test Resources API
1. **Upload File**:
   - POST `/api/v1/resources/upload`
   - Select file (PDF, video, etc.)
   - Get back file URL

2. **Create Resource**:
   - POST `/api/v1/resources`
   - Body:
   ```json
   {
     "lessonId": "lesson_id_here",
     "title": "Course Notes.pdf",
     "type": "document",
     "url": "/uploads/filename.pdf",
     "fileSize": 1024000
   }
   ```

3. **Get Resources by Lesson**:
   - GET `/api/v1/resources/lesson/:lessonId`

### Test Lesson Progress API
1. **Create Progress**:
   - POST `/api/v1/lesson-progress`
   - Body:
   ```json
   {
     "studentId": "student_id_here",
     "lessonId": "lesson_id_here",
     "enrollmentId": "enrollment_id_here",
     "status": "in-progress"
   }
   ```

2. **Update Progress**:
   - PATCH `/api/v1/lesson-progress?studentId=xxx&lessonId=yyy`
   - Body:
   ```json
   {
     "status": "completed",
     "completedAt": "2026-04-20T12:00:00Z"
   }
   ```

3. **Get Progress Stats**:
   - GET `/api/v1/lesson-progress/stats/:enrollmentId`
   - Returns: `{ completed: 5, total: 10, percentage: 50 }`

## File Upload Testing

### Test File Upload Directly
```bash
curl -X POST http://localhost:3000/api/v1/resources/upload \
  -F "file=@/path/to/your/file.pdf"
```

Response:
```json
{
  "url": "/uploads/abc123.pdf",
  "fileName": "file.pdf",
  "fileSize": 1024000,
  "mimeType": "application/pdf"
}
```

### Access Uploaded Files
- URL: `http://localhost:3000/uploads/filename.ext`
- Files stored in: `lms-nestjs/lms-nestjs/uploads/`

## Common Issues & Solutions

### Issue: File upload fails
**Solution**: 
- Check file size (max 100MB)
- Ensure `uploads/` folder exists
- Check file permissions

### Issue: Video not playing
**Solution**:
- Verify video URL is correct
- For YouTube: Use full URL with `watch?v=`
- For Vimeo: Use full URL with video ID
- For direct videos: Ensure CORS is enabled

### Issue: Progress not updating
**Solution**:
- Check studentId and lessonId are correct
- Verify enrollment exists
- Check browser console for errors

### Issue: Resources not downloading
**Solution**:
- Verify backend is serving static files
- Check URL format: `http://localhost:3000/uploads/filename`
- Ensure file exists in uploads folder

## Sample Test Data

### Sample Video URLs
```
YouTube: https://www.youtube.com/watch?v=dQw4w9WgXcQ
Vimeo: https://vimeo.com/148751763
Direct: https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4
```

### Sample Course Structure
```
Course: "Web Development Bootcamp"
├── Section 1: "HTML Basics"
│   ├── Lesson 1: "Introduction to HTML"
│   ├── Lesson 2: "HTML Tags"
│   └── Lesson 3: "Forms and Inputs"
├── Section 2: "CSS Fundamentals"
│   ├── Lesson 1: "CSS Selectors"
│   └── Lesson 2: "Flexbox Layout"
└── Section 3: "JavaScript Essentials"
    ├── Lesson 1: "Variables and Data Types"
    └── Lesson 2: "Functions and Scope"
```

## Performance Tips

1. **Large Files**: Use cloud storage (AWS S3, Cloudinary) for production
2. **Video Streaming**: Consider video CDN for better performance
3. **Progress Tracking**: Batch updates to reduce API calls
4. **Caching**: Enable browser caching for static resources

## Next Steps

After testing basic features, try:
1. Upload multiple resources per lesson
2. Test with different video sources
3. Track progress across multiple courses
4. Test with multiple students
5. Verify progress statistics accuracy

## Support

If you encounter issues:
1. Check browser console for errors
2. Check backend logs in terminal
3. Verify MongoDB connection
4. Test APIs in Swagger first
5. Check file permissions in uploads folder
