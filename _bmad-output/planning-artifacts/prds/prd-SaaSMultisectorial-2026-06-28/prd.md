---
title: "PRD — Plataforma SaaS Multisectorial B2B (Órdenes de Trabajo Inteligentes)"
status: draft
created: 2026-06-28
updated: 2026-07-04
project: SaaSMultisectorial
---

# PRD: Plataforma SaaS Multisectorial B2B — Órdenes de Trabajo Inteligentes

## 1. Visión y Problema

### 1.1 Visión del Producto

La plataforma es un ecosistema SaaS multi-tenant B2B diseñado para digitalizar y automatizar la gestión operativa de empresas prestadoras de servicios técnicos basadas en **Órdenes de Trabajo (OT)**. Su propósito es erradicar la dependencia de cuadernos físicos, planillas manuales y comunicaciones informales, reemplazándolos por un flujo de trabajo trazable, centralizado e inteligente.

El sistema es de propósito general pero se lanza con el **Piloto Automotor (Piloto Franco)** como caso de validación inicial antes de la comercialización global.

### 1.2 Problema

Las empresas de servicios técnicos sufren de desorganización operativa derivada de la fragmentación de la información:

- **Pérdida de historial longitudinal:** No existe una fuente única y confiable del historial completo de un activo (vehículo, ascensor, maquinaria) a lo largo del tiempo.
- **Caos operativo diario:** La coordinación entre el operario en campo y la administración se realiza por canales informales (WhatsApp personal, llamadas), generando errores, reprocesos y pérdida de contexto.
- **Comunicación deficiente al cliente:** Los reportes técnicos llegan redactados con jerga informal o errores de ortografía, dañando la imagen del prestador de servicios.
- **Pérdida de oportunidades comerciales:** La ausencia de un sistema de seguimiento predictivo impide contactar proactivamente a los clientes cuando sus activos necesitan mantenimiento preventivo.

### 1.3 Propuesta de Valor

- Trazabilidad longitudinal e inmutable del historial de cada activo.
- Flujo operativo digitalizado end-to-end: desde la recepción del activo hasta su entrega.
- Comunicación profesional automatizada: la IA de Gemini traduce las anotaciones informales del operario a reportes formales para el cliente.
- Motor de fidelización predictivo: alertas automáticas para contactar clientes con vencimientos próximos de mantenimiento.

---

## 2. Usuarios y Contexto de Uso

### 2.1 Roles del Sistema

El sistema implementa tres roles con permisos asimétricos y vistas diferenciadas:

#### ADMIN — Dueño del Negocio / Tenant

- **Contexto:** Trabaja desde escritorio. Accede de forma esporádica para tomar decisiones, configurar el sistema y auditar métricas.
- **Permisos clave:**
  - Gestión completa del tenant: configuración, diccionarios y plantilla de rubro.
  - Alta, baja y modificación de usuarios (Recepción y Operarios).
  - Acceso a dashboard financiero y analítico completo.
  - **Superpoder de Auditoría:** Puede editar datos en OTs en estado `ENTREGADO` (con registro de auditoría automático). Ver FR-13.
  - Gestiona el catálogo de servicios y materiales.

#### RECEPCIÓN / ADMINISTRATIVO — Operador de Oficina

- **Contexto:** Trabaja desde escritorio en la oficina del taller o empresa. Es el rol más activo operativamente día a día.
- **Permisos clave:**
  - Registro de clientes y sus activos (1 cliente → muchos activos).
  - Apertura, asignación y seguimiento de OTs.
  - Carga de presupuestos (catálogo + ítems libres).
  - Visualización del panel de Alertas Preventivas y uso del "Botón Mágico".
  - Edición y aprobación manual del texto generado por la IA antes de enviarlo vía WhatsApp Web.
  - Sin acceso al panel de edición de OTs entregadas.

#### OPERARIO DE CAMPO / MECÁNICO — Interfaz Mobile-First

