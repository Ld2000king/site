import Link from "next/link";
import { prisma } from "@/lib/db";
import AddInlineForm from "@/components/AddInlineForm";
import DeleteButton from "@/components/DeleteButton";

export default async function DashboardPage() {
  const courses = await prisma.course.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { topics: true } } },
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">הקורסים שלי</h1>
        <p className="mt-1 text-sm text-slate-500">
          כל קורס מכיל נושאים, ובכל נושא אפשר להעלות סרטונים, סיכומים ושאלות מבחן.
        </p>
      </div>

      <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 className="mb-3 text-sm font-semibold text-slate-700">קורס חדש</h2>
        <AddInlineForm url="/api/courses" placeholder="שם הקורס, למשל: חדו״א 1" />
      </div>

      {courses.length === 0 ? (
        <p className="text-slate-500">עדיין אין קורסים. הוסיפו קורס כדי להתחיל.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {courses.map((course) => (
            <li
              key={course.id}
              className="flex items-center justify-between rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:ring-indigo-300"
            >
              <Link href={`/courses/${course.id}`} className="flex-1">
                <h3 className="font-semibold text-slate-900">{course.name}</h3>
                <p className="mt-1 text-sm text-slate-500">
                  {course._count.topics} נושאים
                </p>
              </Link>
              <DeleteButton
                url={`/api/courses/${course.id}`}
                confirmText={`למחוק את הקורס "${course.name}" וכל הנושאים בתוכו?`}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
