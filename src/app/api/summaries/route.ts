import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { saveUploadedFile } from "@/lib/uploads";

const ALLOWED_TYPES = new Set(["application/pdf"]);
const MAX_SIZE = 200 * 1024 * 1024; // 200MB

export async function POST(request: NextRequest) {
  const form = await request.formData().catch(() => null);
  if (!form) {
    return NextResponse.json({ error: "בקשה לא תקינה" }, { status: 400 });
  }

  const title = String(form.get("title") ?? "").trim();
  const topicId = String(form.get("topicId") ?? "").trim();
  const content = String(form.get("content") ?? "");
  const file = form.get("file");

  if (!title || !topicId) {
    return NextResponse.json({ error: "חסרים שדות חובה" }, { status: 400 });
  }

  const topic = await prisma.topic.findUnique({ where: { id: topicId } });
  if (!topic) {
    return NextResponse.json({ error: "נושא לא נמצא" }, { status: 404 });
  }

  let fileName: string | null = null;
  let filePath: string | null = null;
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: "הקובץ גדול מדי" }, { status: 400 });
    }
    if (file.type && !ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json({ error: "רק קבצי PDF נתמכים" }, { status: 400 });
    }
    const saved = await saveUploadedFile(file, "summaries");
    filePath = saved.relPath;
    fileName = file.name;
  }

  const blocks = content
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  const summary = await prisma.summary.create({
    data: {
      title,
      topicId,
      fileName,
      filePath,
      blocks: {
        create: blocks.map((content, order) => ({ content, order })),
      },
    },
    include: { blocks: { orderBy: { order: "asc" } } },
  });

  return NextResponse.json(summary, { status: 201 });
}
