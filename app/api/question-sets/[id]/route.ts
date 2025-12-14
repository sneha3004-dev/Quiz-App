import { type NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getSession } from "@/lib/auth";

// Get specific question set with questions
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;

    const questionSets = await sql`
      SELECT
        qs.id,
        qs.title,
        qs.description,
        qs.created_at,
        u.name as teacher_name
      FROM question_sets qs
      LEFT JOIN users u ON qs.teacher_id = u.id
      WHERE qs.id = ${id}
    `;

    if (questionSets.length === 0) {
      return NextResponse.json(
        { error: "Question set not found" },
        { status: 404 },
      );
    }

    const questions = await sql`
      SELECT id, question_text, option_a, option_b, option_c, option_d
      FROM questions
      WHERE question_set_id = ${id}
      ORDER BY id ASC
    `;

    return NextResponse.json({
      questionSet: questionSets[0],
      questions,
    });
  } catch (error) {
    console.error("[v0] Get question set error:", error);
    return NextResponse.json(
      { error: "Failed to fetch question set" },
      { status: 500 },
    );
  }
}

// Update question set (teacher only)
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

    const { title, description } = await request.json();

    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    // Check if question set belongs to teacher
    const questionSets = await sql`
      SELECT id FROM question_sets
      WHERE id = ${id} AND teacher_id = ${user.id}
    `;

    if (questionSets.length === 0) {
      return NextResponse.json(
        { error: "Question set not found or unauthorized" },
        { status: 404 },
      );
    }

    const result = await sql`
      UPDATE question_sets
      SET title = ${title}, description = ${description || ""}
      WHERE id = ${id}
      RETURNING id, title, description, created_at
    `;

    return NextResponse.json({ questionSet: result[0] });
  } catch (error) {
    console.error("[v0] Update question set error:", error);
    return NextResponse.json(
      { error: "Failed to update question set" },
      { status: 500 },
    );
  }
}

// Delete question set (teacher only)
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

    // Check if question set belongs to teacher
    const questionSets = await sql`
      SELECT id FROM question_sets
      WHERE id = ${id} AND teacher_id = ${user.id}
    `;

    if (questionSets.length === 0) {
      return NextResponse.json(
        { error: "Question set not found or unauthorized" },
        { status: 404 },
      );
    }

    await sql`DELETE FROM question_sets WHERE id = ${id}`;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[v0] Delete question set error:", error);
    return NextResponse.json(
      { error: "Failed to delete question set" },
      { status: 500 },
    );
  }
}
