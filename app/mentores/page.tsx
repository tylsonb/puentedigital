"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createPublicClient } from "@/lib/supabase/public";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Avatar, Badge } from "@/components/ui";
import { MODALITY_LABELS, type Mentor, type Service } from "@/lib/types";
import { Search, Star, Users } from "lucide-react";

interface MentorWithServices extends Mentor {
  services: Service[];
}

export default function MentoresPage() {
  const [mentors, setMentors] = useState<MentorWithServices[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [modality, setModality] = useState("");
  const [specialty, setSpecialty] = useState("");

  useEffect(() => {
    const supabase = createPublicClient();
    Promise.all([
      supabase.from("pd_mentor_profiles").select("*").eq("status", "approved"),
      supabase.from("pd_services").select("*").eq("is_active", true),
    ]).then(([m, s]) => {
      const services = s.data ?? [];
      setMentors(
        (m.data ?? []).map((mentor) => ({
          ...mentor,
          services: services.filter((sv) => sv.mentor_id === mentor.id),
        }))
      );
      setLoading(false);
    });
  }, []);

  const specialties = useMemo(
    () => Array.from(new Set(mentors.map((m) => m.specialty).filter(Boolean) as string[])).sort(),
    [mentors]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return mentors.filter((m) => {
      if (modality && m.modality !== modality && m.modality !== "both") return false;
      if (specialty && m.specialty !== specialty) return false;
      if (!q) return true;
      const haystack = [m.full_name, m.specialty, m.bio, ...m.specialties, ...m.services.map((s) => s.title)].join(" ").toLowerCase();
      return haystack.includes(q);
    });
  }, [mentors, query, modality, specialty]);

  return (
    <div className="flex min-h-full flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <Badge tone="blue">Marketplace de mentores</Badge>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Especialistas para hacer crecer tu negocio
          </h1>
          <p className="mt-3 text-slate-600">
            Filtra por especialidad y encuentra al mentor ideal para tu próximo paso digital.
          </p>
        </div>

        {/* Filtros */}
        <div className="mx-auto mt-8 flex max-w-4xl flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nombre, especialidad o servicio…"
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-4 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>
          <select
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
          >
            <option value="">Todas las especialidades</option>
            {specialties.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select
            value={modality}
            onChange={(e) => setModality(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
          >
            <option value="">Todas las modalidades</option>
            <option value="remote">Remota</option>
            <option value="in_person">Presencial</option>
            <option value="both">Remota o presencial</option>
          </select>
        </div>

        {/* Resultados */}
        {loading ? (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => <div key={i} className="h-64 animate-pulse rounded-2xl bg-slate-100" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-16 text-center">
            <Users className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 text-slate-600">No encontramos mentores con esos filtros. Prueba con otra búsqueda.</p>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((m) => (
              <Link
                key={m.id}
                href={`/mentores/${m.id}`}
                className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-brand-300 hover:shadow-md"
              >
                <div className="flex items-center gap-4">
                  <Avatar name={m.full_name} size="lg" />
                  <div>
                    <h3 className="font-semibold text-slate-900 group-hover:text-brand-700">{m.full_name}</h3>
                    <p className="text-sm text-slate-500">{m.specialty}</p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
                  <span className="inline-flex items-center gap-1 font-medium text-amber-600">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> {m.rating.toFixed(1)}
                  </span>
                  <span className="text-slate-400">({m.review_count})</span>
                  <Badge>{MODALITY_LABELS[m.modality]}</Badge>
                  {m.city && <Badge tone="slate">{m.city}</Badge>}
                </div>
                <p className="mt-3 line-clamp-2 text-sm text-slate-600">{m.bio}</p>
                <div className="mt-4 border-t border-slate-100 pt-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Servicios</p>
                  <ul className="mt-2 space-y-1">
                    {m.services.slice(0, 3).map((s) => (
                      <li key={s.id} className="truncate text-sm text-slate-700">· {s.title}</li>
                    ))}
                    {m.services.length > 3 && (
                      <li className="text-xs text-slate-400">+{m.services.length - 3} más</li>
                    )}
                  </ul>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
