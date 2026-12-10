import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Compass,
  GraduationCap,
  Map,
  MessagesSquare,
  Rocket,
  Search,
  Star,
  TrendingUp,
  Users,
} from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Avatar, Badge } from "@/components/ui";
import { createPublicClient } from "@/lib/supabase/public";
import { formatCLP, LEVEL_LABELS, MODALITY_LABELS, type Course, type Mentor } from "@/lib/types";

const pilares = [
  {
    icon: BookOpen,
    title: "Academia Digital",
    desc: "Cursos breves y prácticos organizados por objetivos de negocio: presencia digital, ventas, productividad y datos.",
  },
  {
    icon: Users,
    title: "Marketplace de mentores",
    desc: "Especialistas verificados con perfiles claros, servicios definidos y modalidades flexible: remoto o presencial.",
  },
  {
    icon: Compass,
    title: "Acompañamiento personalizado",
    desc: "Proyectos de mejora digital con mentor asignado, tareas claras y seguimiento de avance hasta implementar.",
  },
];

const pasos = [
  { icon: Search, title: "Diagnostica", desc: "Responde un diagnóstico breve y descubre el estado digital de tu negocio." },
  { icon: GraduationCap, title: "Aprende", desc: "Accede a cursos prácticos recomendados según tus necesidades reales." },
  { icon: MessagesSquare, title: "Conecta", desc: "Encuentra al mentor especialista que tu proyecto necesita." },
  { icon: Rocket, title: "Implementa", desc: "Acompañamiento paso a paso para que la mejora quede funcionando." },
];

const beneficios = [
  { icon: TrendingUp, title: "Resultados, no solo información", desc: "Todo el contenido está orientado a implementar mejoras concretas en tu operación." },
  { icon: Briefcase, title: "Especialistas que entienden pymes", desc: "Mentores con experiencia real acompañando negocios como el tuyo." },
  { icon: Map, title: "Hecho para Chile", desc: "Ejemplos, casos y herramientas pensadas para la realidad de las pymes chilenas." },
];

async function getFeaturedMentors(): Promise<Mentor[]> {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("pd_mentor_profiles")
    .select("*")
    .eq("status", "approved")
    .order("rating", { ascending: false })
    .limit(3);
  return data ?? [];
}

async function getFeaturedCourses(): Promise<Course[]> {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("pd_courses")
    .select("*")
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(3);
  return data ?? [];
}

async function FeaturedMentors() {
  const mentors = await getFeaturedMentors();
  return (
    <section className="bg-slate-50 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">Mentores destacados</h2>
            <p className="mt-2 text-slate-600">Especialistas verificados listos para acompañarte.</p>
          </div>
          <Link href="/mentores" className="hidden items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-800 sm:flex">
            Ver todos <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {mentors.map((m) => (
            <Link key={m.id} href={`/mentores/${m.id}`} className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-brand-300 hover:shadow-md">
              <div className="flex items-center gap-4">
                <Avatar name={m.full_name} />
                <div>
                  <h3 className="font-semibold text-slate-900 group-hover:text-brand-700">{m.full_name}</h3>
                  <p className="text-sm text-slate-500">{m.specialty}</p>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-3 text-sm">
                <span className="inline-flex items-center gap-1 font-medium text-amber-600">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> {m.rating.toFixed(1)}
                </span>
                <span className="text-slate-400">({m.review_count} reseñas)</span>
                <Badge>{MODALITY_LABELS[m.modality]}</Badge>
              </div>
              <p className="mt-3 line-clamp-2 text-sm text-slate-600">{m.bio}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

async function FeaturedCourses() {
  const courses = await getFeaturedCourses();
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">Cursos destacados</h2>
          <p className="mt-2 text-slate-600">Aprendizaje práctico que puedes aplicar hoy mismo.</p>
        </div>
        <Link href="/cursos" className="hidden items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-800 sm:flex">
          Ver todos <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {courses.map((c) => (
          <Link key={c.id} href={`/cursos/${c.slug}`} className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-brand-300 hover:shadow-md">
            <Badge tone="blue">{LEVEL_LABELS[c.level]}</Badge>
            <h3 className="mt-3 font-semibold text-slate-900 group-hover:text-brand-700">{c.title}</h3>
            <p className="mt-2 line-clamp-3 text-sm text-slate-600">{c.description}</p>
            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="text-slate-500">{c.duration_hours} h · {c.instructor}</span>
              <span className="font-semibold text-brand-700">{c.price_clp === 0 ? "Gratis" : formatCLP(c.price_clp)}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="flex min-h-full flex-col">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50 via-white to-white">
        <div className="mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24">
          <div className="mx-auto max-w-3xl text-center">
            <Badge tone="blue">Aprende · Conecta · Implementa</Badge>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Conectamos tu negocio con el{" "}
              <span className="text-brand-600">futuro digital</span>.
            </h1>
            <p className="mt-6 text-lg text-slate-600 sm:text-xl">
              Aprende, conecta con especialistas e implementa soluciones
              digitales para hacer crecer tu negocio.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/registro-emprendedor"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-base font-semibold text-white shadow-sm hover:bg-brand-700"
              >
                Comenzar ahora <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/mentores"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-base font-semibold text-slate-700 hover:border-brand-400 hover:text-brand-700"
              >
                Explorar mentores
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Beneficios */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-6 md:grid-cols-3">
          {beneficios.map((b) => (
            <div key={b.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <b.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-semibold text-slate-900">{b.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{b.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pilares */}
      <section id="pilares" className="bg-slate-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">Tres pilares para tu transformación digital</h2>
            <p className="mt-3 text-slate-600">
              Una plataforma que combina aprendizaje, expertos y acompañamiento en un solo lugar.
            </p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {pilares.map((p, i) => (
              <div key={p.title} className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-white">
                  <p.icon className="h-6 w-6" />
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <span className="text-xs font-bold text-brand-600">PILAR {i + 1}</span>
                </div>
                <h3 className="mt-1 text-lg font-semibold text-slate-900">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Cómo funciona */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">¿Cómo funciona?</h2>
          <p className="mt-3 text-slate-600">Un camino claro de cuatro pasos, de la idea a la implementación.</p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {pasos.map((s, i) => (
            <div key={s.title} className="relative rounded-2xl border border-slate-200 bg-white p-6">
              <span className="absolute right-5 top-5 text-4xl font-extrabold text-brand-100">{i + 1}</span>
              <s.icon className="h-8 w-8 text-brand-600" />
              <h3 className="mt-3 font-semibold text-slate-900">{s.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <Suspense fallback={null}>
        <FeaturedMentors />
        <FeaturedCourses />
      </Suspense>

      {/* CTA final */}
      <section className="bg-brand-700 py-16">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Da el primer paso hacia la transformación digital de tu negocio
          </h2>
          <p className="mt-4 text-brand-100">
            Crea tu cuenta gratis, completa el diagnóstico y recibe recomendaciones personalizadas.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/registro-emprendedor" className="rounded-xl bg-white px-6 py-3 text-base font-semibold text-brand-700 hover:bg-brand-50">
              Crear mi cuenta gratis
            </Link>
            <Link href="/mentores" className="rounded-xl border border-brand-400 px-6 py-3 text-base font-semibold text-white hover:bg-brand-600">
              Explorar mentores
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
