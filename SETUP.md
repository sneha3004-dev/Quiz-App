# Quiz App Setup Guide

## Quick Start

Your quiz app is ready to use! Follow these steps to get started:

### 1. Run the Database Script

Execute the SQL script to create all necessary tables:

1. Open the file `scripts/001_create_tables.sql`
2. The script will run automatically through your Neon integration
3. This creates tables for users, question sets, questions, and attempts

### 2. Set Environment Variables (Optional)

The following environment variables are available:

**Already Configured (via Neon integration):**
- `DATABASE_URL` - Your Neon database connection string
- All other Neon-related environment variables

**Optional - Add if needed:**
- `JWT_SECRET` - Secret key for JWT tokens
  - If not set, defaults to: `your-secret-key-change-in-production`
  - For production, add a secure random string in the Vars section

### 3. Test the Application

1. **Create a Teacher Account:**
   - Go to the home page
   - Click "Register"
   - Fill in your details and select "Teacher" as role
   - You'll be redirected to the teacher dashboard

2. **Create a Question Set:**
   - In the teacher dashboard, click "Create Question Set"
   - Add a title and description
   - Click "Manage" to add questions

3. **Add Questions:**
   - Click "Add Question"
   - Enter the question text and four options (A, B, C, D)
   - Select the correct answer
   - Submit to add the question

4. **Create a Student Account:**
   - Logout and register again with "Student" role
   - Browse available quizzes in the student dashboard
   - Click "Start Quiz" to take a quiz

5. **Take a Quiz:**
   - Answer all questions
   - Navigate using Previous/Next buttons
   - Submit when complete
   - View your results and score

## Features Overview

### Teacher Features
✓ Create unlimited question sets
✓ Add multiple questions to each set
✓ Delete questions and question sets
✓ View all registered students
✓ Track student scores and attempts
✓ View detailed attempt history per student

### Student Features
✓ Browse all available quizzes
✓ Take quizzes with clean interface
✓ See progress while taking quiz
✓ Multiple attempts allowed
✓ View all past attempts
✓ Performance badges (Excellent, Good, Average, Needs Improvement)

## Architecture

\`\`\`
quiz-app/
├── app/
│   ├── api/              # All API routes
│   │   ├── auth/         # Authentication endpoints
│   │   ├── attempts/     # Quiz attempt submission
│   │   ├── questions/    # Question management
│   │   ├── question-sets/# Question set management
│   │   └── teacher/      # Teacher analytics
│   ├── student/          # Student pages
│   │   └── quiz/[id]/    # Quiz taking page
│   ├── teacher/          # Teacher pages
│   └── page.tsx          # Auth page (login/register)
├── components/
│   ├── auth-form.tsx     # Login/register form
│   ├── header.tsx        # App header with logout
│   ├── student/          # Student components
│   │   ├── student-dashboard.tsx
│   │   ├── quiz-browser.tsx
│   │   ├── quiz-interface.tsx
│   │   ├── quiz-results.tsx
│   │   └── my-attempts.tsx
│   └── teacher/          # Teacher components
│       ├── teacher-dashboard.tsx
│       ├── question-sets-manager.tsx
│       ├── question-manager.tsx
│       └── students-manager.tsx
├── lib/
│   ├── auth.ts           # Authentication utilities
│   └── db.ts             # Database client
└── scripts/
    └── 001_create_tables.sql  # Database schema
\`\`\`

## Database Schema

**users**
- id, email, password_hash, name, role (teacher/student)

**question_sets**
- id, title, description, teacher_id, timestamps

**questions**
- id, question_set_id, question_text, option_a/b/c/d, correct_answer

**attempts**
- id, student_id, question_set_id, score, total_questions, percentage, timestamps

**attempt_answers**
- id, attempt_id, question_id, selected_answer, is_correct

## Troubleshooting

### Database Connection Issues
- Verify your Neon integration is connected in the Connect section
- Check that DATABASE_URL is available in environment variables

### Authentication Issues
- Clear browser cookies and try again
- Ensure JWT_SECRET is set for production environments

### Questions Not Showing
- Verify the question set has questions added
- Check that questions were saved successfully

### Can't Access Teacher/Student Pages
- Verify you're logged in with the correct role
- Check the middleware (proxy.ts) is protecting routes correctly

## Next Steps

1. Add more question sets to build your quiz library
2. Invite students to register and take quizzes
3. Monitor student progress through the teacher dashboard
4. Export data or add additional analytics as needed

## Need Help?

- Check the main README.md for detailed API documentation
- Visit [vercel.com/help](https://vercel.com/help) for support
- Review the code comments for implementation details