- **Contexto:** Trabaja con un dispositivo móvil (propio o del taller) en condiciones hostiles: ruido, manos sucias, mala iluminación o poca señal.
- **Permisos clave:**
  - Solo ve la cola de OTs asignadas a él en estados operativos (`RECIBIDO`, `APROBADO`, `EN_REPARACION`).
  - Carga el diagnóstico en **texto libre o dictado por voz** (Web Speech API).
  - Si en `EN_REPARACION` detecta insumos no previstos, los registra como nota de texto/voz libre. Recepción formaliza la cotización.
  - Sin acceso a datos monetarios, costos de repuestos, facturación ni herramientas de fidelización.
  - Confirmación mediante botón explícito para evitar guardados accidentales de diagnósticos incompletos.

### 2.2 Capa de Mapeo Dinámico (Abstracción Multisectorial)

Para garantizar que la plataforma sea universal y aplicable a múltiples industrias, el backend almacena entidades genéricas mientras que el frontend expone el diccionario contextual correspondiente a la **Plantilla de Rubro** configurada por el ADMIN al dar de alta el tenant.

**En el MVP se proveen 3 plantillas pre-cargadas** (no hay customización libre de terminología en esta versión):

| Entidad Base | Rubro Automotor (Piloto) | Rubro Mantenimiento Edilicio | Rubro Maquinaria Industrial |
|---|---|---|---|
| **Activo** | Vehículo / Auto | Ascensor / Sistema de Aire | Grupo Electrógeno / Torno |
| **Identificador Único** | Patente / Dominio | Nº de Serie / ID de Ubicación | Código de Activo / Nº Inventario |
| **Métrica de Uso** | Kilometraje (KM) | Meses Calendario / Horas Activas | Horas de Motor |
| **Operario** | Mecánico de Fosa | Técnico de Campo | Ingeniero / Técnico Electromecánico |

---

## 3. Objetivos y Métricas de Éxito del MVP

### 3.1 Objetivo del MVP

Validar la plataforma con el Piloto Automotor (Franco, ~100-200 clientes activos), resolviendo la operatividad central en tiempo real antes de la comercialización global.

### 3.2 Métricas de Éxito

| KPI | Meta para considerar MVP validado |
|---|---|
| **Adopción del Operario** | El operario registra el diagnóstico desde la interfaz móvil en el ≥90% de las OTs del mes. Cero retrocesos al papel. |
| **Percepción del Cliente Final** | Los clientes del taller piloto perciben un mejor nivel de comunicación y claridad en los reportes técnicos (evaluado por Franco con feedback directo de sus clientes). |
| **OTs cerradas en plataforma** | ≥50 OTs completadas (de `RECIBIDO` a `ENTREGADO`) en los primeros 60 días. |

---

## 4. Features y Requisitos Funcionales

### Módulo 1 — Autenticación y Multi-Tenant

**FR-01:** El sistema debe autenticar usuarios mediante Firebase Authentication (email/password).
**FR-02:** Cada usuario debe tener Custom Claims de Firebase con `tenant_id` y `rol[]` (array de roles, acumulables).
**FR-03:** El sistema debe soportar múltiples usuarios con sesiones simultáneas bajo el mismo tenant.
**FR-04:** El alta de nuevos tenants en el MVP se realiza manualmente por el equipo TallerFlow (sin auto-registro público).
**FR-05:** El ADMIN puede crear usuarios internos de su tenant desde el panel de administración. El sistema envía un email de bienvenida con link para que el nuevo usuario configure su contraseña.
**FR-06:** El sistema debe incluir el flujo estándar de recuperación de contraseña vía email (Firebase Auth).
**FR-07:** Los roles son acumulables por usuario y editables en cualquier momento por el ADMIN.

### Módulo 2 — Gestión de Clientes y Activos

**FR-08:** Búsqueda de Activos por Identificador Único (ej. patente) como punto de entrada operativo principal en Recepción.
**FR-09:** Si el Activo buscado no existe, se habilita un formulario unificado para crear simultáneamente al Cliente y al Activo, y abre la OT directamente.
**FR-10:** Un Cliente puede tener múltiples Activos asociados (relación 1 a Muchos).
**FR-11:** Los datos del Cliente y del Activo son editables libremente por Recepción y Admin. La inmutabilidad aplica exclusivamente a las OTs.
**FR-12:** La ficha longitudinal del Activo muestra la línea de tiempo completa e inmutable de todas sus OTs históricas.

