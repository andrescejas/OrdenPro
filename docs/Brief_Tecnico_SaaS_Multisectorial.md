# Brief Técnico de Producto: Plataforma SaaS Multisectorial B2B (Órdenes de Trabajo Inteligentes)

**Estado:** Definitivo y Consolidado para Desarrollo (Enfoque de Ingeniería Corporativa)  
**Estrategia de Piloto:** Aplicación SaaS Multi-Tenant nativa, validada inicialmente con el sector automotor (Piloto Franco, ~100-200 clientes activos) para mitigar fricciones operativas tempranas antes de la comercialización global.

---

### 1. Resumen Ejecutivo y Visión del Producto
La plataforma es un ecosistema SaaS multi-tenant robusto diseñado para la transformación digital y automatización de empresas prestadoras de servicios técnicos basadas en **Órdenes de Trabajo (OT)**. El sistema erradica de forma definitiva el uso de cuadernos físicos, registros manuales en papel, planillas de cálculo aisladas y flujos de comunicación informales.

* **Propósito Core:** Garantizar la trazabilidad longitudinal inmutable y perpetua de cualquier **Activo** bajo un esquema centralizado y controlado en la nube.
* **Núcleo de Inteligencia Artificial (Gemini API):** Integración asincrónica en el backend para la normalización técnica de reportes (traducción de anotaciones informales o audios de operarios a un estándar formal y transparente) y el motor de fidelización de clientes basado en mantenimiento predictivo y alertas hiperpersonalizadas.

---

### 2. Capa de Mapeo Dinámico (Abstracción Temática por Tenant)
Para asegurar que la plataforma sea universal y aplicable a múltiples industrias, el modelo relacional e indexado de la base de datos almacena entidades genéricas, mientras que la capa de presentación (Frontend) expone los diccionarios contextuales según el rubro asignado al inquilino (*tenant_id*):

| Entidad Base (Base de Datos) | Rubro Automotor (Piloto Inicial) | Rubro Mantenimiento Edilicio / Climatización | Rubro Maquinaria Pesada / Industrial |
| :--- | :--- | :--- | :--- |
| **`Activo`** | Vehículo / Auto | Ascensor / Sistema de Aire | Grupo Electrógeno / Torno Industrial |
| **`Identificador Único`** | Patente / Dominio | Número de Serie / ID de Ubicación | Código de Activo / Nº de Inventario |
| **`Métrica de Uso`** | Kilometraje (KM) | Meses Calendario / Horas Activas | Horas de Trabajo (Horas de Motor) |
| **`Operario`** | Mecánico de Fosa | Técnico de Campo / Instalador | Ingeniero de Planta / Técnico Electromecánico |

---

### 3. Roles de Usuario y Matriz de Permisos Asimétricos
El acceso a la información y a los endpoints del servidor está estrictamente gobernado mediante tokens firmados en el backend, dividiendo las responsabilidades operativas:

* **ADMIN (Dueño del Negocio / Tenant):** Gestión global del tenant, configuración de diccionarios específicos, altas/bajas de personal, auditoría de métricas financieras de facturación y control de reportes analíticos consolidados.
* **RECEPCIÓN / ADMINISTRATIVO (Entorno Desktop):** Alta de clientes y activos, apertura y asignación manual de OTs, carga analítica de costos de materiales/repuestos, presupuestación comercial, auditoría del panel preventivo y ejecución del disparador del "Botón Mágico" para envío semi-manual vía WhatsApp Web.
* **OPERARIO DE CAMPO / MECÁNICO (Interfaz Mobile-First):** Experiencia simplificada exclusiva para dispositivos móviles. Solo visualiza la cola de trabajo asignada. Sin acceso a datos monetarios, costos de repuestos, datos de facturación ni herramientas de fidelización de clientes. Cuenta con botones de confirmación manual para evitar el guardado de borradores incompletos debido al ritmo físico de trabajo.

---

### 4. Ciclo de Vida de la OT: Máquina de 7 Estados Lineales
El ciclo operativo de una Orden de Trabajo se rige de forma determinista y secuencial en el backend, impidiendo saltos de estado inválidos mediante esquemas de validación estricta:

1.  **RECIBIDO:** El administrativo crea la OT, asienta el Identificador Único, los datos del titular, la métrica de uso actual (ej: kilómetros o horas) y el "síntoma o motivo declarado" por el cliente.
2.  **DIAGNOSTICADO:** El operario evalúa el activo en campo. Introduce sus hallazgos empíricos mediante texto rústico o **Dictado por Voz (Audio a Texto)**. Al finalizar, presiona el botón de confirmación manual para "despachar" la OT a la administración.
3.  **PRESUPUESTADO:** La oficina recibe el diagnóstico estructurado. El administrativo añade los costos específicos de materiales/repuestos y la mano de obra, consolidando el monto neto total de la reparación.
4.  **APROBADO:** El cliente valida y autoriza de forma remota o presencial el presupuesto presentado, habilitando al operario a iniciar los trabajos físicos.
5.  **EN_REPARACION:** El operario ejecuta las tareas asignadas en campo y registra el progreso operativo en su aplicación móvil.
6.  **LISTO:** Trabajos técnicos finalizados y control de calidad aprobado. El activo queda en mostrador/espera de retiro por parte del titular.
7.  **ENTREGADO (Cierre definitivo):** Egreso físico del activo. 
    * *Regla de Negocio Crítica:* Al cambiar a este estado, toda la Orden de Trabajo y su historial de diagnósticos quedan **sellados bajo una inmutabilidad absoluta**. No se permiten modificaciones retroactivas.
    * *Gatillo Predictivo:* El backend computa de manera automática la fecha estimada del próximo control preventivo.

---

### 5. Flujos de Integración de Inteligencia Artificial (Gemini API)
La capa intermedia de servicios automatizados consume la API de Gemini de forma centralizada en el servidor bajo dos procesos funcionales:

* **Fase de Normalización de Reportes (Traducción):** Captura el bloque de texto crudo o transcripción del operario (ej: *"ruido rraro adelante, cambie bujes, radiador pinchado asique puse nuevo"*) y el síntoma inicial del cliente. Gemini procesa la información y devuelve un reporte técnico limpio, formal, corporativo y sin errores de ortografía, diseñado exclusivamente como un informe de transparencia para el usuario final.
* **Fase de Fidelización Comercial (Post-Venta Predictiva):** Cuando la OT se archiva en estado `ENTREGADO`, el motor matemático cruza la métrica de uso y el tipo de servicio realizado para proyectar la Fecha Estimada de Vencimiento. Quince (15) días antes de cumplirse el plazo, el Dashboard Administrativo enciende una alerta con el **"Botón Mágico"**. Al hacer clic, Gemini analiza dinámicamente todo el historial longitudinal del activo y redacta un mensaje de WhatsApp hiperpersonalizado de alta conversión para invitar al cliente a coordinar un turno preventivo.

---

### 6. Arquitectura Técnica y Stack Tecnológico Corporativo
Diseñado bajo estándares modernos de desacoplamiento, alto rendimiento y seguridad multi-tenant:

* **Estructura del Repositorio:** Monorepo gestionado rigurosamente mediante **pnpm** para facilitar el aislamiento y la escalabilidad modular.
* **Frontend Ecosystem:** React 19, Vite, React Router DOM v7 (para navegación limpia), Tailwind CSS (estilos responsivos unificados) y Recharts (visualización analítica del dashboard).
* **Backend Seguro:** Capa intermedia desarrollada en **Fastify**. Centraliza la gobernabilidad del sistema, encapsula de forma segura las credenciales y llamadas a la API Key de Gemini, y valida los datos entrantes mediante JSON Schema estrictos.
* **Base de Datos e Identidad Multi-Tenant:** Firebase Firestore acoplado a Firebase Authentication. El aislamiento estricto de los datos se implementa mediante **Custom Claims** inyectadas a nivel de servidor vinculadas al identificador del tenant (`tenant_id`), las cuales son validadas en tiempo real por **Firestore Security Rules** infranqueables.
* **Infraestructura de Despliegue:** Aplicación cliente (Frontend) alojada en **Vercel**; servicios intermedios de backend y funciones asincrónicas orquestadas en **Google Cloud Platform (Cloud Run / Cloud Run Functions Gen 2)**. Entorno de desarrollo local sincronizado mediante Firebase Emulators.

---

### 7. Exclusiones Explícitas del MVP (Fuera de Alcance)
Para blindar los tiempos de desarrollo y mitigar riesgos de bloqueo de cuentas de comunicación, quedan estrictamente excluidos de la primera versión:
1.  Envíos 100% automatizados o autónomos en segundo plano sin supervisión humana (el sistema pre-redacta el texto con la IA, pero el administrativo debe hacer un clic para despacharlo a través de WhatsApp Web).
2.  Integración técnica o contratos nativos con la API Cloud oficial de WhatsApp Business de Meta.
3.  Pasarelas de cobro e integraciones de pago nativas (Mercado Pago, procesamiento de tarjetas de crédito).
4.  Módulos automáticos de auto-onboarding y pasarelas públicas de registro para nuevos tenants comerciales independientes.
5.  Módulos avanzados de control de inventario complejo de stock, auditoría de proveedores y alertas automáticas de reposición multidimensional.
