import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { z } from "zod";

const createSchema = z.object({
  courseId: z.string().min(1),
  title: z.string().trim().min(1).max(200),
  year: z.number().int().min(1900).max(2200).nullable().optional(),
  session: z.string().trim().max(20).nullable().optional(),
  semester: z.string().trim().max(20).nullable().optional(),
});

export async function POST(request: NextRequest) {
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "נתונים לא תקינים" }, { status: 400 });
  }
  const { courseId, title, year, session, semester } = parsed.data;

  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) {
    return NextResponse.json({ error: "קורס לא נמצא" }, { status: 404 });
  }

  const pastExam = await prisma.pastExam.create({
    data: {
      courseId,
      title,
      year: year ?? null,
      session: session || null,
      semester: semester || null,
    },
  });

  return NextResponse.json(pastExam, { status: 201 });
}
