import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { saveUploadedFile } from "@/lib/uploads";

const ALLOWED_TYPES = new Set(["image/png", "image/jpeg"]);
const MAX_SIZE = 20 * 1024 * 1024; // 20MB

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: pastExamId } = await params;
  const form = await request.formData().catch(() => null);
  if (!form) {
    return NextResponse.json({ error: "בקשה לא תקינה" }, { status: 400 });
  }

  const number = Number(form.get("number"));
  const text = String(form.get("text") ?? "").trim();
  const answer = String(form.get("answer") ?? "").trim();
  const file = form.get("image");

  if (!Number.isInteger(number) || number < 1 || !text) {
    return NextResponse.json({ error: "חסרים שדות חובה" }, { status: 400 });
  }

  const pastExam = await prisma.pastExam.findUnique({ where: { id: pastExamId } });
  if (!pastExam) {
    return NextResponse.json({ error: "מבחן לא נמצא" }, { status: 404 });
  }

  let imagePath: string | null = null;
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: "התמונה גדולה מדי" }, { status: 400 });
    }
    if (file.type && !ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json({ error: "סוג תמונה לא נתמך" }, { status: 400 });
    }
    const saved = await saveUploadedFile(file, "questions");
    imagePath = saved.relPath;
  }

  const question = await prisma.pastExamQuestion.create({
    data: {
      pastExamId,
      number,
      text,
      answer: answer || null,
      imagePath,
    },
  });

  return NextResponse.json(question, { status: 201 });
}
