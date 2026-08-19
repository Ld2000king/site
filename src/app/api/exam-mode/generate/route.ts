import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { z } from "zod";

const bodySchema = z.object({
  courseId: z.string().min(1),
  title: z.string().trim().min(1).max(200),
  pastExamIds: z.array(z.string().min(1)).optional(),
});

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export async function POST(request: NextRequest) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "נתונים לא תקינים" }, { status: 400 });
  }
  const { courseId, title, pastExamIds } = parsed.data;

  const questions = await prisma.pastExamQuestion.findMany({
    where: {
      pastExam: {
        courseId,
        ...(pastExamIds && pastExamIds.length > 0 ? { id: { in: pastExamIds } } : {}),
      },
    },
    orderBy: { number: "asc" },
  });

  if (questions.length === 0) {
    return NextResponse.json(
      { error: "אין שאלות זמינות במבחני העבר שנבחרו" },
      { status: 400 }
    );
  }

  const byNumber = new Map<number, typeof questions>();
  for (const q of questions) {
    const list = byNumber.get(q.number) ?? [];
    list.push(q);
    byNumber.set(q.number, list);
  }

  const numbers = [...byNumber.keys()].sort((a, b) => a - b);
  const selectedIds = numbers.map((n) => pickRandom(byNumber.get(n)!).id);

  const paper = await prisma.examModePaper.create({
    data: { courseId, title, questionIds: JSON.stringify(selectedIds) },
  });

  return NextResponse.json({ id: paper.id }, { status: 201 });
}
