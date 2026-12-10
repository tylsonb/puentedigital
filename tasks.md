# PuenteDigital — Plan de tareas del MVP

## Estructura del backlog

Las tareas siguen el identificador **PD-001 a PD-044** del backlog original. Están organizadas por prioridad y agrupadas en las 6 semanas del roadmap estimado. Cada tarea termina con un incremento funcional demostrable.

**Convención de prioridades:**
- **P0**: Bloqueante — sin esto no se puede avanzar
- **P1**: Necesario para el MVP completo
- **P2**: Preparación para crecimiento post-piloto

---

## Semana 1 — Fundamentos técnicos

> **Objetivo:** Tener la base técnica funcional con autenticación, base de datos y estructura de proyecto configurada.

---

### Task 1 (PD-001): Crear repositorio GitHub y estructura base del proyecto
**Prioridad:** P0

**Objetivo:** Inicializar el repositorio con la estructura de carpetas definida en el diseño técnico.

**Implementación:**
- Crear repositorio en GitHub con `.gitignore` para Next.js
- Ejecutar `npx create-next-app -e with-supabase puentedigital`
- Crear estructura de carpetas: `app/(public)/`, `app/(auth)/`, `app/emprendedor/`, `app/mentor/`, `app/admin/`, `components/`, `features/`, `lib/`, `types/`, `supabase/migrations/`, `supabase/tests/`
- Configurar ESLint, Prettier y TypeScript strict mode
- Agregar `README.md` con instrucciones básicas de instalación

**Demo:** El proyecto compila sin errores con `npm run dev`. La estructura de carpetas está creada y el repositorio está en GitHub.

---

### Task 2 (PD-002): Crear proyecto en Supabase y configurar variables de entorno
**Prioridad:** P0

**Objetivo:** Tener el proyecto Supabase operativo y conectado al entorno de desarrollo.

**Implementación:**
- Crear proyecto en Supabase Dashboard
- Copiar `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` al archivo `.env.local`
- Agregar `SUPABASE_SERVICE_ROLE_KEY` solo al entorno de servidor (nunca con prefijo `NEXT_PUBLIC_`)
- Configurar `lib/supabase/client.ts` (cliente para navegador)
- Configurar `lib/supabase/server.ts` (cliente para SSR con @supabase/ssr)
- Configurar `lib/supabase/middleware.ts` para manejo de sesiones

**Demo:** La aplicación se conecta a Supabase y se puede consultar el estado de la conexión desde una ruta de prueba.

---

### Task 3 (PD-003): Crear aplicación Next.js con identidad visual base
**Prioridad:** P0

**Objetivo:** Tener el layout base con identidad visual de PuenteDigital aplicada.

**Implementación:**
- Instalar dependencias: `zod`, `react-hook-form`, `@hookform/resolvers`, `lucide-react`, `shadcn/ui`
- Configurar tema de colores en Tailwind CSS
- Crear componente `Navbar` con logo PuenteDigital y navegación pública
- Crear componente `Footer` básico
- Crear layout raíz en `app/layout.tsx`
- Crear landing page básica en `app/(public)/page.tsx` con propuesta de valor

**Demo:** La landing page se visualiza con la identidad visual de PuenteDigital, navbar y footer funcionales.

---

### Task 4 (PD-004): Configurar variables de entorno y seguridad base
**Prioridad:** P0

**Objetivo:** Garantizar que las claves sensibles estén protegidas y el proyecto use entornos correctamente.

**Implementación:**
- Crear `.env.example` con las variables necesarias (sin valores reales)
- Agregar `.env.local` al `.gitignore`
- Documentar en `README.md` cómo configurar el entorno
- Configurar variables de entorno en Vercel para el entorno de producción
- Verificar que `SUPABASE_SERVICE_ROLE_KEY` nunca aparezca en código cliente

**Demo:** El proyecto no expone ninguna clave secreta en el bundle del cliente. Las variables de entorno están documentadas.

---

### Task 5 (PD-005): Ejecutar migración SQL inicial en Supabase
**Prioridad:** P0

**Objetivo:** Crear todas las tablas, ENUMs, índices, funciones y triggers del modelo de datos en la base de datos.

**Implementación:**
- Crear `supabase/migrations/001_initial_schema.sql` con:
  - 7 ENUMs (`account_type`, `mentor_status`, `service_modality`, `booking_status`, `project_status`, `task_status`, `payment_status`)
  - 18 tablas: `profiles`, `admin_users`, `businesses`, `categories`, `mentor_profiles`, `mentor_services`, `mentor_availability`, `bookings`, `courses`, `lessons`, `enrollments`, `lesson_progress`, `projects`, `project_tasks`, `payments_manual`, `reviews`, `notifications`
  - Todos los índices definidos en el diseño
  - Función y triggers `set_updated_at` en todas las tablas relevantes
