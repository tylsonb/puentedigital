"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { AppShell } from "@/components/app-shell";
import { Badge, ProgressBar } from "@/components/ui";
import type { Project, ProjectTask } from "@/lib/types";
import { CheckCircle2, ChevronDown, ChevronUp, Circle, FolderKanban, Loader2 } from "lucide-react";

interface ProjectWithTasks extends Project {
  tasks: ProjectTask[];
}

const STATUS_LABELS: Record<string, { label: string; tone: "blue" | "green" | "slate" | "amber" }> = {
  draft: { label: "Borrador", tone: "slate" },
  active: { label: "Activo", tone: "blue" },
  paused: { label: "Pausado", tone: "amber" },
  completed: { label: "Completado", tone: "green" },
};

const TASK_STATUS_LABELS: Record<string, string> = {
  pending: "Pendiente",
  in_progress: "En progreso",
  completed: "Completada",
  cancelled: "Cancelada",
};

export default function ProyectosPage() {
  const [projects, setProjects] = useState<ProjectWithTasks[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [savingTask, setSavingTask] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      const supabase = createClient();
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) {
        setLoading(false);
        return;
      }
      const { data: projs } = await supabase
        .from("pd_projects")
        .select("*")
        .eq("owner_auth_id", auth.user.id)
        .order("created_at", { ascending: false });
      const list = (projs ?? []) as Project[];
      if (!list.length) {
        setProjects([]);
        setLoading(false);
        return;
      }
      const { data: tasks } = await supabase
        .from("pd_project_tasks")
        .select("*")
        .in("project_id", list.map((p) => p.id))
        .order("position");
      setProjects(
        list.map((p) => ({ ...p, tasks: ((tasks ?? []) as ProjectTask[]).filter((t) => t.project_id === p.id) }))
      );
      setLoading(false);
    })();
  }, []);

  async function toggleTask(project: ProjectWithTasks, task: ProjectTask) {
    const supabase = createClient();
    setSavingTask(task.id);
    const completing = task.status !== "completed";
    const { error } = await supabase
      .from("pd_project_tasks")
      .update({
        status: completing ? "completed" : "pending",
        completed_at: completing ? new Date().toISOString() : null,
      })
      .eq("id", task.id);

    if (!error) {
      const taskStatus = completing ? "completed" : "pending";
      const updatedTasks: ProjectTask[] = project.tasks.map((t) =>
        t.id === task.id ? { ...t, status: taskStatus as ProjectTask["status"], completed_at: completing ? new Date().toISOString() : null } : t
      );
      const done = updatedTasks.filter((t) => t.status === "completed").length;
      const active = updatedTasks.filter((t) => t.status !== "completed" && t.status !== "cancelled").length;
      const newStatus = done === updatedTasks.length ? "completed" : active > 0 ? "active" : project.status;
      await supabase.from("pd_projects").update({ status: newStatus }).eq("id", project.id);
      setProjects(projects.map((p) => (p.id === project.id ? { ...p, tasks: updatedTasks, status: newStatus as Project["status"] } : p)));
    }
    setSavingTask(null);
  }

  return (
    <AppShell role="emprendedor">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Acompañamiento y proyectos</h1>
          <p className="mt-1 text-slate-600">Proyectos de transformación digital con seguimiento de tareas.</p>
        </div>

        {loading ? (
          <div className="space-y-3">{[1].map((i) => <div key={i} className="h-32 animate-pulse rounded-2xl bg-slate-100" />)}</div>
        ) : projects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <FolderKanban className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 text-slate-600">No tienes proyectos activos. Completa el diagnóstico para recibir una recomendación de proyecto.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {projects.map((p) => {
              const done = p.tasks.filter((t) => t.status === "completed").length;
              const pct = p.tasks.length ? Math.round((done / p.tasks.length) * 100) : 0;
              const isOpen = expanded === p.id;
              const st = STATUS_LABELS[p.status] ?? STATUS_LABELS.active;
              return (
                <div key={p.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <button onClick={() => setExpanded(isOpen ? null : p.id)} className="w-full p-6 text-left">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="font-semibold text-slate-900">{p.title}</h2>
                          <Badge tone={st.tone}>{st.label}</Badge>
                        </div>
                        {p.objective && <p className="mt-1 text-sm text-slate-600">{p.objective}</p>}
                      </div>
                      {isOpen ? <ChevronUp className="h-5 w-5 shrink-0 text-slate-400" /> : <ChevronDown className="h-5 w-5 shrink-0 text-slate-400" />}
                    </div>
                    <div className="mt-4 flex items-center gap-3">
                      <ProgressBar value={pct} className="flex-1" />
                      <span className="text-sm font-semibold text-slate-700">{pct}%</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">{done} de {p.tasks.length} tareas completadas</p>
                  </button>

                  {isOpen && (
                    <div className="border-t border-slate-100 px-6 pb-6 pt-4">
                      <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-400">Tareas</h3>
                      <ul className="mt-3 space-y-2">
                        {p.tasks.map((t) => {
                          const completed = t.status === "completed";
                          const isSaving = savingTask === t.id;
                          return (
                            <li key={t.id} className="flex items-start gap-3 rounded-xl border border-slate-100 px-4 py-3">
                              <button
                                onClick={() => toggleTask(p, t)}
                                disabled={isSaving}
                                className="mt-0.5 shrink-0 text-brand-600 hover:text-brand-700 disabled:opacity-50"
                                aria-label={completed ? "Marcar como pendiente" : "Marcar como completada"}
                              >
                                {isSaving ? (
                                  <Loader2 className="h-5 w-5 animate-spin" />
                                ) : completed ? (
                                  <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                                ) : (
                                  <Circle className="h-5 w-5 text-slate-300" />
                                )}
                              </button>
                              <div className="min-w-0 flex-1">
                                <p className={`text-sm font-medium ${completed ? "text-slate-400 line-through" : "text-slate-900"}`}>
                                  {t.title}
                                </p>
                                {t.description && <p className="mt-0.5 text-xs text-slate-500">{t.description}</p>}
                                <div className="mt-1 flex items-center gap-3 text-xs text-slate-400">
                                  <span>{TASK_STATUS_LABELS[t.status]}</span>
                                  {t.due_date && <span>· Vence: {new Date(t.due_date + "T00:00:00").toLocaleDateString("es-CL")}</span>}
                                </div>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
