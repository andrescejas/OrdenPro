# Definición y Arquitectura Base del Proyecto (Mens MVP)

Este documento compila la definición funcional, el modelo de dominio y la arquitectura técnica del proyecto **Mens (Salud Mental MVP)**. Está diseñado para servir como referencia y base arquitectónica para otros proyectos similares.

---

## 1. Visión del Producto y Objetivo

**Mens** es un sistema de Historia Clínica Electrónica (HCE) seguro, simple y escalable orientado a profesionales de salud mental y centros de salud (psiquiatría, psicología, etc.).
El objetivo principal es permitir el trabajo multidisciplinario, registrando pacientes, gestionando consultas, documentando múltiples evoluciones, diagnósticos (CIE-10) y tratamientos bajo estrictos controles de roles y auditoría.

---

## 2. Alcance Funcional (MVP)

El MVP incluye las siguientes capacidades core:

1. **Gestión de Usuarios y Roles**: Administración de accesos mediante roles definidos (Administrador, Profesional, Secretaria) y permisos granulares.
2. **Gestión de Pacientes**: Alta, edición y búsqueda.
3. **Historia Clínica Electrónica (HCE)**: Vista longitudinal y cronológica del paciente. Soporta una vista profesional (interna completa) y una vista exportable para el paciente (sin notas internas).
4. **Gestión de Consultas**: Registro de atenciones (con o sin turno previo), manejando estados (abierta, cerrada).
5. **Evoluciones Clínicas (Core)**: Soporte para múltiples evoluciones por consulta (inicial, seguimiento, cierre, corrección). Orientado a la trazabilidad y el trabajo multidisciplinario.
6. **Diagnósticos y Tratamientos**: Registro de diagnósticos mediante catálogo CIE-10 (selección múltiple + fallback a texto libre) y un bloque de tratamiento unificado (medicación, indicaciones, estudios).
7. **Auditoría y Legal**: Registro inmutable de acciones (quién y cuándo). Las evoluciones clínicas no se sobrescriben; las modificaciones se registran como nuevas evoluciones de tipo "corrección".

---

## 3. Arquitectura Técnica y Stack

El proyecto utiliza una arquitectura **Serverless** y un esquema de **Monorepo** soportado por las herramientas de Firebase y el ecosistema moderno de JavaScript/TypeScript.

| Capa / Componente | Tecnología |
| :--- | :--- |
| **Frontend** | React 18 + TypeScript + Vite + React Router |
| **Backend (API / Lógica)** | Firebase Cloud Functions (Node.js 24, TypeScript) |
| **Base de Datos** | Cloud Firestore (NoSQL orientada a documentos) + Realtime Database |
| **Autenticación** | Firebase Authentication (proveedor Email/Password) |
| **Hosting** | Firebase Hosting (configurado como SPA) |
| **Gestión de Paquetes** | `pnpm` (para frontend/workspace), `npm` (obligatorio para functions) |
| **Desarrollo Local** | Firebase Local Emulator Suite (UI, Auth, Firestore, Functions, Hosting) |

---

## 4. Estructura del Repositorio (Monorepo)

```text
mens-repo/
├── frontend/                  # App React + Vite (dependencias con pnpm)
│   ├── src/firebaseConfig.ts  # Inicialización de Firebase + conexión a emuladores
│   └── .env                   # Variables de entorno (apuntando a producción o emuladores)
├── backend/
│   └── functions/             # Cloud Functions en TypeScript (dependencias con npm)
├── firebase.json              # Configuración de servicios de Firebase y emuladores
├── firestore.rules            # Reglas de seguridad declarativas de Firestore
├── firestore.indexes.json     # Definición de índices compuestos para Firestore
└── .firebaserc                # Alias de los proyectos Firebase (ej. default, dev, prod)
```

---

## 5. Modelo Conceptual de Datos (Entidades)

El modelo de datos relacional/lógico (implementado sobre Firestore NoSQL) se estructura de la siguiente manera:

*   **Usuario**: `id`, `nombre`, `email`, `rol_id`, `activo`.
*   **Rol / Permisos**: `id`, `nombre` (admin, profesional, secretaria), lista de `acciones` (CRUD).
*   **Paciente**: `id`, `nombre`, `apellido`, `dni`, `fecha_nacimiento`, datos de contacto.
*   **Consulta**: `id`, `paciente_id`, `profesional_id`, `fecha_hora`, `tipo` (primera_vez, control), `estado` (abierta, cerrada).
*   **Evolución**: `id`, `consulta_id`, `profesional_id`, `tipo` (inicial, seguimiento, cierre, correccion), `texto_clinico`, auditoría (`created_at`, `created_by`). *Nota: Una consulta tiene de 1 a N evoluciones.*
*   **Diagnóstico**: `id`, `evolucion_id`, `codigo_cie10`, `descripcion`, `es_libre`.
*   **Tratamiento**: `id`, `evolucion_id`, `descripcion` (texto libre integrando medicación e indicaciones).

---

## 6. Reglas de Negocio, Seguridad y Legal

1.  **Modelo Clínico Jerárquico**: 1 Paciente → 1 HCE → N Consultas → N Evoluciones → N Diagnósticos / Tratamientos.
2.  **Seguridad y Accesos (Firestore Rules)**:
    *   Reglas de seguridad evaluadas en el backend (Firestore Rules) basadas en el rol del usuario autenticado (Custom Claims o consulta a colección de roles).
    *   Principio de mínimo privilegio (ej. Secretarias gestionan pacientes pero tienen prohibida la lectura de evoluciones clínicas).
3.  **Trazabilidad Legal**:
    *   No se permite la mutación destructiva de registros médicos (no `UPDATE` ni `DELETE` físico de evoluciones). Toda modificación requiere crear un nuevo registro vinculante (tipo "corrección").
4.  **Modelo Multi-tenant**:
    *   Aislamiento lógico para garantizar que cada profesional o clínica solo accede a sus pacientes correspondientes, validado desde las reglas del backend.
5.  **Entorno Local**:
    *   Todo el desarrollo se realiza contra emuladores locales (`VITE_USE_EMULATORS=true`), garantizando que no se manipulan datos reales de producción durante el desarrollo y testing.

---

## 7. Flujo de Trabajo y Despliegue

### Entorno de Desarrollo Local
Se levantan dos procesos simultáneos:
1.  **Emuladores Backend**: `firebase emulators:start` (Levanta Auth, Firestore en pto 8080, Functions en pto 5001, Hosting, etc.).
2.  **Dev Server Frontend**: `cd frontend && pnpm dev` (Vite, conectado a los emuladores locales).
3.  **Compilación Functions**: `cd backend/functions && npm run build:watch` (Transpilación de TS a JS).

### Despliegue a Producción
Completamente gestionado a través de Firebase CLI:
1.  Build del frontend: `cd frontend && pnpm build` (Genera estáticos en `dist/`).
2.  Despliegue integral: `firebase deploy` (Sube el hosting, despliega las cloud functions, y aplica las reglas e índices de Firestore).
3.  Despliegues parciales: `firebase deploy --only hosting`, `firebase deploy --only functions`, etc.
