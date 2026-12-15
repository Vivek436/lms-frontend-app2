# LMS Frontend - Learning Management System

Complete frontend application for the LMS built with Next.js 14, React, TypeScript, and Tailwind CSS.

## Features

### Core Modules
- **Courses Management** - Create, update, view, and manage courses
- **Students Portal** - Student profiles and enrollment tracking
- **Instructors Dashboard** - Instructor management and course assignments
- **Enrollments** - Track student enrollments and progress
- **Sections** - Organize course content into sections
- **Lessons** - Create video, text, quiz, and assignment lessons
- **Resources** - Upload and manage learning materials
- **Progress Tracking** - Monitor student learning progress

### UI Components
- Responsive design with Tailwind CSS
- Reusable UI components (Button, Card, Input, Select, Badge)
- Loading states and error handling
- Clean and modern interface

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **Icons**: Lucide React
- **Form Handling**: React Hook Form + Zod
- **State Management**: Zustand
- **Data Fetching**: React Query

## Getting Started

### Prerequisites
- Node.js 18+ installed
- Backend API running on `http://localhost:3001`

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create `.env.local` file:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
src/
├── app/                    # Next.js app router pages
│   ├── courses/           # Course pages
│   ├── students/          # Student pages
│   ├── instructors/       # Instructor pages
│   ├── enrollments/       # Enrollment pages
│   ├── sections/          # Section pages
│   ├── lessons/           # Lesson pages
│   ├── resources/         # Resource pages
│   ├── progress/          # Progress tracking pages
│   └── layout.tsx         # Root layout
├── components/            # React components
│   ├── ui/               # Reusable UI components
│   ├── Navbar.tsx        # Navigation bar
│   └── Providers.tsx     # Context providers
├── lib/                  # Utility functions
│   ├── api.ts           # API client and endpoints
│   └── utils.ts         # Helper functions
└── types/               # TypeScript type definitions
    └── index.ts         # All type definitions
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## API Integration

The frontend connects to the NestJS backend API. All API calls are centralized in `src/lib/api.ts`:

- **Courses API**: CRUD operations for courses
- **Students API**: Student management
- **Instructors API**: Instructor management
- **Enrollments API**: Enrollment tracking
- **Sections API**: Section management
- **Lessons API**: Lesson CRUD and ordering
- **Resources API**: File uploads and downloads
- **Progress API**: Learning progress tracking

## Key Features

### Course Content Management
- Create courses with sections and lessons
- Support for multiple lesson types (video, text, quiz, assignment)
- Drag-and-drop ordering (coming soon)
- Rich content editor

### Student Progress Tracking
- Real-time progress monitoring
- Lesson completion tracking
- Time spent analytics
- Enrollment status management

### Resource Management
- File upload support
- Multiple resource types (PDF, video, documents, links)
- Download functionality
- External link integration

## Environment Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:3001  # Backend API URL
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## License

MIT License
