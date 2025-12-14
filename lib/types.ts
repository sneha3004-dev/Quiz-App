// Shared type definitions for the Quiz App

export interface User {
  id: number
  email: string
  name: string
  role: "teacher" | "student"
}

export interface QuestionSet {
  id: number
  title: string
  description: string
  teacher_id: number
  teacher_name?: string
  question_count?: number
  created_at: string
  updated_at?: string
}

export interface Question {
  id: number
  question_set_id: number
  question_text: string
  option_a: string
  option_b: string
  option_c: string
  option_d: string
  correct_answer: "A" | "B" | "C" | "D"
  created_at?: string
}

export interface Attempt {
  id: number
  student_id: number
  question_set_id: number
  score: number
  total_questions: number
  percentage: number
  started_at?: string
  completed_at: string
  question_set_title?: string
  student_name?: string
}

export interface AttemptAnswer {
  id: number
  attempt_id: number
  question_id: number
  selected_answer: "A" | "B" | "C" | "D"
  is_correct: boolean
}

export interface Student {
  id: number
  name: string
  email: string
  total_attempts: number
  average_score: number
  created_at: string
}

export interface ApiResponse<T> {
  success?: boolean
  error?: string
  data?: T
}