- Ejecutar la migración en el entorno de desarrollo
- Verificar que todas las tablas se crearon correctamente desde el Dashboard de Supabase

**Demo:** Todas las tablas existen en Supabase con los campos, restricciones e índices correctos. Se puede visualizar el esquema desde el Dashboard.

---

### Task 6 (PD-006): Implementar RLS y funciones de control de privilegios
**Prioridad:** P0

**Objetivo:** Activar Row Level Security en todas las tablas y crear las funciones que protegen la integridad del sistema.

**Implementación:**
- Crear `supabase/migrations/002_rls_and_functions.sql` con:
  - Habilitar RLS en las 18 tablas
  - Función `private.handle_new_user()`: crea perfil automáticamente al registrarse
  - Función `private.is_admin()`: verifica si el usuario está en `admin_users`
  - Función `private.protect_account_type()`: impide cambio de tipo de cuenta
  - Función `private.protect_mentor_status()`: impide que el mentor cambie su propio estado
  - Triggers asociados a las funciones anteriores
  - Todas las políticas RLS por tabla (según el diseño)
  - GRANTs correspondientes (tabla + política trabajan juntos)
- Ejecutar la migración

**Demo:** Las funciones y triggers existen en la base de datos. Las políticas RLS están activas en todas las tablas.

---

### Task 7 (PD-007): Escribir y ejecutar pruebas RLS
**Prioridad:** P0

**Objetivo:** Verificar que las políticas de seguridad funcionan correctamente antes de construir la interfaz.

**Implementación:**
- Crear archivos de prueba en `supabase/tests/`:
  - `profiles_rls_test.sql`
  - `businesses_rls_test.sql`
  - `mentors_rls_test.sql`
  - `bookings_rls_test.sql`
  - `projects_rls_test.sql`
  - `payments_rls_test.sql`
- Cubrir los 14 casos de seguridad definidos en el diseño (RLS-01 a RLS-14):
  - Anónimo no puede consultar perfiles privados
  - Mentor pendiente no aparece en directorio público
  - Mentor no puede aprobarse a sí mismo
  - Cliente no puede marcar reserva como completada directamente
  - Usuario no puede registrar pagos manuales
  - Administrador sí puede registrar pagos manuales
  - etc.
- Ejecutar con `supabase test db`

**Demo:** Todos los casos de prueba pasan. Los accesos denegados retornan correctamente vacío o error.

---

### Task 8 (PD-008): Configurar autenticación SSR con @supabase/ssr
**Prioridad:** P0

**Objetivo:** Tener autenticación funcional con sesiones basadas en cookies y protección de rutas en el servidor.

**Implementación:**
- Configurar middleware en `middleware.ts` para refrescar sesiones automáticamente
- Crear helper `lib/supabase/server.ts` para acceder a la sesión desde Server Components
- Implementar protección de rutas: `/emprendedor/*`, `/mentor/*`, `/admin/*` requieren autenticación
- Implementar redirección según tipo de cuenta al hacer login
- Verificar que la sesión se mantiene al refrescar la página

**Demo:** Un usuario no autenticado que intenta acceder a `/emprendedor/dashboard` es redirigido a `/login`. Tras autenticarse, accede correctamente a su panel.

---

## Semana 2 — Usuarios y perfiles

> **Objetivo:** Tener registro, autenticación y perfiles operativos para los tres tipos de cuenta.

---

### Task 9 (PD-009): Implementar registro de emprendedor
**Prioridad:** P0

**Objetivo:** El emprendedor puede crear una cuenta con `account_type = 'entrepreneur'`.

**Implementación:**
- Crear página `app/(auth)/registro-emprendedor/page.tsx`
- Formulario con validación Zod: nombre completo, email, contraseña
- Pasar `account_type: 'entrepreneur'` en `raw_user_meta_data` al llamar a `supabase.auth.signUp()`
- El trigger `handle_new_user` crea automáticamente el registro en `profiles`
- Redireccionar al dashboard del emprendedor tras el registro exitoso
- Manejar errores (email ya registrado, contraseña débil)

**Tests:**
- Formulario no permite envío con campos vacíos
- Se muestra error si el email ya existe
- Tras registro exitoso existe un registro en `profiles` con `account_type = 'entrepreneur'`

**Demo:** Un usuario puede registrarse como emprendedor y es redirigido a su dashboard.

---

### Task 10 (PD-010): Implementar registro de mentor
**Prioridad:** P0

