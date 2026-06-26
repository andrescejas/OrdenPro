---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8]
inputDocuments:
  - "docs/Brief_Tecnico_SaaS_Multisectorial.md"
  - "_bmad-output/planning-artifacts/prds/prd-SaaSMultisectorial-2026-06-28/prd.md"
  - "_bmad-output/planning-artifacts/ux/ux-SaaSMultisectorial-2026-07-04/DESIGN.md"
  - "_bmad-output/planning-artifacts/ux/ux-SaaSMultisectorial-2026-07-04/EXPERIENCE.md"
workflowType: 'architecture'
lastStep: 8
status: 'complete'
completedAt: '2026-07-06'
project_name: 'SaaSMultisectorial'
user_name: 'Andres'
date: '2026-07-06'
---

# Architecture Decision Document

_This document builds collaboratively through step-by-step discovery. Sections are appended as we work through each architectural decision together._

## Project Context Analysis

### Requirements Overview

**Functional Requirements:**
El sistema exige una arquitectura robusta para soportar una máquina de estados determinista de Órdenes de Trabajo (OT) con inmutabilidad blanda (modificaciones post-cierre reservadas al ADMIN generan un Audit Log). Incluye una aplicación de escritorio para gestión administrativa (con catálogo de servicios y KPIs) y una PWA móvil para operarios en campo con entrada de datos vía Web Speech API. La integración asincrónica con Gemini API está centralizada en el backend para normalizar diagnósticos y predecir próximos servicios.

**Non-Functional Requirements:**
- **Seguridad Multi-Tenant:** Aislamiento estricto de datos mediante `tenant_id` (Custom Claims y Firestore Rules).
- **Validación Estricta:** Uso de schemas (Zod) tanto en frontend como backend para prevenir transiciones inválidas y corrupción de datos.
- **UX/Rendimiento:** Soporte de Dark/Light mode, componentes accesibles (touch targets grandes), y tiempos de respuesta sub-segundo para listados operativos.

**Scale & Complexity:**
El proyecto requiere una infraestructura SaaS moderna capaz de garantizar separación de datos y procesos asíncronos confiables para la IA.

- Primary domain: Web / API Backend / Serverless
- Complexity level: Medium-High
- Estimated architectural components: Frontend App (React PWA), API Gateway/Business Logic (Fastify), IAM/DB (Firebase), AI Integration Layer, Audit Service.

### Technical Constraints & Dependencies

- Operación completamente dependiente de conexión a internet para el MVP (sin modo offline).
- Gemini API consumida exclusivamente desde el backend por seguridad (API keys protegidas).
- Integración con Firebase (Auth + Firestore) impone restricciones en el modelado de datos NoSQL y reglas de seguridad declarativas.
- Frontend debe desplegarse en Vercel y Backend en Google Cloud Run / Functions Gen 2.

### Cross-Cutting Concerns Identified

- Aislamiento y validación por `tenant_id` en cada request y query a la DB.
- Control de Accesos Basado en Roles (RBAC: Admin, Recepción, Operario).
- Auditoría de datos históricos (Audit Log para OTs editadas post-cierre).
- Manejo de estados de carga y errores para llamadas asíncronas de Inteligencia Artificial en el frontend.

## Starter Template Evaluation

### Primary Technology Domain

Web Application (React PWA) + Serverless API (Fastify) basado en el análisis de los requisitos del proyecto.

### Starter Options Considered

- **Custom PNPM Workspace Monorepo**: Permite orquestar un monorepo ligero con un paquete compartido (`shared`) para schemas de Zod, una app frontend (`frontend` con Vite + React) y una app backend (`backend` con Fastify).
- **Turborepo Custom Setup (npx create-turbo@latest)**: Boilerplate estándar de Vercel para monorepos, pero con cierta sobrecarga en la orquestación.
- **riipandi/fuelstack**: Un boilerplate de monorepo comunitario que incluye Fastify, Drizzle y Vite React, aunque suma dependencias no requeridas para nuestro MVP con Firebase.

### Selected Starter: Custom PNPM Workspace Monorepo