**Campos de Cliente:** Nombre o Razón Social, Dirección, Teléfono, Email, CUIL/T o identificador fiscal.  
**Campos de Activo (Rubro Automotor):** Patente, Marca, Modelo, Año, Tipo de Vehículo, Nº Chasis, Nº Motor, Color, Combustible, Aseguradora, Vencimiento del Seguro.

### Módulo 3 — Gestión de Órdenes de Trabajo (OT)

**FR-13 — Inmutabilidad Blanda:** Las OTs en estado `ENTREGADO` no pueden ser modificadas por Recepción ni Operarios. El ADMIN puede editar campos de una OT entregada. Cada edición genera automáticamente un registro en el **Audit Log** (qué campo cambió, valor anterior, valor nuevo, quién lo cambió, timestamp). Las proyecciones de IA se recalculan automáticamente al modificar la Métrica de Uso.

**FR-14 — Estado CANCELADO:** Cuando el cliente rechaza el presupuesto o el taller no puede ejecutar la reparación, la OT puede transicionar al estado terminal `CANCELADO`. Este estado es alcanzable desde `RECIBIDO`, `DIAGNOSTICADO` y `PRESUPUESTADO`. Requiere ingreso obligatorio de un motivo. La OT cancelada queda visible en el historial del Activo pero excluida de los cálculos predictivos de la IA.

**FR-15 — Flag de Pausa:** En estado `EN_REPARACION`, el operario o Recepción puede activar un indicador visual de "Pausada (Esperando Insumos)". Este flag no modifica el estado oficial de la OT ni los 7 estados del ciclo de vida. Es meramente un marcador visual en el panel administrativo.

**FR-16 — Un Activo, una OT activa:** Un Activo solo puede tener una OT en estado no-terminal simultáneamente.

**FR-17 — Asignación de Operario:** El operario se auto-asigna a las OTs disponibles (estado `RECIBIDO`) desde su interfaz móvil.

**FR-18 — Kilometraje / Métrica de Uso:** El ingreso de la Métrica de Uso es obligatorio al crear la OT. Si el valor ingresado es menor al registrado en la última OT del mismo Activo, el sistema bloquea el guardado e informa el error.

**FR-19 — Catálogo de Servicios y Materiales:** El ADMIN y Recepción pueden gestionar un catálogo de servicios y materiales con nombre, precio unitario y unidad de medida. Al armar el presupuesto, Recepción selecciona ítems del catálogo. Si necesita un ítem no catalogado, puede cargarlo como ítem libre; el sistema ofrece guardarlo en el catálogo para uso futuro.

**FR-20 — Cancelación por rol:**

| Estado | ¿Cancelable? | ¿Por quién? |
|---|---|---|
| `RECIBIDO` | ✅ Sí | Recepción, Admin, Operario |
| `DIAGNOSTICADO` | ✅ Sí | Recepción, Admin, Operario |
| `PRESUPUESTADO` | ✅ Sí | Recepción, Admin |
| `APROBADO` | ✅ Sí (motivo obligatorio) | Solo Admin |
| `EN_REPARACION` | ⚠️ Solo cierre excepcional | Solo Admin |
| `LISTO` | ❌ No | — |
| `ENTREGADO` | ❌ No | — |

### Módulo 4 — Interfaz Móvil para el Operario

**FR-21:** La interfaz del Operario es una PWA (Progressive Web App) construida con el mismo stack de React, optimizada para dispositivos móviles.
**FR-22:** El Operario autenticado es redirigido automáticamente a su vista exclusiva de fosa.
**FR-23:** El Operario puede ingresar el texto del diagnóstico mediante **dictado por voz** (Web Speech API nativa del browser) o texto libre.
**FR-24:** El Operario confirma el envío del diagnóstico a Recepción mediante un botón de acción explícito e irreversible (no un autoguardado). Esta acción dispara la transición `DIAGNOSTICADO`.
**FR-25:** El MVP asume conectividad permanente. El modo offline (lectura y borrador local sin conexión) queda planificado para la Versión 2.

### Módulo 5 — Inteligencia Artificial (Gemini API)

