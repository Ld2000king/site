import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { z } from "zod";

const patchSchema = z.object({ isKey: z.boolean() });

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "נתונים לא תקינים" }, { status: 400 });
  }
  const block = await prisma.summaryBlock
    .update({ where: { id }, data: { isKey: parsed.data.isKey } })
    .catch(() => null);
  if (!block) return NextResponse.json({ error: "לא נמצא" }, { status: 404 });
  return NextResponse.json(block);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.summaryBlock.delete({ where: { id } }).catch(() => null);
  return NextResponse.json({ ok: true });
}
