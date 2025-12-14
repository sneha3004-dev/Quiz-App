import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getSession } from "@/lib/auth"

// Add question to a question set (teacher only)
export async function POST(request: NextRequest) {
  try {
    const user = await getSession()

    if (!user || user.role !== "teacher") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    const { questionSetId, questionText, optionA, optionB, optionC, optionD, correctAnswer } = await request.json()

    // Validate input
    if (!questionSetId || !questionText || !optionA || !optionB || !optionC || !optionD || !correctAnswer) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 })
    }

    if (!["A", "B", "C", "D"].includes(correctAnswer)) {
      return NextResponse.json({ error: "Invalid correct answer" }, { status: 400 })
    }

    // Verify question set belongs to teacher
    const questionSets = await sql`
      SELECT id FROM question_sets 
      WHERE id = ${questionSetId} AND teacher_id = ${user.id}
    `

    if (questionSets.length === 0) {
      return NextResponse.json({ error: "Question set not found or unauthorized" }, { status: 404 })
    }

    const result = await sql`
      INSERT INTO questions (
        question_set_id, 
        question_text, 
        option_a, 
        option_b, 
        option_c, 
        option_d, 
        correct_answer
      )
      VALUES (
        ${questionSetId}, 
        ${questionText}, 
        ${optionA}, 
        ${optionB}, 
        ${optionC}, 
        ${optionD}, 
        ${correctAnswer}
      )
      RETURNING id, question_text, option_a, option_b, option_c, option_d
    `

    return NextResponse.json({ question: result[0] })
  } catch (error) {
    console.error("[v0] Create question error:", error)
    return NextResponse.json({ error: "Failed to create question" }, { status: 500 })
  }
}
