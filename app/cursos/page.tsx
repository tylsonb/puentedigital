"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createPublicClient } from "@/lib/supabase/public";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Badge } from "@/components/ui";
import { formatCLP, LEVEL_LABELS, type Category, type Course } from "@/lib/types";
import { BookOpen, Clock, Search } from "lucide-react";

export default function CursosPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [level, setLevel] = useState("");

  useEffect(() => {
    const supabase = createPublicClient();
    Promise.all([
      supabase.from("pd_courses").select("*").eq("is_published", true).order("created_at", { ascending: false }),
      supabase.from("pd_categories").select("*").eq("is_active", true).order("position"),
    ]).then(([c, cat]) => {
      setCourses(c.data ?? []);
      setCategories(cat.data ?? []);
      setLoading(false);
    });
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses.filter((c) => {
      if (category && c.category_id !== category) return false;
      if (level && c.level !== level) return false;
      if (!q) return true;
      return [c.title, c.description, c.instructor].filter(Boolean).join(" ").toLowerCase().includes(q);
    });
  }, [courses, query, category, level]);

  const catName = (id: string | null) => categories.find((c) => c.id === id)?.name ?? "General";

  return (
    <div className="flex min-h-full flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <Badge tone="blue">Academia Digital</Badge>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Cursos prácticos para tu negocio
          </h1>
          <p className="mt-3 text-slate-600">
            Aprendizaje breve, orientado a resultados. Empieza hoy y aplica lo aprendido mañana.
          </p>
        </div>

        <div className="mx-auto mt-8 flex max-w-4xl flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar cursos…"
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-4 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm">
            <option value="">Todas las categorías</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select value={level} onChange={(e) => setLevel(e.target.value)} className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm">
            <option value="">Todos los niveles</option>
            <option value="beginner">Principiante</option>
            <option value="intermediate">Intermedio</option>
            <option value="advanced">Avanzado</option>
          </select>
        </div>

        {loading ? (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => <div key={i} className="h-56 animate-pulse rounded-2xl bg-slate-100" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-16 text-center">
            <BookOpen className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 text-slate-600">No hay cursos con esos filtros.</p>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((c) => (
              <Link key={c.id} href={`/cursos/${c.slug}`} className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-brand-300 hover:shadow-md">
                <div className="flex items-center gap-2">
                  <Badge tone="blue">{catName(c.category_id)}</Badge>
                  <Badge tone="slate">{LEVEL_LABELS[c.level]}</Badge>
                </div>
                <h3 className="mt-3 font-semibold text-slate-900 group-hover:text-brand-700">{c.title}</h3>
                <p className="mt-2 line-clamp-3 flex-1 text-sm text-slate-600">{c.description}</p>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-sm">
                  <span className="flex items-center gap-1 text-slate-500">
                    <Clock className="h-4 w-4" /> {c.duration_hours} h
                  </span>
                  <span className="font-semibold text-brand-700">{c.price_clp === 0 ? "Gratis" : formatCLP(c.price_clp)}</span>
                </div>
                {c.instructor && <p className="mt-1 text-xs text-slate-400">Por {c.instructor}</p>}
              </Link>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
