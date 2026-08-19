import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import AddPastExamForm from "@/components/AddPastExamForm";
import ExamModeBuilder from "@/components/ExamModeBuilder";
import DeleteButton from "@/components/DeleteButton";

function formatPastExamLabel(p: { title: string; year: number | null; session: string | null; semester: string | null }) {
  const parts = [p.title];
  if (p.year) parts.push(String(p.year));
  if (p.session) parts.push(`מועד ${p.session}`);
  if (p.semester) parts.push(`סמסטר ${p.semester}`);
  return parts.join(" · ");
}

export default async function PastExamsPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      pastExams: {
        orderBy: { createdAt: "desc" },
        include: { _count: { select: { questions: true } } },
      },
    },
  });

  if (!course) notFound();

  const recentPapers = await prisma.examModePaper.findMany({
    where: { courseId },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  return (
    <div className="space-y-10">
      <div>
        <Link href={`/courses/${courseId}`} className="text-sm text-indigo-600 hover:underline">
          → {course.name}
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">מבחני עבר</h1>
        <p className="mt-1 text-sm text-slate-500">
          מוסיפים כל מבחן עבר עם השאלות שלו לפי מספר (שאלה 1, שאלה 2 וכו׳), ואז ״מצב
          בחינה״ מרכיב מבחן חדש שמערבב שאלות מאותו מספר בין מבחנים שונים — ומייצא PDF
          להדפסה.
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-800">הוספת מבחן עבר</h2>
        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <AddPastExamForm courseId={course.id} />
        </div>

        {course.pastExams.length === 0 ? (
          <p className="text-sm text-slate-500">עדיין לא הוספתם מבחני עבר.</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {course.pastExams.map((pastExam) => (
              <li
                key={pastExam.id}
                className="flex items-center justify-between rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200"
              >
                <Link
                  href={`/courses/${courseId}/past-exams/${pastExam.id}`}
                  className="flex-1"
                >
                  <p className="font-medium text-slate-800">{formatPastExamLabel(pastExam)}</p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {pastExam._count.questions} שאלות
                  </p>
                </Link>
                <DeleteButton
                  url={`/api/past-exams/${pastExam.id}`}
                  confirmText={`למחוק את "${pastExam.title}" וכל השאלות בו?`}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-800">מצב בחינה</h2>
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <ExamModeBuilder
            courseId={course.id}
            pastExams={course.pastExams.map((p) => ({
              id: p.id,
              label: formatPastExamLabel(p),
              questionCount: p._count.questions,
            }))}
          />
        </div>

        {recentPapers.length > 0 && (
          <div>
            <h3 className="mb-2 text-sm font-semibold text-slate-700">מבחנים שנוצרו לאחרונה</h3>
            <ul className="space-y-2">
              {recentPapers.map((paper) => (
                <li key={paper.id}>
                  <Link
                    href={`/courses/${courseId}/past-exams/mode/${paper.id}`}
                    className="block rounded-xl bg-white px-4 py-3 text-sm shadow-sm ring-1 ring-slate-200 hover:ring-indigo-300"
                  >
                    {paper.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
