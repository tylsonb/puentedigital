"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Badge, ProgressBar } from "@/components/ui";
import { formatCLP, LEVEL_LABELS, type Course, type Lesson } from "@/lib/types";
import { ArrowLeft, CheckCircle2, Clock, PlayCircle, User } from "lucide-react";

export function CourseDetail({
  course,
  lessons,
  categoryName,
}: {
  course: Course;
  lessons: Lesson[];
  categoryName: string;
}) {
  const router = useRouter();
  const [enrolled, setEnrolled] = useState<{ id: string; completed: number; total: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) {
        setLoading(false);
        return;
      }
      const { data: enr } = await supabase
        .from("pd_enrollments")
        .select("id, status")
        .eq("course_id", course.id)
        .eq("auth_user_id", data.user.id)
        .maybeSingle();
      if (enr) {
        const { count } = await supabase
          .from("pd_lesson_progress")
          .select("id", { count: "exact", head: true })
          .eq("enrollment_id", enr.id);
        setEnrolled({ id: enr.id, completed: count ?? 0, total: lessons.length });
      }
      setLoading(false);
    });
  }, [course.id, lessons.length]);

  async function enroll() {
    setEnrolling(true);
    const supabase = createClient();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) {
      router.push(`/login?next=/cursos/${course.slug}`);
      return;
    }
    const { data: enr, error } = await supabase
      .from("pd_enrollments")
      .insert({ course_id: course.id, auth_user_id: auth.user.id })
      .select("id")
      .single();
    if (!error && enr) {
      setEnrolled({ id: enr.id, completed: 0, total: lessons.length });
    }
    setEnrolling(false);
  }

  const progress = enrolled && enrolled.total ? Math.round((enrolled.completed / enrolled.total) * 100) : 0;

  return (
    <div className="space-y-6">
      <Link href="/cursos" className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-brand-700">
        <ArrowLeft className="h-4 w-4" /> Volver a la academia
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="blue">{categoryName}</Badge>
          <Badge tone="slate">{LEVEL_LABELS[course.level]}</Badge>
        </div>
        <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">{course.title}</h1>
        <p className="mt-3 text-slate-700 leading-relaxed">{course.description}</p>
        <div className="mt-5 flex flex-wrap items-center gap-5 text-sm text-slate-600">
          <span className="flex items-center gap-1"><Clock className="h-4 w-4" /> {course.duration_hours} horas</span>
          <span className="flex items-center gap-1"><User className="h-4 w-4" /> {course.instructor}</span>
          <span className="text-lg font-bold text-brand-700">{course.price_clp === 0 ? "Gratis" : formatCLP(course.price_clp)}</span>
        </div>

        {enrolled ? (
          <div className="mt-6 rounded-xl bg-brand-50 p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-brand-900">Tu progreso</span>
              <span className="font-semibold text-brand-700">{progress}%</span>
            </div>
            <ProgressBar value={progress} className="mt-2 bg-brand-100" />
            <Link
              href={`/emprendedor/academia/${course.id}`}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
            >
              <PlayCircle className="h-4 w-4" /> {progress === 100 ? "Repasar curso" : "Continuar aprendiendo"}
            </Link>
          </div>
        ) : (
          <button
            onClick={enroll}
            disabled={enrolling || loading}
            className="mt-6 rounded-lg bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {enrolling ? "Inscribiendo…" : "Comenzar curso gratis"}
          </button>
        )}
      </div>

      {/* Lecciones */}
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Contenido del curso</h2>
        <ol className="mt-4 divide-y divide-slate-100">
          {lessons.map((l, i) => (
            <li key={l.id} className="flex items-center gap-4 py-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-600">
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-slate-900">{l.title}</p>
                <p className="flex items-center gap-1 text-xs text-slate-500">
                  <Clock className="h-3 w-3" /> {l.duration_min} min
                </p>
              </div>
              {enrolled && enrolled.completed > i && (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
              )}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
