"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { AppShell } from "@/components/app-shell";
import { ClipboardCheck } from "lucide-react";

interface Profile {
  full_name: string | null;
  account_type: string;
}

export default function MentorEstadoPage() {
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const { data: p } = await supabase
        .from("pd_profiles")
        .select("full_name, account_type")
        .eq("auth_user_id", data.user.id)
        .single();
      setProfile(p);
    });
  }, []);

  return (
    <AppShell role="mentor">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-50">
          <ClipboardCheck className="h-7 w-7 text-amber-600" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Perfil en revisión</h1>
        <p className="mx-auto mt-2 max-w-md text-slate-600">
          Hola{profile?.full_name ? ` ${profile.full_name.split(" ")[0]}` : ""}, tu cuenta de mentor
          fue creada correctamente. Un administrador revisará tu perfil antes de publicarlo en el
          marketplace de mentores.
        </p>
        <div className="mx-auto mt-6 max-w-sm rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Estado actual: <strong>Pendiente de aprobación</strong>
        </div>
        <p className="mt-4 text-sm text-slate-500">
          Mientras tanto puedes explorar la plataforma como usuario.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Volver al inicio
        </Link>
      </div>
    </AppShell>
  );
}
