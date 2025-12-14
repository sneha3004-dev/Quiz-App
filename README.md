# Quiz App

A modern, full-stack quiz application built with Next.js, shadcn UI, and Neon database.

## Features

### For Teachers
- Create and manage question sets
- Add, edit, and delete questions with multiple choice options
- View all registered students
- Track student performance, scores, and attempt history
- View detailed analytics per student

### For Students
- Browse available quiz question sets
- Take quizzes with a clean, intuitive interface
- Multiple attempts allowed for each quiz
- Track personal progress and scores
- View detailed results with pass/fail status

## Tech Stack

- **Framework:** Next.js 16 with App Router
- **UI Library:** shadcn UI with Radix UI components
- **Styling:** Tailwind CSS v4
- **Database:** Neon (PostgreSQL)
- **Authentication:** Custom JWT-based auth with bcrypt password hashing
- **TypeScript:** Full type safety

## Getting Started

### Prerequisites

1. A Neon database connection (already configured via integration)
2. Environment variables set up

### Required Environment Variables

Add these to your Vercel project (already available via Neon integration):
- `DATABASE_URL` - Your Neon database connection string
- `JWT_SECRET` - Secret key for JWT tokens (auto-generated or set manually)

To add environment variables:
1. Go to the **Vars** section in the in-chat sidebar
2. Add any missing variables

### Database Setup

The database schema will be automatically created when you run the SQL script:

1. The script `scripts/001_create_tables.sql` contains all necessary tables
2. Run it directly from v0 (no need to leave the platform)

Tables created:
- `users` - Stores teacher and student accounts
- `question_sets` - Quiz collections created by teachers
- `questions` - Individual questions with multiple choice options
- `attempts` - Student quiz attempt records
- `attempt_answers` - Detailed answers for each attempt

### Running the App

The app is ready to deploy or run in development mode:

\`\`\`bash
npm run dev
\`\`\`

Visit `http://localhost:3000` to see the app.

## User Roles

### Teacher Account
- Register with role "teacher"
- Access teacher dashboard at `/teacher`
- Create question sets and add questions
- View student analytics

### Student Account
- Register with role "student"
- Access student dashboard at `/student`
- Browse and take quizzes
- View attempt history and scores

## Features

### Authentication
- Secure registration and login
- Role-based access control (teacher/student)
- JWT-based sessions with HTTP-only cookies
- Password hashing with bcrypt

### Teacher Dashboard
- **Question Sets Manager:** Create, view, and delete quiz question sets
- **Question Manager:** Add and remove questions from each set
- **Students Manager:** View all students, their average scores, and attempt history

### Student Dashboard
- **Quiz Browser:** Browse all available quizzes with descriptions
- **Quiz Interface:** Clean, modern quiz-taking experience with progress tracking
- **My Attempts:** View all past attempts with scores and performance badges

### Quiz Taking
- Question navigation (next/previous)
- Visual progress indicator
- Question overview with quick navigation
- Answer validation before submission
- Detailed results page with score breakdown
- Option to retake quizzes unlimited times

## API Routes

All backend functionality is handled through Next.js API routes:

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current session

### Question Sets
- `GET /api/question-sets` - Get all question sets
- `POST /api/question-sets` - Create question set (teacher only)
- `GET /api/question-sets/[id]` - Get specific question set with questions
- `DELETE /api/question-sets/[id]` - Delete question set (teacher only)

### Questions
- `POST /api/questions` - Add question to set (teacher only)
- `DELETE /api/questions/[id]` - Delete question (teacher only)

### Attempts
- `POST /api/attempts` - Submit quiz attempt (student only)
- `GET /api/attempts` - Get student's attempts

### Teacher Analytics
- `GET /api/teacher/students` - Get all students with stats (teacher only)
- `GET /api/teacher/students/[id]/attempts` - Get specific student's attempts (teacher only)

## Security Features

- Password hashing with bcrypt (10 rounds)
- JWT-based authentication with secure cookies
- HTTP-only cookies to prevent XSS attacks
- Role-based authorization on all protected routes
- Server-side session validation
- SQL injection prevention with parameterized queries

## Design

The app features a clean, modern design with:
- Professional gradient backgrounds
- Card-based layouts for easy scanning
- Responsive design for all screen sizes
- Accessible components with proper ARIA labels
- Color-coded performance badges
- Smooth transitions and hover effects

## Deployment

Deploy to Vercel with one click:
1. Click the "Publish" button in v0
2. Your Neon database integration will be automatically connected
3. Set your JWT_SECRET in the environment variables

## Support

For issues or questions, visit [vercel.com/help](https://vercel.com/help) to open a support ticket.
