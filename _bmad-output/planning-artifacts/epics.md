---
stepsCompleted: [1, 2, 3, 4]
inputDocuments:
  - _bmad-output/planning-artifacts/prds/prd-SaaSMultisectorial-2026-06-28/prd.md
  - _bmad-output/planning-artifacts/architecture.md
  - _bmad-output/planning-artifacts/ux/ux-SaaSMultisectorial-2026-07-04/DESIGN.md
  - _bmad-output/planning-artifacts/ux/ux-SaaSMultisectorial-2026-07-04/EXPERIENCE.md
---

# SaaS Multisectorial - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for SaaS Multisectorial, decomposing the requirements from the PRD, UX Design if it exists, and Architecture requirements into implementable stories.

## Requirements Inventory

### Functional Requirements

FR-01: El sistema debe autenticar usuarios mediante Firebase Authentication (email/password).
FR-02: Cada usuario debe tener Custom Claims de Firebase con `tenant_id` y `rol[]` (array de roles, acumulables).
FR-03: El sistema debe soportar múltiples usuarios con sesiones simultáneas bajo el mismo tenant.
FR-04: El alta de nuevos tenants en el MVP se realiza manualmente por el equipo TallerFlow (sin auto-registro público).
FR-05: El ADMIN puede crear usuarios internos de su tenant desde el panel de administración. El sistema envía un email de bienvenida con link para que el nuevo usuario configure su contraseña.
FR-06: El sistema debe incluir el flujo estándar de recuperación de contraseña vía email (Firebase Auth).
FR-07: Los roles son acumulables por usuario y editables en cualquier momento por el ADMIN.
FR-08: Búsqueda de Activos por Identificador Único (ej. patente) como punto de entrada operativo principal en Recepción.
FR-09: Si el Activo buscado no existe, se habilita un formulario unificado para crear simultáneamente al Cliente y al Activo, y abre la OT directamente.
FR-10: Un Cliente puede tener múltiples Activos asociados (relación 1 a Muchos).
FR-11: Los datos del Cliente y del Activo son editables libremente por Recepción y Admin. La inmutabilidad aplica exclusivamente a las OTs.
FR-12: La ficha longitudinal del Activo muestra la línea de tiempo completa e inmutable de todas sus OTs históricas.
FR-13: Inmutabilidad Blanda: Las OTs en estado `ENTREGADO` no pueden ser modificadas por Recepción ni Operarios. El ADMIN puede editar campos y esto genera un registro en el Audit Log.
FR-14: Estado CANCELADO: La OT puede transicionar a estado terminal `CANCELADO` desde `RECIBIDO`, `DIAGNOSTICADO` y `PRESUPUESTADO` requiriendo motivo obligatorio.
FR-15: Flag de Pausa: En `EN_REPARACION`, se puede activar un indicador visual de "Pausada".
FR-16: Un Activo solo puede tener una OT en estado no-terminal simultáneamente.
FR-17: Asignación de Operario: El operario se auto-asigna a las OTs disponibles (`RECIBIDO`) desde su PWA.
FR-18: Kilometraje / Métrica de Uso: Ingreso obligatorio al crear OT. Se bloquea si es menor al registrado en la última OT del activo.
FR-19: Catálogo de Servicios y Materiales: Gestión de catálogo y posibilidad de cargar ítems libres en el presupuesto.
FR-20: Cancelación por rol: Reglas específicas de quién puede cancelar OTs en cada estado.
FR-21: PWA Móvil: Interfaz del Operario construida con React y optimizada para dispositivos móviles.
FR-22: Redirección automática de Operario a su vista exclusiva de fosa.
FR-23: Dictado por voz: El Operario puede ingresar el texto del diagnóstico mediante dictado por voz (Web Speech API) o texto libre.
FR-24: El Operario confirma el envío del diagnóstico mediante botón de acción explícito e irreversible (cambia estado a `DIAGNOSTICADO`).
FR-25: Conectividad: MVP asume conectividad permanente (sin offline).
FR-26: Traducción del Diagnóstico: Llamado asincrónico a Gemini API para formalizar notas del operario al pasar a `PRESUPUESTADO`. Recepción puede editar manualmente.
FR-27: Botón Mágico (Fidelización): Alerta preventiva en Dashboard a ≤15 días del próximo servicio. Gemini genera un mensaje de WhatsApp sugerido, editable por Recepción.
FR-28: Envío Semi-Manual: Generación de URL `wa.me` para que el operador envíe por WhatsApp Web.
FR-29: Llamados a Gemini desde el backend (Fastify / Cloud Functions), persistiendo prompts y outputs para auditoría.
FR-30: Fallback de IA: Si falla Gemini, devuelve el texto bruto del operario con un aviso.
FR-31: Cálculo Predictivo al Cerrar: Cálculo en el backend de la fecha estimada del próximo servicio al transicionar a `ENTREGADO`.
FR-32: Panel de Alertas en Dashboard de ADMIN/Recepción para vencimientos ≤15 días.
FR-33: Registro de Estado del Recordatorio (`PENDIENTE` o `ENVIADO_MANUAL`).
FR-34: Dashboard con 3 KPIs principales (OTs en Curso, Alertas Preventivas Pendientes, TBD).
FR-35: Operario no tiene acceso al dashboard.

