import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import SummaryBlocks from "@/components/SummaryBlocks";

export default async function SummaryPage({
  params,
}: {
  params: Promise<{ courseId: string; topicId: string; summaryId: string }>;
}) {
  const { courseId, topicId, summaryId } = await params;
  const summary = await prisma.summary.findUnique({
    where: { id: summaryId },
    include: {
      topic: true,
      blocks: { orderBy: { order: "asc" } },
    },
  });

  if (!summary || summary.topicId !== topicId) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={`/courses/${courseId}/topics/${topicId}`}
          className="text-sm text-indigo-600 hover:underline"
        >
          → {summary.topic.name}
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">{summary.title}</h1>
        {summary.filePath && (
          <a
            href={`/api/files/${summary.filePath}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-block text-sm text-indigo-600 hover:underline"
          >
            פתיחת קובץ ה-PDF המקורי ({summary.fileName})
          </a>
        )}
      </div>

      <SummaryBlocks
        summaryId={summary.id}
        initialBlocks={summary.blocks.map((b) => ({ id: b.id, content: b.content, isKey: b.isKey }))}
      />
    </div>
  );
}
