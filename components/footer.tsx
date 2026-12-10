import Link from "next/link";
import { GraduationCap } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 font-bold text-brand-700">
              <GraduationCap className="h-6 w-6" />
              PuenteDigital
            </div>
            <p className="mt-3 max-w-sm text-sm text-slate-600">
              Conectamos tu negocio con el futuro digital. Aprende, conecta con
              especialistas e implementa soluciones para hacer crecer tu empresa.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-900">Plataforma</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li><Link href="/mentores" className="hover:text-brand-700">Mentores</Link></li>
              <li><Link href="/cursos" className="hover:text-brand-700">Academia</Link></li>
              <li><Link href="/registro-emprendedor" className="hover:text-brand-700">Para emprendedores</Link></li>
              <li><Link href="/registro-mentor" className="hover:text-brand-700">Para mentores</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-900">Legal</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li><span className="cursor-pointer hover:text-brand-700">Términos y condiciones</span></li>
              <li><span className="cursor-pointer hover:text-brand-700">Política de privacidad</span></li>
              <li><span className="cursor-pointer hover:text-brand-700">Contacto</span></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 border-t border-slate-200 pt-6 text-sm text-slate-500">
          © 2026 PuenteDigital. Hecho en Chile.
        </div>
      </div>
    </footer>
  );
}
