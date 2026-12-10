"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { createPublicClient } from "@/lib/supabase/public";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Avatar, Badge } from "@/components/ui";
import { formatCLP, MODALITY_LABELS, type Business, type Mentor, type Service } from "@/lib/types";
import { ArrowLeft, CalendarCheck, CheckCircle2 } from "lucide-react";

interface MentorWithServices extends Mentor {
  services: Service[];
}

function SolicitarForm({ mentorId }: { mentorId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mentor, setMentor] = useState<MentorWithServices | null>(null);
  const [business, setBusiness] = useState<Business | null>(null);
  const [user, setUser] = useState<{ id: string; email?: string } | null>(null);
  const [serviceId, setServiceId] = useState(searchParams.get("service") ?? "");
  const [date, setDate] = useState("");
  const [modality, setModality] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    const publicClient = createPublicClient();
    const supabase = createClient();
    Promise.all([
      publicClient.from("pd_mentor_profiles").select("*").eq("id", mentorId).eq("status", "approved").maybeSingle(),
      publicClient.from("pd_services").select("*").eq("mentor_id", mentorId).eq("is_active", true),
      supabase.auth.getUser(),
    ]).then(async ([m, s, u]) => {
      if (!u.data.user) {
        router.push(`/login?next=/mentores/${mentorId}/solicitar`);
        return;
      }
      if (!m.data) {
        setLoading(false);
        return;
      }
      setMentor({ ...m.data, services: s.data ?? [] });
      setUser(u.data.user);
      const { data: b } = await supabase
        .from("pd_businesses")
        .select("*")
        .eq("owner_auth_id", u.data.user.id)
        .limit(1)
        .maybeSingle();
      setBusiness(b);
      if (!serviceId && s.data?.length) {
        setServiceId(s.data[0].id);
        setModality(s.data[0].modality);
      }
      setLoading(false);
    });
  }, [mentorId, serviceId, router]);

  const service = mentor?.services.find((s) => s.id === serviceId);

  function selectService(id: string) {
    setServiceId(id);
    const s = mentor?.services.find((x) => x.id === id);
    if (s) setModality(s.modality);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !service) return;
    setSending(true);
    setError("");
    const supabase = createClient();
    const { error } = await supabase.from("pd_bookings").insert({
      auth_user_id: user.id,
      business_id: business?.id ?? null,
      mentor_id: mentorId,
      service_id: service.id,
      starts_at: date ? new Date(date + "T09:00:00").toISOString() : null,
      modality,
      notes: notes.trim() || null,
      price_clp: service.price_clp,
    });
    setSending(false);
    if (error) {
      setError("No se pudo enviar la solicitud. Intenta nuevamente.");
    } else {
      setConfirmed(true);
    }
  }

  const input =
    "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500";

  if (loading) {
    return (
      <div className="flex min-h-full flex-col">
        <Navbar />
        <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12">
          <div className="h-96 animate-pulse rounded-2xl bg-slate-100" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!user) return null;

  if (confirmed && mentor && service) {
    return (
      <div className="flex min-h-full flex-col">
        <Navbar />
        <main className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-4 py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
            <CheckCircle2 className="h-9 w-9 text-emerald-600" />
          </div>
          <h1 className="mt-6 text-2xl font-bold text-slate-900">¡Solicitud enviada!</h1>
          <p className="mt-2 text-slate-600">
            Tu solicitud de asesoría con <strong>{mentor.full_name}</strong> quedó en estado{" "}
            <strong>pendiente</strong>. El mentor la revisará y confirmará la fecha por los canales de contacto.
          </p>
          <div className="mt-6 w-full rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm">
            <div className="flex items-center gap-3">
              <Avatar name={mentor.full_name} size="sm" />
              <div>
                <p className="font-semibold text-slate-900">{mentor.full_name}</p>
                <p className="text-sm text-slate-500">{service.title}</p>
              </div>
            </div>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-slate-500">Fecha solicitada</dt><dd className="font-medium">{date || "A convenir"}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Modalidad</dt><dd className="font-medium">{MODALITY_LABELS[modality]}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Valor referencial</dt><dd className="font-medium">{formatCLP(service.price_clp)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Estado</dt><dd><Badge tone="amber">Pendiente de confirmación</Badge></dd></div>
            </dl>
          </div>
          <div className="mt-8 flex gap-3">
            <Link href="/emprendedor/reservas" className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
              Ver mis solicitudes
            </Link>
            <Link href={`/mentores/${mentorId}`} className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              Volver al perfil
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!mentor) {
    return (
      <div className="flex min-h-full flex-col">
        <Navbar />
        <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-16 text-center">
          <p className="text-slate-600">No encontramos a este mentor.</p>
          <Link href="/mentores" className="mt-4 inline-block text-sm font-semibold text-brand-700">Volver al marketplace</Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12 sm:px-6">
        <Link href={`/mentores/${mentorId}`} className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-brand-700">
          <ArrowLeft className="h-4 w-4" /> Volver al perfil del mentor
        </Link>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex items-center gap-4">
            <Avatar name={mentor.full_name} />
            <div>
              <h1 className="text-xl font-bold text-slate-900">Solicitar asesoría</h1>
              <p className="text-sm text-slate-500">con {mentor.full_name} · {mentor.specialty}</p>
            </div>
          </div>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">Servicio</label>
              <select value={serviceId} onChange={(e) => selectService(e.target.value)} className={input}>
                {mentor.services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title} — {formatCLP(s.price_clp)} ({s.duration_minutes} min)
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700">Fecha preferida</label>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={input} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Modalidad</label>
                <select value={modality} onChange={(e) => setModality(e.target.value)} className={input}>
                  <option value="remote">Remota</option>
                  <option value="in_person">Presencial</option>
                  <option value="both">Remota o presencial</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">¿Qué necesitas resolver? (opcional)</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className={input}
                placeholder="Ej: quiero ordenar mis pedidos por WhatsApp y tener un catálogo simple."
              />
            </div>

            {business && (
              <p className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">
                La solicitud se asociará a tu empresa: <strong>{business.name}</strong>
              </p>
            )}

            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

            <button
              type="submit"
              disabled={sending || !service}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
            >
              <CalendarCheck className="h-4 w-4" />
              {sending ? "Enviando…" : "Enviar solicitud de asesoría"}
            </button>
            <p className="text-center text-xs text-slate-400">
              El mentor confirmará la fecha. No se realiza ningún cobro en esta etapa.
            </p>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function SolicitarPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={null}>
      <SolicitarInner params={params} />
    </Suspense>
  );
}

async function SolicitarInner({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SolicitarForm mentorId={id} />;
}
