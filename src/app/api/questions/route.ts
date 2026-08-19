import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { saveUploadedFile } from "@/lib/uploads";

const DIFFICULTIES = new Set(["EASY", "MEDIUM", "HARD"]);
const ALLOWED_TYPES = new Set(["image/png", "image/jpeg"]);
const MAX_SIZE = 20 * 1024 * 1024; // 20MB

export async function POST(request: NextRequest) {
  const form = await request.formData().catch(() => null);
  if (!form) {
    return NextResponse.json({ error: "בקשה לא תקינה" }, { status: 400 });
  }

  const topicId = String(form.get("topicId") ?? "").trim();
  const text = String(form.get("text") ?? "").trim();
  const answer = String(form.get("answer") ?? "").trim();
  const difficulty = String(form.get("difficulty") ?? "").trim();
  const source = String(form.get("source") ?? "").trim();
  const file = form.get("image");

  if (!topicId || !text || !answer || !DIFFICULTIES.has(difficulty)) {
    return NextResponse.json({ error: "חסרים שדות חובה" }, { status: 400 });
  }

  const topic = await prisma.topic.findUnique({ where: { id: topicId } });
  if (!topic) {
    return NextResponse.json({ error: "נושא לא נמצא" }, { status: 404 });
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

  const question = await prisma.question.create({
    data: {
      topicId,
      text,
      answer,
      difficulty,
      source: source || null,
      imagePath,
    },
  });

  return NextResponse.json(question, { status: 201 });
}