**FR-26 — Traducción del Diagnóstico:** Al confirmar el presupuesto y pasar la OT a `PRESUPUESTADO`, el sistema llama de forma asincrónica a Gemini API enviando las notas en bruto del operario y la falla declarada por el cliente. Gemini devuelve un informe técnico formal, limpio y sin errores ortográficos. Recepción puede **editar manualmente** el texto generado antes de enviarlo al cliente.

**FR-27 — Botón Mágico (Fidelización):** Cuando el Módulo de Alertas Preventivas detecta un vencimiento próximo (≤15 días), muestra una card en el dashboard del ADMIN y Recepción con el "Botón Mágico". Al presionarlo, Gemini analiza el historial longitudinal del activo y genera un mensaje de WhatsApp personalizado invitando al cliente a coordinar su próximo servicio. Recepción puede editar el texto antes de enviarlo.

**FR-28 — Envío Semi-Manual:** El frontend genera una URL `https://wa.me/{telefono}?text={mensaje}`. El operador presiona "Enviar por WhatsApp" y el mensaje se pre-carga en WhatsApp Web para que el operador dé el clic final de envío desde su dispositivo. El sistema nunca envía mensajes de forma autónoma.

**FR-29 — Gemini solo desde Backend:** Todos los llamados a la Gemini API se realizan desde el servidor (Fastify). La API Key nunca se expone al cliente. Los prompts, versión del modelo y el output generado se persisten en Firestore para auditoría.

**FR-30 — Fallback de IA:** Si la API de Gemini falla, el sistema devuelve el texto en bruto del operario formateado con un aviso de "Informe pendiente de revisión manual" para no bloquear el flujo operativo.

### Módulo 6 — Mantenimiento Preventivo y Alertas

**FR-31 — Cálculo Predictivo al Cerrar:** Al pasar una OT a `ENTREGADO`, el sistema ejecuta automáticamente un cálculo en el backend que proyecta la fecha estimada del próximo control preventivo, cruzando la Métrica de Uso actual y el tipo de servicio realizado (ej.: +10.000 KM para service de aceite, +12 meses para revisión técnica).

**FR-32 — Panel de Alertas:** El dashboard de ADMIN y Recepción muestra un panel consolidado de Activos cuya Fecha de Vencimiento proyectada es ≤15 días. Cada ítem es una card accionable con el "Botón Mágico".

**FR-33 — Registro de Estado del Recordatorio:** Cada recordatorio tiene estado `PENDIENTE` o `ENVIADO_MANUAL`. Al usar el "Botón Mágico", el sistema registra el estado como `ENVIADO_MANUAL` con timestamp.

### Módulo 7 — Dashboard y Analítica

**FR-34 — KPIs principales del Dashboard (Admin y Recepción):**
1. **OTs en Curso:** Cantidad total de OTs activas (no en estado terminal), con desglose por estado.
2. **Alertas Preventivas Pendientes:** Cantidad de Activos con vencimiento próximo sin contactar.
3. **Tercer KPI:** A definir en iteración de diseño UX (posibles candidatos: OTs completadas esta semana, Tasa de conversión de presupuestos aprobados, u OTs canceladas).

**FR-35:** El Operario no tiene acceso al dashboard. Es redirigido a su vista de cola de trabajo al iniciar sesión.

---

## 5. Máquina de Estados de la OT

```
RECIBIDO → DIAGNOSTICADO → PRESUPUESTADO → APROBADO → EN_REPARACION → LISTO → ENTREGADO
                                         ↘
                                       CANCELADO (terminal)
```

**Reglas de transición:**
- Las transiciones son lineales y deterministas. No se permiten saltos hacia adelante ni retrocesos, salvo las excepciones explícitas de este PRD.
- `PRESUPUESTADO → PRESUPUESTADO` está permitido para actualizar el presupuesto antes de que el cliente lo apruebe.
- `ENTREGADO` activa el flag `locked = true` y dispara el cálculo predictivo de mantenimiento.
- `CANCELADO` es alcanzable solo desde `RECIBIDO`, `DIAGNOSTICADO`, `PRESUPUESTADO` y `APROBADO` (este último solo por ADMIN) y `EN_REPARACION` (solo por ADMIN, como cierre excepcional).
- El flag de "Pausada" es puramente visual y no modifica el estado oficial de la OT.

**Disparadores de cada transición:**

