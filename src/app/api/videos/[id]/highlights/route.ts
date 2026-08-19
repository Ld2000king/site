import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { z } from "zod";

const createSchema = z.object({
  timestampSec: z.number().min(0),
  note: z.string().trim().min(1).max(2000),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: videoId } = await params;
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "נתונים לא תקינים" }, { status: 400 });
  }
  const video = await prisma.video.findUnique({ where: { id: videoId } });
  if (!video) {
    return NextResponse.json({ error: "סרטון לא נמצא" }, { status: 404 });
  }
  const highlight = await prisma.videoHighlight.create({
    data: { videoId, timestampSec: parsed.data.timestampSec, note: parsed.data.note },
  });
  return NextResponse.json(highlight, { status: 201 });
}
