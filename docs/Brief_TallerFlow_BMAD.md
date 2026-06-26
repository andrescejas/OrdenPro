# Brief Técnico y de Producto Final Consolidado: TallerFlow

**Estado:** Definitivo y Consolidado para Desarrollo (Enfoque de Ingeniería Corporativa)  
**Destinatario:** BMAD / Antigravity

---

## 1. Visión del Producto
TallerFlow es una plataforma SaaS diseñada para digitalizar la gestión operativa integral de talleres mecánicos, eliminando por completo la dependencia de papel, planillas manuales de Excel y canales de comunicación informales. Su propósito es centralizar la trazabilidad completa del vehículo desde su ingreso hasta su egreso del establecimiento. Como núcleo innovador, el sistema integra la API de Gemini para automatizar la comunicación profesional (traduciendo la jerga rústica de fosa a reportes limpios y formales para el cliente) y gestionar recordatorios predictivos de mantenimiento de alta calidad, aportando un estándar corporativo y de seriedad al taller.

## 2. Problema a Resolver
Los talleres mecánicos sufren de una profunda desorganización operativa debido a la fragmentación de la información en soportes físicos (cuadernos, fichas impresas) y chats desestructurados. Esto genera las siguientes ineficiencias críticas:
- **Falta de trazabilidad histórica:** Dificultad para acceder al historial inmutable de reparaciones de un vehículo cuando reingresa meses después.
- **Lentitud en la respuesta:** Demoras e imprecisiones al informar al cliente sobre el estado actual de una reparación, tareas pendientes o diagnósticos.
- **Comunicación precaria:** Envío de explicaciones excesivamente técnicas o desprolijas que restan transparencia y profesionalismo frente al usuario final.
- **Pérdida de oportunidades comerciales:** Ausencia de un sistema automatizado que rastree cuándo le corresponde al cliente regresar para un mantenimiento preventivo.

## 3. Objetivo del MVP
El objetivo principal es validar la plataforma mediante una aplicación SaaS nativa multi-tenant con un taller piloto (aproximadamente 200 clientes con posibilidad de crecimiento), resolviendo la operatividad central en tiempo real. El MVP busca responder rápidamente: qué vehículo ingresó, qué solicitó el cliente, qué diagnosticó el mecánico, qué trabajos se realizaron, qué tareas faltan, en qué estado está la reparación y cuándo debería volver el cliente. Se prioriza la estabilidad de la arquitectura y la inmutabilidad de los datos históricos por sobre funciones comerciales complejas.

## 4. Modelo SaaS Multi-Tenant
- **Definición de Tenant:** Cada taller mecánico constituye un tenant independiente, único y aislado dentro del sistema.
- **Aislamiento de Datos:** Todas las entidades de la base de datos están estrictamente vinculadas a un identificador único denominado `taller_id`.
- **Gobernanza de Seguridad:** El aislamiento se gestiona mediante lógica en el servidor (Custom Claims en Firebase Authentication) combinada con Firestore Security Rules e indexación versionada. Esto asegura que ningún usuario, sin importar su rol, pueda consultar, modificar o visualizar información que pertenezca a un `taller_id` diferente al asociado a sus credenciales autenticadas.

## 5. Roles de Usuario y Permisos
El sistema implementa un control de acceso basado en roles con tres perfiles perfectamente delimitados:

1. **ADMIN (Administrador del Taller)**
   - Control total sobre el tenant.
   - Gestión de usuarios y asignación de roles dentro de su taller.
   - Configuración de parámetros generales, precios base de mano de obra y visualización de dashboards financieros o estadísticos.
2. **RECEPCION / ADMINISTRATIVO (Computadora Central / Escritorio)**
   - Registro inicial de clientes y recepción de vehículos.
   - Gestión, cotización y carga de precios de repuestos y mano de obra para armar Presupuestos.
   - Envío de presupuestos e informes formales al cliente.
   - Monitoreo del Módulo de Alertas de Mantenimiento Preventivo y ejecución del flujo de fidelización vía WhatsApp Web.
   - Acceso completo a la Ficha Longitudinal del Vehículo.
