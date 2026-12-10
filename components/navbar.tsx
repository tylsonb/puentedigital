"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import { Menu, X, GraduationCap } from "lucide-react";

const links = [
  { href: "/#pilares", label: "Plataforma" },
  { href: "/mentores", label: "Mentores" },
  { href: "/cursos", label: "Academia" },
];

export function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/80 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-bold text-brand-700">
          <GraduationCap className="h-7 w-7" />
          <span className="text-lg">PuenteDigital</span>
        </Link>

        <div className="hidden items-center gap-6 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-slate-600 hover:text-brand-700"
            >
              {l.label}
            </Link>
          ))}
          {user ? (
            <Link
              href="/emprendedor/dashboard"
              className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Mi panel
            </Link>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/login" className="text-sm font-medium text-slate-600 hover:text-brand-700">
                Ingresar
              </Link>
              <Link
                href="/registro-emprendedor"
                className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
              >
                Comenzar ahora
              </Link>
            </div>
          )}
        </div>

        <button
          className="md:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Menú"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="text-sm font-medium text-slate-700" onClick={() => setOpen(false)}>
                {l.label}
              </Link>
            ))}
            {user ? (
              <Link href="/emprendedor/dashboard" className="rounded-lg bg-brand-600 px-4 py-2 text-center text-sm font-semibold text-white">
                Mi panel
              </Link>
            ) : (
              <>
                <Link href="/login" className="rounded-lg border border-slate-300 px-4 py-2 text-center text-sm font-semibold">
                  Ingresar
                </Link>
                <Link href="/registro-emprendedor" className="rounded-lg bg-brand-600 px-4 py-2 text-center text-sm font-semibold text-white">
                  Comenzar ahora
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
