import Link from "next/link";
import { MATH_TEMPLATES } from "@/lib/math/templates";

export default function MathPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">תרגילי מתמטיקה</h1>
        <p className="mt-1 text-sm text-slate-500">
          בכל נושא נוצרים תרגילים חדשים באופן אקראי בכל פעם, עם פתרון מלא.
        </p>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2">
        {MATH_TEMPLATES.map((t) => (
          <li
            key={t.id}
            className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:ring-indigo-300"
          >
            <Link href={`/math/${t.id}`}>
              <h3 className="font-semibold text-slate-900">{t.label}</h3>
              <p className="mt-1 text-sm text-slate-500">{t.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