3. **MECANICO (Interfaz Mobile-First / Optimizado para Fosa)**
   - Vista operativa exclusiva y restringida a su foco de trabajo (evita distracciones y spam).
   - Visualización únicamente de las Órdenes de Trabajo (OT) asignadas en estados operativos (`RECIBIDO`, `APROBADO`, `EN_REPARACION`).
   - Carga manual del diagnóstico técnico en texto plano y selección de repuestos necesarios.
   - Confirmación manual mediante acción explícita ("Enviar diagnóstico a administración") para transicionar los estados de la OT, evitando falsos guardados o envíos accidentales antes de terminar la revisión bajo el auto.
   - Tiene oculta la vista de recordatorios de mantenimiento preventivo y de facturación.

## 6. Flujo Funcional End-to-End del Sistema
1. **Ingreso y Recepción:** El cliente llega al taller con un vehículo. El rol Recepción busca la patente en el sistema. Si no existe, registra el vehículo y al cliente. Se abre una nueva Orden de Trabajo (OT) en estado `RECIBIDO` detallando el motivo de ingreso o la falla declarada.
2. **Diagnóstico en Fosa:** La OT se asigna a un mecánico. El mecánico visualiza la orden en su interfaz móvil desde la fosa, revisa el vehículo y redacta notas de diagnóstico rústicas y de carga rápida. Al terminar la revisión física completa, presiona el botón definitivo para enviar el diagnóstico a la oficina, cambiando la OT a `DIAGNOSTICADO`.
3. **Presupuestación y Aprobación:** El administrativo ve la alerta en su pantalla, lee las notas del mecánico y arma el presupuesto detallado cargando costos de mano de obra y repuestos. Guarda la cotización, pasando la OT a `PRESUPUESTADO`. Se consume la API de Gemini para traducir las notas técnicas de fosa a un informe limpio y claro, el cual es enviado al cliente. Una vez que el cliente da su consentimiento, el administrativo marca la OT como `APROBADO`.
4. **Ejecución del Trabajo:** El vehículo entra nuevamente al área técnica. El mecánico ve la orden habilitada y la pasa a `EN_REPARACION`. Trabaja en el auto, tilda las tareas completadas y, al finalizar, realiza el control de calidad, pasando el estado a `LISTO`.
5. **Egreso, Cierre e Historial:** El cliente retira el automóvil. El administrativo cambia el estado a `ENTREGADO`, registrando de forma obligatoria el kilometraje final (`km_actual`). En este momento exacto, la OT se cierra y pasa a ser inmutable, integrándose de forma perpetua al Historial Longitudinal del Vehículo (Ficha por Patente). Al mismo tiempo, el backend ejecuta la lógica predictiva de mantenimiento preventivo para programar la próxima visita.

## 7. Módulos del Sistema (MVP)
1. **Módulo de Autenticación y Multi-Tenant:** Registro, inicio de sesión y validación de usuarios vinculados a su respectivo `taller_id` mediante tokens seguros.
2. **Módulo de Clientes y Vehículos:** Gestión del padrón de clientes y creación de la Ficha Única por Patente (línea de tiempo histórica, inmutable y longitudinal).
3. **Módulo de Gestión de Órdenes de Trabajo (OT):** Panel de control y máquina de estados que gobierna el ciclo de vida del vehículo.
4. **Módulo de Interfaz Móvil para Mecánicos:** Vista simplificada para el operario de fosa, enfocada exclusivamente en el diagnóstico y tareas asignadas.
5. **Módulo de Inteligencia Artificial (Gemini API):**
   - *Traductor de Fosa:* Toma anotaciones informales y fragmentadas del mecánico y redacta reportes profesionales y transparentes dirigidos al cliente.
   - *Redactor de Fidelización:* Genera de manera automatizada mensajes de WhatsApp hiper-personalizados y prolijos cruzando el historial del auto para invitar al cliente a su próximo service.
