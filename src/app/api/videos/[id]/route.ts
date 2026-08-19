import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { deleteUploadedFile } from "@/lib/uploads";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const video = await prisma.video.findUnique({ where: { id } });
  if (!video) return NextResponse.json({ ok: true });

  await prisma.video.delete({ where: { id } });
  await deleteUploadedFile(video.filePath);

  return NextResponse.json({ ok: true });
}
