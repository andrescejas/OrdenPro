# Plantilla de Arquitectura y Look & Feel

Este documento resume que informacion conviene extraer de Mens para usarla como base en otros proyectos. La idea no es copiar el repositorio completo, sino convertir sus decisiones, convenciones y piezas reutilizables en una plantilla mantenible.

## Objetivo

Crear una plantilla reusable que conserve:

- La arquitectura tecnica del proyecto.
- El sistema visual y de componentes.
- Las convenciones de desarrollo.
- La documentacion operativa y de decisiones.
- Las guias necesarias para adaptar la base a un nuevo dominio.

## Principio General

La plantilla deberia separar tres niveles:

1. **Base comun reusable**: tooling, estructura, UI primitives, layouts, testing, convenciones.
2. **Decisiones arquitectonicas adaptables**: Firebase, multi-tenant, RBAC, auditoria, aislamiento, runbooks.
3. **Dominio especifico de Mens**: salud mental, pacientes, HCE, consultas, evoluciones, atestaciones.

Para nuevos proyectos, conviene copiar el nivel 1 casi completo, adaptar el nivel 2 segun necesidad, y evitar arrastrar el nivel 3 salvo que el nuevo producto comparta el dominio.

## Arquitectura a Llevar

### Estructura de Monorepo

Llevar la estructura general:

```text
frontend/
backend/
shared/
infra/
e2e/
docs/
scripts/
```

Esta organizacion permite separar responsabilidades sin perder una experiencia integrada de desarrollo.

Elementos importantes:

- `pnpm-workspace.yaml`
- `package.json` raiz
- `tsconfig.base.json`
- `eslint.config.mjs`
- `.editorconfig`
- `.prettierrc`
- `.prettierignore`
- `.nvmrc`
- `.env.example`

### Tooling Base

Llevar los scripts principales del `package.json` raiz:

- `dev:all`
- `dev:start`
- `lint`
- `lint:fix`
- `format`
- `format:check`
- `typecheck`
- `test`
- `build`
- `dev:emulators`
- `seed`

Tambien conviene conservar:

- pnpm como package manager.
- TypeScript como lenguaje comun.
- ESLint y Prettier como reglas compartidas.
- Husky y lint-staged para controles antes de commit.

### Frontend

Stack reusable:

- React 18.
- Vite.
- TypeScript.
- React Router.
- TanStack Query.
- Zustand.
- React Hook Form.
- Zod.
- Tailwind CSS.
- Radix como fundacion interna de componentes complejos.
- Sonner envuelto por primitivas propias.
- Vitest y Testing Library.
- Tests de accesibilidad con axe.

Estructura reusable:

```text
frontend/src/components/
frontend/src/components/layouts/
frontend/src/components/mens/
frontend/src/features/
frontend/src/hooks/
frontend/src/lib/
frontend/src/routes/
frontend/src/stores/
frontend/src/styles/
```

Convenciones importantes:

- Las pantallas viven en `features`.
- Los componentes de UI publicos viven en `components/mens`.
- Los layouts comunes viven en `components/layouts`.
- La configuracion de rutas vive en `routes`.
- Las llamadas HTTP o adaptadores viven en `lib`.
- El estado global minimo vive en `stores`.
- Las validaciones de formularios usan Zod.
- Los formularios usan React Hook Form.
- Las queries y mutations usan TanStack Query.

### Backend

Arquitectura reusable:

- Backend en TypeScript.
- Modulos por dominio.
- Firestore como base de datos.
- Firebase Auth como proveedor de identidad.
- Cloud Functions para logica server-side.
- Reglas de seguridad versionadas.
- Tests de aislamiento y reglas.

Patrones a conservar:

- Separacion por modulos.
- Middleware de autenticacion.
- RBAC centralizado.
- Aislamiento por tenant cuando aplique.
- Auditoria inmutable para acciones sensibles.
- Validacion de entradas en bordes de sistema.
- Runbooks para operaciones delicadas.

### Shared

Llevar `shared/` como paquete comun para:

- Tipos compartidos.
- Constantes compartidas.
- Contratos entre frontend y backend.
- Utilidades puras que no dependan de React ni Firebase.

Regla sugerida: si algo define un contrato entre capas, debe vivir en `shared`.

### Infraestructura

Llevar la estructura de `infra/` cuando el nuevo proyecto tambien use Firebase:

- Configuracion de Firebase.
- Firestore rules.
- Firestore indexes.
- Tests de reglas.
- Scripts o documentacion de provisioning.
- Configuracion de emuladores.

Si el nuevo proyecto no usa Firebase, conservar solo la organizacion conceptual:

- Infra como carpeta separada.
- Configuracion versionada.
- Runbooks por operacion.
- Tests de permisos o politicas cuando existan.

### Testing

Conservar el enfoque de testing por capas:

- Unit tests para utilidades y hooks.
- Tests de componentes con Testing Library.
- Tests WCAG para pantallas importantes.
- Tests de rutas protegidas y RBAC.
- Tests de reglas Firebase.
- Tests de aislamiento multi-tenant.
- E2E para flujos criticos.

Checklist minima para una plantilla:

- `pnpm test`
- `pnpm typecheck`
- `pnpm lint`
- `pnpm build`

## Look & Feel a Llevar

### Design Tokens

La pieza principal del look & feel es:

```text
frontend/src/styles/tokens.css
```

Este archivo debe llevarse como fuente unica de verdad visual.

Incluye:

- Tipografias.
- Paleta principal.
- Paletas alternativas.
- Modo oscuro preparado.
- Radios.
- Sombras.
- Espaciado.
- Densidades.
- Alturas de filas y campos.
- Tokens responsive.
- Tonos deterministicos de avatar.

Regla importante: los cambios visuales globales deben hacerse en tokens, no directo en cada componente.

### Tailwind Config

Llevar:

```text
frontend/tailwind.config.ts
```

Su valor esta en que Tailwind consume los tokens via CSS Custom Properties. Esto permite cambiar paletas, densidad o tema sin reescribir las clases de las pantallas.

Elementos clave:

- Colores semanticos: `canvas`, `surface`, `ink`, `line`, `accent`, `success`, `warning`, `danger`.
- Radios conectados a tokens.
- Sombras conectadas a tokens.
- Tipografias conectadas a tokens.
- Escala tipografica propia.
- Espaciado semantico.
- Max widths de layouts.
- Columnas de grids principales.
- Z-index semantico.
- Animaciones propias.

### Componentes Mens

Llevar completo:

```text
frontend/src/components/mens/
```

Este directorio es el design system reusable del proyecto.

Componentes actuales importantes:

- `Button`
- `Field`
- `Input`
- `Textarea`
- `Select`
- `Pill`
- `Avatar`
- `Modal`
- `ToastProvider`
- `useToast`
- `Empty`
- `Icon`
- `RadioCard`
- `Stepper`
- `ViewToggle`
- `ConsentBlock`
- `ConsentCheck`

Tambien llevar:

- Tests de primitivas.
- Snapshots cuando aporten estabilidad.
- README del design system.
- Barrel export `index.ts`.

Reglas a conservar:

- Importar siempre desde `@/components/mens`.
- No importar componentes profundos desde features.
- No usar Radix directo desde features.
- No usar `sonner` directo desde features.
- Agregar variantes mediante props, no con overrides arbitrarios de `className`.
- Mantener iconografia consistente.

### Layouts

Llevar:

```text
frontend/src/components/layouts/
```

Especialmente:

- `app-shell`
- `sidebar`
- `auth-shell`, si se decide extraerlo desde features/auth o mantener el patron.

Estos layouts definen la experiencia estructural:

- Navegacion lateral.
- Area principal.
- Responsividad.
- Estados de acceso.
- Shell de autenticacion.

### Pantallas de Referencia

No conviene llevar todas las pantallas como plantilla directa, pero si usarlas como referencia de patrones.

Patrones recomendados:

- Login.
- Recuperar password.
- Cambiar password.
- Listado con tabla.
- Formulario de alta.
- Ficha/detalle de entidad.
- Modal de confirmacion.
- Modal de accion principal.
- Empty state.
- Pagina de acceso denegado.
- Pagina de configuracion.
- Pagina de auditoria.

Estos patrones pueden convertirse en ejemplos genericos:

```text
features/auth/
features/example-list/
features/example-detail/
features/example-form/
features/configuration/
```

### Catalogo Visual

Conservar la ruta de desarrollo:

```text
/dev/components
```

Sirve como showroom interno del design system.

Debe incluir:

- Variantes de botones.
- Inputs.
- Textareas.
- Selects.
- Pills.
- Avatares.
- Modales.
- Toasts.
- Empty states.
- Iconos.
- Estados de error y disabled.
- Densidades y paletas si se habilitan.

## Documentacion a Llevar

### Documentacion Principal

Llevar y adaptar:

- `readme.md`
- `QUICKSTART.md`
- `GUIA_INSTALACION_OTRA_PC.md`
- `.env.example`

Estos archivos deben transformarse en onboarding generico para nuevos proyectos.

### ADRs

Llevar la carpeta:

```text
docs/adr/
```

ADRs especialmente valiosos:

- Monorepo y toolchain.
- Aislamiento multi-tenant.
- Backend framework.
- Auth middleware pipeline.
- RBAC como fuente unica.
- PDF generation.
- Audit log inmutable.
- Visibilidad intra-tenant.

Para una plantilla, conviene crear tambien:

```text
docs/adr/000-template.md
```

Con estructura:

```md
# ADR-XXX: Titulo

## Status

Accepted | Superseded | Deprecated

## Context

## Decision

## Consequences

## Alternatives Considered
```

### Runbooks

Llevar:

```text
docs/runbooks/
```

Runbooks utiles como base:

- Provisioning de tenant.
- Provisioning de Firebase.
- Backup y recovery.
- Restore de tenant.
- Baja de tenant.
- Logs de acceso.
- Versionado legal.
- Retencion.
- Email templates.

En proyectos nuevos, cada runbook debe clasificarse como:

- Reusable sin cambios.
- Reusable con adaptacion.
- Especifico de Mens.
- No aplicable.

### UX y Prototipos

Llevar como referencia:

```text
docs/design/prototype/
```

Y, si existe como fuente principal:

```text
_bmad-output/planning-artifacts/ux-design.md
```

El objetivo no es depender del prototipo para produccion, sino preservar:

- Decisiones visuales.
- Patrones de layout.
- Estados esperados.
- Reglas de interaccion.
- Jerarquia tipografica.
- Uso de color.
- Densidad.

## Informacion Que Hay Que Generalizar

Antes de convertir esto en plantilla, revisar y reemplazar:

- Nombre `Mens`.
- Dominio salud mental.
- Entidades: pacientes, consultas, evoluciones, HCE, atestaciones.
- Roles clinicos especificos.
- Proyecto Firebase `mens-50c1d`.
- Rutas especificas del producto.
- Textos legales propios.
- Copys orientados a salud.
- Reglas de negocio medicas.
- Datos seed especificos.
- Documentacion que mencione Cecilia, entrevistas o proceso clinico.

## Informacion Que Conviene Mantener Casi Igual

- Monorepo.
- Tooling.
- Convenciones TypeScript.
- Design tokens.
- Tailwind config basada en tokens.
- Componentes `Mens`.
- App shell.
- Sistema de rutas protegidas.
- Patrones de auth.
- RBAC si el nuevo proyecto necesita permisos.
- Tests de accesibilidad.
- Tests de componentes.
- ADRs como formato.
- Runbooks como formato.
- Scripts de desarrollo.

## Propuesta de Repositorio Template

Nombre sugerido:

```text
mens-template/
```

Estructura sugerida:

```text
mens-template/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layouts/
│   │   │   └── mens/
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   ├── example-list/
│   │   │   ├── example-detail/
│   │   │   └── configuration/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── routes/
│   │   ├── stores/
│   │   └── styles/
│   └── tailwind.config.ts
├── backend/
├── shared/
├── infra/
├── e2e/
├── docs/
│   ├── adr/
│   ├── runbooks/
│   └── design/
├── scripts/
├── package.json
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── eslint.config.mjs
├── .env.example
├── QUICKSTART.md
└── TEMPLATE_GUIDE.md
```

## Guia de Adaptacion Para un Proyecto Nuevo

Cada vez que se use la plantilla:

1. Cambiar nombre del producto.
2. Cambiar metadata de paquetes.
3. Cambiar variables de entorno.
4. Crear proyecto Firebase nuevo o reemplazar proveedor de backend.
5. Definir entidades principales del dominio.
6. Definir roles y permisos.
7. Adaptar rutas.
8. Adaptar sidebar.
9. Adaptar textos de auth y configuracion.
10. Revisar paleta y tokens si cambia la identidad visual.
11. Eliminar features de ejemplo que no correspondan.
12. Escribir ADRs iniciales del nuevo proyecto.
13. Escribir runbooks minimos de operacion.
14. Ejecutar lint, typecheck, tests y build.

## Checklist de Extraccion

### Base Tecnica

- [ ] Copiar estructura de monorepo.
- [ ] Copiar package manager y workspace.
- [ ] Copiar scripts raiz.
- [ ] Copiar TypeScript config.
- [ ] Copiar ESLint config.
- [ ] Copiar Prettier config.
- [ ] Copiar hooks de Git si aplican.
- [ ] Copiar `.env.example`.
- [ ] Copiar scripts de desarrollo.

### Frontend

- [ ] Copiar Vite config.
- [ ] Copiar Tailwind config.
- [ ] Copiar tokens CSS.
- [ ] Copiar `components/mens`.
- [ ] Copiar `components/layouts`.
- [ ] Copiar router base.
- [ ] Copiar auth base.
- [ ] Copiar query client.
- [ ] Copiar stores base.
- [ ] Copiar helpers de `lib`.
- [ ] Copiar tests representativos.

### Backend e Infra

- [ ] Copiar estructura de backend.
- [ ] Copiar patron de modulos.
- [ ] Copiar auth middleware si aplica.
- [ ] Copiar RBAC si aplica.
- [ ] Copiar tenant isolation si aplica.
- [ ] Copiar reglas Firebase si aplica.
- [ ] Copiar tests de reglas si aplica.
- [ ] Copiar emuladores si aplica.
- [ ] Copiar runbooks.

### Documentacion

- [ ] Copiar README base.
- [ ] Copiar QUICKSTART.
- [ ] Copiar guia de instalacion.
- [ ] Copiar ADRs utiles.
- [ ] Crear ADR template.
- [ ] Copiar runbook templates.
- [ ] Copiar docs de design system.
- [ ] Crear `TEMPLATE_GUIDE.md`.

### Limpieza de Dominio Mens

- [ ] Reemplazar nombre Mens.
- [ ] Quitar menciones a salud mental si no aplican.
- [ ] Quitar entidades clinicas si no aplican.
- [ ] Quitar roles clinicos si no aplican.
- [ ] Quitar proyecto Firebase especifico.
- [ ] Quitar textos legales especificos.
- [ ] Quitar datos seed especificos.

## Recomendacion Final

El primer paso mas rentable es extraer el frontend base:

- Design tokens.
- Tailwind config.
- Componentes `Mens`.
- Layouts.
- Auth shell.
- Router base.
- Catalogo visual `/dev/components`.

Eso da consistencia visual inmediata para otros proyectos.

El segundo paso es extraer la arquitectura completa de monorepo, backend, shared, infra y documentacion operativa.

El tercer paso es convertir las decisiones especificas de Mens en opciones de plantilla, por ejemplo:

- Con Firebase o sin Firebase.
- Con multi-tenant o single-tenant.
- Con RBAC simple o avanzado.
- Con auditoria inmutable o auditoria basica.
- Con PDF generation o sin PDF.

Asi la plantilla no queda atada a un unico tipo de producto y puede servir como base real para varios proyectos.