### NonFunctional Requirements

RNF-01: Seguridad Multi-Tenant garantizada por Custom Claims y Firestore Security Rules. Ningún dato puede leerse de otro tenant.
RNF-02: RBAC estricto validado en backend. Operarios no ven datos monetarios.
RNF-03: Inmutabilidad con Audit Log para cambios en OTs cerradas persistido en Firestore.
RNF-04: Disponibilidad 24h mediante Firebase y Cloud Run/Functions.
RNF-05: Rendimiento de respuestas sub-segundo para búsqueda por Identificador y listados operativos bajo piloto normal.
RNF-06: Validación estricta con schemas (Zod). Errores mapeados a códigos de negocio (403, 400, 409).
RNF-07: Interfaz del operario PWA funcional en Chrome Android/Safari iOS sin instalación.

### Additional Requirements

- Inicialización de proyecto con Starter Template: Custom PNPM Workspace Monorepo (frontend React/Vite, backend Node, shared types/schemas).
- Frontend debe leer el estado real-time vía SDK nativo de Firebase (`onSnapshot`) con Custom Hooks en React.
- Mapeo dinámico de terminología (Diccionario) en Frontend según la plantilla de rubro configurada por el tenant.
- Firebase Local Emulator Suite debe usarse para el desarrollo local.
- Eliminar abstracciones innecesarias y evitar intermediar lecturas simples a través de Fastify si Firebase SDK puede hacerlo (simplificación). Solo usar Cloud Functions/Endpoints para mutaciones complejas.
- Sin modo offline complejo ni CQRS, utilizar modelo de BD plano con subcolección `audit_logs` para inmutabilidad blanda.

### UX Design Requirements

UX-DR1: Implementar sistema de temas Dark/Light mode conmutable por usuario usando tokens de diseño (Background, Surface, Accent).
UX-DR2: Implementar Paleta de Estado (Status Colors) para componentes visuales de la OT (RECIBIDO, DIAGNOSTICADO, etc.).
UX-DR3: Implementar un Sidebar Vertical de navegación en la interfaz Desktop (Admin y Recepción).
UX-DR4: Implementar un Bottom Nav o navegación simplificada para la interfaz Mobile (Operario).
UX-DR5: Construir botones grandes (min 48px de alto) como touch targets accesibles en las vistas de Operario.
UX-DR6: Integrar botón primario "Dictar por Voz" (Web Speech API) junto a los inputs largos en la PWA del operario.
UX-DR7: Implementar componente visual "Botón Mágico" (IA) y un modal o drawer que muestre el borrador de WhatsApp generado para confirmación humana antes del envío.
UX-DR8: Crear modal de Doble Confirmación (Fricción) para transiciones críticas como el cambio a estado ENTREGADO.
UX-DR9: Componentizar el "Flag de Pausa" para que atenúe visualmente (ej. banda diagonal u oscurecimiento) la tarjeta de una OT en EN_REPARACION.
UX-DR10: Implementar estados de carga (skeletons / spinners agradables) para el tiempo de espera de las respuestas asincrónicas de Gemini API.

### FR Coverage Map

