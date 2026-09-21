# Blueprint — PantallaTV
<!-- Actualizado: 2026-09-21 14:57 -->

## 1. Qué quiero lograr

**ConvierTV** es un SaaS B2B que se vende a negocios físicos (restaurantes, cafeterías, tiendas, etc.) para convertir sus pantallas en un sistema de comunicación visual en tiempo real — la diferencia entre "una tele con una USB en bucle" y una plataforma que activamente atrae clientes y aumenta el ticket de venta.

**Propuesta de valor central:**
- El dueño gestiona sus pantallas desde cualquier dispositivo, con cambios que se reflejan al instante (precios, productos, promociones), sin reeditar videos ni archivos.
- Las pantallas muestran contenido dinámico con plantillas prediseñadas: carrusel de productos, banners publicitarios, imágenes, videos, recursos web.
- Se puede programar por horario qué plantilla aparece (dayparting).
- Un código QR en pantalla lleva al cliente a un catálogo digital propio del negocio donde puede ver todos sus productos, promociones del mes y una promo emergente configurable — el negocio retiene al cliente en su propio portal.
- El sistema mide métricas clave: escaneos de QR, productos más visitados, actividad por pantalla — datos que el dueño puede mostrar para justificar el valor de la membresía.

**Modelo de negocio:** membresía mensual/anual por tenant. El argumento de venta es que el sistema "se paga solo" al aumentar ventas, mejorar la imagen de marca e identificar qué productos tienen mayor interés real.

**Referente de experiencia deseada:** lo que Dairy Queen logra con sus pantallas (menú animado, videos de producto, identidad visual consistente) pero accesible para cualquier negocio local, sin equipo técnico propio.

## 2. En qué punto está

Next.js 16 + React 19 + PostgreSQL en producción sobre VPS Hostinger con Coolify. La landing pública de ConvierTV está activa con propuesta comercial, tabla de compatibilidad de Smart TVs y botón directo a WhatsApp. El flujo multi-tenant soporta pantallas en 4 modos (`super`, `banners`, `cadena`, `reproductor`) con guardia de licencia vencida que muestra pantalla en pausa con código QR de renovación y auto-reanudación tras pago. El panel admin cuenta con onboarding interactivo de 3 pasos, panel de métricas con gráfica de escaneos de 30 días y top productos, candado de solo lectura ante expiración y gestión de pantallas. El panel superadmin da de alta clientes, envía credenciales automáticamente vía Resend, activa licencias anuales de 365 días y gestiona cuotas. Todo el proyecto compila con TypeScript en cero errores.

## 3. Archivos en juego

- `src/app/page.tsx` — Landing pública de venta de ConvierTV (Server Component, propuesta de valor, planes y CTA WhatsApp).
- `src/app/layout.tsx` — Layout raíz de la app (fuente, metadatos globales).
- `src/app/globals.css` — Estilos globales Tailwind v4.
- `src/app/tv/[slug]/page.tsx` — Vista de la Smart TV con 4 modos de display, auto-emparejamiento y pantalla de licencia en pausa.
- `src/app/m/[slug]/` — Vista móvil del cliente (catálogo digital, buscador, promo emergente y registro de escaneos).
- `src/app/admin/[slug]/page.tsx` — Panel admin por tenant con 6 pestañas, onboarding guiado, gráficas CSS y candado de licencia.
- `src/app/superadmin/page.tsx` — Panel superadmin para gestión de clientes, licencias anuales, cuotas y modal de alta con PIN.
- `src/app/superadmin/login/` — Login del superadmin con contraseña.
- `src/app/api/auth/admin/` — API de autenticación admin (validación de PIN de 6 dígitos).
- `src/app/api/auth/superadmin/` — API de autenticación superadmin (contraseña por env).
- `src/app/api/screens/route.ts` — CRUD de pantallas (listado y creación).
- `src/app/api/screens/[id]/` — Operaciones sobre una pantalla individual.
- `src/app/api/screens/pair/` — Lógica de emparejamiento de TV por código.
- `src/app/api/screens/activate/` — Activación pública de pantallas desde la Smart TV.
- `src/app/api/screens/fusion/` — Configuración de fusión de pantallas múltiples.
- `src/app/api/tenants/route.ts` — CRUD de tenants con cálculo dinámico de estado de licencia.
- `src/app/api/tenants/[id]/` — PATCH de licencias, cuotas y módulo premium por tenant.
- `src/app/api/tenants/send-welcome/route.ts` — Envío de correo de bienvenida y credenciales vía Resend con plantilla HTML oscura.
- `src/app/api/banners/` — CRUD de banners promocionales.
- `src/app/api/categories/` — CRUD de categorías con soporte de dayparting (horarios).
- `src/app/api/products/` — CRUD de productos (precio, badge, promociones, visibilidad).
- `src/app/api/qr-scan/[tenantId]/route.ts` — Registra escaneo QR en acumulador y en tabla de eventos diarios.
- `src/app/api/qr-scan/[tenantId]/history/route.ts` — Endpoint que devuelve los escaneos diarios agrupados de los últimos 30 días.
- `src/app/api/mobile-promo/` — Configuración del popup emergente en la vista móvil.
- `src/app/api/upload/` — Subida de archivos (imágenes de productos y banners).
- `src/components/MediaUpload.tsx` — Componente reutilizable de carga de media (foto o URL).
- `src/lib/db/client.ts` — Instancia del cliente PostgreSQL (pg).
- `src/lib/db/queries.ts` — Todas las queries SQL del proyecto.
- `src/lib/db/schema.sql` — Esquema inicial de la base de datos.
- `src/lib/db/migration_auth.sql` — Migración para tablas de autenticación.
- `src/lib/db/migration_qr_events.sql` — Migración DDL de la tabla de eventos de escaneo QR.
- `src/lib/db/migration_screens_fusion.sql` — Migración DDL para columnas de fusión (`fusion_group_id`, etc.) en `screens`.
- `scripts/run_qr_events_migration.js` — Ejecutor de la migración de eventos QR en PostgreSQL.
- `scripts/run_screens_fusion_migration.js` — Ejecutor de la migración de columnas de fusión en `screens`.
- `src/lib/db/seed.sql` — Datos de prueba iniciales.
- `src/lib/types.ts` — Tipos TypeScript globales (Tenant, Screen, Product, etc.).
- `src/lib/theme.tsx` — Toggle de tema claro/oscuro.
- `src/lib/license.ts` — Utilidad centralizada para evaluación de expiración de licencias y enlaces de renovación por WhatsApp.
- `src/proxy.ts` — Middleware que protege `/superadmin`, `/admin` y `/tv` con encabezados de guardia.
- `scripts/migrate.js` — Script Node para ejecutar migraciones en la BD manualmente.
- `scripts/run_auth_migration.js` — Script para la migración específica de auth.
- `Dockerfile` — Imagen Docker de producción.
- `.env.example` — Variables de entorno requeridas (DATABASE_URL, PORT, SUPERADMIN_PASSWORD, RESEND).
- `next.config.ts` — Configuración de Next.js.
- `estado_vps.txt` — Snapshot del estado del VPS (Hostinger + Coolify v4.3.18).

