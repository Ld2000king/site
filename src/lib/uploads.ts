import { mkdir, writeFile, unlink } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

export function getUploadDir(): string {
  const dir = process.env.UPLOAD_DIR || "./uploads";
  return path.resolve(process.cwd(), dir);
}

// Returns a path relative to the upload dir (safe to store in the DB),
// e.g. "videos/<uuid>.mp4". Never includes ".." segments.
export async function saveUploadedFile(
  file: File,
  subfolder: "videos" | "summaries" | "questions"
): Promise<{ relPath: string; size: number; mimeType: string }> {
  const dir = path.join(getUploadDir(), subfolder);
  await mkdir(dir, { recursive: true });

  const ext = sanitizeExt(path.extname(file.name));
  const fileName = `${randomUUID()}${ext}`;
  const absPath = path.join(dir, fileName);

  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(absPath, buffer);

  return {
    relPath: path.posix.join(subfolder, fileName),
    size: buffer.length,
    mimeType: file.type || "application/octet-stream",
  };
}

export async function deleteUploadedFile(relPath: string): Promise<void> {
  const abs = resolveUploadPath(relPath);
  if (!abs) return;
  await unlink(abs).catch(() => {});
}

// Resolves a stored relative path to an absolute path, guaranteed to stay
// inside the upload directory. Returns null if the path tries to escape it.
export function resolveUploadPath(relPath: string): string | null {
  const base = getUploadDir();
  const abs = path.resolve(base, relPath);
  if (abs !== base && !abs.startsWith(base + path.sep)) {
    return null;
  }
  return abs;
}

function sanitizeExt(ext: string): string {
  const clean = ext.toLowerCase().replace(/[^a-z0-9.]/g, "");
  return clean.length > 1 && clean.length <= 10 ? clean : "";
}