- FR-01 a FR-07: Epic 1 - Autenticación Multi-tenant y control de usuarios.
- FR-08 a FR-12, FR-16, FR-18, FR-19: Epic 2 - Ciclo de vida inicial del activo y el catálogo.
- FR-17, FR-21 a FR-25: Epic 3 - Experiencia móvil y dictado por voz del operario.
- FR-14, FR-20, FR-26, FR-29, FR-30: Epic 4 - Integración de IA para diagnósticos y gestión de estados de aprobación.
- FR-13, FR-15, FR-31: Epic 5 - Entrega, inmutabilidad de la OT y cálculo predictivo.
- FR-27, FR-28, FR-32 a FR-35: Epic 6 - Dashboard, Alertas predictivas y el Botón Mágico.

## Epic List

## Epic 1: Autenticación y Gestión de la Empresa / Tenant (Admin)

Permitir que el Administrador configure su Tenant (empresa u organización), acceda de forma segura y pueda administrar a su equipo (Operadores de Oficina y Operarios de Campo).

### Story 1.1: Configuración de Infraestructura Base y UI Desktop

As a Administrador de Tenant,
I want acceder a una plataforma base funcional con soporte Multi-Tenant y estructura de navegación (Sidebar, Tema Oscuro/Claro),
So that pueda gestionar la operatividad de mi empresa de forma clara.

**Acceptance Criteria:**

**Given** el entorno de desarrollo y Firebase configurados
**When** inicializo la aplicación
**Then** el monorepo (React PWA + Firebase Cloud Functions) compila correctamente compartiendo schemas de Zod
**And** la UI base se renderiza correctamente con un Sidebar Vertical y un toggle para alternar el Tema Oscuro/Claro

### Story 1.2: Login y Autenticación Multi-Tenant

As a Administrador,
I want iniciar sesión en el sistema usando email y contraseña,
So that pueda acceder a los datos privados de mi organización.

**Acceptance Criteria:**

**Given** que el equipo de soporte de la plataforma SaaS dio de alta mi tenant en la BD
**When** ingreso mis credenciales en la pantalla de login
**Then** el sistema me autentica mediante Firebase Auth
**And** Firebase asigna el `tenant_id` en mi sesión aislando completamente mis datos de los de otras empresas

### Story 1.3: Invitación de Usuarios del Equipo

As a Administrador,
I want poder invitar a mis empleados desde el panel de configuración,
So that reciban un correo para configurar su contraseña.

**Acceptance Criteria:**

**Given** que estoy autenticado como Administrador
**When** agrego el email de un empleado nuevo en la configuración
**Then** el sistema crea su perfil y dispara un email de bienvenida
**And** al establecer la contraseña, el empleado queda asociado a mi mismo `tenant_id`

### Story 1.4: Asignación de Roles (RBAC)

As a Administrador,
I want asignar roles abstractos (Admin, Recepción/Oficina, Operario de Campo) a mi personal,
So that cada uno vea únicamente lo que necesita para trabajar.

**Acceptance Criteria:**

**Given** que gestiono usuarios en mi tenant
**When** modifico los roles de un empleado
**Then** una Cloud Function actualiza sus Custom Claims de Firebase
**And** se le bloquea el acceso a rutas no autorizadas inmediatamente

### Story 1.5: Recuperación de Contraseña

As a Usuario del sistema,
I want restablecer mi contraseña en caso de olvido,
So that pueda recuperar el acceso a mi cuenta.

**Acceptance Criteria:**

**Given** que estoy en la pantalla de login
**When** hago clic en "Olvidé mi contraseña" e ingreso mi email
**Then** el sistema envía el correo de recuperación estándar de Firebase y muestra un mensaje de confirmación en la UI

## Epic 2: Recepción y Apertura de Órdenes (Recepción)

Permitir al Operador de Oficina buscar activos rápidamente, registrar nuevos clientes/activos y abrir Órdenes de Trabajo, estableciendo la métrica de uso y preparando el catálogo.

### Story 2.1: Directorio y Ficha de Clientes/Activos

As a Operador de Oficina,
I want gestionar perfiles de Clientes de forma independiente y poder vincularles uno o varios Activos,
So that pueda mantener un registro organizado incluso si un cliente tiene una flota o cambia de equipo.

**Acceptance Criteria:**

**Given** que navego a la sección de Clientes
**When** guardo un nuevo cliente
**Then** puedo guardarlo con o sin activos asociados inicialmente
**And** si el cliente ya existe, puedo agregarle nuevos activos en cualquier momento a su perfil (relación 1 a N)
**And** al abrir la ficha de un activo, puedo ver el historial longitudinal inmutable de sus OTs pasadas

