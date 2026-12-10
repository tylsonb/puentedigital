# PuenteDigital — Diseño técnico del MVP

## 1. Arquitectura general

```
┌─────────────────────────────────────────────────────────┐
│                     CLIENTE (Browser)                    │
│          Next.js + React + TypeScript + Tailwind         │
│      Landing · Registro · Paneles · Marketplace · Academia│
└──────────────────────┬──────────────────────────────────┘
                       │ HTTPS
┌──────────────────────▼──────────────────────────────────┐
│                      SUPABASE                            │
│   Auth · PostgreSQL · RLS · Storage · Edge Functions     │
└──────────────────────────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────┐
│                       VERCEL                             │
│              Despliegue web · Entornos                   │
└──────────────────────────────────────────────────────────┘
```

**Nota:** La integración de pagos no forma parte de esta arquitectura inicial. Durante el piloto se registran las operaciones manualmente con trazabilidad de montos, estados y responsables.

---

## 2. Stack tecnológico

| Componente | Tecnología | Responsabilidad |
|------------|-----------|----------------|
| Frontend | Next.js 14+ + React + TypeScript | Aplicación web responsive y navegación |
| Estilos/UI | Tailwind CSS + shadcn/ui | Diseño y componentes reutilizables |
| Backend | Supabase | Autenticación, API, almacenamiento y lógica de servidor |
| Base de datos | PostgreSQL (vía Supabase) | Datos relacionales y consistencia |
| Archivos | Supabase Storage | Avatares, documentos y materiales |
| Autenticación | Supabase Auth + @supabase/ssr | Sesiones basadas en cookies, SSR |
| Hosting | Vercel | Despliegue y entornos |
| Versionamiento | GitHub | Código fuente y colaboración |

**Paquetes iniciales:**
```bash
npx create-next-app -e with-supabase puentedigital
# Luego agregar:
npm install zod react-hook-form @hookform/resolvers lucide-react
```

---

## 3. Estructura del proyecto

```
puentedigital/
├── app/
│   ├── (public)/                  # Rutas sin autenticación
│   │   ├── page.tsx               # Landing page
│   │   ├── servicios/             # Catálogo de servicios
│   │   ├── mentores/              # Directorio público de mentores
│   │   └── cursos/                # Catálogo de cursos
│   │
│   ├── (auth)/                    # Flujos de autenticación
│   │   ├── registro-emprendedor/
│   │   ├── registro-mentor/
│   │   ├── login/
│   │   └── recuperar-password/
│   │
│   ├── emprendedor/               # Panel del emprendedor (protegido)
│   │   ├── dashboard/
│   │   ├── empresa/
│   │   ├── diagnostico/
│   │   ├── reservas/
│   │   ├── academia/
│   │   └── proyectos/
│   │
│   ├── mentor/                    # Panel del mentor (protegido)
│   │   ├── dashboard/
│   │   ├── perfil/
│   │   ├── servicios/
│   │   ├── disponibilidad/
│   │   └── solicitudes/
│   │
│   ├── admin/                     # Panel de administración (protegido)
│   │   ├── dashboard/
│   │   ├── mentores/
│   │   ├── cursos/
│   │   ├── reservas/
│   │   └── pagos/
│   │
│   └── api/                       # Endpoints de servidor
│       ├── bookings/
│       ├── mentors/
│       └── payments/
│
├── components/
│   ├── ui/                        # Componentes base (shadcn/ui)
│   ├── forms/                     # Formularios reutilizables
│   ├── layout/                    # Layout, navbar, sidebar
│   └── shared/                    # Componentes compartidos
│
├── features/                      # Lógica por dominio
│   ├── auth/
│   ├── businesses/
│   ├── mentors/
│   ├── marketplace/
│   ├── bookings/
│   ├── academy/
│   ├── projects/
│   └── payments/
│
├── lib/
│   ├── supabase/
│   │   ├── client.ts              # Cliente para navegador
│   │   ├── server.ts              # Cliente para servidor (SSR)
│   │   └── middleware.ts          # Middleware de sesión
│   ├── validations/               # Esquemas Zod
│   └── utils/
│
├── types/                         # Tipos TypeScript globales
├── supabase/
│   ├── migrations/                # Migraciones SQL
│   └── tests/                     # Pruebas RLS
└── public/
```

---

## 4. Módulos funcionales

