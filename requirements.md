# PuenteDigital — Requisitos del MVP

## 1. Visión del producto

PuenteDigital es una plataforma web híbrida que ayuda a emprendedores y pequeñas empresas a incorporar tecnología en sus negocios mediante capacitación práctica, conexión con especialistas y acompañamiento personalizado.

**Visión:** Conectar a las pequeñas empresas con conocimientos y soluciones tecnológicas accesibles, para que puedan mejorar sus procesos, productividad y presencia digital.

**Eslogan:** Aprende. Conecta. Implementa.

---

## 2. Problema que resuelve

Los emprendedores y las PYMEs enfrentan obstáculos al intentar digitalizar sus operaciones:

| Problema | Solución de PuenteDigital |
|----------|--------------------------|
| No saben qué herramientas utilizar | Diagnóstico digital y recomendaciones personalizadas |
| No tienen conocimientos tecnológicos | Cursos prácticos organizados por objetivos de negocio |
| No pueden contratar consultorías tradicionales | Marketplace de mentores independientes a precios accesibles |
| Intentan implementar soluciones y no saben cómo | Acompañamiento personalizado con mentor asignado |
| No saben si sus mejoras funcionan | Seguimiento de objetivos, tareas y resultados |
| No tienen tiempo para investigar | Rutas de aprendizaje orientadas a sus necesidades específicas |

---

## 3. Público objetivo

### Segmentos de usuarios (lado demanda)

| Segmento | Necesidades frecuentes |
|----------|----------------------|
| Emprendedores independientes | Presencia digital, ventas online, catálogos, redes sociales, organización |
| Micro y pequeñas empresas | Automatización, gestión de procesos, datos, productividad, soporte tecnológico |
| Profesionales independientes | Portafolio, captación de clientes, herramientas digitales, eficiencia |

### Mentores (lado oferta)

Profesionales TI, desarrolladores web, especialistas en marketing digital, analistas de datos, consultores de automatización, especialistas en comercio electrónico y soporte tecnológico.

---

## 4. Los tres pilares del producto

### Pilar A — Academia Digital
Espacio de cursos breves, guías y recursos prácticos organizados por **objetivos de negocio**, no por asignaturas.

**Categorías de contenido:**
- Presencia digital (sitios web, landing pages, dominios, perfiles comerciales)
- Marketing y ventas (redes sociales, campañas, contenido, captación)
- Comercio electrónico (catálogos, ventas online, WhatsApp Business)
- Productividad (Excel, Google Workspace, automatizaciones)
- Inteligencia artificial (IA generativa, asistentes aplicados al negocio)
- Datos y analítica (indicadores, reportes, dashboards, análisis de ventas)
- Seguridad digital (protección de cuentas, prevención de fraudes, privacidad)

### Pilar B — Marketplace de Mentores
Directorio de especialistas con perfiles, experiencia, servicios, tarifas, disponibilidad, modalidad (presencial/remota), ubicación general y evaluaciones.

**Tipos de contratación:**

| Tipo | Descripción | Duración orientativa |
|------|-------------|---------------------|
| Consulta | Resolver una duda o necesidad puntual | 30 minutos |
| Mentoría | Orientación y aprendizaje sobre un tema | 60 minutos |
| Implementación | Trabajo acompañado sobre una solución concreta | 2 a 4 sesiones |

### Pilar C — Acompañamiento Personalizado
Permite crear proyectos de mejora digital para una empresa. Cada proyecto incluye: objetivo, mentor responsable, tareas, fechas, sesiones, archivos y estado de avance.

---

## 5. Tipos de cuenta y reglas de negocio

### 5.1 Tipos de cuenta

| Tipo | Registro | Acceso inicial |
|------|----------|---------------|
| Emprendedor | Registro público independiente | Crear empresa y usar la plataforma |
| Mentor | Registro público independiente | Completar perfil y solicitar aprobación |
| Administrador | Alta manual desde SQL (no hay formulario público) | Administración global |

### 5.2 Reglas obligatorias de cuentas

- Un usuario emprendedor **no puede** modificar su cuenta para convertirse en mentor.
- Un mentor **no puede** cambiar su propio estado a aprobado.
- Los mentores nuevos quedan en estado `pending` hasta aprobación.
- Solo un administrador puede aprobar, rechazar o suspender mentores.
- El administrador no se registra desde el formulario público.
- Si una persona quiere utilizar ambos perfiles, debe registrar **dos cuentas independientes** con correos distintos.

### 5.3 Reglas de negocio principales

| Elemento | Regla |
|----------|-------|
| Mentor | No aparece en el directorio público hasta ser aprobado |
| Servicio | Solo se publica si pertenece a un mentor aprobado y activo |
| Reserva | Se crea como `requested`; requiere confirmación del mentor |
| Cancelación | Debe quedar registrada con su estado correspondiente |
| Pago | Se registra manualmente por el administrador, sin procesar tarjetas |
| Evaluación | Solo se permite después de completar la reserva |
| Curso | Solo se muestra públicamente si está publicado |
| Proyecto | Solo acceden el propietario de la empresa, el mentor asignado y el administrador |

---

## 6. Funcionalidades del MVP

### 6.1 Funcionalidades del Emprendedor

- [ ] Registro, inicio de sesión y recuperación de contraseña
- [ ] Perfil personal
- [ ] Perfil y registro de empresa
- [ ] Diagnóstico digital inicial
- [ ] Búsqueda de mentores y servicios con filtros
- [ ] Solicitud de mentorías y reservas
- [ ] Inscripción a cursos y seguimiento de avance
- [ ] Creación y seguimiento de proyectos
- [ ] Evaluación de servicios completados

