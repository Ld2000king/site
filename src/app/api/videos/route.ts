import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { saveUploadedFile } from "@/lib/uploads";

const ALLOWED_TYPES = new Set([
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "video/x-matroska",
]);
const MAX_SIZE = 4 * 1024 * 1024 * 1024; // 4GB

export async function POST(request: NextRequest) {
  const form = await request.formData().catch(() => null);
  if (!form) {
    return NextResponse.json({ error: "בקשה לא תקינה" }, { status: 400 });
  }

  const title = String(form.get("title") ?? "").trim();
  const topicId = String(form.get("topicId") ?? "").trim();
  const file = form.get("file");

  if (!title || !topicId || !(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "חסרים שדות חובה" }, { status: 400 });
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "הקובץ גדול מדי" }, { status: 400 });
  }
  if (file.type && !ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json({ error: "סוג קובץ וידאו לא נתמך" }, { status: 400 });
  }

  const topic = await prisma.topic.findUnique({ where: { id: topicId } });
  if (!topic) {
    return NextResponse.json({ error: "נושא לא נמצא" }, { status: 404 });
  }

  const { relPath, size, mimeType } = await saveUploadedFile(file, "videos");

  const video = await prisma.video.create({
    data: { title, topicId, filePath: relPath, size, mimeType },
  });

  return NextResponse.json(video, { status: 201 });
}
