import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { z } from "zod";

const selectionSchema = z.object({
  topicId: z.string().min(1),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
  count: z.number().int().min(1).max(100),
});

const bodySchema = z.object({
  courseId: z.string().min(1),
  title: z.string().trim().min(1).max(200),
  selections: z.array(selectionSchema).min(1),
});

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export async function POST(request: NextRequest) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "נתונים לא תקינים" }, { status: 400 });
  }
  const { courseId, title, selections } = parsed.data;

  const questionIds: string[] = [];
  const shortfalls: string[] = [];

  for (const sel of selections) {
    const candidates = await prisma.question.findMany({
      where: { topicId: sel.topicId, difficulty: sel.difficulty },
      select: { id: true },
    });
    const picked = shuffle(candidates).slice(0, sel.count);
    questionIds.push(...picked.map((q) => q.id));
    if (picked.length < sel.count) {
      const topic = await prisma.topic.findUnique({ where: { id: sel.topicId } });
      shortfalls.push(
        `${topic?.name ?? sel.topicId} (${sel.difficulty}): נמצאו רק ${picked.length} מתוך ${sel.count}`
      );
    }
  }

  if (questionIds.length === 0) {
    return NextResponse.json(
      { error: "לא נמצאו שאלות מתאימות בבנק לפי הבחירה" },
      { status: 400 }
    );
  }

  const exam = await prisma.practiceExam.create({
    data: { title, courseId, questionIds: JSON.stringify(shuffle(questionIds)) },
  });

  return NextResponse.json({ id: exam.id, shortfalls }, { status: 201 });
}
