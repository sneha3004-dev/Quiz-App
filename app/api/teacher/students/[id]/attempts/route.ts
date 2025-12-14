import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getSession } from "@/lib/auth"

// Get specific student's attempts (teacher only)
export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await getSession()
    const { id } = await context.params

    if (!user || user.role !== "teacher") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    const attempts = await sql`
      SELECT 
        a.id,
        a.score,
        a.total_questions,
        a.percentage,
        a.completed_at,
        qs.title as question_set_title,
        u.name as student_name
      FROM attempts a
      JOIN question_sets qs ON a.question_set_id = qs.id
      JOIN users u ON a.student_id = u.id
      WHERE a.student_id = ${id}
      ORDER BY a.completed_at DESC
    `

    return NextResponse.json({ attempts })
  } catch (error) {
    console.error("[v0] Get student attempts error:", error)
    return NextResponse.json({ error: "Failed to fetch student attempts" }, { status: 500 })
  }
}