**Objetivo:** El mentor puede crear una cuenta con `account_type = 'mentor'` y queda en estado `pending`.

**Implementación:**
- Crear página `app/(auth)/registro-mentor/page.tsx`
- Formulario con validación Zod: nombre completo, email, contraseña
- Pasar `account_type: 'mentor'` en `raw_user_meta_data`
- El trigger `handle_new_user` crea `profiles` y `mentor_profiles` (con status `pending`)
- Redirigir a pantalla de estado de aprobación tras el registro

**Tests:**
- Tras registro de mentor existe registro en `profiles` con `account_type = 'mentor'`
- Existe registro en `mentor_profiles` con `status = 'pending'`
- El mentor nuevo no aparece en el directorio público

**Demo:** Un usuario puede registrarse como mentor y ve la pantalla de estado `pending` tras el registro.

---

### Task 11 (PD-011): Implementar login y logout
**Prioridad:** P0

**Objetivo:** Usuarios existentes pueden iniciar y cerrar sesión.

**Implementación:**
- Crear página `app/(auth)/login/page.tsx`
- Formulario con validación: email y contraseña
- Tras login exitoso, leer `account_type` del perfil y redirigir:
  - `entrepreneur` → `/emprendedor/dashboard`
  - `mentor` → `/mentor/dashboard`
  - Admin → `/admin/dashboard`
- Implementar botón de logout que limpia la sesión y redirige a `/`
- Manejar errores de credenciales incorrectas

**Tests:**
- Credenciales incorrectas muestran mensaje de error
- Tras login, el usuario es redirigido al panel correcto según su tipo de cuenta
- Tras logout, el usuario no puede acceder a rutas protegidas

**Demo:** Un emprendedor y un mentor pueden iniciar y cerrar sesión de forma independiente, siendo dirigidos a sus respectivos paneles.

---

### Task 12 (PD-012): Implementar recuperación de contraseña
**Prioridad:** P0

**Objetivo:** Los usuarios pueden recuperar el acceso a su cuenta mediante correo electrónico.

**Implementación:**
- Crear página `app/(auth)/recuperar-password/page.tsx`
- Formulario de solicitud: solo email
- Usar `supabase.auth.resetPasswordForEmail()`
- Crear página de confirmación de nueva contraseña (ruta de callback de Supabase)
- Manejar token expirado o inválido

**Demo:** Un usuario ingresa su email, recibe un correo y puede establecer una nueva contraseña.

---

### Task 13 (PD-013): Implementar perfil del emprendedor
**Prioridad:** P0

**Objetivo:** El emprendedor puede ver y editar su perfil personal.

**Implementación:**
- Crear página `app/emprendedor/perfil/page.tsx`
- Mostrar y permitir editar: nombre completo, teléfono, foto de perfil
- Subida de avatar a Supabase Storage (bucket privado)
- Validación de campos con Zod
- No permitir cambio de email ni de `account_type` desde este formulario

**Tests:**
- Los cambios se persisten correctamente
- No se puede cambiar `account_type` desde el formulario

**Demo:** El emprendedor puede actualizar su nombre, teléfono y foto de perfil.

---

### Task 14 (PD-014): Implementar perfil y registro de empresa
**Prioridad:** P0

**Objetivo:** El emprendedor puede registrar y editar los datos de su empresa.

**Implementación:**
- Crear página `app/emprendedor/empresa/page.tsx`
- Formulario de empresa: nombre, descripción, industria, tamaño, sitio web, teléfono, ciudad, dirección
- La empresa se crea con `owner_id` del usuario autenticado
- Solo cuentas `entrepreneur` pueden crear empresas (validado por RLS)
- El emprendedor solo ve sus propias empresas

**Tests:**
- Un mentor no puede crear una empresa
- Un emprendedor no ve empresas de otros emprendedores

**Demo:** El emprendedor puede crear y editar el perfil de su empresa.

---

### Task 15 (PD-015): Implementar perfil profesional del mentor
**Prioridad:** P0

**Objetivo:** El mentor puede completar su perfil profesional con especialidades, experiencia y modalidad.

**Implementación:**
- Crear página `app/mentor/perfil/page.tsx`
- Formulario: bio, años de experiencia, especialidades (array de texto), ciudad, modalidad (remota/presencial/ambas)
- Subida de foto de perfil a Supabase Storage
- El mentor solo puede editar su propio perfil

**Tests:**
- Los cambios se persisten en `mentor_profiles`
- El mentor no puede editar perfiles de otros mentores

**Demo:** El mentor puede completar y actualizar su perfil profesional.

---

### Task 16 (PD-016): Implementar pantalla de estado de aprobación del mentor
**Prioridad:** P0

