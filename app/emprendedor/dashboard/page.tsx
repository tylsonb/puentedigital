"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { AppShell } from "@/components/app-shell";
import { ArrowRight, Building2, ClipboardCheck, Store } from "lucide-react";
import type { Business } from "@/lib/types";

interface Profile {
  full_name: string | null;
}

export default function DashboardPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const [{ data: p }, { data: b }] = await Promise.all([
        supabase.from("pd_profiles").select("full_name").eq("auth_user_id", data.user.id).single(),
        supabase.from("pd_businesses").select("*").eq("owner_auth_id", data.user.id).limit(1).maybeSingle(),
      ]);
      setProfile(p);
      setBusiness(b);
      setLoading(false);
    });
  }, []);

  const firstName = profile?.full_name?.split(" ")[0] ?? "emprendedor";

  return (
    <AppShell role="emprendedor">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Hola, {firstName}</h1>
          <p className="mt-1 text-slate-600">Este es el resumen de tu negocio en PuenteDigital.</p>
        </div>

        {/* Resumen del negocio */}
        {loading ? (
          <div className="h-32 animate-pulse rounded-2xl bg-slate-100" />
        ) : business ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <Store className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">{business.name}</h2>
                  <p className="text-sm text-slate-500">
                    {[business.industry, business.city].filter(Boolean).join(" · ") || "Sin datos del negocio"}
                  </p>
                </div>
              </div>
              <Link href="/emprendedor/empresa" className="text-sm font-semibold text-brand-700 hover:underline">
                Editar
              </Link>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-brand-300 bg-brand-50/50 p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-100 text-brand-600">
                <Building2 className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <h2 className="font-semibold text-slate-900">Registra tu empresa</h2>
                <p className="text-sm text-slate-600">Para personalizar tu diagnóstico y proyectos, cuéntanos sobre tu negocio.</p>
              </div>
              <Link
                href="/emprendedor/empresa"
                className="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
              >
                Crear empresa <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}

        {/* Accesos rápidos */}
        <div className="grid gap-4 sm:grid-cols-2">
          <Link href="/emprendedor/diagnostico" className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-300">
            <ClipboardCheck className="h-6 w-6 text-brand-600" />
            <h3 className="mt-3 font-semibold text-slate-900 group-hover:text-brand-700">Diagnóstico digital</h3>
            <p className="mt-1 text-sm text-slate-600">Descubre el estado digital de tu negocio y recibe recomendaciones.</p>
          </Link>
          <Link href="/mentores" className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-300">
            <Store className="h-6 w-6 text-brand-600" />
            <h3 className="mt-3 font-semibold text-slate-900 group-hover:text-brand-700">Explorar mentores</h3>
            <p className="mt-1 text-sm text-slate-600">Encuentra especialistas y solicita una asesoría.</p>
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
