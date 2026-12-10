"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { AppShell } from "@/components/app-shell";

export default function PerfilPage() {
  const [form, setForm] = useState({ full_name: "", email: "", phone: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const { data: p } = await supabase
        .from("pd_profiles")
        .select("full_name, email, phone")
        .eq("auth_user_id", data.user.id)
        .single();
      if (p) setForm({ full_name: p.full_name ?? "", email: p.email ?? data.user.email ?? "", phone: p.phone ?? "" });
      setLoading(false);
    });
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    const supabase = createClient();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return;
    const { error } = await supabase
      .from("pd_profiles")
      .update({ full_name: form.full_name.trim(), phone: form.phone.trim() || null })
      .eq("auth_user_id", auth.user.id);
    setSaving(false);
    setMessage(
      error
        ? { type: "err", text: "No se pudo guardar. Intenta nuevamente." }
        : { type: "ok", text: "Perfil actualizado correctamente." }
    );
  }

  const input =
    "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500";

  return (
    <AppShell role="emprendedor">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Mi perfil</h1>
        <p className="mt-1 text-sm text-slate-600">Datos personales de tu cuenta de emprendedor.</p>

        {loading ? (
          <div className="mt-6 h-48 animate-pulse rounded-xl bg-slate-100" />
        ) : (
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">Nombre completo</label>
              <input required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className={input} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Email</label>
              <input value={form.email} disabled className={`${input} bg-slate-50 text-slate-500`} />
              <p className="mt-1 text-xs text-slate-400">El email no se puede modificar desde aquí.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Teléfono</label>
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={input} placeholder="+56 9 1234 5678" />
            </div>

            {message && (
              <p className={`rounded-lg px-3 py-2 text-sm ${message.type === "ok" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>
                {message.text}
              </p>
            )}

            <button type="submit" disabled={saving || !form.full_name.trim()} className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
              {saving ? "Guardando…" : "Guardar cambios"}
            </button>
          </form>
        )}
      </div>
    </AppShell>
  );
}
