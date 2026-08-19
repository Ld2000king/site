import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import AddInlineForm from "@/components/AddInlineForm";
import DeleteButton from "@/components/DeleteButton";

export default async function CoursePage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      topics: {
        orderBy: { createdAt: "desc" },
        include: {
          _count: { select: { videos: true, summaries: true, questions: true } },
        },
      },
    },
  });

  if (!course) notFound();

  return (
    <div className="space-y-8">
      <div>
        <Link href="/" className="text-sm text-indigo-600 hover:underline">
          → כל הקורסים
        </Link>
        <div className="mt-2 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">{course.name}</h1>
          <Link
            href={`/courses/${course.id}/past-exams`}
            className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-900"
          >
            מבחני עבר ומצב בחינה
          </Link>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 className="mb-3 text-sm font-semibold text-slate-700">נושא חדש</h2>
        <AddInlineForm
          url="/api/topics"
          extraBody={{ courseId: course.id }}
          placeholder="שם הנושא, למשל: אינטגרלים"
        />
      </div>

      {course.topics.length === 0 ? (
        <p className="text-slate-500">עדיין אין נושאים בקורס הזה.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {course.topics.map((topic) => (
            <li
              key={topic.id}
              className="flex items-center justify-between rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:ring-indigo-300"
            >
              <Link href={`/courses/${course.id}/topics/${topic.id}`} className="flex-1">
                <h3 className="font-semibold text-slate-900">{topic.name}</h3>
                <p className="mt-1 text-sm text-slate-500">
                  {topic._count.videos} סרטונים · {topic._count.summaries} סיכומים ·{" "}
                  {topic._count.questions} שאלות
                </p>
              </Link>
              <DeleteButton
                url={`/api/topics/${topic.id}`}
                confirmText={`למחוק את הנושא "${topic.name}" וכל התוכן בתוכו?`}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
