"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { AppShell } from "@/components/app-shell";
import type { Business } from "@/lib/types";

const empty = { name: "", industry: "", description: "", city: "" };

export default function EmpresaPage() {
  const [form, setForm] = useState(empty);
  const [businessId, setBusinessId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const { data: b } = await supabase
        .from("pd_businesses")
        .select("*")
        .eq("owner_auth_id", data.user.id)
        .limit(1)
        .maybeSingle();
      if (b) {
        setBusinessId(b.id);
        setForm({
          name: b.name ?? "",
          industry: b.industry ?? "",
          description: b.description ?? "",
          city: b.city ?? "",
        });
      }
      setLoading(false);
    });
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    setMessage(null);
    const supabase = createClient();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return;

    const payload = {
      owner_auth_id: auth.user.id,
      name: form.name.trim(),
      industry: form.industry.trim() || null,
      description: form.description.trim() || null,
      city: form.city.trim() || null,
    };

    const { error } = businessId
      ? await supabase.from("pd_businesses").update(payload).eq("id", businessId)
      : await supabase.from("pd_businesses").insert(payload);

    setSaving(false);
    if (error) {
      setMessage({ type: "err", text: "No se pudo guardar. Intenta nuevamente." });
    } else {
      setMessage({ type: "ok", text: "Datos de la empresa guardados correctamente." });
    }
  }

  const input =
    "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500";

  return (
    <AppShell role="emprendedor">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Mi empresa</h1>
        <p className="mt-1 text-sm text-slate-600">
          Estos datos personalizan tu diagnóstico, recomendaciones y proyectos.
        </p>

        {loading ? (
          <div className="mt-6 h-48 animate-pulse rounded-xl bg-slate-100" />
        ) : (
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">Nombre del negocio *</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={input} placeholder="Café Aroma Andino" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700">Industria / rubro</label>
                <input value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} className={input} placeholder="Gastronomía, retail, servicios…" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Ciudad</label>
                <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className={input} placeholder="Santiago" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Descripción breve</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className={input}
                placeholder="Qué hace tu negocio, a quién atiendes y cómo vendes hoy."
              />
            </div>

            {message && (
              <p className={`rounded-lg px-3 py-2 text-sm ${message.type === "ok" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>
                {message.text}
              </p>
            )}

            <button
              type="submit"
              disabled={saving || !form.name.trim()}
              className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {saving ? "Guardando…" : businessId ? "Guardar cambios" : "Crear empresa"}
            </button>
          </form>
        )}
      </div>
    </AppShell>
  );
}
