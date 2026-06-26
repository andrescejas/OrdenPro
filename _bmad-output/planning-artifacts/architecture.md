---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8]
inputDocuments:
  - "_bmad-output/planning-artifacts/prds/prd-TallerMec-2026-06-22/prd.md"
  - "_bmad-output/planning-artifacts/prds/prd-TallerMec-2026-06-22/addendum.md"
  - "docs/Brief_TallerFlow_BMAD.md"
  - "docs/plantilla-arquitectura-look-and-feel.md"
  - "docs/Mercedez-Benz C250 NHU827-Radiador-tren delantero-correa.pdf"
  - "docs/Orden de trabajo taller (1).pdf"
  - "_bmad-output/scratch/mercedes.txt"
  - "_bmad-output/scratch/orden_1.txt"
workflowType: "architecture"
project_name: "TallerFlow"
user_name: "Andres"
date: "2026-06-23"
status: "complete"
---

# Architecture Decision Document - TallerFlow

## 1. Executive Summary

TallerFlow sera una aplicacion SaaS multi-tenant para talleres mecanicos, orientada a reemplazar ordenes en papel, planillas y comunicacion informal por un flujo trazable de Ordenes de Trabajo (OT), historial longitudinal por patente, interfaz movil para mecanicos e integracion controlada con Gemini para reportes y recordatorios.

La arquitectura elegida prioriza:

- Aislamiento estricto por `taller_id`.
- Reglas de negocio centralizadas en backend.
- Historial inmutable al cerrar una OT.
- Experiencia mobile-first para fosa y escritorio denso para administracion.
- Integracion de IA desde servidor, nunca desde cliente.
- Monorepo TypeScript para compartir contratos entre frontend, backend e infraestructura.

## 2. Architecture Goals

- **Seguridad multi-tenant:** ningun dato puede consultarse o modificarse si el `taller_id` del usuario no coincide con el recurso.
- **Trazabilidad operativa:** cada OT conserva estado, diagnostico, presupuesto, pagos, kilometraje y cierre.
- **Inmutabilidad historica:** una OT `ENTREGADO` queda bloqueada para updates y deletes.
- **Velocidad de operacion:** recepcion registra vehiculos rapido; mecanico opera desde celular con una vista reducida.
- **Control humano de comunicaciones:** WhatsApp se abre con texto pre-cargado; el servidor no envia mensajes automaticamente.
- **Base extensible:** soportar futuro modelo comercial con planes/asientos sin contaminar el MVP.

## 3. System Context

```mermaid
flowchart LR
  Admin[Admin / Recepcion<br/>Desktop] --> FE[React App]
  Mec[Mecanico<br/>Mobile Fosa] --> FE
  FE --> API[Fastify API]
  FE --> Auth[Firebase Auth]
  API --> Auth
  API --> FS[(Firestore)]
  API --> Gemini[Gemini API]
  API --> WA[WhatsApp Web URL<br/>semi-manual]
  FS --> Rules[Firestore Rules<br/>tenant + immutability]
```

## 4. Technology Decisions

### ADR-001: Monorepo TypeScript con pnpm

**Decision:** usar monorepo con `pnpm`, TypeScript compartido y paquetes separados para frontend, backend, contratos compartidos, infraestructura y pruebas.

**Rationale:** el PRD exige frontend React, backend Fastify, Firestore rules, tests y contratos compartidos. Un monorepo reduce drift entre tipos, validaciones y estados de OT.

**Consequences:**

- `shared` sera la fuente de tipos, enums y schemas.
- El backend y el frontend importaran contratos desde `shared`.
- CI debera ejecutar lint, typecheck, tests y build desde raiz.

### ADR-002: React 19 + Vite + React Router

**Decision:** implementar el frontend con React 19, Vite, React Router DOM v7, Tailwind CSS, TanStack Query, React Hook Form y Zod.

**Rationale:** el producto combina pantallas administrativas densas con una experiencia movil de fosa. Vite y React Router permiten rutas claras; TanStack Query simplifica cache e invalidaciones; Zod y React Hook Form dan formularios confiables para recepcion y presupuestos.

**Consequences:**

- Rutas protegidas por rol: `/dashboard`, `/clientes`, `/vehiculos`, `/ordenes`, `/alertas`, `/admin`, `/fosa`.
- El mecanico autenticado debe ser redirigido a `/fosa`.
- Los formularios de cliente, vehiculo, OT, presupuesto y cierre usan schemas compartidos.

### ADR-003: Fastify como API Gateway seguro

**Decision:** usar Fastify en Node.js/TypeScript como backend intermedio.

**Rationale:** reglas como transiciones de estado, uso de Gemini, cierre inmutable, generacion de recordatorios y Custom Claims no deben vivir en el cliente.

**Consequences:**

