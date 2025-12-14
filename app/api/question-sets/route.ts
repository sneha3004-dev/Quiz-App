import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getSession } from "@/lib/auth"

// Get all question sets
export async function GET() {
  try {
    console.log("[v0] Fetching question sets...")

    const questionSets = await sql`
      SELECT 
        qs.id,
        qs.title,
        qs.description,
        qs.created_at,
        u.name as teacher_name,
        COUNT(q.id)::integer as question_count
      FROM question_sets qs
      LEFT JOIN users u ON qs.teacher_id = u.id
      LEFT JOIN questions q ON qs.id = q.question_set_id
      GROUP BY qs.id, u.name
      ORDER BY qs.created_at DESC
    `

    console.log("[v0] Question sets fetched successfully:", questionSets.length)
    return NextResponse.json({ questionSets })
  } catch (error) {
    console.error("[v0] Get question sets error:", error)
    return NextResponse.json(
      { error: "Failed to fetch question sets", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    )
  }
}

// Create new question set (teacher only)
export async function POST(request: NextRequest) {
  try {
    const user = await getSession()

    if (!user || user.role !== "teacher") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    const { title, description } = await request.json()

    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 })
    }

    const result = await sql`
      INSERT INTO question_sets (title, description, teacher_id)
      VALUES (${title}, ${description || ""}, ${user.id})
      RETURNING id, title, description, created_at
    `

    return NextResponse.json({ questionSet: result[0] })
  } catch (error) {
    console.error("[v0] Create question set error:", error)
    return NextResponse.json({ error: "Failed to create question set" }, { status: 500 })
  }
}
