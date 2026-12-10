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
cp .env.example .env.local   # completar NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY
npm run dev
```

Abrir http://localhost:3000

## Credenciales de demostración

| Rol         | Email                    | Contraseña       |
| ----------- | ------------------------ | ---------------- |
| Emprendedor | `demo@emprendedor.cl`    | `Demo1234!`      |
| Mentor      | `registro-mentor` (crear)| —                |

> Los mentores del marketplace son perfiles de demostración (no requieren login). El registro de mentor crea una cuenta real en Supabase Auth y permite ver el estado en `/mentor/estado`.

## Qué es real y qué es demostración

**Real (Supabase):**
- Autenticación de usuarios (login/registro con sesión real).
- Catálogo de mentores, servicios, cursos, lecciones y categorías (`pd_*`).
- Solicitudes de asesoría (`pd_bookings`) y reservas del emprendedor.
- Inscripciones a cursos, progreso de lecciones y tareas de proyectos.
- Diagnóstico digital persistido por usuario.

**Demostración:**
- Los mentores, cursos y datos de ejemplo son contenido ficticio pero realista.
- No hay agenda real, videollamadas, pagos ni chat.
- Las lecciones muestran contenido de muestra (texto), no video.

## Estructura

- `app/` — rutas (públicas, `(auth)`, `emprendedor/`, `mentor/`)
- `components/` — componentes de UI
- `lib/supabase/` — clientes browser/server/middleware
- Las tablas del dominio usan el prefijo `pd_` en Supabase.

## Documentación del producto

- `requirements.md` — requisitos del MVP
- `design.md` — diseño técnico y modelo de datos
- `tasks.md` — backlog de tareas