- Toda mutacion critica pasa por backend.
- Firestore Admin SDK se usa solo en servidor.
- El cliente no llama Gemini directamente.
- Las respuestas de error deben mapearse a casos de negocio: `403 tenant mismatch`, `400 invalid transition`, `409 delivered order immutable`.

### ADR-004: Firebase Auth + Custom Claims

**Decision:** autenticar con Firebase Auth y guardar `taller_id` y `rol` en Custom Claims.

**Rationale:** el PRD requiere aislamiento por tenant y RBAC. Custom Claims permiten validar identidad en frontend, backend y Firestore Rules.

**Consequences:**

- Roles MVP: `ADMIN`, `RECEPCION`, `MECANICO`.
- La creacion de tenants y usuarios iniciales sera manual por script/admin en MVP.
- Cambios de rol requieren refresh de token.

### ADR-005: Firestore como base documental multi-tenant

**Decision:** usar Firestore con colecciones top-level y campo obligatorio `taller_id` en cada documento de dominio.

**Rationale:** Firestore encaja con datos documentales de OT, historial, clientes, vehiculos y alertas. El campo `taller_id` simplifica queries por tenant y reglas de seguridad.

**Consequences:**

- Todos los documentos de dominio incluyen `taller_id`, `created_at`, `updated_at`.
- Los indices deben versionarse en `infra/firestore.indexes.json`.
- Las rules deben bloquear lecturas/escrituras cross-tenant.
- Las OTs `ENTREGADO` no admiten update/delete.

### ADR-006: Gemini solo desde backend

**Decision:** centralizar Gemini en endpoints backend.

**Rationale:** protege API keys, permite auditar prompts, aplicar rate limits y evitar que mecanicos o recepcionistas envien contenido fuera del flujo.

**Consequences:**

- Endpoints: `POST /api/ai/translate-diagnosis`, `POST /api/ai/generate-reminder`.
- Persistir prompt version, input resumido y output aprobado cuando aplique.
- Los mensajes generados requieren revision humana antes de WhatsApp.

### ADR-007: WhatsApp semi-manual

**Decision:** no integrar envio automatico por API en el MVP. El frontend genera URL `https://wa.me/{telefono}?text={mensaje}`.

**Rationale:** el PRD excluye envios desatendidos para mantener control humano y reducir errores.

**Consequences:**

- El servidor puede generar/copiar texto, pero no dispara mensajes.
- Las alertas deben tener boton de accion; el operador decide enviar.
- Se registra estado de recordatorio como `PENDIENTE` o `ENVIADO_MANUAL`.

## 5. Repository Structure

```text
TallerMec/
  frontend/
    src/
      components/
        layouts/
        tallerflow/
      features/
        auth/
        dashboard/
        clientes/
        vehiculos/
        ordenes/
        fosa/
        alertas/
        admin/
      lib/
      routes/
      stores/
      styles/
  backend/
    src/
      modules/
        auth/
        tenants/
        clients/
        vehicles/
        work-orders/
        reminders/
        ai/
        dashboard/
      plugins/
      server.ts
  shared/
    src/
      schemas/
      types/
      constants/
  infra/
    firebase.json
    firestore.rules
    firestore.indexes.json
    emulators/
  e2e/
  docs/
    adr/
    runbooks/
  scripts/
```

## 6. Domain Model

### Tenant

- `id`
- `nombre`
- `estado`
- `configuracion_mantenimiento`
- `created_at`
- `updated_at`

### Usuario

- Firebase Auth UID como identidad primaria.
- Claims: `taller_id`, `rol`.
- Documento perfil opcional: nombre, email, telefono, estado.

### Cliente

- `id`
- `taller_id`
- `nombre`
- `apellido`
- `direccion`
- `telefono`
- `cuil_t`
- `email`
- `created_at`
- `updated_at`

### Vehiculo

- `id` recomendado: patente normalizada por tenant, por ejemplo `{taller_id}_{patente}`.
- `taller_id`
- `cliente_id`
- `patente`
- `marca`
- `modelo`
- `anio`
- `tipo`
- `chasis`
- `motor`
- `color`
- `aseguradora`
- `seguro_vencimiento`
- `created_at`
- `updated_at`

### Orden de Trabajo

- `id`
- `numero`
- `taller_id`
- `cliente_id`
- `vehiculo_id`
- `patente`
- `mecanico_id`
- `estado`
- `km_ingreso`
- `km_salida`
- `combustible`
- `checklist_ingreso`
- `falla_declarada`
- `diagnostico_fosa`
- `diagnostico_formal`
- `repuestos`
- `mano_obra`
- `tareas`
- `total_presupuestado`
- `total_pagado`
- `saldo`
- `fecha_ingreso`
- `fecha_prometida`
- `fecha_entrega`
- `delivered_at`
- `locked`
- `created_at`
- `updated_at`