| Módulo | Funcionalidad principal | Prioridad |
|--------|------------------------|-----------|
| Dashboard | Resumen de actividad y próximos pasos | MVP |
| Usuarios y empresas | Registro, perfiles y roles | MVP |
| Academia | Cursos, lecciones y progreso | MVP |
| Marketplace | Perfiles, servicios y filtros | MVP |
| Reservas | Disponibilidad y contratación | MVP |
| Proyectos | Tareas y seguimiento | MVP básico |
| Pagos | Registro manual y comisiones | MVP (manual) |
| Administración | Moderación y gestión operativa | MVP básico |

---

## 5. Flujos de usuario

### 5.1 Flujo del Emprendedor

```
Landing page
    └── Explorar servicios / mentores / cursos
    └── Crear cuenta (registro-emprendedor)
            └── Registrar datos básicos de empresa
            └── Completar diagnóstico digital inicial
            └── Recibir recomendaciones personalizadas
                    └── Buscar mentor / servicio (con filtros)
                    └── Ver detalle del mentor
                    └── Enviar solicitud de reserva
                            └── Mentor confirma reserva
                            └── Realizar sesión (externa: Meet/WhatsApp)
                            └── Marcar servicio como completado
                            └── Calificar el servicio
                    └── Inscribirse a un curso
                            └── Ver lecciones
                            └── Registrar progreso
                    └── Crear proyecto de mejora
                            └── Asignar mentor
                            └── Crear y gestionar tareas
                            └── Seguimiento de avance
```

### 5.2 Flujo del Mentor

```
Registro independiente (registro-mentor)
    └── Completar perfil profesional
    └── Solicitar aprobación
    └── Esperar revisión del administrador
            └── Si rechazado: revisar motivo, corregir y reenviar
            └── Si aprobado:
                    └── Publicar servicios
                    └── Configurar disponibilidad semanal
                    └── Recibir solicitudes de reserva
                            └── Confirmar o rechazar solicitudes
                            └── Realizar sesión (externa)
                            └── Gestionar proyectos asignados
```

### 5.3 Flujo del Administrador

```
Alta manual (SQL) → Login
    └── Dashboard con indicadores
    └── Gestión de mentores
            └── Revisar solicitudes pendientes
            └── Aprobar / rechazar / suspender mentores
    └── Gestión de contenido
            └── Crear y publicar categorías
            └── Crear y publicar cursos y lecciones
    └── Gestión operativa
            └── Revisar reservas
            └── Registrar pagos manuales
            └── Revisar evaluaciones y reclamos
    └── Reportes básicos
```

### 5.4 Diagnóstico Digital (diferenciador)

El diagnóstico es la puerta de entrada al producto. El emprendedor responde preguntas sobre su negocio:
- ¿Tienes página web?
- ¿Cómo gestionas tus ventas?
- ¿Utilizas herramientas digitales?
- ¿Qué proceso te gustaría mejorar?
- ¿Cuál es tu principal dificultad?

La plataforma genera una orientación inicial y recomienda:
1. Qué debería aprender el emprendedor (cursos)
2. Qué especialista podría ayudarlo (mentores)
3. Qué proyecto de mejora podría implementar

**Recorrido principal:** Diagnóstico → Curso → Mentor → Implementación → Seguimiento

> En el MVP, el diagnóstico se basa en reglas sencillas y respuestas estructuradas. No se presenta como auditoría profesional ni medición objetiva de madurez digital hasta que exista metodología validada.

---

## 6. Modelo de datos

### 6.1 ENUMs

```sql
account_type:     'entrepreneur' | 'mentor'
mentor_status:    'pending' | 'approved' | 'rejected' | 'suspended'
service_modality: 'remote' | 'in_person' | 'both'
booking_status:   'requested' | 'confirmed' | 'completed' | 'cancelled' | 'rejected'
project_status:   'draft' | 'active' | 'paused' | 'completed' | 'cancelled'
task_status:      'pending' | 'in_progress' | 'completed' | 'cancelled'
payment_status:   'pending' | 'paid' | 'refunded' | 'cancelled'
```

### 6.2 Diagrama de relaciones

```
auth.users
   │
   └── profiles (account_type: entrepreneur | mentor)
         │
         ├── businesses (propietario emprendedor)
         │     ├── bookings
         │     └── projects
         │           └── project_tasks
         │
         └── mentor_profiles (status: pending → approved)
                ├── mentor_services ── categories
                ├── mentor_availability
                └── bookings (como mentor asignado)

courses
   └── lessons
   └── enrollments ── profiles
          └── lesson_progress

bookings
   ├── payments_manual
   └── reviews

admin_users (tabla separada, gestión manual SQL)
```

### 6.3 Tablas principales

#### Área: Identidad y acceso

