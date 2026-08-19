import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import VideoUploadForm from "@/components/VideoUploadForm";
import SummaryUploadForm from "@/components/SummaryUploadForm";
import QuestionForm from "@/components/QuestionForm";
import DeleteButton from "@/components/DeleteButton";

const DIFFICULTY_LABELS: Record<string, string> = {
  EASY: "קל",
  MEDIUM: "בינוני",
  HARD: "קשה",
};

export default async function TopicPage({
  params,
}: {
  params: Promise<{ courseId: string; topicId: string }>;
}) {
  const { courseId, topicId } = await params;
  const topic = await prisma.topic.findUnique({
    where: { id: topicId },
    include: {
      course: true,
      videos: { orderBy: { createdAt: "desc" }, include: { _count: { select: { highlights: true } } } },
      summaries: { orderBy: { createdAt: "desc" }, include: { _count: { select: { blocks: true } } } },
      questions: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!topic || topic.courseId !== courseId) notFound();

  return (
    <div className="space-y-10">
      <div>
        <Link href={`/courses/${courseId}`} className="text-sm text-indigo-600 hover:underline">
          → {topic.course.name}
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">{topic.name}</h1>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-800">סרטונים</h2>
        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <VideoUploadForm topicId={topic.id} />
        </div>
        {topic.videos.length > 0 && (
          <ul className="grid gap-3 sm:grid-cols-2">
            {topic.videos.map((video) => (
              <li
                key={video.id}
                className="flex items-center justify-between rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200"
              >
                <Link
                  href={`/courses/${courseId}/topics/${topicId}/videos/${video.id}`}
                  className="flex-1"
                >
                  <p className="font-medium text-slate-800">{video.title}</p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {video._count.highlights} נקודות חשובות
                  </p>
                </Link>
                <DeleteButton
                  url={`/api/videos/${video.id}`}
                  confirmText={`למחוק את הסרטון "${video.title}"?`}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-800">סיכומים</h2>
        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <SummaryUploadForm topicId={topic.id} />
        </div>
        {topic.summaries.length > 0 && (
          <ul className="grid gap-3 sm:grid-cols-2">
            {topic.summaries.map((summary) => (
              <li
                key={summary.id}
                className="flex items-center justify-between rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200"
              >
                <Link
                  href={`/courses/${courseId}/topics/${topicId}/summaries/${summary.id}`}
                  className="flex-1"
                >
                  <p className="font-medium text-slate-800">{summary.title}</p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {summary._count.blocks} קטעים{summary.filePath ? " · כולל PDF" : ""}
                  </p>
                </Link>
                <DeleteButton
                  url={`/api/summaries/${summary.id}`}
                  confirmText={`למחוק את הסיכום "${summary.title}"?`}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-800">בנק שאלות</h2>
        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <QuestionForm topicId={topic.id} />
        </div>
        {topic.questions.length > 0 && (
          <ul className="space-y-2">
            {topic.questions.map((q) => (
              <li
                key={q.id}
                className="flex items-start justify-between gap-4 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200"
              >
                <div className="flex-1">
                  <div className="mb-1 flex gap-2 text-xs text-slate-400">
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-600">
                      {DIFFICULTY_LABELS[q.difficulty] ?? q.difficulty}
                    </span>
                    {q.source && <span>{q.source}</span>}
                  </div>
                  <p className="line-clamp-2 text-sm text-slate-800">{q.text}</p>
                </div>
                <DeleteButton url={`/api/questions/${q.id}`} confirmText="למחוק את השאלה?" />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
