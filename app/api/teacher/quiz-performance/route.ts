import { NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getSession } from "@/lib/auth"

// Get quiz performance data for all students
export async function GET() {
  try {
    const user = await getSession()

    if (!user || user.role !== "teacher") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    const performance = await sql`
      SELECT 
        u.id as student_id,
        u.name as student_name,
        qs.id as quiz_id,
        qs.title as quiz_title,
        COUNT(a.id)::integer as attempt_count,
        AVG(a.percentage)::numeric as avg_score,
        MAX(a.percentage)::numeric as best_score,
        MAX(a.completed_at) as last_attempt
      FROM users u
      JOIN attempts a ON u.id = a.student_id
      JOIN question_sets qs ON a.question_set_id = qs.id
      WHERE u.role = 'student'
      GROUP BY u.id, u.name, qs.id, qs.title
      ORDER BY u.name, qs.title
    `

    return NextResponse.json({ performance })
  } catch (error) {
    console.error("[v0] Get quiz performance error:", error)
    return NextResponse.json({ error: "Failed to fetch quiz performance" }, { status: 500 })
  }
}
