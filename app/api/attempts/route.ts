import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getSession } from "@/lib/auth"

// Submit quiz attempt (student only)
export async function POST(request: NextRequest) {
  try {
    const user = await getSession()

    if (!user || user.role !== "student") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    const { questionSetId, answers } = await request.json()

    if (!questionSetId || !answers || !Array.isArray(answers)) {
      return NextResponse.json({ error: "Invalid request data" }, { status: 400 })
    }

    // Get correct answers
    const questions = await sql`
      SELECT id, correct_answer 
      FROM questions 
      WHERE question_set_id = ${questionSetId}
      ORDER BY id ASC
    `

    if (questions.length === 0) {
      return NextResponse.json({ error: "Question set not found" }, { status: 404 })
    }

    // Calculate score
    let score = 0
    const answerRecords = []

    for (let i = 0; i < questions.length; i++) {
      const question = questions[i]
      const answer = answers[i]
      const isCorrect = answer === question.correct_answer

      if (isCorrect) score++

      answerRecords.push({
        questionId: question.id,
        selectedAnswer: answer,
        isCorrect,
      })
    }

    const totalQuestions = questions.length
    const percentage = (score / totalQuestions) * 100

    // Create attempt record
    const attemptResult = await sql`
      INSERT INTO attempts (
        student_id, 
        question_set_id, 
        score, 
        total_questions, 
        percentage
      )
      VALUES (
        ${user.id}, 
        ${questionSetId}, 
        ${score}, 
        ${totalQuestions}, 
        ${percentage}
      )
      RETURNING id, score, total_questions, percentage, completed_at
    `

    const attempt = attemptResult[0]

    // Insert answer records
    for (const record of answerRecords) {
      await sql`
        INSERT INTO attempt_answers (
          attempt_id, 
          question_id, 
          selected_answer, 
          is_correct
        )
        VALUES (
          ${attempt.id}, 
          ${record.questionId}, 
          ${record.selectedAnswer}, 
          ${record.isCorrect}
        )
      `
    }

    return NextResponse.json({
      attempt: {
        id: attempt.id,
        score: attempt.score,
        totalQuestions: attempt.total_questions,
        percentage: Number.parseFloat(attempt.percentage),
        completedAt: attempt.completed_at,
      },
    })
  } catch (error) {
    console.error("[v0] Submit attempt error:", error)
    return NextResponse.json({ error: "Failed to submit attempt" }, { status: 500 })
  }
}

// Get student's attempts
export async function GET(request: NextRequest) {
  try {
    const user = await getSession()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const questionSetId = searchParams.get("questionSetId")

    let attempts

    if (user.role === "student") {
      if (questionSetId) {
        attempts = await sql`
          SELECT 
            a.id,
            a.score,
            a.total_questions,
            a.percentage,
            a.completed_at,
            qs.title as question_set_title
          FROM attempts a
          JOIN question_sets qs ON a.question_set_id = qs.id
          WHERE a.student_id = ${user.id} AND a.question_set_id = ${questionSetId}
          ORDER BY a.completed_at DESC
        `
      } else {
        attempts = await sql`
          SELECT 
            a.id,
            a.score,
            a.total_questions,
            a.percentage,
            a.completed_at,
            qs.title as question_set_title
          FROM attempts a
          JOIN question_sets qs ON a.question_set_id = qs.id
          WHERE a.student_id = ${user.id}
          ORDER BY a.completed_at DESC
        `
      }
    } else {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    return NextResponse.json({ attempts })
  } catch (error) {
    console.error("[v0] Get attempts error:", error)
    return NextResponse.json({ error: "Failed to fetch attempts" }, { status: 500 })
  }
}