| Transición | Disparador | Rol habilitado |
|---|---|---|
| `RECIBIDO` → `DIAGNOSTICADO` | Operario presiona "Enviar diagnóstico" | OPERARIO |
| `DIAGNOSTICADO` → `PRESUPUESTADO` | Recepción guarda el presupuesto completo | RECEPCIÓN / ADMIN |
| `PRESUPUESTADO` → `APROBADO` | Recepción registra aprobación del cliente | RECEPCIÓN / ADMIN |
| `APROBADO` → `EN_REPARACION` | Operario presiona "Iniciar reparación" | OPERARIO |
| `EN_REPARACION` → `LISTO` | Operario presiona "Marcar como Listo" | OPERARIO |
| `LISTO` → `ENTREGADO` | Recepción registra entrega con métrica de uso final | RECEPCIÓN / ADMIN |
| Cualquiera → `CANCELADO` | Ver FR-20 | Ver FR-20 |

---

## 6. Requisitos No Funcionales

**RNF-01 — Seguridad Multi-Tenant:** Ningún dato de un tenant puede ser leído, escrito ni consultado por un usuario autenticado de otro tenant. El aislamiento se garantiza mediante Custom Claims de Firebase, middleware de Fastify y Firestore Security Rules.

**RNF-02 — RBAC estricto:** Cada endpoint del backend valida el rol del usuario. La vista del Operario no expone ningún dato monetario en cliente ni en servidor.

**RNF-03 — Inmutabilidad con Audit Log:** Las modificaciones de ADMIN a OTs entregadas quedan registradas en un Audit Log persistente en Firestore.

**RNF-04 — Disponibilidad:** La plataforma debe estar disponible las 24 horas. Firebase y Cloud Run garantizan alta disponibilidad sin mantenimiento manual.

**RNF-05 — Rendimiento:** Las operaciones de búsqueda por Identificador Único (patente) y listado de OTs activas deben responder en menos de 1 segundo bajo condiciones normales de uso del piloto.

**RNF-06 — Validación de Datos:** Todos los endpoints del backend usan validación estricta de schemas (Zod / JSON Schema). Los errores se mapean a códigos de negocio: `403 tenant mismatch`, `400 invalid transition`, `409 ot locked`.

**RNF-07 — Mobile-First del Operario:** La PWA del operario debe ser funcional en cualquier browser móvil moderno (Chrome Android, Safari iOS) sin instalación de app nativa.

---

## 7. Restricciones y Exclusiones Explícitas del MVP

Las siguientes funcionalidades quedan fuera del alcance de la primera versión para proteger los tiempos de desarrollo:

1. **Envíos autónomos de WhatsApp:** El sistema no envía mensajes sin intervención humana. Solo genera el texto y abre WhatsApp Web.
2. **API oficial de WhatsApp Business (Meta):** No se integra en esta versión.
3. **Pasarelas de pago:** Sin integración con Mercado Pago u otros.
4. **Auto-onboarding de nuevos tenants:** El alta de tenants es manual por el equipo TallerFlow.
5. **Gestión avanzada de inventario:** Sin alertas de stock mínimo ni control de proveedores.
6. **Modo Offline del Operario:** Se asume conectividad permanente. El modo offline se planifica para la Versión 2.
7. **4º Plantilla de Rubro personalizable:** Solo 3 plantillas pre-cargadas. La customización libre de diccionarios queda para post-MVP.

---

## 8. Preguntas Abiertas

| # | Pregunta | Impacto | Estado |
|---|---|---|---|
| PA-01 | ¿Cuál es el tercer KPI del dashboard del Admin? | UX / Diseño | Pendiente — definir en fase de diseño UX |
| PA-02 | ¿El Audit Log de OTs editadas por el Admin es visible para el propio Admin, o es solo para el equipo TallerFlow? | Seguridad / Transparencia | Pendiente |
| PA-03 | ¿Cuántos ítems puede tener el catálogo de materiales/servicios en el MVP? ¿Hay límite por tenant? | Performance / Diseño DB | Pendiente |
| PA-04 | ¿El campo "Métrica de Uso al cierre" (ej. km de salida) puede ser diferente al de ingreso si el operario movió el vehículo dentro del taller? | Regla de negocio | Pendiente |