**Objetivo:** El mentor puede ver claramente su estado de aprobación y qué pasos debe seguir.

**Implementación:**
- Crear página `app/mentor/aprobacion/page.tsx`
- Mostrar el estado actual: `pending`, `approved`, `rejected`, `suspended`
- Si `pending`: mostrar mensaje de espera y checklist de perfil completado
- Si `rejected`: mostrar `rejection_reason` del administrador y opción de actualizar perfil
- Si `approved`: redirigir al dashboard del mentor
- Si `suspended`: mostrar mensaje explicativo

**Demo:** Un mentor recién registrado ve la pantalla de estado `pending` con instrucciones claras.

---

### Task 17 (PD-017): Implementar panel de administración de mentores
**Prioridad:** P0

**Objetivo:** El administrador puede ver, aprobar, rechazar y suspender mentores.

**Implementación:**
- Crear página `app/admin/mentores/page.tsx`
- Tabla con mentores agrupados por estado (pending, approved, rejected, suspended)
- Acciones por mentor: Aprobar / Rechazar (con campo de motivo) / Suspender
- Las acciones se ejecutan desde un endpoint de servidor (`app/api/mentors/`) que valida que el usuario es administrador
- Actualizar `status`, `reviewed_by` y `reviewed_at` en `mentor_profiles`

**Tests:**
- Solo el administrador puede cambiar el estado del mentor
- El mentor no puede cambiar su propio estado (protegido por trigger)
- Tras aprobación, el mentor aparece en el directorio público

**Demo:** El administrador puede aprobar un mentor pendiente. El mentor aprobado aparece en el directorio público.

---

## Semana 3 — Marketplace

> **Objetivo:** Tener el marketplace funcional con directorio, servicios, búsqueda, filtros y solicitudes de reserva.

---

### Task 18 (PD-018): Implementar gestión de categorías (admin)
**Prioridad:** P0

**Objetivo:** El administrador puede crear y gestionar las categorías del marketplace.

**Implementación:**
- Crear página `app/admin/categorias/page.tsx`
- CRUD de categorías: nombre, slug, descripción, posición, activa/inactiva
- Crear script de seed con las 7 categorías iniciales
- Las categorías activas son visibles públicamente (sin autenticación)

**Demo:** El administrador crea las 7 categorías iniciales. Se visualizan correctamente en el marketplace.

---

### Task 19 (PD-019): Implementar servicios del mentor
**Prioridad:** P0

**Objetivo:** El mentor aprobado puede crear y gestionar sus servicios.

**Implementación:**
- Crear página `app/mentor/servicios/page.tsx`
- CRUD de servicios: título, descripción, categoría, tipo (consulta/mentoría/implementación), precio, moneda, duración, modalidad
- Solo mentores con `status = 'approved'` pueden publicar servicios (validado por RLS)
- El mentor solo ve y edita sus propios servicios

**Tests:**
- Un mentor pendiente no puede crear servicios
- El servicio solo aparece públicamente si el mentor está aprobado y el servicio está activo

**Demo:** Un mentor aprobado puede crear un servicio de mentoría que aparece en el marketplace.

---

### Task 20 (PD-020): Implementar directorio público de mentores
**Prioridad:** P0

**Objetivo:** Cualquier visitante puede explorar el directorio de mentores aprobados con sus servicios.

**Implementación:**
- Crear página `app/(public)/mentores/page.tsx`
- Lista de mentores aprobados con: foto, nombre, especialidades, servicios disponibles, calificación promedio
- Solo mentores con `status = 'approved'` aparecen
- Paginación básica

**Tests:**
- Mentor pendiente no aparece en el directorio
- Usuario no autenticado puede ver el directorio

**Demo:** El directorio público muestra mentores aprobados con sus servicios. Un usuario anónimo puede navegarlo.

---

### Task 21 (PD-021): Implementar filtros de búsqueda en el marketplace
**Prioridad:** P0

**Objetivo:** Los usuarios pueden filtrar mentores por especialidad, modalidad y ciudad.

**Implementación:**
- Agregar panel de filtros en `app/(public)/mentores/page.tsx`
- Filtros: categoría, modalidad (remota/presencial/ambas), ciudad
- Búsqueda por texto (nombre del mentor, especialidades)
- Los filtros se aplican en la query a Supabase, no en el cliente

**Demo:** Un usuario puede filtrar mentores por categoría y modalidad. Los resultados se actualizan correctamente.

---

### Task 22 (PD-022): Implementar página de detalle del mentor
**Prioridad:** P0

**Objetivo:** Los usuarios pueden ver el perfil completo de un mentor con todos sus servicios.