### Story 2.2: Buscador Principal y Creación Rápida

As a Operador de Oficina,
I want buscar un activo por su identificador único (ej. patente, número de serie),
So that pueda iniciar el flujo de trabajo rápidamente sin navegar por menús complejos.

**Acceptance Criteria:**

**Given** que un activo ingresa a la empresa
**When** tipeo su identificador en el buscador principal
**Then** el sistema me lleva a su ficha si existe
**And** si no existe, el sistema habilita un formulario unificado para crear el Cliente + Activo y abre la OT al instante

### Story 2.3: Gestión de Catálogo de Servicios/Materiales

As a Administrador u Operador de Oficina,
I want agregar servicios y repuestos al catálogo de mi empresa,
So that estén disponibles para armar presupuestos de OTs fácilmente.

**Acceptance Criteria:**

**Given** que accedo a la sección Catálogo
**When** doy de alta un ítem indicando su nombre, precio unitario y unidad de medida
**Then** el ítem se guarda en la base de datos
**And** queda disponible para ser seleccionado en cualquier OT futura dentro de mi tenant

### Story 2.4: Apertura de Orden de Trabajo (Ingreso)

As a Operador de Oficina,
I want abrir una OT para un activo que acaba de ingresar, registrando su métrica de uso actual (ej. KM u Horas),
So that la OT pase al estado `RECIBIDO` y quede disponible para los operarios.

**Acceptance Criteria:**

**Given** un activo que no tiene ninguna otra OT activa en curso
**When** abro una nueva OT y establezco la métrica de uso inicial
**Then** el sistema valida que la métrica no sea menor a la de la última OT cerrada de ese activo (bloqueando si es menor)
**And** si es válida, la OT se crea exitosamente en estado `RECIBIDO`

## Epic 3: Diagnóstico Móvil en Campo (Operario)

Entregar a los operarios técnicos (mecánicos, electricistas, etc.) una interfaz PWA (Mobile-First) simplificada y táctil. Podrán ver la cola compartida de tareas y dictar su diagnóstico por voz sin tener que lidiar con la administración pesada.

### Story 3.1: Interfaz Móvil y Cola de Tareas

As a Operario de Campo,
I want abrir la aplicación desde mi dispositivo móvil y ver la lista de Órdenes pendientes en una cola compartida,
So that pueda auto-asignarme tareas sin lidiar con interfaces complejas de escritorio.

**Acceptance Criteria:**

**Given** que inicio sesión desde mi dispositivo móvil como Operario
**When** ingreso a la aplicación
**Then** el sistema me redirige a una vista móvil simplificada bloqueando el dashboard principal
**And** veo tarjetas de gran tamaño (fáciles de tocar) con las OTs pendientes globales en estado `RECIBIDO`

### Story 3.2: Vista Detalle y Modo Trabajo (Auto-asignación)

As a Operario de Campo,
I want poder ver el detalle de la falla declarada de la OT que seleccioné,
So that pueda proceder a inspeccionar el activo con todo el contexto necesario.

**Acceptance Criteria:**

**Given** que veo una OT en estado `RECIBIDO` en mi cola
**When** hago clic en ella
**Then** me auto-asigno automáticamente como responsable técnico de esa OT
**And** veo la pantalla de Detalle con la descripción del problema ingresada originalmente por Recepción

### Story 3.3: Diagnóstico con Dictado por Voz

As a Operario de Campo,
I want poder dictar mi diagnóstico en lugar de tipear en la pantalla pequeña,
So that pueda cargar los datos fácilmente incluso si tengo las manos sucias o guantes puestos.

**Acceptance Criteria:**

**Given** que estoy en la pantalla de diagnóstico de la OT
**When** presiono el botón principal "Dictar por Voz"
**Then** la PWA utiliza la Web Speech API nativa del navegador
**And** transcribe en tiempo real mi voz al campo de notas de texto

### Story 3.4: Transición de Estado y Envío Seguro

As a Operario de Campo,
I want poder confirmar y enviar mi diagnóstico final a la oficina,
So that la OT avance al siguiente paso y no se envíen notas a medias por autoguardados accidentales.

**Acceptance Criteria:**

**Given** que he escrito o dictado mi diagnóstico
**When** presiono el botón explícito de "Confirmar Envío"
**Then** el sistema valida que haya contenido en el diagnóstico
**And** la OT cambia al estado `DIAGNOSTICADO`, desapareciendo de la cola inicial de trabajo

