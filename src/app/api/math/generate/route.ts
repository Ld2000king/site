import { NextRequest, NextResponse } from "next/server";
import { getTemplate, type Exercise } from "@/lib/math/templates";

export async function GET(request: NextRequest) {
  const templateId = request.nextUrl.searchParams.get("templateId") ?? "";
  const count = Math.min(20, Math.max(1, Number(request.nextUrl.searchParams.get("count") ?? 5)));

  const template = getTemplate(templateId);
  if (!template) {
    return NextResponse.json({ error: "נושא לא נמצא" }, { status: 404 });
  }

  // Avoid showing the same exercise twice in one batch (the random parameter
  // space is small enough that duplicates happen occasionally by chance).
  const exercises: Exercise[] = [];
  const seen = new Set<string>();
  const maxAttempts = count * 20;
  for (let attempts = 0; exercises.length < count && attempts < maxAttempts; attempts++) {
    const exercise = template.generate();
    if (seen.has(exercise.question)) continue;
    seen.add(exercise.question);
    exercises.push(exercise);
  }

  return NextResponse.json({ exercises });
}
