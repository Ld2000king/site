import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { deleteUploadedFile } from "@/lib/uploads";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const questions = await prisma.pastExamQuestion.findMany({
    where: { pastExamId: id },
    select: { imagePath: true },
  });

  await prisma.pastExam.delete({ where: { id } }).catch(() => null);

  await Promise.all(
    questions.filter((q) => q.imagePath).map((q) => deleteUploadedFile(q.imagePath!))
  );

  return NextResponse.json({ ok: true });
}
