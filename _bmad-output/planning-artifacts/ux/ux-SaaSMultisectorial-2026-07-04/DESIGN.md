---
title: "DESIGN.md — SaaS Multisectorial"
status: final
updated: 2026-07-04
colors:
  dark:
    background: "#0D1115"
    surface: "#2A363D"
    border: "#4A5568"
    text_primary: "#FFFFFF"
    text_secondary: "#D8DADD"
    accent: "#4FA7B9"
  light:
    background: "#F3F4F6"
    surface: "#FFFFFF"
    border: "#E5E7EB"
    text_primary: "#111827"
    text_secondary: "#4B5563"
    accent: "#0E7490"
  status:
    received: "#4FA7B9"
    diagnosed: "#F59E0B"
    budgeted: "#8B5CF6"
    approved: "#10B981"
    repairing: "#3B82F6"
    ready: "#22C55E"
    delivered: "#6B7280"
    canceled: "#EF4444"
typography:
  heading: "Montserrat, sans-serif"
  body: "Roboto, sans-serif"
rounded: "0.5rem"
spacing: "4px base scale"
---

# Brand & Style

La plataforma tiene un estilo profesional, limpio y moderno, diseñado para transmitir **confianza, calidad y transparencia**. Su estética combina lo industrial y lo corporativo, ideal para entornos B2B.

**Tenant Branding:** La plataforma cuenta con una marca neutra/genérica, pero el encabezado principal (Sidebar o Topbar) dispone de un espacio dedicado para que cada tenant inyecte su propio logotipo institucional, logrando un sentido de pertenencia sin sacrificar la coherencia de la interfaz.

# Colors

El sistema soporta soporte nativo para **Dark Mode** (por defecto, basado en la identidad original) y **Light Mode**, conmutables mediante un toggle global por el usuario.

## Semantic Colors (Dark Mode)
- **Background:** `#0D1115` (Negro profundo para reducir fatiga visual).
- **Surface:** `#2A363D` (Gris oscuro con tono azulado para tarjetas y paneles).
- **Primary / Accent:** `#4FA7B9` (Turquesa para botones primarios, links y estados activos).
- **Text:** `#FFFFFF` (Títulos) y `#D8DADD` (Cuerpo y datos secundarios).

## Status Colors (Órdenes de Trabajo)
Los estados son el corazón visual de la operativa, sirviendo como guía inmediata para priorizar el trabajo:
- **RECIBIDO:** `#4FA7B9` (Turquesa - Activo/Nuevo)
- **DIAGNOSTICADO:** `#F59E0B` (Ámbar - Requiere atención de oficina)
- **PRESUPUESTADO:** `#8B5CF6` (Violeta - Flujo comercial)
- **APROBADO:** `#10B981` (Verde - Aprobación del cliente)
- **EN_REPARACION:** `#3B82F6` (Azul - En taller/campo)
- **LISTO:** `#22C55E` (Verde brillante - Éxito operativo)
- **ENTREGADO:** `#6B7280` (Gris - Archivado/Histórico)
- **CANCELADO:** `#EF4444` (Rojo - Error/Rechazo)

# Typography

- **Títulos (Jerarquías 1 a 3):** `Montserrat`. Usado para IDs de Órdenes, nombres de Clientes, contadores del Dashboard y encabezados de formularios.
- **Cuerpo y Datos (Jerarquías 4 a 6):** `Roboto`. Usado para listas, tablas densas, historial técnico, notas del operador y reportes generados por la IA.

# Layout & Spacing

El diseño utiliza una grilla fluida y responsiva:
- **Desktop (Admin / Recepción):** Diseño denso orientado a datos. Navegación principal anclada en un **Sidebar Vertical**. El área de contenido maximiza el uso del ancho para tablas, reportes financieros e historial longitudinal.
- **Mobile (Operario / Fosa):** Diseño *Mobile-First*. Interfaces tipo tarjeta, botones grandes (mínimo 48px de alto para *touch targets* cómodos) pensados para usarse con manos sucias o guantes. Navegación simplificada orientada únicamente al flujo de trabajo actual.

# Elevation & Depth

- **Superficies Planas:** Para mantener un look técnico y moderno, la elevación se logra mediante cambios sutiles de color de fondo (`background` vs `surface`) y bordes (`border`), reduciendo el uso de sombras pesadas (`box-shadow`), especialmente en Dark Mode.

# Components

- **Botones:** Con esquinas redondeadas suaves (`0.5rem`). El botón primario usa el color de acento (`#4FA7B9`). Los botones de transición de estado crítica deben contar con confirmaciones secundarias (ej: pasar a `ENTREGADO`).
- **Badges de Estado:** Píldoras altamente visibles utilizando la paleta `status`.
- **Alertas / Botón Mágico (IA):** Destacadas visualmente, posiblemente combinando el color de acento con íconos (ej. "chispas" o estrellas) para denotar acciones potenciadas por Inteligencia Artificial.
