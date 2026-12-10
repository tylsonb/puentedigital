"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { AppShell } from "@/components/app-shell";
import { Badge, ProgressBar } from "@/components/ui";
import {
  computeResult,
  getRecommendations,
  levelLabel,
  PILLARS,
  QUESTIONS,
  type DiagnosticResult,
  type PillarKey,
} from "@/lib/diagnostico";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Globe,
  RotateCcw,
  ShoppingCart,
  TrendingUp,
  UserCheck,
  Zap,
} from "lucide-react";

const PILLAR_ICONS: Record<PillarKey, React.ComponentType<{ className?: string }>> = {
  presencia: Globe,
  ventas: ShoppingCart,
  gestion: ClipboardList,
  automatizacion: Zap,
  datos: BarChart3,
};

type Step = "intro" | "questions" | "result";

export default function DiagnosticoPage() {
  const [step, setStep] = useState<Step>("intro");
  const [qIndex, setQIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, number>>({});
  const [result, setResult] = useState<DiagnosticResult | null>(null);
  const [saved, setSaved] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(false);
  const [uid, setUid] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      setUid(data.user.id);
      const { data: last } = await supabase
        .from("pd_diagnosticos")
        .select("answers")
        .eq("auth_user_id", data.user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (last?.answers) {
        setHasPrevious(true);
        const res = last.answers as { responses?: Record<string, number>; scores?: DiagnosticResult["scores"]; overall?: number };
        if (res.responses) {
          setResponses(res.responses);
          setResult(computeResult(res.responses));
        }
      }
    });
  }, []);

  const question = QUESTIONS[qIndex];
  const progress = Math.round(((qIndex + 1) / QUESTIONS.length) * 100);

  function answer(value: number) {
    const next = { ...responses, [question.id]: value };
    setResponses(next);
    if (qIndex < QUESTIONS.length - 1) {
      setQIndex(qIndex + 1);
    } else {
      finish(next);
    }
  }

  async function finish(res: Record<string, number>) {
    const r = computeResult(res);
    setResult(r);
    setStep("result");
    if (uid) {
      const supabase = createClient();
      await supabase.from("pd_diagnosticos").insert({
        auth_user_id: uid,
        answers: { responses: res, scores: r.scores, overall: r.overall },
        score: r.overall,
      });
      setSaved(true);
    }
  }

  function restart() {
    setResponses({});
    setQIndex(0);
    setResult(null);
    setSaved(false);
    setStep("questions");
  }

  const recommendations = result ? getRecommendations(result) : [];
  const lvl = result ? levelLabel(result.overall) : null;

  return (
    <AppShell role="emprendedor">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Diagnóstico digital</h1>
          <p className="mt-1 text-slate-600">
            10 preguntas sobre tu negocio para conocer su estado digital y recibir recomendaciones.
          </p>
        </div>

        {step === "intro" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <ClipboardList className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-xl font-semibold text-slate-900">¿Cómo está tu negocio hoy?</h2>
            <p className="mt-2 text-sm text-slate-600">
              Evaluarás cinco áreas: presencia digital, ventas digitales, gestión, automatización y uso de datos.
              Te tomará menos de 3 minutos.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-slate-600">
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> Resultado con puntaje por área</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> Recomendaciones de cursos y mentores</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> Puedes repetirlo cuando quieras</li>
            </ul>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setStep("questions")}
                className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
              >
                {hasPrevious ? "Repetir diagnóstico" : "Comenzar diagnóstico"} <ArrowRight className="h-4 w-4" />
              </button>
              {hasPrevious && result && (
                <button
                  onClick={() => setStep("result")}
                  className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Ver resultado anterior
                </button>
              )}
            </div>
          </div>
        )}

        {step === "questions" && question && (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-slate-500">Pregunta {qIndex + 1} de {QUESTIONS.length}</span>
              <Badge tone="blue">{PILLARS[question.pillar].label}</Badge>
            </div>
            <ProgressBar value={progress} className="mt-3" />

            <h2 className="mt-6 text-xl font-semibold text-slate-900">{question.text}</h2>
            <div className="mt-6 space-y-3">
              {question.options.map((opt, i) => {
                const selected = responses[question.id] === i;
                return (
                  <button
                    key={i}
                    onClick={() => answer(i)}
                    className={`flex w-full items-center justify-between rounded-xl border px-4 py-3.5 text-left text-sm transition ${
                      selected
                        ? "border-brand-500 bg-brand-50 text-brand-900"
                        : "border-slate-200 text-slate-700 hover:border-brand-300 hover:bg-slate-50"
                    }`}
                  >
                    <span>{opt.label}</span>
                    {selected && <CheckCircle2 className="h-5 w-5 text-brand-600" />}
                  </button>
                );
              })}
            </div>

            {qIndex > 0 && (
              <button
                onClick={() => setQIndex(qIndex - 1)}
                className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-700"
              >
                <ArrowLeft className="h-4 w-4" /> Pregunta anterior
              </button>
            )}
          </div>
        )}

        {step === "result" && result && lvl && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
              <div className="flex flex-col items-center text-center">
                <div
                  className={`flex h-24 w-24 items-center justify-center rounded-full text-3xl font-extrabold ${
                    lvl.tone === "green" ? "bg-emerald-50 text-emerald-700" : lvl.tone === "amber" ? "bg-amber-50 text-amber-700" : "bg-red-50 text-red-700"
                  }`}
                >
                  {result.overall}
                </div>
                <h2 className="mt-4 text-xl font-bold text-slate-900">
                  Tu nivel digital: {lvl.label}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Puntaje general sobre 100{saved ? " · diagnóstico guardado" : ""}
                </p>
              </div>

              <div className="mt-8 space-y-4">
                {result.scores.map((s) => {
                  const Icon = PILLAR_ICONS[s.pillar];
                  const tone = s.score >= 70 ? "bg-emerald-500" : s.score >= 40 ? "bg-amber-500" : "bg-red-400";
                  return (
                    <div key={s.pillar}>
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 font-medium text-slate-700">
                          <Icon className="h-4 w-4 text-brand-600" /> {s.label}
                        </span>
                        <span className="font-semibold text-slate-900">{s.score}%</span>
                      </div>
                      <div className="mt-1.5 h-2 w-full rounded-full bg-slate-100">
                        <div className={`h-2 rounded-full ${tone}`} style={{ width: `${s.score}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                onClick={restart}
                className="mt-8 inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="h-4 w-4" /> Repetir diagnóstico
              </button>
            </div>

            {recommendations.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
                <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
                  <TrendingUp className="h-5 w-5 text-brand-600" /> Recomendaciones para ti
                </h2>
                <p className="mt-1 text-sm text-slate-600">Priorizamos las áreas con mayor oportunidad de mejora.</p>
                <div className="mt-5 space-y-4">
                  {recommendations.map((r, i) => (
                    <div key={r.pillar} className="rounded-xl border border-slate-200 p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">{i + 1}</span>
                            <h3 className="font-semibold text-slate-900">{r.title}</h3>
                          </div>
                          <p className="mt-2 text-sm text-slate-600">{r.detail}</p>
                        </div>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-3">
                        <Link
                          href={`/cursos/${r.courseSlug}`}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-brand-700"
                        >
                          <BookOpen className="h-4 w-4" /> {r.courseTitle}
                        </Link>
                        <Link
                          href={`/mentores/${r.mentorId}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <UserCheck className="h-4 w-4" /> Hablar con {r.mentorName.split(" ")[0]}
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
