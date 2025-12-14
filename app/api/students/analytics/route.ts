import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getSession } from "@/lib/auth"

// Get student analytics data
export async function GET(request: NextRequest) {
  try {
    const user = await getSession()

    if (!user || user.role !== "student") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    // Get all attempts with scores
    const attempts = await sql`
      SELECT 
        a.id,
        a.score,
        a.total_questions,
        a.percentage,
        a.completed_at,
        qs.title as quiz_title
      FROM attempts a
      JOIN question_sets qs ON a.question_set_id = qs.id
      WHERE a.student_id = ${user.id}
      ORDER BY a.completed_at ASC
    `

    // Calculate statistics
    const totalAttempts = attempts.length
    const avgScore = totalAttempts > 0 ? attempts.reduce((sum, a) => sum + Number(a.percentage), 0) / totalAttempts : 0

    const goodScores = attempts.filter((a) => Number(a.percentage) >= 70).length
    const badScores = attempts.filter((a) => Number(a.percentage) < 70).length

    // Get quiz-wise performance
    const quizPerformance = await sql`
      SELECT 
        qs.title,
        COUNT(a.id)::integer as attempt_count,
        AVG(a.percentage)::numeric as avg_percentage,
        MAX(a.percentage)::numeric as best_percentage
      FROM question_sets qs
      JOIN attempts a ON qs.id = a.question_set_id
      WHERE a.student_id = ${user.id}
      GROUP BY qs.id, qs.title
      ORDER BY attempt_count DESC
    `

    return NextResponse.json({
      totalAttempts,
      avgScore: Number(avgScore.toFixed(2)),
      goodScores,
      badScores,
      attempts: attempts.map((a) => ({
        id: a.id,
        score: a.score,
        totalQuestions: a.total_questions,
        percentage: Number(a.percentage),
        completedAt: a.completed_at,
        quizTitle: a.quiz_title,
      })),
      quizPerformance: quizPerformance.map((q) => ({
        title: q.title,
        attemptCount: q.attempt_count,
        avgPercentage: Number(q.avg_percentage),
        bestPercentage: Number(q.best_percentage),
      })),
    })
  } catch (error) {
    console.error("[v0] Get analytics error:", error)
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 })
  }
}
