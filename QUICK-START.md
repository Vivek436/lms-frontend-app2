# 🚀 Quick Start Guide - Course Content Features

## 1. Start the Application

### Backend
```bash
cd lms-nestjs/lms-nestjs
npm run start:dev
```
✅ Backend: `http://localhost:3000`
✅ API Docs: `http://localhost:3000/api/docs`

### Frontend
```bash
npm run dev
```
✅ Frontend: `http://localhost:3001`

## 2. Create Your First Course with Content

### Step 1: Create Course (2 min)
1. Go to `http://localhost:3001/courses`
2. Click "Add New Course"
3. Fill: Title, Description, Price, Level
4. Click "Create Course"

### Step 2: Add Course Structure (3 min)
1. Click on your course
2. Click "Manage Content"
3. Add sections:
   - Click "Add Section"
   - Enter: "Introduction"
   - Click "Add Section" again
   - Enter: "Advanced Topics"

4. Add lessons to each section:
   - Click "Add Lesson" in "Introduction" section
   - Enter: "Welcome Video"
   - Type: Video
   - Repeat for more lessons

### Step 3: Upload Content (5 min)
1. Click "Edit" button on "Welcome Video" lesson
2. Add video URL:
   ```
   https://www.youtube.com/watch?v=dQw4w9WgXcQ
   ```
3. Upload resources:
   - Click upload area
   - Select PDF/document
   - Wait for upload to complete
4. Click "Save Video URL"

### Step 4: Create Student & Enrollment (2 min)
1. Go to `http://localhost:3001/students`
2. Create student with name and email
3. Go to `http://localhost:3001/enrollments`
4. Create enrollment:
   - Select your student
   - Select your course
   - Set payment status: "paid"

### Step 5: Test Learning Experience (5 min)
1. Go to enrollment detail page
2. Click "Start Learning" button
3. Select lesson from sidebar
4. Watch video
5. Download resources
6. Click "Mark as Complete"
7. See progress update automatically

## 3. Quick Test URLs

After setup, test these pages:

```
Course Content Builder:
http://localhost:3001/courses/[your-course-id]/content

Lesson Editor:
http://localhost:3001/lessons/[your-lesson-id]/edit

Student Learning:
http://localhost:3001/learn/[your-enrollment-id]

API Documentation:
http://localhost:3000/api/docs
```

## 4. Sample Video URLs for Testing

```
YouTube:
https://www.youtube.com/watch?v=dQw4w9WgXcQ

Vimeo:
https://vimeo.com/148751763

Direct MP4:
https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4
```

## 5. Common Commands

### Backend
```bash
# Start development
npm run start:dev

# Build
npm run build

# Start production
npm run start:prod
```

### Frontend
```bash
# Start development
npm run dev

# Build
npm run build

# Start production
npm start
```

## 6. File Upload Limits

- Max file size: 100MB
- Supported formats:
  - Videos: .mp4, .mov, .avi
  - Documents: .pdf, .doc, .docx
  - Presentations: .ppt, .pptx

## 7. Troubleshooting

### Backend not starting?
```bash
# Check MongoDB connection
# Verify .env file exists with MONGODB_URI
```

### File upload failing?
```bash
# Check uploads folder exists
cd lms-nestjs/lms-nestjs
ls -la uploads/
```

### Video not playing?
- Verify URL is correct
- Check browser console for errors
- Try different video source

### Progress not updating?
- Check enrollment ID is correct
- Verify student and lesson IDs match
- Check browser network tab

## 8. API Testing (Swagger)

1. Go to `http://localhost:3000/api/docs`
2. Test file upload:
   - POST `/api/v1/resources/upload`
   - Click "Try it out"
   - Select file
   - Execute
3. Test progress tracking:
   - POST `/api/v1/lesson-progress`
   - Fill in IDs
   - Execute

## 9. Features Checklist

After setup, verify:
- ✅ Course creation works
- ✅ Sections and lessons added
- ✅ Video URL saves
- ✅ File upload works
- ✅ Resources display
- ✅ Learning page loads
- ✅ Video plays
- ✅ Mark complete works
- ✅ Progress updates
- ✅ Stats accurate

## 10. Next Actions

Once basic features work:
1. Upload multiple resources per lesson
2. Test with different video sources
3. Create multiple courses
4. Enroll multiple students
5. Track progress across courses

## Need Help?

Check these files:
- `COURSE-CONTENT-FEATURES.md` - Complete documentation
- `TESTING-GUIDE.md` - Detailed testing steps
- `IMPLEMENTATION-COMPLETE.md` - Implementation summary

---

**Total Setup Time**: ~20 minutes
**Difficulty**: Easy
**Status**: Ready to use ✅
