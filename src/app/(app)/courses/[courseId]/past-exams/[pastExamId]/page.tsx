import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import PastExamQuestionForm from "@/components/PastExamQuestionForm";
import DeleteButton from "@/components/DeleteButton";

export default async function PastExamDetailPage({
  params,
}: {
  params: Promise<{ courseId: string; pastExamId: string }>;
}) {
  const { courseId, pastExamId } = await params;
  const pastExam = await prisma.pastExam.findUnique({
    where: { id: pastExamId },
    include: { questions: { orderBy: { number: "asc" } } },
  });

  if (!pastExam || pastExam.courseId !== courseId) notFound();

  const nextNumber = (pastExam.questions.at(-1)?.number ?? 0) + 1;

  return (
    <div className="space-y-6">
      <div>
        <Link href={`/courses/${courseId}/past-exams`} className="text-sm text-indigo-600 hover:underline">
          → מבחני עבר
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">{pastExam.title}</h1>
      </div>

      <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
        <PastExamQuestionForm pastExamId={pastExam.id} nextNumber={nextNumber} />
      </div>

      {pastExam.questions.length === 0 ? (
        <p className="text-sm text-slate-500">עדיין אין שאלות במבחן הזה.</p>
      ) : (
        <ol className="space-y-3">
          {pastExam.questions.map((q) => (
            <li
              key={q.id}
              className="flex items-start justify-between gap-4 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200"
            >
              <div className="flex-1">
                <p className="mb-1 text-xs font-semibold text-slate-400">שאלה {q.number}</p>
                <p className="whitespace-pre-wrap text-sm text-slate-800">{q.text}</p>
                {q.imagePath && (
                  <div className="relative mt-2 h-40 w-full max-w-sm">
                    <Image
                      src={`/api/files/${q.imagePath}`}
                      alt={`תמונת שאלה ${q.number}`}
                      fill
                      className="rounded-lg object-contain"
                      unoptimized
                    />
                  </div>
                )}
                {q.answer && (
                  <p className="mt-2 whitespace-pre-wrap rounded-lg bg-emerald-50 p-2 text-sm text-emerald-900">
                    {q.answer}
                  </p>
                )}
              </div>
              <DeleteButton
                url={`/api/past-exam-questions/${q.id}`}
                confirmText={`למחוק את שאלה ${q.number}?`}
              />
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
