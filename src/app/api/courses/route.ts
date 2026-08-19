import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { z } from "zod";

const createSchema = z.object({ name: z.string().trim().min(1).max(200) });

export async function GET() {
  const courses = await prisma.course.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { topics: true } } },
  });
  return NextResponse.json(courses);
}

export async function POST(request: NextRequest) {
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "שם קורס לא תקין" }, { status: 400 });
  }
  const course = await prisma.course.create({ data: { name: parsed.data.name } });
  return NextResponse.json(course, { status: 201 });
}
