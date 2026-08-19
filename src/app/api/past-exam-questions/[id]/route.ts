import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { deleteUploadedFile } from "@/lib/uploads";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const question = await prisma.pastExamQuestion.findUnique({ where: { id } });
  if (!question) return NextResponse.json({ ok: true });

  await prisma.pastExamQuestion.delete({ where: { id } });
  if (question.imagePath) await deleteUploadedFile(question.imagePath);

  return NextResponse.json({ ok: true });
}
