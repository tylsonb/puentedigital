"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { AppShell } from "@/components/app-shell";
import { Badge, ProgressBar } from "@/components/ui";
import { LEVEL_LABELS, type Course, type Lesson } from "@/lib/types";
import { ArrowLeft, CheckCircle2, Clock, PlayCircle } from "lucide-react";

function AcademiaCursoInner() {
  const params = useParams<{ courseId: string }>();
  const courseId = params.courseId;

  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [enrollmentId, setEnrollmentId] = useState<string | null>(null);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const [{ data: c }, { data: ls }, { data: enr }] = await Promise.all([
        supabase.from("pd_courses").select("*").eq("id", courseId).single(),
        supabase.from("pd_lessons").select("*").eq("course_id", courseId).order("position"),
        supabase.from("pd_enrollments").select("id").eq("course_id", courseId).eq("auth_user_id", data.user.id).maybeSingle(),
      ]);
      setCourse(c);
      setLessons(ls ?? []);
      if (enr) {
        setEnrollmentId(enr.id);
        const { data: prog } = await supabase.from("pd_lesson_progress").select("lesson_id").eq("enrollment_id", enr.id);
        setCompletedIds(new Set((prog ?? []).map((p) => p.lesson_id)));
        const firstIncomplete = (ls ?? []).find((l) => !(prog ?? []).some((p) => p.lesson_id === l.id));
        setActiveLesson(firstIncomplete ?? ls?.[0] ?? null);
      }
      setLoading(false);
    });
  }, [courseId]);

  async function toggleComplete(lesson: Lesson) {
    if (!enrollmentId || saving) return;
    const supabase = createClient();
    setSaving(true);
    let nextSet: Set<string>;
    if (completedIds.has(lesson.id)) {
      await supabase.from("pd_lesson_progress").delete().eq("enrollment_id", enrollmentId).eq("lesson_id", lesson.id);
      nextSet = new Set([...completedIds].filter((x) => x !== lesson.id));
    } else {
      await supabase.from("pd_lesson_progress").insert({ enrollment_id: enrollmentId, lesson_id: lesson.id });
      nextSet = new Set([...completedIds, lesson.id]);
    }
    setCompletedIds(nextSet);
    if (nextSet.size === lessons.length) {
      await supabase.from("pd_enrollments").update({ status: "completed" }).eq("id", enrollmentId);
    } else {
      await supabase.from("pd_enrollments").update({ status: "active" }).eq("id", enrollmentId);
    }
    setSaving(false);
  }

  const pct = lessons.length ? Math.round((completedIds.size / lessons.length) * 100) : 0;
  const allDone = lessons.length > 0 && completedIds.size === lessons.length;

  return (
    <AppShell role="emprendedor">
      <div className="space-y-6">
        <Link href="/emprendedor/academia" className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-brand-700">
          <ArrowLeft className="h-4 w-4" /> Volver a mi academia
        </Link>

        {loading ? (
          <div className="h-96 animate-pulse rounded-2xl bg-slate-100" />
        ) : !course || !enrollmentId ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-slate-600">No estás inscrito en este curso.</p>
            <Link href={`/cursos/${course?.slug ?? ""}`} className="mt-4 inline-block text-sm font-semibold text-brand-700">
              Ir al curso
            </Link>
          </div>
        ) : (
          <>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge tone="blue">{LEVEL_LABELS[course.level]}</Badge>
                    <Badge tone={allDone ? "green" : "slate"}>{allDone ? "Completado" : "En curso"}</Badge>
                  </div>
                  <h1 className="mt-2 text-xl font-bold text-slate-900">{course.title}</h1>
                </div>
                <div className="w-48">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">{completedIds.size}/{lessons.length} lecciones</span>
                    <span className="font-semibold text-slate-900">{pct}%</span>
                  </div>
                  <ProgressBar value={pct} className="mt-2" />
                </div>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-5">
              {/* Lecciones */}
              <div className="lg:col-span-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <h2 className="px-2 text-sm font-semibold uppercase tracking-wide text-slate-400">Lecciones</h2>
                  <ol className="mt-2 space-y-1">
                    {lessons.map((l, i) => {
                      const done = completedIds.has(l.id);
                      const active = activeLesson?.id === l.id;
                      return (
                        <li key={l.id}>
                          <button
                            onClick={() => setActiveLesson(l)}
                            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                              active ? "bg-brand-50 text-brand-900" : "text-slate-700 hover:bg-slate-50"
                            }`}
                          >
                            {done ? (
                              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
                            ) : (
                              <PlayCircle className={`h-5 w-5 shrink-0 ${active ? "text-brand-600" : "text-slate-300"}`} />
                            )}
                            <span className="min-w-0 flex-1">
                              <span className="block truncate font-medium">{i + 1}. {l.title}</span>
                              <span className="flex items-center gap-1 text-xs text-slate-400">
                                <Clock className="h-3 w-3" /> {l.duration_min} min
                              </span>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </div>

              {/* Contenido */}
              <div className="lg:col-span-3">
                {activeLesson ? (
                  <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
                    <Badge tone="blue">Lección {lessons.findIndex((l) => l.id === activeLesson.id) + 1} de {lessons.length}</Badge>
                    <h2 className="mt-3 text-xl font-bold text-slate-900">{activeLesson.title}</h2>
                    <div className="mt-4 rounded-xl bg-slate-50 p-5">
                      <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">{activeLesson.content}</p>
                    </div>
                    <div className="mt-6 flex items-center justify-between">
                      <button
                        onClick={() => toggleComplete(activeLesson)}
                        disabled={saving}
                        className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition ${
                          completedIds.has(activeLesson.id)
                            ? "border border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            : "bg-brand-600 text-white hover:bg-brand-700"
                        } disabled:opacity-60`}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        {completedIds.has(activeLesson.id) ? "Lección completada" : "Marcar como completada"}
                      </button>
                      <div className="flex gap-2">
                        {(() => {
                          const idx = lessons.findIndex((l) => l.id === activeLesson.id);
                          const prev = lessons[idx - 1];
                          const next = lessons[idx + 1];
                          return (
                            <>
                              {prev && (
                                <button onClick={() => setActiveLesson(prev)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">
                                  ← Anterior
                                </button>
                              )}
                              {next && (
                                <button onClick={() => setActiveLesson(next)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">
                                  Siguiente →
                                </button>
                              )}
                            </>
                          );
                        })()}
                      </div>
                    </div>
                    {allDone && (
                      <div className="mt-6 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
                        ¡Felicitaciones! Completaste todas las lecciones de este curso.
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
                    Selecciona una lección para comenzar.
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}

export default function AcademiaCursoPage() {
  return (
    <Suspense fallback={null}>
      <AcademiaCursoInner />
    </Suspense>
  );
}
