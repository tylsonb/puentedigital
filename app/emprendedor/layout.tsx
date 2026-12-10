"use client";

import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";

export default function EmprendedorLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={null}>
      <AppShell role="emprendedor">{children}</AppShell>
    </Suspense>
  );
}