**Implementación:**
- Crear página `app/(public)/mentores/[id]/page.tsx`
- Mostrar: foto, nombre, bio, años de experiencia, especialidades, calificación, reseñas, servicios disponibles
- Botón "Solicitar servicio" por cada servicio (redirige a login si no está autenticado)
- Reseñas de usuarios anteriores (de reservas completadas)

**Demo:** Un usuario puede ver el perfil completo de un mentor y sus servicios disponibles.

---

### Task 23 (PD-023): Implementar solicitud de reserva
**Prioridad:** P0

**Objetivo:** El emprendedor autenticado puede solicitar una reserva con un mentor.

**Implementación:**
- Crear página `app/emprendedor/reservas/nueva/page.tsx`
- Formulario: seleccionar empresa, fecha/hora deseada, modalidad, notas del cliente
- La reserva se crea con `status = 'requested'`
- El precio se captura desde el servicio al momento de la reserva (no se modifica después)
- Crear notificación para el mentor sobre la nueva solicitud
- No permite crear reservas con mentores pendientes o suspendidos

**Tests:**
- No se puede reservar con un mentor no aprobado
- El precio queda fijo al momento de la reserva
- Se crea una notificación para el mentor

**Demo:** Un emprendedor puede enviar una solicitud de reserva a un mentor. El mentor recibe la notificación.

---

### Task 24 (PD-024): Implementar bandeja de solicitudes del mentor
**Prioridad:** P0

**Objetivo:** El mentor puede ver todas las solicitudes de reserva recibidas.

**Implementación:**
- Crear página `app/mentor/solicitudes/page.tsx`
- Lista de solicitudes agrupadas por estado: pendientes, confirmadas, completadas, canceladas
- Cada solicitud muestra: empresa, servicio solicitado, fecha deseada, modalidad, notas del cliente

**Demo:** El mentor puede ver todas sus solicitudes de reserva organizadas por estado.

---

### Task 25 (PD-025): Implementar confirmación y rechazo de reservas
**Prioridad:** P0

**Objetivo:** El mentor puede confirmar o rechazar solicitudes de reserva.

**Implementación:**
- Crear endpoint `app/api/bookings/[id]/route.ts` para transiciones de estado
- El endpoint valida: usuario autenticado, es el mentor de esa reserva, transición de estado válida
- Confirmar: `requested` → `confirmed` (opcional: agregar URL de reunión)
- Rechazar: `requested` → `rejected` (con motivo)
- Crear notificación para el emprendedor sobre la decisión
- El UPDATE directo desde el navegador está bloqueado por RLS (se usa el endpoint de servidor)

**Tests:**
- El mentor solo puede confirmar/rechazar sus propias reservas
- Un emprendedor no puede confirmar su propia reserva
- Se crea notificación correcta en cada transición

**Demo:** El mentor puede confirmar una solicitud. El emprendedor recibe la notificación de confirmación.

---

### Task 26 (PD-026): Implementar cancelación de reservas
**Prioridad:** P0

**Objetivo:** Tanto el emprendedor como el mentor pueden cancelar una reserva con motivo registrado.

**Implementación:**
- Agregar acción de cancelación al endpoint de reservas
- Cancelar: `requested` o `confirmed` → `cancelled`
- Registrar `cancelled_by` (quién canceló) y `cancellation_reason`
- Crear notificación para la otra parte

**Tests:**
- Solo el cliente o el mentor asignado pueden cancelar
- La cancelación registra correctamente quién canceló y el motivo

**Demo:** Un emprendedor puede cancelar una reserva confirmada. El motivo queda registrado y el mentor recibe la notificación.

---

### Task 27 (PD-027): Implementar control de solapamiento de horarios
**Prioridad:** P0

**Objetivo:** No se pueden crear dos reservas para el mismo mentor en el mismo horario.

**Implementación:**
- Agregar restricción de exclusión de rangos horarios en PostgreSQL (usando `tstzrange` o validación en trigger)
- El endpoint de creación de reservas verifica disponibilidad antes de insertar
- Retornar error claro al usuario si el horario no está disponible

**Tests:**
- Intentar crear dos reservas simultáneas para el mismo mentor retorna error
- Una reserva en horario libre se crea correctamente

**Demo:** El sistema rechaza una solicitud de reserva cuando el mentor ya tiene una reserva confirmada en ese horario.

---

## Semana 4 — Academia y proyectos

> **Objetivo:** Tener el módulo de academia funcional con cursos, lecciones, inscripción y progreso. Implementar proyectos de acompañamiento.

---

### Task 28 (PD-028): Implementar gestión de cursos (admin)
**Prioridad:** P1

**Objetivo:** El administrador puede crear y publicar cursos con sus lecciones.

