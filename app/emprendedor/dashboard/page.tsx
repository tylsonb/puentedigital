"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { AppShell } from "@/components/app-shell";
import { Avatar, Badge, ProgressBar } from "@/components/ui";
import { getRecommendations, levelLabel, type PillarScore } from "@/lib/diagnostico";
import { formatCLP, LEVEL_LABELS, MODALITY_LABELS, type Business, type Course, type Mentor, type Project, type ProjectTask } from "@/lib/types";
import {
  ArrowRight,
  BookOpen,
  Building2,
  ClipboardCheck,
  FolderKanban,
  MessagesSquare,
  Star,
  Store,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";

interface Profile {
  full_name: string | null;
}

interface DiagnosticRow {
  answers: { scores?: PillarScore[]; overall?: number };
  created_at: string;
}

interface ProjectWithTasks extends Project {
  tasks: ProjectTask[];
}

export default function DashboardPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [business, setBusiness] = useState<Business | null>(null);
  const [diagnostic, setDiagnostic] = useState<DiagnosticRow | null>(null);
  const [projects, setProjects] = useState<ProjectWithTasks[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const uid = data.user.id;
      const [p, b, d, proj, c, m] = await Promise.all([
        supabase.from("pd_profiles").select("full_name").eq("auth_user_id", uid).single(),
        supabase.from("pd_businesses").select("*").eq("owner_auth_id", uid).limit(1).maybeSingle(),
        supabase.from("pd_diagnosticos").select("answers, created_at").eq("auth_user_id", uid).order("created_at", { ascending: false }).limit(1).maybeSingle(),
        supabase.from("pd_projects").select("*").eq("owner_auth_id", uid),
        supabase.from("pd_courses").select("*").eq("is_published", true).order("created_at", { ascending: false }).limit(3),
        supabase.from("pd_mentor_profiles").select("*").eq("status", "approved").order("rating", { ascending: false }).limit(3),
      ]);

      setProfile(p.data);
      setBusiness(b.data);
      setDiagnostic(d.data);
      setCourses(c.data ?? []);
      setMentors(m.data ?? []);

      const projs = (proj.data ?? []) as Project[];
      if (projs.length) {
        const { data: tasks } = await supabase
          .from("pd_project_tasks")
          .select("*")
          .in("project_id", projs.map((x) => x.id))
          .order("position");
        setProjects(
          projs.map((pr) => ({
            ...pr,
            tasks: (tasks ?? []).filter((t) => t.project_id === pr.id) as ProjectTask[],
          }))
        );
      }
      setLoading(false);
    });
  }, []);

  const firstName = profile?.full_name?.split(" ")[0] ?? "emprendedor";
  const overall = diagnostic?.answers?.overall ?? null;
  const lvl = overall !== null ? levelLabel(overall) : null;
  const recs = diagnostic?.answers?.scores
    ? getRecommendations({ responses: {}, scores: diagnostic.answers.scores, overall: overall ?? 0 })
    : [];

  return (
    <AppShell role="emprendedor">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Hola, {firstName}</h1>
          <p className="mt-1 text-slate-600">Resumen de tu avance y próximos pasos en PuenteDigital.</p>
        </div>

        {/* Indicador de avance digital */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">Avance digital</span>
              <TrendingUp className="h-5 w-5 text-brand-600" />
            </div>
            {overall !== null && lvl ? (
              <>
                <div className="mt-3 flex items-end gap-2">
                  <span className="text-4xl font-extrabold text-slate-900">{overall}</span>
                  <span className="pb-1 text-sm text-slate-500">/ 100 · {lvl.label}</span>
                </div>
                <ProgressBar value={overall} className="mt-3" />
              </>
            ) : (
              <>
                <p className="mt-3 text-sm text-slate-600">Aún no has realizado el diagnóstico.</p>
                <Link href="/emprendedor/diagnostico" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline">
                  Hacer diagnóstico <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>

          {/* Resumen del negocio */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">Tu negocio</span>
              <Store className="h-5 w-5 text-brand-600" />
            </div>
            {loading ? (
              <div className="mt-3 h-10 animate-pulse rounded-lg bg-slate-100" />
            ) : business ? (
              <>
                <h2 className="mt-3 text-lg font-semibold text-slate-900">{business.name}</h2>
                <p className="text-sm text-slate-500">
                  {[business.industry, business.city].filter(Boolean).join(" · ") || "Sin datos del negocio"}
                </p>
                <Link href="/emprendedor/empresa" className="mt-2 inline-block text-sm font-semibold text-brand-700 hover:underline">
                  Editar empresa
                </Link>
              </>
            ) : (
              <>
                <p className="mt-3 text-sm text-slate-600">Registra tu empresa para personalizar tu experiencia.</p>
                <Link
                  href="/emprendedor/empresa"
                  className="mt-3 inline-flex items-center gap-1 rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-brand-700"
                >
                  <Building2 className="h-4 w-4" /> Crear empresa
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Recomendaciones */}
        {recs.length > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 font-semibold text-slate-900">
              <ClipboardCheck className="h-5 w-5 text-brand-600" /> Recomendaciones para ti
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {recs.map((r) => (
                <div key={r.pillar} className="rounded-xl border border-slate-200 p-4">
                  <h3 className="text-sm font-semibold text-slate-900">{r.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600">{r.detail}</p>
                  <div className="mt-3 flex flex-col gap-1.5">
                    <Link href={`/cursos/${r.courseSlug}`} className="text-xs font-semibold text-brand-700 hover:underline">
                      Curso: {r.courseTitle} →
                    </Link>
                    <Link href={`/mentores/${r.mentorId}`} className="text-xs font-semibold text-brand-700 hover:underline">
                      Mentor: {r.mentorName} →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Proyectos activos */}
        {projects.length > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-semibold text-slate-900">
                <FolderKanban className="h-5 w-5 text-brand-600" /> Proyectos activos
              </h2>
              <Link href="/emprendedor/proyectos" className="text-sm font-semibold text-brand-700 hover:underline">
                Ver todos
              </Link>
            </div>
            <div className="mt-4 space-y-4">
              {projects.slice(0, 2).map((pr) => {
                const done = pr.tasks.filter((t) => t.status === "completed").length;
                const pct = pr.tasks.length ? Math.round((done / pr.tasks.length) * 100) : 0;
                return (
                  <Link key={pr.id} href="/emprendedor/proyectos" className="block rounded-xl border border-slate-200 p-4 transition hover:border-brand-300">
                    <div className="flex items-center justify-between">
                      <h3 className="font-medium text-slate-900">{pr.title}</h3>
                      <Badge tone={pr.status === "completed" ? "green" : "blue"}>{pr.status}</Badge>
                    </div>
                    <div className="mt-3 flex items-center gap-3">
                      <ProgressBar value={pct} className="flex-1" />
                      <span className="text-sm font-semibold text-slate-700">{pct}%</span>
                    </div>
                    <p className="mt-2 text-xs text-slate-500">{done} de {pr.tasks.length} tareas completadas</p>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Accesos rápidos */}
        <div>
          <h2 className="font-semibold text-slate-900">Accesos rápidos</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link href="/emprendedor/diagnostico" className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-300">
              <ClipboardCheck className="h-6 w-6 text-brand-600" />
              <h3 className="mt-3 text-sm font-semibold text-slate-900 group-hover:text-brand-700">Diagnóstico</h3>
              <p className="mt-1 text-xs text-slate-600">Evalúa tu nivel digital</p>
            </Link>
            <Link href="/mentores" className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-300">
              <Users className="h-6 w-6 text-brand-600" />
              <h3 className="mt-3 text-sm font-semibold text-slate-900 group-hover:text-brand-700">Mentores</h3>
              <p className="mt-1 text-xs text-slate-600">Solicita una asesoría</p>
            </Link>
            <Link href="/cursos" className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-300">
              <BookOpen className="h-6 w-6 text-brand-600" />
              <h3 className="mt-3 text-sm font-semibold text-slate-900 group-hover:text-brand-700">Academia</h3>
              <p className="mt-1 text-xs text-slate-600">Cursos recomendados</p>
            </Link>
            <Link href="/emprendedor/proyectos" className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-300">
              <MessagesSquare className="h-6 w-6 text-brand-600" />
              <h3 className="mt-3 text-sm font-semibold text-slate-900 group-hover:text-brand-700">Acompañamiento</h3>
              <p className="mt-1 text-xs text-slate-600">Tus proyectos y tareas</p>
            </Link>
          </div>
        </div>

        {/* Cursos recomendados */}
        {courses.length > 0 && (
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-slate-900">Cursos recomendados</h2>
              <Link href="/cursos" className="text-sm font-semibold text-brand-700 hover:underline">Ver todos</Link>
            </div>
            <div className="mt-3 grid gap-4 sm:grid-cols-3">
              {courses.map((c) => (
                <Link key={c.id} href={`/cursos/${c.slug}`} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-300">
                  <Badge tone="blue">{LEVEL_LABELS[c.level]}</Badge>
                  <h3 className="mt-2 text-sm font-semibold text-slate-900">{c.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600">{c.description}</p>
                  <p className="mt-3 text-xs text-slate-500">{c.duration_hours} h · {c.price_clp === 0 ? "Gratis" : formatCLP(c.price_clp)}</p>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Mentores sugeridos */}
        {mentors.length > 0 && (
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-slate-900">Mentores sugeridos</h2>
              <Link href="/mentores" className="text-sm font-semibold text-brand-700 hover:underline">Ver todos</Link>
            </div>
            <div className="mt-3 grid gap-4 sm:grid-cols-3">
              {mentors.map((m) => (
                <Link key={m.id} href={`/mentores/${m.id}`} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-brand-300">
                  <Avatar name={m.full_name} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{m.full_name}</p>
                    <p className="truncate text-xs text-slate-500">{m.specialty}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-amber-600">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {m.rating.toFixed(1)} · {MODALITY_LABELS[m.modality]}
                    </p>
                  </div>
                  <UserCheck className="ml-auto h-4 w-4 shrink-0 text-brand-600" />
                </Link>
              ))}
            </div>
          </div>
        )}

        {!loading && !business && (
          <div className="rounded-2xl border border-dashed border-brand-300 bg-brand-50/50 p-5 text-center">
            <Building2 className="mx-auto h-6 w-6 text-brand-600" />
            <p className="mt-2 text-sm text-slate-700">Completa el registro de tu empresa para desbloquear proyectos personalizados.</p>
            <Link href="/emprendedor/empresa" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline">
              Registrar empresa <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
    </AppShell>
  );
}