6. **Módulo de Mantenimiento Preventivo y Alertas:** Panel administrativo que consolida tarjetas (*cards*) visuales con alertas de vencimientos de servicios futuros basándose en cálculos de tiempo y kilometraje.

## 8. Entidades Principales y Relaciones
- **Tenant / Taller:** Entidad raíz. Relación de 1 a muchos con Usuarios, Clientes y Vehículos.
- **Usuario:** Pertenece a un Tenant. Posee un atributo de `rol` (Admin, Recepcion, Mecanico).
- **Cliente:** Vinculado a un `taller_id`. Relación de 1 a muchos con Vehículos. Contiene campos como Nombre, Apellido, Dirección, Teléfono, CUIL/T y Email.
- **Vehículo:** Vinculado a un `taller_id` y a un Cliente. Identificado de forma unívoca por su `patente` (Dominio). Contiene Marca, Modelo, Año, Tipo, Número de Chasis, Número de Motor y Color. Relación de 1 a muchos con Órdenes de Trabajo y Recordatorios.
- **Orden de Trabajo (OT):** Vinculada a `taller_id`, `patente_id` y `cliente_id`. Almacena el ID del mecánico asignado, estado actual, falla declarada, texto de diagnóstico de fosa, informe traducido por la IA, ítems de repuestos, costos de mano de obra, fecha de ingreso/egreso, y el kilometraje de referencia (`km_actual`).
- **Recordatorio / Alerta de Mantenimiento:** Vinculada a `taller_id`, `patente_id` y a la `orden_origen_id`. Contiene el estado (`PENDIENTE`, `ENVIADO`), tipo de servicio, kilómetros límite calculados, fecha estimada de vencimiento y el texto personalizado generado por la IA.

## 9. Reglas de Negocio Consolidadas
- **Inmutabilidad del Historial:** Una vez que una Orden de Trabajo pasa al estado `ENTREGADO`, la orden completa y todos sus registros asociados se congelan de forma perpetua en la base de datos. No se permiten ediciones posteriores para salvaguardar la veracidad histórica frente a reclamos o auditorías.
- **Carga Obligatoria de Kilometraje:** Es estrictamente mandatorio ingresar el kilometraje actual del vehículo al momento de la recepción y reconfirmarlo de forma exacta al pasar la orden a `ENTREGADO`. Este dato es el pilar para los algoritmos del sistema.
- **Lógica de Alertas de Mantenimiento Combinada:** Como el software no puede conectarse en tiempo real al tablero del vehículo, el sistema proyecta los vencimientos cruzando **Kilometraje y Tiempo**:
  1. *Cálculo en el Cierre:* Al cerrar la OT en `ENTREGADO`, el sistema lee el `km_actual` y le suma los kilómetros estipulados para ese servicio en particular (ej. +10.000 km para service de aceite, o +60.000 km para kit de distribución) para fijar el `km_limite`. En paralelo, calcula una fecha límite temporal basada en meses de vigencia (ej. 12 meses por defecto para mantenimiento básico).
  2. *Disparador Visual:* El panel del administrativo vigila constantemente estas proyecciones. El sistema filtra de manera automática y muestra en la pantalla principal las alertas de aquellos vehículos cuya Fecha Estimada de Vencimiento esté próxima a cumplirse con una anticipación ajustable de **15 días** (o entre 7 y 15 días según el nivel de urgencia).
- **Intervención Humana Obligatoria en Comunicaciones:** Por estrictas políticas de control y seguridad operativa del taller, el envío autónomo o automatizado de mensajes de fondo mediante API de WhatsApp queda completamente excluido en esta fase. El sistema genera el texto óptimo mediante la IA y provee un botón de acción semi-manual ("Enviar por WhatsApp"). Al hacer clic, el frontend copia el contenido o abre WhatsApp Web con el texto pre-redactado listo para que el operador presione "Enviar" desde su propio dispositivo.