**Implementación:**
- Crear página `app/admin/cursos/page.tsx`
- CRUD de cursos: título, slug, descripción, categoría, nivel, precio, moneda
- Publicar/despublicar cursos (solo los publicados aparecen en el catálogo público)
- Solo los administradores pueden crear cursos (validado por RLS)

**Demo:** El administrador crea un curso básico de "Presencia Digital" y lo publica.

---

### Task 29 (PD-029): Implementar lecciones de los cursos
**Prioridad:** P1

**Objetivo:** El administrador puede agregar lecciones a los cursos con contenido y posición.

**Implementación:**
- Crear página `app/admin/cursos/[id]/lecciones/page.tsx`
- CRUD de lecciones: título, contenido (texto rico o markdown), URL de video, posición
- Reordenar lecciones (actualizar `position`)
- Solo lecciones publicadas son visibles para los usuarios

**Demo:** El administrador agrega 3 lecciones al curso de Presencia Digital. Las lecciones aparecen en orden.

---

### Task 30 (PD-030): Implementar inscripción a cursos
**Prioridad:** P1

**Objetivo:** El emprendedor autenticado puede inscribirse a un curso publicado.

**Implementación:**
- Crear página `app/(public)/cursos/page.tsx` con catálogo público de cursos publicados
- Crear página `app/(public)/cursos/[slug]/page.tsx` con detalle del curso
- Botón "Inscribirse" (redirige a login si no está autenticado)
- Crear registro en `enrollments` con `status = 'active'`
- Evitar inscripción duplicada (UNIQUE constraint en tabla)

**Tests:**
- No se puede inscribir dos veces al mismo curso
- Solo cursos publicados aparecen en el catálogo

**Demo:** Un emprendedor puede inscribirse a un curso publicado y accede a las lecciones.

---

### Task 31 (PD-031): Implementar seguimiento de progreso en cursos
**Prioridad:** P1

**Objetivo:** El emprendedor puede marcar lecciones como completadas y ver su progreso.

**Implementación:**
- Crear página `app/emprendedor/academia/[enrollmentId]/page.tsx`
- Lista de lecciones con estado (completada/pendiente) por enrollment
- Botón "Marcar como completada" que crea registro en `lesson_progress`
- Calcular porcentaje de progreso (lecciones completadas / total)
- Cuando todas las lecciones están completadas, actualizar `enrollment.status = 'completed'`

**Demo:** El emprendedor completa 2 de 3 lecciones y ve 66% de progreso. Al completar la última, el curso queda marcado como completado.

---

### Task 32 (PD-032): Implementar creación de proyectos de mejora digital
**Prioridad:** P1

**Objetivo:** El emprendedor puede crear proyectos de transformación digital asociados a su empresa.

**Implementación:**
- Crear página `app/emprendedor/proyectos/nuevo/page.tsx`
- Formulario: título, objetivo, fecha de inicio, fecha límite
- El proyecto se asocia a la empresa del emprendedor
- El proyecto inicia en estado `draft`

**Demo:** El emprendedor crea el proyecto "Digitalizar catálogo de productos" con objetivo y fechas.

---

### Task 33 (PD-033): Implementar asignación de mentor a proyecto
**Prioridad:** P1

**Objetivo:** Un proyecto puede tener un mentor asignado (opcional).

**Implementación:**
- Agregar selector de mentor al formulario/edición de proyecto
- Solo mentores aprobados pueden asignarse
- El mentor asignado puede ver el proyecto en su panel
- El administrador también puede asignar mentores a proyectos

**Demo:** El emprendedor asigna un mentor aprobado a su proyecto. El mentor puede ver el proyecto en su dashboard.

---

### Task 34 (PD-034): Implementar tareas de proyecto
**Prioridad:** P1

**Objetivo:** Un proyecto puede tener múltiples tareas con estado, fecha límite y posición.

**Implementación:**
- Crear página `app/emprendedor/proyectos/[id]/page.tsx` con vista de tareas
- CRUD de tareas: título, descripción, estado, fecha límite, posición
- El emprendedor y el mentor asignado pueden crear y actualizar tareas
- Solo el propietario de la empresa, el mentor asignado y el administrador pueden acceder

**Tests:**
- Un usuario ajeno no puede ver el proyecto ni sus tareas

**Demo:** El emprendedor agrega 4 tareas al proyecto. El mentor asignado puede actualizar el estado de las tareas.

---

### Task 35 (PD-035): Implementar seguimiento visual del proyecto
**Prioridad:** P1

**Objetivo:** El emprendedor y el mentor pueden ver el avance del proyecto de forma clara.

