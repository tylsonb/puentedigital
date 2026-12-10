"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { AppShell } from "@/components/app-shell";
import { Avatar, Badge } from "@/components/ui";
import { formatCLP, MODALITY_LABELS, type Booking, type Mentor, type Service } from "@/lib/types";
import { CalendarClock } from "lucide-react";

const STATUS_LABELS: Record<string, { label: string; tone: "amber" | "blue" | "green" | "slate" | "red" }> = {
  requested: { label: "Pendiente", tone: "amber" },
  confirmed: { label: "Confirmada", tone: "blue" },
  completed: { label: "Completada", tone: "green" },
  cancelled: { label: "Cancelada", tone: "slate" },
  rejected: { label: "Rechazada", tone: "red" },
};

interface BookingRow extends Booking {
  mentor?: Mentor;
  service?: Service;
}

export default function ReservasPage() {
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const { data: rows } = await supabase
        .from("pd_bookings")
        .select("*")
        .eq("auth_user_id", data.user.id)
        .order("created_at", { ascending: false });
      const list = (rows ?? []) as Booking[];
      if (!list.length) {
        setBookings([]);
        setLoading(false);
        return;
      }
      const mentorIds = Array.from(new Set(list.map((b) => b.mentor_id)));
      const serviceIds = Array.from(new Set(list.map((b) => b.service_id).filter(Boolean) as string[]));
      const [{ data: mentors }, { data: services }] = await Promise.all([
        supabase.from("pd_mentor_profiles").select("*").in("id", mentorIds),
        serviceIds.length ? supabase.from("pd_services").select("*").in("id", serviceIds) : Promise.resolve({ data: [] }),
      ]);
      setBookings(
        list.map((b) => ({
          ...b,
          mentor: (mentors ?? []).find((m) => m.id === b.mentor_id),
          service: (services ?? []).find((s) => s.id === b.service_id),
        }))
      );
      setLoading(false);
    });
  }, []);

  return (
    <AppShell role="emprendedor">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Mis solicitudes</h1>
          <p className="mt-1 text-slate-600">Asesorías y mentorías que has solicitado a especialistas.</p>
        </div>

        {loading ? (
          <div className="space-y-3">{[1, 2].map((i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-100" />)}</div>
        ) : bookings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <CalendarClock className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 text-slate-600">Aún no tienes solicitudes. Explora el marketplace de mentores.</p>
            <Link href="/mentores" className="mt-4 inline-block rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
              Explorar mentores
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((b) => {
              const st = STATUS_LABELS[b.status] ?? STATUS_LABELS.requested;
              return (
                <div key={b.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <Avatar name={b.mentor?.full_name ?? "?"} />
                      <div>
                        <h3 className="font-semibold text-slate-900">{b.service?.title ?? "Asesoría"}</h3>
                        <p className="text-sm text-slate-500">con {b.mentor?.full_name ?? "mentor"}</p>
                      </div>
                    </div>
                    <Badge tone={st.tone}>{st.label}</Badge>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                    <div><p className="text-xs text-slate-400">Fecha</p><p className="font-medium">{b.starts_at ? new Date(b.starts_at).toLocaleDateString("es-CL") : "A convenir"}</p></div>
                    <div><p className="text-xs text-slate-400">Modalidad</p><p className="font-medium">{MODALITY_LABELS[b.modality] ?? b.modality}</p></div>
                    <div><p className="text-xs text-slate-400">Valor</p><p className="font-medium">{formatCLP(b.price_clp)}</p></div>
                    <div><p className="text-xs text-slate-400">Solicitada</p><p className="font-medium">{new Date(b.created_at).toLocaleDateString("es-CL")}</p></div>
                  </div>
                  {b.notes && <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">“{b.notes}”</p>}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