| Tabla | Campos principales |
|-------|-------------------|
| `profiles` | id (FK auth.users), account_type, full_name, email, phone, avatar_url, country_code (default 'CL'), preferred_language (default 'es'), is_active |
| `admin_users` | user_id (FK auth.users). Sin registro público. Se gestiona desde SQL. |

#### Área: Empresas

| Tabla | Campos principales |
|-------|-------------------|
| `businesses` | id, owner_id (FK profiles), name, description, industry, business_size, website, phone, country_code, region, city, address, currency_code (default 'CLP'), is_active |

#### Área: Mentores

| Tabla | Campos principales |
|-------|-------------------|
| `mentor_profiles` | id, profile_id (unique FK profiles), bio, experience_years, specialties[], country_code, region, city, modality, status (default 'pending'), reviewed_by, reviewed_at, rejection_reason |
| `mentor_services` | id, mentor_id, category_id, title, description, service_type (consultation/mentoring/implementation), price, currency_code, duration_minutes, modality, is_active |
| `mentor_availability` | id, mentor_id, weekday (0=dom–6=sáb), start_time, end_time, is_active |

#### Área: Marketplace y reservas

| Tabla | Campos principales |
|-------|-------------------|
| `categories` | id, name, slug (unique), description, is_active, position |
| `bookings` | id, business_id, client_id, mentor_id, service_id, starts_at, ends_at, modality, meeting_url, location_details, price_amount (capturado al momento), currency_code, status, client_notes, mentor_notes, cancelled_by, cancellation_reason |
| `reviews` | id, booking_id (unique), reviewer_id, rating (1–5), comment |

#### Área: Academia

| Tabla | Campos principales |
|-------|-------------------|
| `courses` | id, category_id, created_by, title, slug (unique), description, level (beginner/intermediate/advanced), price, currency_code, is_published |
| `lessons` | id, course_id, title, content, video_url, position, is_published. UNIQUE(course_id, position) |
| `enrollments` | id, course_id, profile_id, status (active/completed/cancelled). UNIQUE(course_id, profile_id) |
| `lesson_progress` | id, enrollment_id, lesson_id, completed_at. UNIQUE(enrollment_id, lesson_id) |

#### Área: Acompañamiento

| Tabla | Campos principales |
|-------|-------------------|
| `projects` | id, business_id, mentor_id (opcional), title, objective, status, starts_on, due_date |
| `project_tasks` | id, project_id, title, description, status, due_date, completed_at, position |

#### Área: Operación

| Tabla | Campos principales |
|-------|-------------------|
| `payments_manual` | id, booking_id (unique), amount, currency_code, status, payment_method, reference_code, recorded_by (FK admin_users), paid_at, internal_notes |
| `notifications` | id, profile_id, title, message, read_at |

### 6.4 Categorías iniciales (seed data)

1. Presencia digital
2. Marketing y ventas
3. Comercio electrónico
4. Productividad y automatización
5. Inteligencia artificial
6. Datos y analítica
7. Soporte y seguridad TI

---

## 7. Seguridad y permisos

### 7.1 Modelo de acceso por rol

| Rol | Acceso |
|-----|--------|
| Emprendedor | Sus perfiles, empresas, reservas, cursos y proyectos |
| Mentor | Su perfil, servicios, disponibilidad y sesiones/proyectos asignados |
| Administrador | Moderación y gestión global |
| Anónimo | Solo contenido público (mentores aprobados, cursos publicados, categorías activas) |

### 7.2 Funciones y triggers de seguridad

| Función / Trigger | Propósito |
|-------------------|-----------|
| `private.handle_new_user()` | Crea automáticamente el registro en `profiles` (y `mentor_profiles` si aplica) al registrarse en Supabase Auth. El tipo de cuenta viene de `raw_user_meta_data`. Ningún metadata concede privilegios administrativos. |
| `private.protect_account_type()` | Impide que un usuario cambie su `account_type` a menos que sea administrador. |
| `private.protect_mentor_status()` | Impide que un mentor cambie su propio `status`, `reviewed_by` o `reviewed_at`. Solo el administrador puede hacerlo. |
| `private.is_admin()` | Verifica si el usuario actual está en `admin_users`. Se revoca acceso desde `public`, solo disponible para `authenticated`. |
| `private.set_updated_at()` | Actualiza automáticamente `updated_at` en todas las tablas relevantes. |

### 7.3 Políticas RLS (resumen por tabla)