**Rationale for Selection:**
Dado que necesitamos una separación clara entre el frontend (PWA en Vercel) y el backend (Fastify en Cloud Run), pero compartiendo schemas de validación estricta (Zod) para la API y la base de datos (Firestore), un monorepo gestionado nativamente con PNPM Workspaces es la solución más limpia. Nos permite máxima flexibilidad sin estar atados a un boilerplate comunitario desactualizado y ya coincide con la inicialización existente en el proyecto.

**Initialization Command:**

```bash
# Estructura base de pnpm workspaces pre-inicializada
pnpm init
# El workspace se gestiona a través de pnpm-workspace.yaml
```

**Architectural Decisions Provided by Starter:**

**Language & Runtime:**
TypeScript estricto en todos los paquetes, sobre entorno Node.js.

**Styling Solution:**
Vanilla CSS (según guías de desarrollo web) o Tailwind (si se requiere explícitamente), empaquetado vía Vite.

**Build Tooling:**
PNPM Workspaces para resolución simlink local. Vite para el bundle del frontend y TypeScript (`tsc` o `tsup`) para el build del backend.

**Testing Framework:**
Vitest, optimizado para entornos basados en Vite a lo largo de todo el monorepo.

**Code Organization:**
Estructura clara en tres dominios principales:
- `frontend/`: Aplicación React PWA orientada a operarios y admin.
- `backend/`: API RESTful con Fastify.
- `shared/`: Modelos de datos, Schemas de Zod y utilidades compartidas.

**Development Experience:**
Compartición de tipos, modelos e interfaces de la IA en tiempo real sin necesidad de publicar paquetes, previniendo errores de integración entre el servidor y el cliente.

**Note:** Project initialization using this command should be the first implementation story.

## Step 4: Core Architectural Decisions

**Decisión Fundamental (Firebase Serverless Model):**
Se adopta el modelo `proyecto_arquitectura_base.md` (Mens MVP) adaptado al dominio de Órdenes de Trabajo.

**1. Stack Tecnológico y Hosting:**
- **Frontend:** React 18 + TypeScript + Vite + React Router (PWA orientada a operarios y admin).
- **Backend:** Firebase Cloud Functions (Node.js, TypeScript) para la lógica de negocio.
- **Base de Datos:** Cloud Firestore (NoSQL) para almacenamiento de OTs, clientes, técnicos, tenants.
- **Autenticación:** Firebase Authentication (Email/Password) + Firestore para Roles (Custom Claims o colección de roles).
- **Hosting:** Firebase Hosting para servir la PWA.

**2. Estructura del Repositorio:**
- Monorepo: `frontend/` (pnpm) y `backend/functions/` (npm).
- Uso intensivo de Firebase Local Emulator Suite para desarrollo local.

**3. Reglas de Negocio y Seguridad (Firestore Rules):**
- **Multi-tenant:** Aislamiento de datos mediante `tenant_id`, garantizado por Firestore Rules.
- **Trazabilidad:** Historial inmutable de estados y asignaciones de Órdenes de Trabajo. Modificaciones generan registros de auditoría.
- **Seguridad:** Evaluada en el backend basada en el rol del usuario autenticado (Admin, Técnico, Operador).

## Step 5: Implementation Patterns & Consistency Rules

**1. Nomenclatura (Naming Conventions):**
- **Base de Datos (Firestore):** Uso de `snake_case` para nombres de colecciones y campos (ej. `work_orders`, `tenant_id`, `created_at`). Las interfaces de TypeScript mantendrán esta nomenclatura para evitar transformaciones innecesarias, a menos que se abstraigan en capas de servicio.
- **Colecciones:** Nombres en plural.
- **Componentes React:** `PascalCase` para archivos y nombres de componentes.

**2. Estructura de Colecciones (Flat Collections):**
- **Modelo Plano:** Colecciones raíz separadas unidas por IDs relacionales (Foreign Keys) en lugar de subcolecciones anidadas profundamente. Esto facilita consultas cruzadas e índices (ej. `work_orders` tiene un `tenant_id` y `client_id`).