**Implementación:**
- Agregar barra de progreso al proyecto (tareas completadas / total)
- Cambiar `project.status` según avance:
  - Sin tareas activas → `draft`
  - Con tareas en progreso → `active`
  - Todas las tareas completadas → `completed`
- Vista de resumen en dashboard del emprendedor: proyectos activos con % de avance

**Demo:** El proyecto muestra 50% de avance cuando 2 de 4 tareas están completadas.

---

## Semana 5 — Operación y administración

> **Objetivo:** Tener el módulo de operación funcional con pagos manuales, evaluaciones, notificaciones y panel de administración.

---

### Task 36 (PD-036): Implementar panel de administración general
**Prioridad:** P1

**Objetivo:** El administrador tiene un panel con indicadores clave del negocio.

**Implementación:**
- Crear página `app/admin/dashboard/page.tsx`
- Métricas básicas:
  - Mentores por estado (pending, approved, rejected)
  - Total de reservas por estado
  - Total de sesiones completadas
  - Total de usuarios registrados (emprendedores y mentores)
- Accesos directos a las secciones principales de administración

**Demo:** El administrador ve el panel con métricas reales de la plataforma.

---

### Task 37 (PD-037): Implementar registro manual de pagos
**Prioridad:** P1

**Objetivo:** El administrador puede registrar pagos de sesiones completadas y su comisión.

**Implementación:**
- Crear página `app/admin/pagos/page.tsx`
- Lista de reservas completadas sin pago registrado
- Formulario de registro de pago: monto, moneda, método de pago, código de referencia, notas internas
- Registrar `recorded_by` (admin que registró) y `paid_at`
- Solo el administrador puede registrar y modificar pagos (validado por RLS y endpoint de servidor)

**Tests:**
- Un emprendedor no puede registrar un pago
- El pago queda asociado a la reserva correcta con el admin que lo registró

**Demo:** El administrador registra el pago de una sesión completada con monto y referencia.

---

### Task 38 (PD-038): Implementar evaluación de servicios
**Prioridad:** P1

**Objetivo:** El emprendedor puede evaluar una sesión completada con rating y comentario.

**Implementación:**
- Crear componente/modal de evaluación en `app/emprendedor/reservas/[id]/page.tsx`
- Solo aparece para reservas con `status = 'completed'`
- Formulario: rating (1–5 estrellas) y comentario opcional
- Solo se puede evaluar una vez por reserva (UNIQUE constraint en `reviews`)
- La evaluación es pública y aparece en el perfil del mentor

**Tests:**
- No se puede evaluar una reserva que no está completada
- No se puede evaluar dos veces la misma reserva

**Demo:** El emprendedor evalúa con 5 estrellas un servicio completado. La evaluación aparece en el perfil del mentor.

---

### Task 39 (PD-039): Implementar notificaciones básicas
**Prioridad:** P1

**Objetivo:** Los usuarios reciben notificaciones sobre eventos relevantes de la plataforma.

**Implementación:**
- Crear componente de campana de notificaciones en la navbar (solo para usuarios autenticados)
- Marcar notificaciones como leídas al hacer clic
- Eventos que generan notificaciones:
  - Mentor: nueva solicitud de reserva
  - Emprendedor: reserva confirmada / rechazada / cancelada
  - Mentor: mentor aprobado / rechazado por el administrador
- Indicador de notificaciones no leídas (badge con contador)

**Demo:** Cuando el administrador aprueba un mentor, el mentor recibe una notificación. El badge muestra "1".

---

### Task 40 (PD-040): Implementar reportes básicos del administrador
**Prioridad:** P1

**Objetivo:** El administrador puede exportar o ver reportes básicos de operación.

**Implementación:**
- Crear página `app/admin/reportes/page.tsx`
- Reporte de sesiones: listado de reservas completadas con cliente, mentor, servicio, fecha, monto
- Reporte de mentores: listado con estado, servicios, número de sesiones y calificación promedio
- Reporte de registros: nuevos usuarios por semana
- Exportación a CSV básica

**Demo:** El administrador puede descargar un CSV con las sesiones completadas del mes.

---

## Semana 6 — Pruebas, seguridad y piloto

> **Objetivo:** Validar el flujo completo end-to-end, corregir errores, incorporar mentores iniciales y publicar el MVP.

---

### Task 41 (PD-041): Preparar soporte para internacionalización (i18n)
**Prioridad:** P2

**Objetivo:** La arquitectura está preparada para soportar otros idiomas y mercados en el futuro.

**Implementación:**
- Configurar `next-intl` o equivalente para soporte de idiomas
- Externalizar todas las cadenas de texto de la UI a archivos de traducción (`es.json`)
- Los países se manejan con códigos ISO (char 2); las monedas con códigos ISO (char 3)
- Verificar que Chile no esté codificado como condición fija en ninguna query