## Epic 4: Presupuestación Formal y Asistencia IA (Recepción)

Agilizar el trabajo de Recepción utilizando Gemini para convertir las notas rústicas (o dictadas con ruido) del operario en un reporte profesional listo para el cliente, y gestionar la aprobación económica del mismo.

### Story 4.1: Cola de OTs Diagnosticadas

As a Operador de Oficina,
I want poder ver una lista con las Órdenes de Trabajo que ya fueron diagnosticadas por los operarios de campo,
So that pueda enfocarme en procesarlas y comunicarme con los clientes.

**Acceptance Criteria:**

**Given** que ingreso al panel de escritorio
**When** accedo a la sección de Órdenes de Trabajo
**Then** veo claramente agrupadas las OTs que acaban de pasar al estado `DIAGNOSTICADO`
**And** al abrir el detalle de una, puedo leer las notas crudas enviadas por el operario de campo

### Story 4.2: Traducción de Diagnóstico Asistida por IA (Gemini)

As a Operador de Oficina,
I want que la IA corrija y traduzca las notas rústicas del operario a un lenguaje claro, ortográficamente correcto y profesional,
So that el reporte mantenga la imagen de calidad de la empresa frente al cliente.

**Acceptance Criteria:**

**Given** que estoy revisando una OT en estado `DIAGNOSTICADO`
**When** inicio el flujo de armado de presupuesto
**Then** el backend llama asincrónicamente a la API de Gemini (FR-26, FR-29) de forma segura y el frontend muestra un estado de carga agradable (UX-DR10)
**And** el sistema me presenta un texto formal redactado que puedo **editar manualmente** antes de guardar
**And** si la API de Google falla (Fallback, FR-30), me devuelve las notas originales para no frenar la operatoria del negocio

### Story 4.3: Armado de Presupuesto

As a Operador de Oficina,
I want agregar los costos de servicios y materiales a la OT traducida,
So that el cliente reciba un presupuesto completo.

**Acceptance Criteria:**

**Given** que estoy en el paso de cotización (post-traducción)
**When** selecciono ítems desde el catálogo o ingreso ítems de texto libre
**Then** el sistema calcula los totales
**And** al guardar, la OT transiciona exitosamente al estado `PRESUPUESTADO` (donde puedo seguir editándolo si me faltó algo)

### Story 4.4: Gestión de Aprobación o Cancelación

As a Operador de Oficina,
I want registrar la decisión del cliente sobre el presupuesto enviado,
So that la OT avance a ejecución en el taller o se archive definitivamente.

**Acceptance Criteria:**

**Given** que la OT está en estado `PRESUPUESTADO`
**When** el cliente da el "OK" y presiono "Aprobar"
**Then** la OT avanza al estado `APROBADO` (y vuelve a ser visible en la app móvil de los operarios para que empiecen a trabajar)
**And** si el cliente lo rechaza, al intentar "Cancelar", el sistema me exige escribir obligatoriamente un motivo antes de mandarla al estado terminal `CANCELADO` (FR-14, FR-20)

## Epic 5: Ejecución, Entrega y Auditoría

Permitir que la OT fluya a través de la reparación en el campo, hasta su entrega final en la oficina, sellando los datos (inmutabilidad) y calculando automáticamente cuándo el cliente debería volver.

### Story 5.1: Ejecución y Flag Visual de Pausa (Operario)

As a Operario de Campo,
I want indicar que comencé a trabajar en la OT aprobada, y poder "pausarla" si me falta un repuesto o espero al cliente,
So that en la oficina sepan en tiempo real si estoy bloqueado con ese trabajo.

**Acceptance Criteria:**

**Given** que veo una OT en estado `APROBADO` en mi celular
**When** presiono "Iniciar Trabajo"
**Then** la OT transiciona al estado `EN_REPARACION`
**And** si presiono "Pausar", se activa el Flag de Pausa (FR-15, UX-DR9) el cual atenúa visualmente la tarjeta para todos los usuarios, pero mantiene la OT en `EN_REPARACION`

### Story 5.2: Finalización Técnica (Operario)

As a Operario de Campo,
I want indicar que he terminado mi parte técnica sobre el activo,
So that la oficina sepa que ya puede cobrar y devolvérselo al cliente.