### 6.2 Funcionalidades del Mentor

- [ ] Registro independiente
- [ ] Perfil profesional (bio, especialidades, experiencia)
- [ ] Solicitud de aprobación
- [ ] Pantalla de estado de aprobación (pending/rejected/approved)
- [ ] Administración de especialidades y servicios
- [ ] Configuración de disponibilidad semanal
- [ ] Visualización de solicitudes y reservas entrantes
- [ ] Confirmación o rechazo de reservas
- [ ] Gestión de proyectos asignados

### 6.3 Funcionalidades del Administrador

- [ ] Aprobación y suspensión de mentores
- [ ] Gestión de categorías
- [ ] Gestión de cursos y lecciones
- [ ] Gestión de usuarios, reservas y proyectos
- [ ] Registro manual de pagos y comisiones
- [ ] Revisión de evaluaciones y reportes básicos

### 6.4 Funcionalidades públicas (sin autenticación)

- [ ] Landing page con propuesta de valor
- [ ] Catálogo de servicios
- [ ] Directorio público de mentores (solo aprobados)
- [ ] Catálogo de cursos (solo publicados)
- [ ] Detalle de mentor o servicio

---

## 7. Prioridades del MVP

| Funcionalidad | Alcance MVP | Después del piloto |
|---------------|-------------|-------------------|
| Landing y registro | ✅ Sí | Optimización de conversión |
| Perfiles de empresa y mentor | ✅ Sí | Verificación más automatizada |
| Catálogo y filtros | ✅ Sí | Recomendaciones inteligentes |
| Solicitud y reserva | ✅ Sí | Agenda avanzada y sincronización |
| Modalidad presencial/remota | ✅ Sí | Geolocalización avanzada |
| Academia (cursos básicos y progreso) | ✅ Básico | Rutas y certificados |
| Proyectos (objetivos y tareas básicas) | ✅ Básico | Entregables y colaboración avanzada |
| Pagos | Manual en piloto | Pasarela y conciliación automática |
| Chat y videollamadas | ❌ No (enlaces externos) | Evaluar demanda |
| IA | ❌ No | Asistente y recomendaciones |
| Aplicación móvil nativa | ❌ No | Evaluar demanda |
| Videoconferencia propia | ❌ No | Evaluar demanda |
| Sistema de recomendaciones con IA | ❌ No | Evaluar demanda |
| Automatización total de pagos | ❌ No | Etapa 2 |
| Gamificación y certificaciones complejas | ❌ No | Etapa 2 |

---

## 8. Pantallas del MVP (11 pantallas)

### Zona pública
1. Inicio / Landing page
2. Catálogo de servicios
3. Directorio de mentores
4. Catálogo de cursos
5. Detalle de mentor o servicio

### Zona privada
6. Registro e inicio de sesión (flujos separados por tipo de cuenta)
7. Diagnóstico del negocio
8. Dashboard del emprendedor
9. Solicitud y reserva de mentoría
10. Academia y progreso de cursos
11. Proyectos y seguimiento

---

## 9. Modelo de negocio

Los siguientes valores son hipótesis iniciales para validar; no son tarifas de mercado comprobadas.

| Fuente de ingreso | Hipótesis inicial |
|-------------------|------------------|
| Comisión de mentorías | 15% por transacción |
| Plan gratuito | $0 |
| Plan Emprende | $9.990/mes |
| Plan Negocio Pro | $24.990/mes |
| Cursos individuales | $3.990 – $9.990 |
| Programas institucionales | Cotización por programa |

---

## 10. Piloto propuesto

**Alcance inicial:** Santiago (una comuna o red de emprendedores)

| Elemento | Meta inicial |
|----------|-------------|
| Emprendimientos | 20 |
| Mentores | 10 |
| Categorías activas | 5 |
| Sesiones | 50 |

**Hipótesis de éxito:**
- Al menos 60% de las sesiones contratadas se finalizan
- Tasa de recompra del 25% dentro de 45 días

**Criterio de éxito real:** No medir el éxito por la cantidad de funcionalidades construidas, sino por la cantidad de necesidades reales que PuenteDigital logra resolver y la disposición de los clientes a volver a pagar.

---

## 11. Riesgos identificados y mitigaciones

| Riesgo | Mitigación |
|--------|-----------|
| Marketplace sin oferta o demanda suficiente | Iniciar con una red pequeña de mentores seleccionados y clientes reclutados directamente |
| Calidad desigual de mentores | Validación, referencias, estándares de servicio, reseñas y proceso de reclamos |
| Competencia con contenido gratuito | Vender resultados, implementación y acompañamiento, no solo información |
| Complejidad operativa | Políticas claras y operación manual controlada durante el piloto |
| Confianza y seguridad | Protección de datos, permisos, trazabilidad y límites claros del servicio |

---

## 12. Restricciones y decisiones de producto fijadas

| Decisión | Definición |
|----------|-----------|
| Cuentas | Independientes: una cuenta de emprendedor/empresa y otra de mentor (dos registros separados con correos distintos) |
| Registro de mentores | Autoregistro con aprobación obligatoria del administrador |
| Pagos | Gestión manual durante el MVP; pasarela en una segunda etapa |
| Idioma | Español inicialmente, con arquitectura preparada para otros países |
| Mercado inicial | Chile |
| Plataforma | Web responsive/PWA; sin app nativa al inicio |
| Comunicación | WhatsApp y Google Meet externos; sin chat ni videoconferencia propios |
| Administrador | Alta manual desde SQL; sin formulario público de registro |