| Tabla | Política |
|-------|---------|
| `profiles` | Select/update: solo propio o admin. Insert: bloqueado desde navegador (lo hace el trigger). |
| `admin_users` | Sin políticas para usuarios normales. Gestión manual desde SQL. |
| `businesses` | Select/update: owner o admin. Insert: solo cuentas `entrepreneur`. |
| `categories` | Lectura pública (activas). Escritura: solo admin. |
| `mentor_profiles` | Público solo ve aprobados. Mentor ve su propio perfil. Solo admin puede cambiar status. |
| `mentor_services` | Público ve servicios activos de mentores aprobados. Mentor gestiona los suyos. |
| `bookings` | Client, mentor asignado y admin pueden ver. Cliente crea en estado `requested`. UPDATE directo desde navegador revocado (se hace desde endpoints de servidor). |
| `courses` / `lessons` | Lectura pública (publicados). Escritura: solo admin. |
| `enrollments` | Usuario inscribe sus propios cursos publicados. |
| `projects` | Visible para propietario de empresa, mentor asignado y admin. |
| `payments_manual` | Lectura para participantes. Insert/update/delete: solo admin. |
| `reviews` | Lectura pública. Insert: solo cliente con reserva en estado `completed`. |

### 7.4 Reglas adicionales de seguridad

- `SUPABASE_SECRET_KEY` nunca debe tener prefijo `NEXT_PUBLIC_` ni incluirse en componentes cliente.
- Las transiciones de estado de reservas se hacen desde endpoints de servidor que validan identidad, rol y estado previo (se revoca `UPDATE` directo al rol `authenticated`).
- Para sesiones presenciales se registra la ubicación acordada; no se publica la dirección privada del mentor.
- Los pagos se verifican mediante webhooks firmados del proveedor (cuando aplique); nunca confiando en el resultado del frontend.
- Registrar acciones administrativas y eventos financieros relevantes.
- Los mentores nunca deben solicitar contraseñas, códigos de autenticación ni operar cuentas bancarias de los usuarios.
- Definir políticas de privacidad, consentimiento, retención de datos, cancelación y reembolso antes del lanzamiento.

### 7.5 Alta del administrador

El administrador se crea como usuario normal en Supabase Auth. Luego, desde el SQL Editor, se agrega su UUID a la tabla `admin_users`:

```sql
INSERT INTO public.admin_users (user_id)
VALUES ('<uuid-del-usuario>');
```

La pertenencia a esta tabla es el único control de acceso real del rol de administrador.

---

## 8. Criterios de aceptación del MVP (flujo end-to-end)

El MVP se considera completo cuando el siguiente flujo funciona de extremo a extremo:

1. Emprendedor se registra, inicia sesión y crea empresa.
2. Mentor se registra con cuenta separada y queda en estado `pending`.
3. Administrador aprueba al mentor.
4. Mentor aprobado publica un servicio.
5. Emprendedor encuentra ese servicio y envía solicitud de reserva.
6. Mentor confirma la reserva.
7. El servicio se realiza y se marca como completado.
8. Administrador registra el pago manual.
9. Emprendedor evalúa el servicio (rating 1–5 + comentario).
10. Emprendedor crea un proyecto y registra tareas con seguimiento.

### Controles de seguridad que deben pasar

- [ ] Emprendedor no ve datos privados de otro emprendedor.
- [ ] Mentor no accede a reservas de otros mentores.
- [ ] Mentor pendiente no aparece en el directorio público.
- [ ] Mentor no puede aprobarse a sí mismo.
- [ ] Usuario no puede crear cuenta administrativa manipulando el formulario.
- [ ] Cliente no puede marcar su propia reserva como completada directamente.
- [ ] Usuario no puede modificar pagos ajenos.
- [ ] Usuario no puede acceder a proyectos de empresas ajenas.

---

## 9. Consideraciones de diseño para escalabilidad

- Los países se manejan con códigos ISO (char 2). Los importes incluyen moneda explícita (char 3). Chile no queda codificado como condición fija.
- Si se incorporan pagos de cursos, suscripciones o proyectos, conviene crear una entidad `orders/payments` más general en vez de vincular todos los pagos únicamente a `bookings`.
- La disponibilidad semanal del mentor no previene dobles reservas por sí sola. Se debe agregar una restricción transaccional (exclusión de rangos horarios) en PostgreSQL.
- La arquitectura de autenticación está preparada para múltiples idiomas con i18n desde el inicio.
- El Diagnóstico Digital usa reglas simples en el MVP; la arquitectura de respuestas estructuradas permite incorporar lógica más sofisticada o IA en versiones futuras.