**Demo:** La aplicación funciona correctamente con el idioma español. La arquitectura permite agregar un segundo idioma sin cambios estructurales.

---

### Task 42 (PD-042): Normalizar manejo de países y monedas
**Prioridad:** P2

**Objetivo:** Verificar que todos los campos de país y moneda usan códigos ISO y no valores hardcodeados.

**Implementación:**
- Auditar todas las tablas y verificar uso de `country_code` (char 2) y `currency_code` (char 3)
- Verificar que los defaults 'CL' y 'CLP' son defaults de base de datos, no condiciones fijas en el código
- Crear lista de países y monedas soportadas en `lib/utils/countries.ts`

**Demo:** Se puede cambiar el `country_code` de un usuario a 'MX' sin que se rompa ninguna funcionalidad.

---

### Task 43 (PD-043): Preparar integración futura de pasarela de pagos
**Prioridad:** P2

**Objetivo:** La arquitectura de pagos está preparada para agregar una pasarela real en la etapa 2.

**Implementación:**
- Crear interfaz abstracta en `features/payments/` que separa la lógica de negocio de la implementación
- Documentar los webhooks necesarios y el flujo de verificación para Transbank o Stripe
- Crear tabla `payment_providers` vacía para la etapa 2
- Verificar que `payments_manual` tiene todos los campos necesarios para la conciliación

**Demo:** Existe documentación clara del flujo de integración de pagos. El módulo de pagos manual sigue funcionando sin cambios.

---

### Task 44 (PD-044): Preparar analítica básica y criterios del piloto
**Prioridad:** P2

**Objetivo:** Tener métricas básicas para medir el éxito del piloto.

**Implementación:**
- Implementar eventos de analytics básicos (registro, reserva, sesión completada, evaluación)
- Configurar Vercel Analytics o equivalente
- Crear dashboard de piloto en `/admin/reportes` con:
  - Tasa de finalización de sesiones (meta: ≥60%)
  - Tasa de recompra a 45 días (meta: ≥25%)
  - Tiempo promedio entre registro y primera reserva
  - NPS / calificación promedio de sesiones

**Demo:** El administrador puede ver las métricas clave del piloto en tiempo real.

---

## Criterios de aceptación finales del MVP

Antes de publicar el MVP, el siguiente flujo completo debe funcionar sin errores:

| # | Paso | Verificación |
|---|------|-------------|
| 1 | Emprendedor se registra, inicia sesión y crea empresa | ✅ Perfil y empresa existen en la base de datos |
| 2 | Mentor se registra con cuenta separada | ✅ Queda en estado `pending`; no aparece en directorio |
| 3 | Administrador aprueba al mentor | ✅ Estado cambia a `approved`; mentor recibe notificación |
| 4 | Mentor aprobado publica un servicio | ✅ Servicio aparece en el marketplace público |
| 5 | Emprendedor busca y encuentra el servicio | ✅ Filtros y directorio funcionan correctamente |
| 6 | Emprendedor envía solicitud de reserva | ✅ Reserva creada con estado `requested`; mentor notificado |
| 7 | Mentor confirma la reserva | ✅ Estado cambia a `confirmed`; emprendedor notificado |
| 8 | Servicio se realiza y se marca como completado | ✅ Estado cambia a `completed` desde endpoint de servidor |
| 9 | Administrador registra el pago manual | ✅ Pago registrado con referencia y `recorded_by` |
| 10 | Emprendedor evalúa el servicio | ✅ Reseña publicada en el perfil del mentor |
| 11 | Emprendedor crea proyecto y registra tareas | ✅ Proyecto y tareas visibles para el mentor asignado |

---

## Resumen del backlog por semana

| Semana | Tareas | Foco |
|--------|--------|------|
| Semana 1 | PD-001 a PD-008 | Fundamentos técnicos, DB, RLS, autenticación |
| Semana 2 | PD-009 a PD-017 | Registro, perfiles y administración de mentores |
| Semana 3 | PD-018 a PD-027 | Marketplace, servicios, reservas |
| Semana 4 | PD-028 a PD-035 | Academia, proyectos y seguimiento |
| Semana 5 | PD-036 a PD-040 | Operación, pagos manuales, evaluaciones, notificaciones |
| Semana 6 | PD-041 a PD-044 | i18n, pagos futuros, analítica y pruebas de piloto |

> **Regla de oro:** No avanzar al diseño del marketplace hasta comprobar que el registro independiente, la creación automática de perfiles y el aislamiento RLS funcionan correctamente (PD-001 a PD-008).