## 4. Cambios hechos

- [2026-09-21] Reemplazado `src/app/page.tsx` — de demo interna hardcodeada a landing pública de ConvierTV: hero, problema/solución, 6 features, casos de uso, compatibilidad de TVs, planes de precio ($0 prueba / $1,500 anual), CTA a WhatsApp Business y footer limpio sin enlace al superadmin. Server Component (sin `'use client'`).
- [2026-09-21] Ampliadas métricas en `src/app/admin/[slug]/page.tsx` — nueva pestaña Stats con 4 KPIs, gráfica de barras CSS de escaneos QR (últimos 30 días), gráfica horizontal de top 8 productos por visitas. Nuevos archivos: `src/lib/db/migration_qr_events.sql`, `scripts/run_qr_events_migration.js`, `src/lib/db/queries.ts` (+2 funciones), `src/app/api/qr-scan/[tenantId]/route.ts` (actualizado), `src/app/api/qr-scan/[tenantId]/history/route.ts` (nuevo).
- [2026-09-21] Onboarding guiado en `src/app/admin/[slug]/page.tsx` — banner con 3 pasos (categoría → producto → emparejar TV), barra de progreso, botones de acción directos en cada paso, se descarta por sesión vía `sessionStorage`. Solo se muestra si no hay productos o no hay pantallas emparejadas.
- [2026-09-21] Correo de bienvenida con Resend en `src/app/superadmin/page.tsx` — reemplazado `alert()` por llamada a `/api/tenants/send-welcome` (nuevo) + modal de éxito con PIN copiable y estado de envío del correo. Email HTML oscuro con credenciales, código de emparejamiento y URL del panel. Variables nuevas: `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `NEXT_PUBLIC_APP_URL` en `.env.local` y `.env.example`.
- [2026-09-21] Implementada guardia de expiración de licencias en `src/lib/license.ts` (nuevo), `src/app/tv/[slug]/page.tsx`, `src/app/admin/[slug]/page.tsx`, `src/proxy.ts`, `src/app/superadmin/page.tsx`, `src/app/api/tenants/route.ts` y `src/app/api/tenants/[id]/route.ts`. Si la licencia vence (prueba 14 días o anual 365 días), la TV muestra pantalla con QR para renovar por WhatsApp (auto-reactivación al renovar cada 30s), el panel admin entra en modo solo lectura con banner de alerta bloqueando modificaciones, y el superadmin muestra el estado vencido con botón directo de reactivación.
- [2026-09-21] Corregido fallo de activación y carga de pantallas: la tabla `screens` en la BD carecía de las columnas de fusión (`fusion_group_id`, `fusion_role`, `fusion_layout`, `assigned_category_id`), provocando que `GET /api/screens` y `POST /api/screens` fallaran con error 500 y dejaran la lista de pantallas en blanco. Se creó y ejecutó `src/lib/db/migration_screens_fusion.sql` (`scripts/run_screens_fusion_migration.js`) y se blindaron los manejadores de creación en `src/app/admin/[slug]/page.tsx` con manejo de errores y selección inmediata.

## 5. Intentos fallidos — no repetir

## 6. Siguientes pasos

1. **Configurar variables de entorno en producción** — cargar `RESEND_API_KEY`, `RESEND_FROM_EMAIL` y `NEXT_PUBLIC_APP_URL` en `.env.production` y en el panel de Coolify para activar el envío de correos.
2. **Ejecutar migraciones pendientes en producción** — correr `scripts/run_qr_events_migration.js` y `scripts/run_screens_fusion_migration.js` en el VPS.
3. **Formulario de auto-registro en la landing** — añadir en `src/app/page.tsx` un modal/sección de registro directo de prueba gratuita de 14 días que cree el tenant automáticamente.
4. **Personalización visual de marca en la TV** — permitir en `src/app/admin/[slug]/page.tsx` definir color de acento y logotipo para las plantillas de TV `super` y `banners`.
5. **Verificación de emparejamiento de TV en tiempo real** — optimizar en `src/app/tv/[slug]/page.tsx` la pantalla de emparejamiento con reintento automático y detección visual instantánea.
