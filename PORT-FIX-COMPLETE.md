# Complete Port Fix - Backend 3002

## Summary
Backend is running on port 3002, but frontend is still trying to connect to port 3000.

## Files Already Updated ✅

1. **Backend Port** - `lms-nestjs/lms-nestjs/.env`
   ```
   PORT=3002
   ```

2. **Frontend API Base URL** - `src/lib/api.ts`
   ```typescript
   const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3002';
   ```

3. **Frontend Environment** - `.env.local`
   ```
   NEXT_PUBLIC_API_URL=http://localhost:3002
   ```

4. **Resource Download Link** - `src/app/lessons/[id]/edit/page.tsx`
   ```typescript
   href={`http://localhost:3002${resource.url}`}
   ```

## How to Apply Changes

### Step 1: Stop Frontend
```bash
# In terminal where frontend is running
Ctrl + C
```

### Step 2: Clear Next.js Cache
```bash
# Delete .next folder
rm -rf .next
# Or on Windows
rmdir /s /q .next
```

### Step 3: Restart Frontend
```bash
npm run dev
```

### Step 4: Clear Browser Cache
- Open DevTools (F12)
- Right-click on refresh button
- Select "Empty Cache and Hard Reload"

OR

- Close all browser tabs
- Clear browser cache completely
- Reopen browser

## Verification

After restart, check:
1. Backend logs should show: `🚀 LMS Server running on: http://localhost:3002`
2. Frontend should connect to `http://localhost:3002/api/v1`
3. Network tab in DevTools should show requests going to port 3002

## If Still Not Working

The issue is browser caching. Try:
1. Use Incognito/Private window
2. Try different browser
3. Check if any service worker is cached (DevTools > Application > Service Workers > Unregister)