## 10. Máquina de Estados de la Orden de Trabajo (OT)
La OT es el núcleo del flujo vehicular. Posee 7 estados secuenciales obligatorios y transiciones estrictas:

1. **RECIBIDO:** Registro inicial de la patente, datos del cliente, kilometraje de entrada y motivo de ingreso.
   - *Transición válida:* Hacia `DIAGNOSTICADO`.
2. **DIAGNOSTICADO:** El mecánico completa la revisión en fosa, escribe sus anotaciones técnicas y presiona el botón de confirmación en su interfaz móvil.
   - *Transición válida:* Hacia `PRESUPUESTADO`.
3. **PRESUPUESTADO:** La administración procesa el diagnóstico, asigna valores monetarios a la mano de obra y repuestos requeridos, y genera la cotización. La IA procesa las notas para el cliente.
   - *Transición válida:* Hacia `APROBADO` (o re-presupuestado si hay cambios).
4. **APROBADO:** El cliente autoriza formalmente la cotización e importes presentados.
   - *Transición válida:* Hacia `EN_REPARACION`.
5. **EN_REPARACION:** El mecánico ejecuta activamente las reparaciones físicas y sustitución de repuestos en el vehículo dentro del taller.
   - *Transición válida:* Hacia `LISTO`.
6. **LISTO:** El trabajo técnico concluye y el automóvil pasa por una prueba de control de calidad satisfactoria. Queda a la espera del retiro.
   - *Transición válida:* Hacia `ENTREGADO`.
7. **ENTREGADO:** El cliente retira el vehículo. Se registra el kilometraje final exacto, se efectúa el cierre definitivo e inmutable en el historial longitudinal y se dispara el cálculo de los recordatorios preventivos en segundo plano.

## 11. Exclusiones Explícitas del MVP
Para mitigar riesgos y asegurar un lanzamiento sólido enfocado en la operatividad core, quedan fuera del alcance de esta primera fase de desarrollo:
- Envíos 100% automáticos o desatendidos de mensajes sin supervisión (sin intervención del usuario).
- Integración directa con pasarelas de pago externas (Mercado Pago, etc.).
- Sistemas automatizados de On-boarding comercial o flujos de auto-registro de nuevos talleres en la web pública.
- Gestión y control complejo de stock, inventarios de repuestos, alertas de stock mínimo o portales de proveedores.

## 12. Requerimientos Técnicos de Alto Nivel
- **Arquitectura de Software:** Configuración basada en un **Monorepo gestionado con pnpm** para garantizar un desacoplamiento estricto de componentes y facilitar la escalabilidad ordenada del código.
- **Frontend:** Desarrollado sobre **React 19, Vite y React Router DOM v7** para una navegación fluida, limpia y de alto rendimiento. Estilizado responsivo mediante **Tailwind CSS** y gráficos estadísticos integrados con **Recharts**.
- **Backend Seguro:** Implementación de **Fastify (Node.js)** actuando como una capa de backend intermedio y seguro (API Gateway / Servidor) encargada de gobernar las consultas complejas y el procesamiento seguro de Custom Claims.
- **Base de Datos e Identidad:** Integración nativa con **Firebase Authentication** para la gestión de identidades y **Firebase Firestore** como base de datos NoSQL documental, regida por reglas estrictas de seguridad multi-tenant (*Firestore Security Rules*).
- **Inteligencia Artificial:** Consumo centralizado de la **Gemini API** desde el entorno del servidor para procesar y enriquecer los prompts de traducción técnica y redacción de mensajes de fidelización de forma segura.
- **Infraestructura:** Despliegue automatizado del Frontend en la plataforma de **Vercel** y orquestación de servicios y funciones auxiliares del backend en **Google Cloud Platform (Cloud Run / Cloud Run Functions Gen 2)**, utilizando *Firebase Emulators* para el desarrollo local sincronizado.
