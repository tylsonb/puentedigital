"use client";

import { AppShell } from "@/components/app-shell";

export default function EmprendedorLayout({ children }: { children: React.ReactNode }) {
  return <AppShell role="emprendedor">{children}</AppShell>;
}
