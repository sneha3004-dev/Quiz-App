import { type NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getSession } from "@/lib/auth";

// Update question (teacher only)
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getSession();
    const { id } = await context.params;

    if (!user || user.role !== "teacher") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { questionText, optionA, optionB, optionC, optionD, correctAnswer } =
      await request.json();

    // Validate input
    if (
      !questionText ||
      !optionA ||
      !optionB ||
      !optionC ||
      !optionD ||
      !correctAnswer
    ) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 },
      );
    }

    if (!["A", "B", "C", "D"].includes(correctAnswer)) {
      return NextResponse.json(
        { error: "Invalid correct answer" },
        { status: 400 },
      );
    }

    // Check if question belongs to teacher's question set
    const questions = await sql`
      SELECT q.id
      FROM questions q
      JOIN question_sets qs ON q.question_set_id = qs.id
      WHERE q.id = ${id} AND qs.teacher_id = ${user.id}
    `;

    if (questions.length === 0) {
      return NextResponse.json(
        { error: "Question not found or unauthorized" },
        { status: 404 },
      );
    }

    const result = await sql`
      UPDATE questions
      SET
        question_text = ${questionText},
        option_a = ${optionA},
        option_b = ${optionB},
        option_c = ${optionC},
        option_d = ${optionD},
        correct_answer = ${correctAnswer}
      WHERE id = ${id}
      RETURNING id, question_text, option_a, option_b, option_c, option_d
    `;

    return NextResponse.json({ question: result[0] });
  } catch (error) {
    console.error("[v0] Update question error:", error);
    return NextResponse.json(
      { error: "Failed to update question" },
      { status: 500 },
    );
  }
}

// Delete question (teacher only)
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getSession();
    const { id } = await context.params;

    if (!user || user.role !== "teacher") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // Check if question belongs to teacher's question set
    const questions = await sql`
      SELECT q.id
      FROM questions q
      JOIN question_sets qs ON q.question_set_id = qs.id
      WHERE q.id = ${id} AND qs.teacher_id = ${user.id}
    `;

    if (questions.length === 0) {
      return NextResponse.json(
        { error: "Question not found or unauthorized" },
        { status: 404 },
      );
    }

    await sql`DELETE FROM questions WHERE id = ${id}`;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[v0] Delete question error:", error);
    return NextResponse.json(
      { error: "Failed to delete question" },
      { status: 500 },
    );
  }
}
