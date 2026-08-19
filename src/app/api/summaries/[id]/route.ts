import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { deleteUploadedFile } from "@/lib/uploads";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const summary = await prisma.summary.findUnique({ where: { id } });
  if (!summary) return NextResponse.json({ ok: true });

  await prisma.summary.delete({ where: { id } });
  if (summary.filePath) await deleteUploadedFile(summary.filePath);

  return NextResponse.json({ ok: true });
}