### Recordatorio

- `id`
- `taller_id`
- `cliente_id`
- `vehiculo_id`
- `orden_origen_id`
- `tipo_servicio`
- `km_base`
- `km_limite`
- `fecha_base`
- `fecha_limite`
- `estado`
- `mensaje_generado`
- `generated_by_ai`
- `sent_at`
- `created_at`
- `updated_at`

## 7. Firestore Collections

```text
tenants/{tenantId}
users/{uid}
clients/{clientId}
vehicles/{vehicleId}
workOrders/{workOrderId}
reminders/{reminderId}
auditLogs/{auditLogId}
serviceCatalog/{serviceId}
```

Notas:

- Aunque `tenants/{tenantId}/...` reduce el riesgo visual de cross-tenant, el PRD exige `taller_id` en entidades. Se mantiene `taller_id` como campo obligatorio incluso si en el futuro se decide anidar colecciones.
- Para MVP, colecciones top-level con indices compuestos por `taller_id` facilitan dashboards y busquedas.

## 8. Work Order State Machine

```mermaid
stateDiagram-v2
  [*] --> RECIBIDO
  RECIBIDO --> DIAGNOSTICADO: mecanico envia diagnostico
  DIAGNOSTICADO --> PRESUPUESTADO: recepcion carga presupuesto
  PRESUPUESTADO --> RECHAZADO: cliente no aprueba
  PRESUPUESTADO --> APROBADO: cliente aprueba
  APROBADO --> EN_REPARACION: mecanico inicia
  EN_REPARACION --> PRESUPUESTADO: requiere nuevo presupuesto
  EN_REPARACION --> LISTO: tareas completas + control
  LISTO --> ENTREGADO: km salida + cierre
  RECHAZADO --> [*]
  ENTREGADO --> [*]
```

Reglas:

- No se permiten saltos ni retrocesos generales.
- `PRESUPUESTADO` puede actualizar presupuesto antes de `APROBADO`.
- `ENTREGADO` marca `locked = true`.
- Cierre requiere `km_salida`, `total_pagado`/saldo y fecha de entrega.
- Al cerrar, se generan recordatorios segun servicios realizados.

## 9. API Surface

### Auth / Session

- `GET /api/me`
- `POST /api/admin/users`
- `PATCH /api/admin/users/:uid/role`

### Clientes y Vehiculos

- `GET /api/clients`
- `POST /api/clients`
- `GET /api/vehicles?patente=`
- `POST /api/vehicles`
- `GET /api/vehicles/:id/timeline`

### Ordenes de Trabajo

- `GET /api/work-orders`
- `POST /api/work-orders`
- `GET /api/work-orders/:id`
- `PATCH /api/work-orders/:id`
- `POST /api/work-orders/:id/transition`
- `POST /api/work-orders/:id/diagnosis`
- `POST /api/work-orders/:id/budget`
- `POST /api/work-orders/:id/complete-task`
- `POST /api/work-orders/:id/deliver`

### Fosa

- `GET /api/fosa/work-orders`
- `POST /api/fosa/work-orders/:id/send-diagnosis`
- `POST /api/fosa/work-orders/:id/start-repair`
- `POST /api/fosa/work-orders/:id/mark-ready`

### IA y Alertas

- `POST /api/ai/translate-diagnosis`
- `POST /api/ai/generate-reminder`
- `GET /api/reminders?windowDays=15`
- `POST /api/reminders/:id/mark-sent`

### Dashboard

- `GET /api/dashboard/summary`
- `GET /api/dashboard/revenue-breakdown`

## 10. Security Model

- Backend valida Firebase ID Token en cada request protegida.
- Middleware deriva `request.user = { uid, taller_id, rol }`.
- Cada query de Firestore filtra por `taller_id`.
- Cada mutacion verifica permisos por rol y pertenencia al tenant.
- Firestore Rules refuerzan aislamiento cuando el cliente acceda directo a lecturas permitidas.
- Operaciones privilegiadas usan Admin SDK solo desde backend.
- Gemini API key vive en variables de entorno del backend.

Permisos principales:

| Recurso | ADMIN | RECEPCION | MECANICO |
| --- | --- | --- | --- |
| Usuarios | CRUD tenant | No | No |
| Clientes/Vehiculos | CRUD | CRUD | Lectura limitada OT asignada |
| OT | Completo | Completo operativo | Solo asignadas y estados permitidos |
| Presupuestos/Costos | Si | Si | No |
| Diagnostico Fosa | Ver/editar segun estado | Ver/editar segun estado | Crear en OT asignada |
| Alertas | Si | Si | No |
| Dashboard financiero | Si | No o limitado | No |

## 11. Validation and Schemas

`shared` define:

