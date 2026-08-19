import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { z } from "zod";

const createSchema = z.object({
  name: z.string().trim().min(1).max(200),
  courseId: z.string().min(1),
});

export async function POST(request: NextRequest) {
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "נתונים לא תקינים" }, { status: 400 });
  }
  const course = await prisma.course.findUnique({ where: { id: parsed.data.courseId } });
  if (!course) {
    return NextResponse.json({ error: "קורס לא נמצא" }, { status: 404 });
  }
  const topic = await prisma.topic.create({
    data: { name: parsed.data.name, courseId: parsed.data.courseId },
  });
  return NextResponse.json(topic, { status: 201 });
}