**3. Trazabilidad Inmutable (Append-only / Event Sourcing simplificado):**
- **Sin Mutaciones Destructivas:** Los cambios críticos (como avance de estado en una OT o agregado de notas) se manejan agregando un registro nuevo en una colección vinculante (ej. `work_order_events`) para mantener un historial auditable perfecto.

**4. Manejo de Estado y Datos Remotos (Data Fetching):**
- **Single Source of Truth:** Preferir listeners en tiempo real (`onSnapshot`) de Firestore para el estado vivo (ej. OTs activas), encapsulados en Custom Hooks.
- **Mutaciones Complejas:** Deben realizarse mediante Firebase Callable Functions, no directamente desde el SDK del frontend, garantizando así validaciones seguras del lado del servidor.

**5. Aislamiento Multi-tenant:**
- Regla inquebrantable: Todo documento debe poseer un `tenant_id`. Las Reglas de Seguridad de Firestore bloquean automáticamente cualquier operación si el `tenant_id` del documento no coincide con el del token del usuario (inyectado vía Custom Claims).

## Step 6: Project Structure & Boundaries

La estructura física del proyecto adopta el modelo de Monorepo Serverless de Mens, segregando claramente las responsabilidades.

**Árbol de Directorios Base:**
```text
/
├── frontend/                  # React PWA (Vite, TypeScript) - pnpm
│   ├── src/
│   │   ├── config/            # firebaseConfig.ts (Emulators support)
│   │   ├── components/        # UI Compartida (PascalCase)
│   │   ├── hooks/             # Encapsulación de Listeners y Mutaciones
│   │   ├── pages/             # Vistas (AdminDashboard, TechnicianView)
│   │   ├── services/          # Wrappers para llamadas a Cloud Functions
│   │   └── types/             # Interfaces de Modelos (Base de Datos)
│   └── package.json
├── backend/
│   └── functions/             # Firebase Cloud Functions (Node.js, TypeScript) - npm
│       ├── src/
│       │   ├── api/           # Exportación de Callable Functions
│       │   ├── core/          # Reglas de negocio (ej. transiciones de estado de OTs)
│       │   └── types/         # Interfaces compartidas (linkeadas/copiadas)
│       └── package.json
├── firebase.json              # Config de Hosting, Functions y Emuladores
├── firestore.rules            # Seguridad estricta multi-tenant
├── firestore.indexes.json     # Índices compuestos de BD
└── pnpm-workspace.yaml        # Monorepo setup
```

**Mapeo de Requerimientos a la Estructura:**
- **App de Técnicos (Offline-first):** `frontend/src/pages/TechnicianView/` apoyado por la caché del SDK de Firebase.
- **Auditoría e Inmutabilidad:** La lógica para el avance de estados y registro de eventos vivirá exclusivamente en el backend (`backend/functions/src/core/`), no exponiendo mutaciones destructivas al frontend.

## Step 7: Architecture Validation & Completion

La arquitectura ha sido validada contra los requerimientos del producto:

**1. Coherencia Técnica (Compatibilidad):** ✅
- La integración de React 18 (Vite) con el SDK de Firebase asegura soporte offline (PWA) de alto rendimiento.
- La separación de `pnpm` para el frontend y `npm` para `functions/` mitiga conflictos con el CLI de Firebase durante los despliegues.
- El Firebase Emulator Suite proporciona un entorno local sin riesgos.

**2. Cobertura de Requerimientos (PRD):** ✅
- **SaaS Multi-tenant:** Soportado de forma nativa e inviolable mediante la inyección del `tenant_id` en Firestore Security Rules.
- **Offline-First:** Soportado por la persistencia nativa del Firebase JS SDK y Service Workers generados por Vite.
- **Trazabilidad (Eventos):** La inmutabilidad de la base de datos (event sourcing simplificado) resuelve el rastreo de eventos críticos en las Órdenes de Trabajo.
- **Roles y Permisos:** Gobernados por Firebase Auth Custom Claims, validados siempre en el backend.

**3. Riesgos Mitigados:**
- Riesgo de Vendor Lock-in (Firebase) asumido a favor de "Time to Market" acelerado, aislando la lógica core para facilitar posibles migraciones futuras a bases de datos relacionales si fuera necesario a largo plazo.