**Acceptance Criteria:**

**Given** que estoy trabajando en una OT en estado `EN_REPARACION`
**When** presiono "Finalizar Trabajo"
**Then** la OT pasa al estado `LISTO_PARA_ENTREGAR` y desaparece de la vista móvil activa del operario

### Story 5.3: Entrega, Inmutabilidad y Fricción (Oficina)

As a Operador de Oficina,
I want marcar la OT como entregada al cliente y sellar el documento,
So that quede en el historial de forma segura y nadie pueda alterarla accidentalmente.

**Acceptance Criteria:**

**Given** que la OT está en estado `LISTO_PARA_ENTREGAR`
**When** presiono el botón "Entregar Activo"
**Then** el sistema muestra un modal de Doble Confirmación advirtiendo que es una acción crítica (UX-DR8)
**And** al confirmar, la OT pasa al estado terminal `ENTREGADO`
**And** se bloquea la edición de la OT. A partir de aquí, solo el Admin puede editarla, y si lo hace, se guarda un registro oculto de quién modificó qué (Audit Log, FR-13)

### Story 5.4: Cálculo Predictivo de Próximo Servicio (Backend)

As a Administrador de Tenant,
I want que el sistema estime automáticamente cuándo el cliente debería realizar su próximo mantenimiento,
So that podamos enviarle recordatorios futuros sin tener que calcular fechas a mano.

**Acceptance Criteria:**

**Given** que la OT transiciona a su estado final `ENTREGADO`
**When** la Cloud Function en el backend detecta este cambio
**Then** procesa un cálculo predictivo basándose en las métricas de uso de la OT (FR-31)
**And** guarda silenciosamente la "Fecha Estimada de Próximo Servicio" en el perfil de ese Activo para uso futuro

## Epic 6: Panel de Control y Fidelización

Dotar a la gerencia de un Dashboard con KPIs en vivo y del "Botón Mágico" impulsado por IA para enviar recordatorios preventivos (ej. vía WhatsApp) a clientes cuyos activos estén próximos a requerir servicio.

### Story 6.1: Dashboard y KPIs de Operación en Vivo

As a Administrador o Gerente,
I want ver un panel resumen al iniciar sesión con los KPIs principales (OTs en curso, Alertas Pendientes),
So that pueda tener un pantallazo rápido de la operación y carga de trabajo de mi negocio.

**Acceptance Criteria:**

**Given** que inicio sesión como Admin o Recepción (pero no Operario, FR-35)
**When** ingreso al sistema
**Then** veo un Dashboard principal con métricas en tiempo real
**And** las métricas incluyen contadores clave: OTs Activas y Alertas Preventivas pendientes de atención (FR-34)

### Story 6.2: Motor de Alertas Preventivas

As a Administrador u Operador de Oficina,
I want que el sistema agrupe y me avise qué activos están próximos a requerir servicio,
So that pueda contactar a esos clientes proactivamente.

**Acceptance Criteria:**

**Given** que el backend calculó una "Fecha de Próximo Servicio" en un activo (Story 5.4)
**When** la fecha actual llega a los 15 días (o menos) previos a ese vencimiento (FR-32)
**Then** el activo aparece destacado en el panel de "Alertas Preventivas" del Dashboard
**And** el estado interno de ese recordatorio marca `PENDIENTE` (FR-33)

### Story 6.3: El "Botón Mágico" (Generación de WhatsApp con IA)

As a Operador de Oficina,
I want usar inteligencia artificial para redactar un mensaje recordatorio personalizado basándome en el historial del cliente,
So that pueda enviárselo por WhatsApp de forma educada y sin perder tiempo pensando qué escribir.

**Acceptance Criteria:**

**Given** que veo una alerta `PENDIENTE` en el Dashboard
**When** presiono el "Botón Mágico" en la tarjeta del cliente (UX-DR7)
**Then** Gemini analiza el servicio previo y genera un texto persuasivo y amable (FR-27)
**And** se abre un modal mostrándome el borrador, el cual puedo editar si quiero (UX-DR7)
**And** al presionar "Enviar", el sistema me abre WhatsApp Web o App Móvil (`wa.me`) con el texto pre-cargado listo para mandar (FR-28)
**And** la alerta cambia su estado a `ENVIADO_MANUAL` para que no la vuelva a contactar (FR-33)
