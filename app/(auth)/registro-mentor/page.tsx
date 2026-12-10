"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function RegistroMentorPage() {
  const router = useRouter();
  const [form, setForm] = useState({ full_name: "", email: "", password: "", specialty: "", city: "" });
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  const valid = form.full_name.trim().length > 1 && /\S+@\S+\.\S+/.test(form.email) && form.password.length >= 6;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return;
    setError("");
    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: {
          account_type: "mentor",
          full_name: form.full_name.trim(),
          specialty: form.specialty.trim(),
          city: form.city.trim(),
        },
      },
    });
    if (error) {
      setError(error.message.includes("already") ? "Este email ya está registrado. Inicia sesión." : error.message);
      setLoading(false);
      return;
    }
    if (data.session) {
      router.push("/mentor/estado");
      router.refresh();
    } else {
      setNotice("Cuenta creada. Revisa tu correo para confirmar y luego verás el estado de tu perfil de mentor.");
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-900">Registro de mentor</h1>
      <p className="mt-1 text-sm text-slate-600">
        Únete como especialista. Tu perfil será revisado antes de publicarse en el marketplace.
      </p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700">Nombre completo</label>
          <input
            type="text"
            required
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            placeholder="Nombre y apellido"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-slate-700">Especialidad</label>
            <input
              type="text"
              value={form.specialty}
              onChange={(e) => setForm({ ...form, specialty: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              placeholder="Marketing digital"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Ciudad</label>
            <input
              type="text"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              placeholder="Santiago"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Email</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            placeholder="tu@email.com"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Contraseña</label>
          <input
            type="password"
            required
            minLength={6}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            placeholder="Mínimo 6 caracteres"
          />
        </div>

        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        {notice && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{notice}</p>}

        <button
          type="submit"
          disabled={loading || !valid}
          className="w-full rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
        >
          {loading ? "Creando cuenta…" : "Registrarme como mentor"}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-slate-500">
        ¿Eres emprendedor?{" "}
        <Link href="/registro-emprendedor" className="font-semibold text-brand-700 hover:underline">
          Regístrate aquí
        </Link>
      </p>
      <p className="mt-3 text-center text-sm">
        <Link href="/login" className="text-slate-500 hover:text-brand-700">¿Ya tienes cuenta? Inicia sesión</Link>
      </p>
    </div>
  );
}
