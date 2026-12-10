"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import {
  BookOpen,
  Building2,
  CalendarClock,
  ClipboardCheck,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  User as UserIcon,
  Users,
  X,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const allNav: Record<"emprendedor" | "mentor", NavItem[]> = {
  emprendedor: [
    { href: "/emprendedor/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/emprendedor/diagnostico", label: "Diagnóstico", icon: ClipboardCheck },
    { href: "/mentores", label: "Mentores", icon: Users },
    { href: "/cursos", label: "Academia", icon: BookOpen },
    { href: "/emprendedor/academia", label: "Mis cursos", icon: GraduationCap },
    { href: "/emprendedor/reservas", label: "Mis solicitudes", icon: CalendarClock },
    { href: "/emprendedor/proyectos", label: "Proyectos", icon: FolderKanban },
    { href: "/emprendedor/empresa", label: "Mi empresa", icon: Building2 },
    { href: "/emprendedor/perfil", label: "Mi perfil", icon: UserIcon },
  ],
  mentor: [
    { href: "/mentor/estado", label: "Estado de cuenta", icon: ClipboardCheck },
  ],
};

export function AppShell({
  role,
  children,
}: {
  role: "emprendedor" | "mentor";
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [open, setOpen] = useState(false);
  const nav = allNav[role];

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) router.push("/login");
      else setUser(data.user);
    });
  }, [router]);

  async function logout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  const navContent = (
    <div className="flex h-full flex-col">
      <Link href="/" className="flex items-center gap-2 px-5 py-5 font-bold text-brand-700">
        <GraduationCap className="h-6 w-6" />
        <span>PuenteDigital</span>
      </Link>
      <nav className="flex-1 space-y-1 px-3">
        {nav.map((item) => {
          const active =
            item.href === "/mentor/estado"
              ? pathname.startsWith("/mentor")
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-brand-50 text-brand-700"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-slate-200 p-4">
        <p className="truncate px-1 text-xs text-slate-500">{user?.email}</p>
        <button
          onClick={logout}
          className="mt-2 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
        >
          <LogOut className="h-4 w-4" /> Cerrar sesión
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-full">
      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 border-r border-slate-200 bg-white md:block">
        {navContent}
      </aside>

      {/* Topbar móvil */}
      <div className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 md:hidden">
        <Link href="/" className="flex items-center gap-2 font-bold text-brand-700">
          <GraduationCap className="h-6 w-6" />
          PuenteDigital
        </Link>
        <button onClick={() => setOpen(!open)} aria-label="Menú">
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Drawer móvil */}
      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/30" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 bg-white shadow-xl">{navContent}</aside>
        </div>
      )}

      <main className="flex-1 px-4 pb-20 pt-20 md:ml-60 md:px-8 md:pb-10 md:pt-8">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
