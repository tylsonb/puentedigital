"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { AppShell } from "@/components/app-shell";
import { Badge, ProgressBar } from "@/components/ui";
import { LEVEL_LABELS, type Course, type Enrollment } from "@/lib/types";
import { ArrowRight, BookOpen, GraduationCap } from "lucide-react";

interface Row extends Enrollment {
  course?: Course;
  completed: number;
  total: number;
}

export default function AcademiaPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const { data: enr } = await supabase
        .from("pd_enrollments")
        .select("*")
        .eq("auth_user_id", data.user.id)
        .order("enrolled_at", { ascending: false });
      const enrollments = (enr ?? []) as Enrollment[];
      if (!enrollments.length) {
        setLoading(false);
        return;
      }
      const courseIds = enrollments.map((e) => e.course_id);
      const [{ data: courses }, { data: lessons }] = await Promise.all([
        supabase.from("pd_courses").select("*").in("id", courseIds),
        supabase.from("pd_lessons").select("id, course_id").in("course_id", courseIds),
      ]);
      const result: Row[] = [];
      for (const e of enrollments) {
        const { count } = await supabase
          .from("pd_lesson_progress")
          .select("id", { count: "exact", head: true })
          .eq("enrollment_id", e.id);
        const total = (lessons ?? []).filter((l) => l.course_id === e.course_id).length;
        result.push({
          ...e,
          course: (courses ?? []).find((c) => c.id === e.course_id),
          completed: count ?? 0,
          total,
        });
      }
      setRows(result);
      setLoading(false);
    });
  }, []);

  return (
    <AppShell role="emprendedor">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Mi academia</h1>
          <p className="mt-1 text-slate-600">Tus cursos inscritos y tu progreso de aprendizaje.</p>
        </div>

        {loading ? (
          <div className="space-y-3">{[1, 2].map((i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-100" />)}</div>
        ) : rows.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <GraduationCap className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 text-slate-600">Aún no estás inscrito en ningún curso.</p>
            <Link href="/cursos" className="mt-4 inline-flex items-center gap-1 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
              Explorar cursos <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {rows.map((r) => {
              const pct = r.total ? Math.round((r.completed / r.total) * 100) : 0;
              return (
                <Link
                  key={r.id}
                  href={`/emprendedor/academia/${r.course_id}`}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-brand-300"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                        <BookOpen className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900">{r.course?.title ?? "Curso"}</h3>
                        {r.course && <p className="text-xs text-slate-500">{LEVEL_LABELS[r.course.level]} · {r.course.duration_hours} h</p>}
                      </div>
                    </div>
                    <Badge tone={r.status === "completed" ? "green" : "blue"}>
                      {r.status === "completed" ? "Completado" : "En curso"}
                    </Badge>
                  </div>
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500">{r.completed} de {r.total} lecciones</span>
                      <span className="font-semibold text-slate-900">{pct}%</span>
                    </div>
                    <ProgressBar value={pct} className="mt-2" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
