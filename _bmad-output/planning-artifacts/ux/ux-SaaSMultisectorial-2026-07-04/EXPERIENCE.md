---
title: "EXPERIENCE.md — SaaS Multisectorial"
status: final
updated: 2026-07-04
project: SaaSMultisectorial
---

# Foundation

La plataforma operará bajo dos paradigmas de interfaz que conviven bajo el mismo sistema, pero optimizados para distintos entornos de trabajo:
- **Escritorio (Admin y Recepción):** Interfaz densa, optimizada para resolución ancha (1080p+), con un sidebar izquierdo, tablas ricas en datos y reportes analíticos.
- **Mobile (Operario en Campo):** PWA Mobile-first, orientada a tareas específicas, sin menús complejos, maximizando áreas táctiles y entradas de datos alternativas (dictado por voz).

Se permite a los usuarios alternar entre un modo Claro y Oscuro (Light/Dark mode) para adaptarse a sus preferencias o condiciones de iluminación.

# Information Architecture

## Navegación Desktop (Sidebar)
1. **Dashboard** (Resumen de KPIs: OTs activas, alertas predictivas).
2. **Clientes** (Directorio, fichas, historial de activos vinculados).
3. **Órdenes de Trabajo** (Listado general, filtros avanzados por estado/patente, Kanban view).
4. **Catálogo** (Servicios y repuestos).
5. **Configuración** (Ajustes del tenant, usuarios, roles).

## Navegación Mobile (Operario)
1. **Mis OTs Asignadas** (Lista curada de OTs en estados operativos `RECIBIDO`, `APROBADO`, `EN_REPARACION`).
2. **Detalle OT Activa** (Checklist de tareas, input de diagnóstico).

# Voice and Tone

- **General:** Profesional, claro, directo y transparente. Orientado al B2B.
- **Traducciones de IA (Gemini):** El sistema fuerza que la salida generada por Gemini evite lenguaje coloquial o agresivo, resultando en un texto cortés, informativo y explicativo del *porqué* detrás de una recomendación.
- **Mensajería Preventiva:** Cálida, personalizada y proactiva, orientada a fidelizar al cliente y asegurar su próximo retorno.

# Component Patterns

- **Inputs Textuales en Campo:** En la PWA móvil, los inputs largos (como el diagnóstico del operario) siempre están acompañados de un botón prominente de "Dictar por Voz" que activa la Web Speech API, reduciendo la fricción de tipear con manos ocupadas.
- **"Botón Mágico" (IA):** En el panel de administración, la acción de invocar a la IA para redactar mensajes preventivos o normalizar reportes técnicos se presenta de forma distinguida. Al clickear, no se dispara instantáneamente al cliente: se muestra un *Draft* editable que el humano debe revisar y confirmar.

# State Patterns

- **Fricción por Estado:** Las transiciones críticas requieren doble confirmación para prevenir errores costosos. Particularmente, pasar una OT a `ENTREGADO` debe mostrar un modal modal advirtiendo: *"Atención: Esta OT quedará sellada. Asegúrese de haber cargado el KM exacto de salida"*.
- **Pausa Visual:** El estado `EN_REPARACION` permite colocar un *Flag* de "Pausada" (ej. esperando un repuesto). Visualmente oscurece ligeramente la tarjeta o aplica una banda diagonal para denotar inactividad, pero sin alterar el estado real en base de datos.
- **Carga de IA:** Durante la generación asíncrona de texto con Gemini, se deben proveer estados de carga (skeletons o spinners agradables) para mantener al usuario informado (ej: *"Analizando diagnóstico técnico..."*).

# Accessibility Floor

- **Contraste:** Particular atención en la PWA de campo. Los botones críticos (Iniciar, Entregar, Diagnosticar) deben destacar fuertemente sobre el fondo (cumpliendo niveles AA de contraste), asegurando legibilidad bajo sol brillante o en subsuelos oscuros.
- **Touch Targets:** En mobile, ningún botón crítico tendrá menos de `48px` x `48px`.

# Key Flows

## 1. El Operario diagnostica en campo
**Protagonista:** Carlos (Mecánico/Técnico en fosa)
- Carlos abre la PWA en su teléfono. La pantalla muestra sus OTs asignadas.
- Selecciona la OT `Nº 00142`. Ve el reclamo original del cliente.
- Examina el equipo y presiona el ícono del micrófono gigante.
- Dicta: *"Tiene la correa cortada, el radiador está pinchado, hay que cambiar todo"*.
- El sistema transcribe el texto. Carlos presiona **[Enviar a Administración]**. La OT desaparece de su vista activa (pasa a `DIAGNOSTICADO`).

## 2. Recepción presupuesta y fideliza
**Protagonista:** Ana (Recepción en escritorio)
- Ana ve la OT `Nº 00142` en la columna de "Diagnosticados".
- Presiona **[Traducir con IA]**. El texto rústico de Carlos se transforma en: *"Se ha detectado la rotura de la correa y una perforación en el radiador. Es imperativo su reemplazo inmediato para evitar el sobrecalentamiento del motor..."*
- Ana agrega los costos desde el catálogo, revisa el texto, ajusta una palabra, y lo envía al cliente.
- *Un año después:* El dashboard alerta sobre el Activo de ese cliente. Ana presiona el **[Botón Mágico]**. Gemini redacta un recordatorio. Ana hace click en **[Enviar por WhatsApp]** y se abre WhatsApp Web pre-cargado.
