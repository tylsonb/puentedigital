# PuenteDigital

Plataforma que conecta emprendedores y pequeñas empresas con capacitación digital, mentores especializados y acompañamiento para implementar mejoras tecnológicas.

**Eslogan:** Aprende. Conecta. Implementa.

## Stack

- Next.js 16 (App Router) + React + TypeScript
- Tailwind CSS 4
- Supabase (Auth + PostgreSQL + RLS)

## Puesta en marcha

```bash
npm install
cp .env.example .env.local   # completar URL y anon key de Supabase
npm run dev
```

Abrir http://localhost:3000

## Estructura

- `app/` — rutas (públicas, `(auth)`, `emprendedor/`)
- `components/` — componentes de UI
- `lib/supabase/` — clientes browser/server/middleware
- Las tablas del dominio usan el prefijo `pd_` en Supabase.

## Documentación del producto

- `requirements.md` — requisitos del MVP
- `design.md` — diseño técnico y modelo de datos
- `tasks.md` — backlog de tareas
