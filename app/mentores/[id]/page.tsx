import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Avatar, Badge } from "@/components/ui";
import { createPublicClient } from "@/lib/supabase/public";
import { formatCLP, MODALITY_LABELS, type Mentor, type Service } from "@/lib/types";
import { ArrowLeft, Clock, MapPin, Star, Video } from "lucide-react";

async function getMentor(id: string): Promise<(Mentor & { services: Service[] }) | null> {
  const supabase = createPublicClient();
  const [{ data: mentor }, { data: services }] = await Promise.all([
    supabase.from("pd_mentor_profiles").select("*").eq("id", id).eq("status", "approved").maybeSingle(),
    supabase.from("pd_services").select("*").eq("mentor_id", id).eq("is_active", true),
  ]);
  if (!mentor) return null;
  return { ...mentor, services: services ?? [] };
}

const SERVICE_TYPE_LABELS: Record<string, string> = {
  consultation: "Consulta",
  mentoring: "Mentoría",
  implementation: "Implementación",
};

async function MentorDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const mentor = await getMentor(id);
  if (!mentor) notFound();

  return (
    <>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6">
        <Link href="/mentores" className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-brand-700">
          <ArrowLeft className="h-4 w-4" /> Volver al marketplace
        </Link>

        {/* Perfil */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            <Avatar name={mentor.full_name} size="lg" />
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-bold text-slate-900">{mentor.full_name}</h1>
                <span className="inline-flex items-center gap-1 font-medium text-amber-600">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> {mentor.rating.toFixed(1)}
                </span>
                <span className="text-sm text-slate-400">({mentor.review_count} reseñas)</span>
              </div>
              <p className="mt-1 text-brand-700 font-medium">{mentor.specialty}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {mentor.specialties.map((s) => <Badge key={s} tone="slate">{s}</Badge>)}
              </div>
              <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-600">
                {mentor.experience_years && <span>{mentor.experience_years} años de experiencia</span>}
                {mentor.city && (
                  <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" /> {mentor.city}</span>
                )}
                <span className="inline-flex items-center gap-1">
                  <Video className="h-4 w-4" /> {MODALITY_LABELS[mentor.modality]}
                </span>
              </div>
            </div>
          </div>
          <p className="mt-6 text-slate-700 leading-relaxed">{mentor.bio}</p>
        </div>

        {/* Servicios */}
        <div className="mt-10">
          <h2 className="text-xl font-bold text-slate-900">Servicios disponibles</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {mentor.services.map((s) => (
              <div key={s.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Badge tone="blue">{SERVICE_TYPE_LABELS[s.service_type]}</Badge>
                    <h3 className="mt-2 font-semibold text-slate-900">{s.title}</h3>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-brand-700">{formatCLP(s.price_clp)}</p>
                    <p className="text-xs text-slate-500">{s.duration_minutes} min</p>
                  </div>
                </div>
                <p className="mt-3 flex-1 text-sm text-slate-600">{s.description}</p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <Clock className="h-3.5 w-3.5" /> {MODALITY_LABELS[s.modality]}
                  </span>
                  <Link
                    href={`/mentores/${mentor.id}/solicitar?service=${s.id}`}
                    className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
                  >
                    Solicitar asesoría
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}

export default function MentorDetallePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="flex min-h-full flex-col">
      <Navbar />
      <Suspense
        fallback={
          <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6">
            <div className="h-96 animate-pulse rounded-2xl bg-slate-100" />
          </main>
        }
      >
        <MentorDetail params={params} />
      </Suspense>
      <Footer />
    </div>
  );
}
