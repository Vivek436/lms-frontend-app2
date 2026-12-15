# Testing Course Creation with Status Field

## Backend Verification

The backend DTO has been updated to accept `status` field:

```typescript
@ApiPropertyOptional({ enum: CourseStatus, default: CourseStatus.DRAFT })
@IsOptional()
@IsEnum(CourseStatus)
status?: CourseStatus;
```

Valid status values:
- `draft` (default)
- `published`
- `archived`

## Test with cURL

```bash
curl -X POST http://localhost:3000/api/v1/courses \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Course",
    "description": "Test description",
    "category": "Programming",
    "price": 999,
    "durationHours": 10,
    "totalLessons": 5,
    "instructorId": "YOUR_INSTRUCTOR_ID",
    "status": "published"
  }'
```

## Frontend Payload

The frontend correctly converts checkbox to status:

```javascript
const payload = {
    ...formData,
    price: parseFloat(formData.price),
    durationHours: parseInt(formData.durationHours),
    totalLessons: parseInt(formData.totalLessons),
    status: formData.isPublished ? 'published' : 'draft',
};

// Remove isPublished from payload
const { isPublished, ...finalPayload } = payload;
```

## Steps to Fix

1. **Restart Backend Server**
   ```bash
   cd lms-nestjs/lms-nestjs
   npm run start:dev
   ```

2. **Verify Backend is Running**
   - Check console for: `🚀 LMS Server running on: http://localhost:3000`
   - No errors about validation or DTO

3. **Test Course Creation**
   - Go to frontend: http://localhost:3001/courses/new
   - Fill in all required fields
   - Check "Publish course" checkbox
   - Click "Create Course"

4. **If Still Getting Error**
   - Check backend console for exact error message
   - Verify the payload being sent (check browser Network tab)
   - Ensure no old cached build files

## Common Issues

### Issue: "property status should not exist"
**Cause**: Backend not restarted after DTO changes
**Fix**: Kill backend process and restart with `npm run start:dev`

### Issue: "property isPublished should not exist"
**Cause**: Frontend sending wrong field name
**Fix**: Already fixed - frontend now sends `status` instead of `isPublished`

### Issue: Backend validation error
**Cause**: Invalid enum value
**Fix**: Ensure sending one of: 'draft', 'published', 'archived'
