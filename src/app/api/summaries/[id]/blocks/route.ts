import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { z } from "zod";

const createSchema = z.object({ content: z.string().trim().min(1).max(5000) });

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: summaryId } = await params;
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "תוכן לא תקין" }, { status: 400 });
  }
  const summary = await prisma.summary.findUnique({ where: { id: summaryId } });
  if (!summary) {
    return NextResponse.json({ error: "סיכום לא נמצא" }, { status: 404 });
  }
  const last = await prisma.summaryBlock.findFirst({
    where: { summaryId },
    orderBy: { order: "desc" },
  });
  const block = await prisma.summaryBlock.create({
    data: { summaryId, content: parsed.data.content, order: (last?.order ?? -1) + 1 },
  });
  return NextResponse.json(block, { status: 201 });
}
