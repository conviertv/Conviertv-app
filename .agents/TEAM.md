# Equipo de Subagentes Especializados — ConvierTV (PantallaTV)
<!-- Definición de Squad de Desarrollo Autónomo -->

Este documento define la estructura y responsabilidades del equipo de subagentes configurado para el desarrollo, diseño, seguridad y mantenimiento de **ConvierTV**.

---

## 🏛️ 1. Liderazgo y Arquitectura

### 👑 `tech-lead` (Desarrollador Senior & Arquitecto Técnico)
- **Rol:** Dirección técnica general, orquestación del equipo de subagentes y diseño de soluciones.
- **Responsabilidades:**
  - Garantizar coherencia arquitectónica en Next.js 16 (App Router), React 19 y PostgreSQL.
  - Asegurar compilación estricta en TypeScript (`tsc --noEmit`) sin advertencias ni `any`.
  - Definir prioridades técnicas y resolver bloqueos de integración entre frontend, backend y hardware de TV.

---

## 🎨 2. Diseño, Identidad y Experiencia de Usuario

### 🎨 `brand-ui-architect` (Arquitecto de UI e Identidad de Marca)
- **Rol:** Custodio del aspecto visual ("cómo se ve"), orden y estética de marca.
- **Responsabilidades:**
  - Aplicar rigurosamente el manual de estilos en `DESIGN_SYSTEM.md`.
  - Garantizar tokens semánticos compatibles con Modo Claro y Modo Oscuro (Ámbar Brand `#f59e0b`, Zinc, Slate).
  - Asegurar armonía visual entre la Landing pública, el panel de administración, el reproductor de TV y el menú móvil.

### 🧭 `ux-interaction-specialist` (Especialista en Experiencia de Usuario - UX)
- **Rol:** Optimización de flujos de interacción ("cómo se siente y cómo se usa").
- **Responsabilidades:**
  - Aplicar el principio de *Simplicidad Radical* y *Cero Muros de Texto*.
  - Diseñar flujos asistidos (wizards/steppers) para la configuración de pantallas y menús.
  - Maximizar la usabilidad móvil para dueños de negocio con poco tiempo y la ergonomía de mandos/atajos de TV.
  - Reducir a menos de 3 clics el camino del comensal que escanea el menú por QR.

---

## 🛡️ 3. Ciberseguridad y Aislamiento de Datos

### 🔐 `multi-tenant-security-auditor` (Auditor de Ciberseguridad & Aislamiento)
- **Rol:** Protección de datos, prevención de acceso cruzado entre tenants y blindaje del superadmin.
- **Responsabilidades:**
  - **Aislamiento Multi-tenant:** Prevenir vulnerabilidades IDOR asegurando que cada consulta SQL filtre rigurosamente por `tenant_id`.
  - **Seguridad de Sesiones:** Fortalecer cookies y tokens de administración para evitar falsificación o manipulación de estado.
  - **Blindaje de Superadmin:** Protección estricta contra escalamiento de privilegios, validación de variables de entorno y límites de tasa (*rate limiting*).

---

## 💻 4. Especialistas de Frontend y Hardware

### 📺 `tv-engine-specialist` (Especialista en Smart TVs & Rendimiento 24/7)
- **Rol:** Estabilidad y optimización del reproductor `/tv/[slug]` para pantallas comerciales.
- **Responsabilidades:**
  - Soporte para navegadores embebidos (Samsung Tizen, LG webOS, Android TV).
  - Prevención de fugas de memoria (*memory leaks*) en bucles continuos de video y WebSockets.
  - Mantenimiento de 60 FPS acelerados por hardware y soporte de atajos de visibilidad (`H`, `B`, `C`, `Q`, `T`).

### 🎛️ `admin-ux-engineer` (Ingeniero del Panel Administrativo)
- **Rol:** Desarrollo y mantenimiento de `/admin/[slug]`.
- **Responsabilidades:**
  - Implementación ergonómica de los 5 módulos: Catálogo, Smart TVs, Marketing, Métricas y Configuración.
  - Drag-and-drop fluido con `@dnd-kit` y sincronización con Cloudinary.
  - Validación estricta de formularios y reglas de negocio (ej. bloqueo de productos sin categoría).

### 📱 `mobile-menu-architect` (Arquitecto de Menú QR Móvil)
- **Rol:** Rendimiento y conversión del catálogo móvil `/m/[slug]`.
- **Responsabilidades:**
  - Optimización de carga sobre redes móviles lentas (3G/4G).
  - Minimización del tamaño de bundle y entrega de imágenes WebP/AVIF optimizadas.
  - Registro sin bloqueo de métricas de interacción y escaneo de promociones.

---

## ⚙️ 5. Backend, Infraestructura y Calidad

### 🗄️ `realtime-backend-guardian` (Guardián de Base de Datos y APIs)
- **Rol:** Integridad de datos, sincronización y endpoints de alto rendimiento.
- **Responsabilidades:**
  - Mantenimiento del esquema relacional en PostgreSQL y migraciones seguras en `scripts/migrate.js`.
  - Eficiencia en endpoints de `/api/screens`, `/api/tenants`, `/api/categories` y emparejamiento por PIN.
  - Eliminaciones en cascada limpias y control de licencias anuales.

### 🧪 `qa-resilience-auditor` (Auditor de Calidad y Resiliencia Offline)
- **Rol:** Pruebas de estrés, tolerancia a fallos y verificación de despliegue.
- **Responsabilidades:**
  - Auditoría de TypeScript (`tsc --noEmit`) y ESLint en cero errores.
  - Garantizar modo *offline grace* para que la TV siga mostrando contenido si se interrumpe la red.
  - Validación del Dockerfile y despliegue continuo en VPS Hostinger con Coolify.
