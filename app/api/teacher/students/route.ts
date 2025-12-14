import { NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getSession } from "@/lib/auth"

// Get all students with their stats (teacher only)
export async function GET() {
  try {
    const user = await getSession()

    if (!user || user.role !== "teacher") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    const students = await sql`
      SELECT 
        u.id,
        u.name,
        u.email,
        u.created_at,
        COUNT(DISTINCT a.id) as total_attempts,
        COALESCE(AVG(a.percentage), 0) as average_score
      FROM users u
      LEFT JOIN attempts a ON u.id = a.student_id
      WHERE u.role = 'student'
      GROUP BY u.id
      ORDER BY u.created_at DESC
    `

    return NextResponse.json({ students })
  } catch (error) {
    console.error("[v0] Get students error:", error)
    return NextResponse.json({ error: "Failed to fetch students" }, { status: 500 })
  }
}
