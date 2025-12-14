# API Reference

Complete reference for all API endpoints in the Quiz App.

## Authentication Endpoints

### POST /api/auth/register
Register a new user (teacher or student).

**Request Body:**
\`\`\`json
{
  "email": "user@example.com",
  "password": "securepassword",
  "name": "John Doe",
  "role": "teacher" | "student"
}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe",
    "role": "teacher"
  }
}
\`\`\`

**Errors:**
- 400: Missing required fields
- 409: User already exists

---

### POST /api/auth/login
Login an existing user.

**Request Body:**
\`\`\`json
{
  "email": "user@example.com",
  "password": "securepassword"
}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe",
    "role": "teacher"
  }
}
\`\`\`

**Errors:**
- 400: Missing email or password
- 401: Invalid credentials

---

### POST /api/auth/logout
Logout current user.

**Response:**
\`\`\`json
{
  "success": true
}
\`\`\`

---

### GET /api/auth/me
Get current session information.

**Response:**
\`\`\`json
{
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe",
    "role": "teacher"
  }
}
\`\`\`

**Errors:**
- 401: Not authenticated

---

## Question Set Endpoints

### GET /api/question-sets
Get all question sets with question counts.

**Response:**
\`\`\`json
{
  "questionSets": [
    {
      "id": 1,
      "title": "JavaScript Basics",
      "description": "Test your JS knowledge",
      "teacher_name": "John Doe",
      "question_count": 10,
      "created_at": "2024-01-01T00:00:00Z"
    }
  ]
}
\`\`\`

---

### POST /api/question-sets
Create a new question set (teacher only).

**Request Body:**
\`\`\`json
{
  "title": "JavaScript Basics",
  "description": "Test your JS knowledge"
}
\`\`\`

**Response:**
\`\`\`json
{
  "questionSet": {
    "id": 1,
    "title": "JavaScript Basics",
    "description": "Test your JS knowledge",
    "created_at": "2024-01-01T00:00:00Z"
  }
}
\`\`\`

**Errors:**
- 400: Missing title
- 403: Unauthorized (not a teacher)

---

### GET /api/question-sets/[id]
Get specific question set with all questions.

**Response:**
\`\`\`json
{
  "questionSet": {
    "id": 1,
    "title": "JavaScript Basics",
    "description": "Test your JS knowledge",
    "teacher_name": "John Doe"
  },
  "questions": [
    {
      "id": 1,
      "question_text": "What is JavaScript?",
      "option_a": "A programming language",
      "option_b": "A coffee brand",
      "option_c": "A Java library",
      "option_d": "A text editor"
    }
  ]
}
\`\`\`

**Errors:**
- 404: Question set not found

---

### DELETE /api/question-sets/[id]
Delete a question set (teacher only, own sets only).

**Response:**
\`\`\`json
{
  "success": true
}
\`\`\`

**Errors:**
- 403: Unauthorized
- 404: Question set not found

---

## Question Endpoints

### POST /api/questions
Add a question to a question set (teacher only).

**Request Body:**
\`\`\`json
{
  "questionSetId": 1,
  "questionText": "What is JavaScript?",
  "optionA": "A programming language",
  "optionB": "A coffee brand",
  "optionC": "A Java library",
  "optionD": "A text editor",
  "correctAnswer": "A"
}
\`\`\`

**Response:**
\`\`\`json
{
  "question": {
    "id": 1,
    "question_text": "What is JavaScript?",
    "option_a": "A programming language",
    "option_b": "A coffee brand",
    "option_c": "A Java library",
    "option_d": "A text editor"
  }
}
\`\`\`

**Errors:**
- 400: Missing required fields or invalid correct answer
- 403: Unauthorized
- 404: Question set not found

---

### DELETE /api/questions/[id]
Delete a question (teacher only, own questions only).

**Response:**
\`\`\`json
{
  "success": true
}
\`\`\`

**Errors:**
- 403: Unauthorized
- 404: Question not found

---

## Attempt Endpoints

### POST /api/attempts
Submit a quiz attempt (student only).

**Request Body:**
\`\`\`json
{
  "questionSetId": 1,
  "answers": ["A", "B", "C", "D", "A"]
}
\`\`\`

**Response:**
\`\`\`json
{
  "attempt": {
    "id": 1,
    "score": 4,
    "totalQuestions": 5,
    "percentage": 80.0,
    "completedAt": "2024-01-01T00:00:00Z"
  }
}
\`\`\`

**Errors:**
- 400: Invalid request data
- 403: Unauthorized (not a student)
- 404: Question set not found

---

### GET /api/attempts
Get student's attempts.

**Query Parameters:**
- `questionSetId` (optional): Filter by specific question set

**Response:**
\`\`\`json
{
  "attempts": [
    {
      "id": 1,
      "score": 4,
      "total_questions": 5,
      "percentage": 80.0,
      "completed_at": "2024-01-01T00:00:00Z",
      "question_set_title": "JavaScript Basics"
    }
  ]
}
\`\`\`

**Errors:**
- 401: Not authenticated
- 403: Forbidden (wrong role)

---

## Teacher Analytics Endpoints

### GET /api/teacher/students
Get all students with statistics (teacher only).

**Response:**
\`\`\`json
{
  "students": [
    {
      "id": 2,
      "name": "Jane Smith",
      "email": "jane@example.com",
      "created_at": "2024-01-01T00:00:00Z",
      "total_attempts": 5,
      "average_score": 75.5
    }
  ]
}
\`\`\`

**Errors:**
- 403: Unauthorized (not a teacher)

---

### GET /api/teacher/students/[id]/attempts
Get specific student's attempts (teacher only).

**Response:**
\`\`\`json
{
  "attempts": [
    {
      "id": 1,
      "score": 4,
      "total_questions": 5,
      "percentage": 80.0,
      "completed_at": "2024-01-01T00:00:00Z",
      "question_set_title": "JavaScript Basics",
      "student_name": "Jane Smith"
    }
  ]
}
\`\`\`

**Errors:**
- 403: Unauthorized (not a teacher)

---

## Error Responses

All endpoints may return these common errors:

\`\`\`json
{
  "error": "Error message description"
}
\`\`\`

**Common Status Codes:**
- 200: Success
- 400: Bad Request (invalid input)
- 401: Unauthorized (not authenticated)
- 403: Forbidden (authenticated but not authorized)
- 404: Not Found
- 409: Conflict (e.g., user already exists)
- 500: Internal Server Error

---

## Authentication

All protected endpoints require a valid session cookie. The session is created automatically upon successful login or registration and is stored as an HTTP-only cookie.

**Session Cookie:**
- Name: `session`
- Type: HTTP-only
- Max Age: 7 days
- Secure: true (in production)

---

## Rate Limiting

Currently, no rate limiting is implemented. For production use, consider adding rate limiting middleware to prevent abuse.

---

## CORS

CORS is handled by Next.js. For development, all origins are allowed. For production, configure allowed origins in your deployment settings.