- `WorkOrderStatus`.
- `Role`.
- Schemas de cliente, vehiculo, OT, presupuesto, transicion, cierre y recordatorio.
- Normalizador de patente: uppercase, sin guiones ni espacios.
- Validadores de telefono local para WhatsApp.
- Helpers de dinero como centavos enteros para evitar errores de flotantes.

## 12. UI Architecture

Principios desde `plantilla-arquitectura-look-and-feel.md`:

- Design tokens en `frontend/src/styles/tokens.css`.
- Tailwind consume colores semanticos: `canvas`, `surface`, `ink`, `line`, `accent`, `success`, `warning`, `danger`.
- Componentes propios en `frontend/src/components/tallerflow`.
- Features por dominio, no por tipo tecnico.
- No usar librerias base profundas directamente desde features si hay wrappers del design system.

Pantallas MVP:

- Login.
- Dashboard recepcion/admin.
- Busqueda por patente.
- Alta/edicion cliente.
- Alta/edicion vehiculo.
- Crear OT.
- Detalle OT con timeline y estado.
- Presupuesto y reporte formal.
- Ficha longitudinal por patente.
- Fosa mobile.
- Alertas de mantenimiento.
- Admin usuarios/configuracion.

## 13. Data From Loaded Docs

Los PDFs cargados muestran campos reales que deben entrar al modelo MVP:

- Numero de OT.
- Estado operacional (`ACEPTADO`, `LISTO`) a mapear contra estados TallerFlow.
- Datos de cliente: nombre, direccion, telefono, CUIL/T, email.
- Datos de vehiculo: dominio, marca, modelo, anio, tipo, km, chasis, motor, color, combustible, aseguradora, vencimiento.
- Checklist: tuerca de seguridad, matafuego, rueda de auxilio, GNC, corta corriente, estereo.
- Falla declarada/trabajos solicitados.
- Mano de obra.
- Repuestos con codigo, descripcion, cantidad, precio y total.
- Informe tecnico.
- Pagos: costo de reparacion, anticipo/pago, saldo.
- Proximo service por kilometraje.

## 14. Deployment

- Frontend: Vercel.
- Backend: Google Cloud Run o Cloud Run Functions Gen 2.
- Auth/DB: Firebase Auth + Firestore.
- Local: Firebase Emulators + backend Fastify local + Vite.
- Secrets: variables gestionadas por plataforma, nunca en repo.

## 15. Testing Strategy

- Unit tests para schemas, normalizacion de patente, money helpers y state machine.
- Tests backend para RBAC, tenant isolation, transiciones y cierre inmutable.
- Firestore Rules tests para cross-tenant y bloqueo `ENTREGADO`.
- Component tests para formularios, fosa mobile y alertas.
- E2E para:
  - ingreso de vehiculo existente por patente;
  - diagnostico de fosa;
  - presupuesto + reporte IA mockeado;
  - aprobacion + reparacion + listo;
  - entrega + generacion de recordatorios;
  - intento cross-tenant bloqueado.

## 16. Operational Runbooks Required

- Provisioning de tenant piloto.
- Alta de usuarios y asignacion de Custom Claims.
- Rotacion de Gemini API key.
- Backup/export Firestore.
- Restore de tenant.
- Revision de auditoria de OT entregada.
- Manejo de errores de IA y fallback manual.

## 17. Risks and Mitigations

| Risk | Mitigation |
| --- | --- |
| Cross-tenant data leak | Claims + middleware + Firestore Rules + tests |
| OT cerrada modificable accidentalmente | `locked`, rules y backend guard |
| Prompt IA genera texto incorrecto | revision humana, versionado de prompt y no envio automatico |
| Datos monetarios inconsistentes | enteros en centavos y calculos backend |
| Mecanico ve precios o alertas | rutas y endpoints separados por rol |
| Firestore queries sin indices | versionar indexes desde el inicio |
| PDFs/ordenes existentes tienen formatos variables | no automatizar migracion en MVP; usar campos flexibles de observacion |

## 18. Open Architecture Questions

- Confirmar si el frontend leera Firestore directamente para vistas simples o todo pasara por Fastify. Recomendacion MVP: mutaciones criticas siempre por Fastify; lecturas pueden ser por API para reducir superficie.
- Confirmar formato exacto de numeracion de OT por tenant. Recomendacion MVP: contador transaccional por `taller_id`.
- Confirmar si `RECEPCION` ve dashboard financiero completo o solo operativo. Recomendacion MVP: financiero completo solo `ADMIN`.

## 19. Definition of Done for Architecture

- Decisiones tecnicas principales documentadas.
- Modelo de dominio derivado de PRD y PDFs.
- State machine explicitada.
- API inicial definida.
- Seguridad multi-tenant y RBAC definidos.
- Testing y despliegue definidos.
- Riesgos y runbooks iniciales listados.
