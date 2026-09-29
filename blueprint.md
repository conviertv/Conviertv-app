# Blueprint — PantallaTV
<!-- Actualizado: 2026-09-25 15:20 -->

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

Next.js 16 + React 19 + PostgreSQL en producción sobre VPS Hostinger con Coolify y Cloudinary CDN para almacenamiento permanente de medios optimizados en WebP. La landing pública de ConvierTV está activa con propuesta comercial, tabla de compatibilidad de Smart TVs y auto-registro de pruebas sin tarjeta de crédito.

**Estado Actual de Componentes Clave:**
1. **Smart TV (`/tv/[slug]`):** Implementado **Modo Híbrido** de alta gama:
   - **Reproductor & Live:** Video continuo (archivo subido de hasta 1 min en bucle o transmisión vía YouTube/Live) al 100% pantalla completa edge-to-edge con cápsulas flotantes translúcidas (HUD de cristal para Logo/Nombre en esquina superior izquierda, Reloj digital en superior derecha, Cintillo inferior translúcido y badge QR de menú celular en inferior derecha).
   - **Menú / Catálogo / Banners / Cadena:** Sin cabecera superior invasiva; 100% de la altura vertical aprovechada para productos. En la base se integra un **Dock Inferior Unificado (`h-14`)** que agrupa Logo, Nombre de pantalla, Ticker dinámico, Reloj y QR móvil.
   - **Modo Cine & Visibilidad Granular:** Posibilidad de ocultar todos los elementos con la tecla `H` o desde el toolbar flotante auto-ocultable (tras 3.5s de inactividad de mouse). Atajos de teclado dedicados (`H`: Cine/Todo, `B`: Marca, `C`: Reloj, `Q`: QR, `T`: Cintillo, `F`: Pantalla completa) con persistencia en `localStorage` (`ptv_tv_prefs_[slug]`) y soporte de query params (`?hideAll=true`, etc.).
   - **Vinculación por Código Estricta:** La pantalla de vinculación (`PairingScreen`) incluye botón para pegar código copiado en 1 clic desde el portapapeles. Solo las vistas internas de previsualización en iframe (`preview=true`) omiten la vinculación.
2. **Panel Admin (`/admin/[slug]`):**
   - Arquitectura limpia de 5 módulos principales (`Catálogo`, `Smart TVs`, `Marketing`, `Métricas`, `Configuración`) adaptada ergonómicamente para móviles, tablets y desktop.
   - **Regla estricta de catálogo:** Bloqueo integral que impide crear productos sin contar previamente con al menos una categoría creada (con redirección automática en UI y validación 400 en API).
   - Selector de medios simplificado: subida directa de imágenes y videos locales desde el dispositivo; opción de URL habilitada exclusivamente para enlaces de YouTube/transmisiones en la plantilla "Reproductor".
   - Desactivación de rotación innecesaria en "Reproductor" (reproduce en bucle continuo el video o stream).
3. **Superadmin & Base de Datos:**
   - Panel superadmin adaptativo con gestión avanzada de suscripciones (renovar +365 días, pausar servicio, eliminar cliente con confirmación de doble paso).
   - Endpoint utilitario `/api/db/clean` para limpieza y purga segura en cascada. Base de datos y `seed.sql` completamente libres de datos demo o ficticios.
   - Compilación con TypeScript (`npx tsc --noEmit`) en cero errores y despliegue sincronizado en la rama `main`.

## 3. Archivos en juego

- `src/app/page.tsx` — Landing pública de venta de ConvierTV (Server Component, propuesta de valor, planes y CTA WhatsApp).
- `src/app/layout.tsx` — Layout raíz de la app (fuente, metadatos globales).
- `src/app/globals.css` — Estilos globales Tailwind v4.
- `src/app/tv/[slug]/page.tsx` — Vista de la Smart TV con Modo Híbrido (HUD flotante, Dock inferior unificado, atajos de visibilidad y auto-emparejamiento con pegado de código).
- `src/app/m/[slug]/` — Vista móvil del cliente (catálogo digital, buscador, promo emergente y registro de escaneos).
- `src/app/admin/[slug]/page.tsx` — Panel admin por tenant con 5 pestañas, progressive disclosure, device pill bar, bloqueo de categoría previa y candado de licencia.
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
- `src/app/api/tenants/[id]/` — PATCH de licencias, cuotas y módulo premium por tenant. DELETE en cascada.
- `src/app/api/tenants/send-welcome/route.ts` — Envío de correo de bienvenida y credenciales vía Resend con plantilla HTML oscura.
- `src/app/api/banners/` — CRUD de banners promocionales.
- `src/app/api/categories/` — CRUD de categorías con soporte de dayparting (horarios).
- `src/app/api/products/` — CRUD de productos con validación obligatoria de categoría existente.
- `src/app/api/products/[id]/` — Edición de productos con integridad de categoría.
- `src/app/api/qr-scan/[tenantId]/route.ts` — Registra escaneo QR en acumulador y en tabla de eventos diarios.
- `src/app/api/qr-scan/[tenantId]/history/route.ts` — Endpoint que devuelve los escaneos diarios agrupados de los últimos 30 días.
- `src/app/api/mobile-promo/` — Configuración del popup emergente en la vista móvil.
- `src/app/api/upload/` — Subida de archivos (imágenes y videos) con persistencia en Cloudinary CDN.
- `src/app/api/db/clean/route.ts` — Endpoint seguro para vaciado y reseteo completo de datos en desarrollo/producción.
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

- [2026-09-29] Fase 3: Resiliencia de Smart TV y Experiencia Omnicanal (`/api/tv/sync`, `src/app/tv/[slug]/page.tsx`, `src/app/m/[slug]/page.tsx`):
  - **Endpoint Consolidado de Sincronización para Smart TVs (`/api/tv/sync/route.ts`)**:
    - Se creó un endpoint unificado de alto rendimiento que recibe `?slug=xxx` y opcionalmente `?screenId=yyy`.
    - Resuelve en una sola petición HTTP paralela en DB: `{ tenant, screens, products, categories, banners, fusionGroups }`.
    - Sanitiza completamente el objeto `tenant` eliminando cualquier posible fuga de `adminPin`.
    - Incorpora telemetría automática de pulso en vivo (`last_ping_at = NOW()`) por pantalla de forma asíncrona no bloqueante.
    - Se eliminó el overhead de 5 llamadas HTTP separadas en cada ciclo de polling de la Smart TV en `src/app/tv/[slug]/page.tsx`.
  - **Modo Offline Grace & Arranque Instantáneo en Smart TV**:
    - Se implementó persistencia en `localStorage` (`ptv_tv_cache_[slug]`) con el snapshot íntegro de la cartelera comercial.
    - En caso de caída de WiFi, inestabilidad de red o interrupción del servidor, la Smart TV no colapsa ni muestra alertas de error; continúa proyectando de forma continua e ininterrumpida desde la caché local mientras reintenta la sincronización en segundo plano.
    - Hidratación inicial inmediata en montaje: la Smart TV arranca en 0 segundos mostrando el contenido de inmediato tras encendidos o reinicios eléctricos.
  - **Prevención de Fugas de Memoria en Transmisión 24/7**:
    - Auditoría y saneamiento estricto de listeners (`mousemove`, `keydown`), intervalos de rotación (`setInterval`), timeouts de ocultamiento y desmontaje seguro de iframes y videos en `src/app/tv/[slug]/page.tsx`.
  - **Optimización Omnicanal del Menú QR Móvil (`src/app/m/[slug]/page.tsx`)**:
    - Optimización de imágenes de productos, banners y logos con transformación Cloudinary `f_auto,q_auto,w_*` y directiva de carga diferida `loading="lazy"`.
    - Integración de canal directo de WhatsApp: botón flotante persistente para ordenar y botón contextual en cada platillo del menú para enviar el pedido formateado con precio y nombre comercial directamente al WhatsApp del negocio (`tenant.phone`).

- [2026-09-29] Fase 2: Unificación DDL & Modularización Arquitectónica del Panel Admin (`src/app/admin/[slug]/page.tsx` y `src/components/admin/tabs/`):
  - **Unificación DDL Idempotente y Declarativa**:
    - Se incorporó formalmente la tabla `qr_scan_events` y su índice de búsqueda temporal en el esquema maestro `src/lib/db/schema.sql`.
    - Se refactorizó `scripts/migrate.js` para ejecutar parches de compatibilidad idempotentes (`ADD COLUMN IF NOT EXISTS`, `CREATE TABLE IF NOT EXISTS`, `CREATE INDEX IF NOT EXISTS`) eliminando la fragmentación de scripts de migración dispersos.
  - **Desacople & Modularización del Panel Admin**:
    - Se desmanteló el monolito `src/app/admin/[slug]/page.tsx` (~5,758 líneas) extrayendo el 100% de la lógica visual y de interacción de las 5 pestañas a componentes dedicados en `src/components/admin/tabs/`:
      1. `CatalogTab.tsx`: Productos, Departamentos/Categorías, Dayparting/Turnos con acordeón, reordenamiento interactivo con `@dnd-kit`, validación previa de categorías requeridas y buscador responsivo.
      2. `ScreensTab.tsx`: Device Pill Bar para selección rápida de TVs, sub-pestañas (`Contenido a Proyectar` y `Dispositivo & Red`), selector de 4 plantillas visuales, filtros por departamento, subida de video y live streams, marquesina, toggle de QR, orientación (16:9 / 9:16), emparejamiento con código y vista previa en tiempo real con `ScaledTvPreview`.
      3. `MarketingTab.tsx`: Banners publicitarios con soporte multi-orientación, subida de medios y carrusel reordenable, y configuración del Pop-up promocional emergente con QR del catálogo móvil.
      4. `StatsTab.tsx`: Métricas en vivo con gráfico de barras de escaneos de los últimos 30 días, KPIs de actividad, top de productos más visualizados y resumen de licencia.
      5. `SettingsTab.tsx`: Configuración integral del negocio, subida y ajuste de dimensiones de logotipo comercial con previsualización dual, cambio seguro de PIN con validación de 6 dígitos, detalles de licencia y candado de bloqueo de sesión.
    - Se creó el barrel de re-exportación `src/components/admin/tabs/index.ts`.
  - **Diseño Ergonómico y Tokens Semánticos Duales**:
    - Se aplicó estrictamente la guía `DESIGN_SYSTEM.md` en todos los componentes extraídos, garantizando compatibilidad total con tema claro y oscuro (sin `bg-[#181a24]` hardcodeado sin variante clara, utilizando tokens `bg-white dark:bg-[#181a24]`, `text-zinc-900 dark:text-white`, `border-zinc-200 dark:border-white/[0.08]` y Brand Amber `#f59e0b`).
  - **Reducción de Deuda Técnica y Cero Errores TypeScript**:
    - El archivo monolítico `src/app/admin/[slug]/page.tsx` se redujo en más de 2,500 líneas de código, conservando únicamente la orquestación de estado, el header superior de navegación y los diálogos modales.
    - Compilación estricta con TypeScript (`npx tsc --noEmit`) validada con 0 errores.

- [2026-09-29] Fase 1: Blindaje de Seguridad Integral y Sanidad de APIs (`src/lib/auth.ts`, `src/proxy.ts`, `src/lib/db/queries.ts`, `src/app/api/auth/`, `src/app/api/db/`, `src/app/api/screens/`):
  - **Eliminación de Endpoints Destructivos y Huérfanos**:
    - Se eliminó permanentemente `src/app/api/db/clean/route.ts` para erradicar el riesgo crítico de borrado no autorizado de la base de datos vía `TRUNCATE CASCADE`.
    - Se eliminó el endpoint huérfano e inseguro `src/app/api/screens/pair/route.ts` (sustituido completamente por `/api/screens/activate`).
  - **Protección Criptográfica de Endpoints DB Internos**:
    - Endpoints `/api/db/init` y `/api/db/migrate` ahora exigen validación obligatoria contra `DB_INTERNAL_SECRET` (vía header `x-db-secret` o query param `secret`).
    - En `/api/db/migrate` se eliminó la fuga de PINs y datos sensibles (`SELECT id, slug, admin_pin...`), reportando únicamente conteos numéricos anónimos.
  - **Cierre Total de Fuga de PINs de Administrador**:
    - Se eliminó `admin_pin as "adminPin"` de la constante `TENANT_SELECT_COLS` en `src/lib/db/queries.ts`. Las consultas públicas de tenants consumidas por `/tv/[slug]` y `/m/[slug]` ya no exponen el PIN del dueño.
    - La interfaz `Tenant` en `src/lib/types.ts` ahora marca `adminPin?: string` como opcional y protegido.
    - Se actualizó `send-welcome` para obtener el PIN de forma aislada en backend para el correo inicial.
  - **Autenticación con Firmas Criptográficas HMAC-SHA256**:
    - Se creó el módulo `src/lib/auth.ts` con funciones de firma y verificación de tokens basadas en HMAC-SHA256 con protección contra ataques de temporización (`crypto.timingSafeEqual`).
    - Se sustituyeron las cookies estáticas inseguras (`'ok'`) en `/api/auth/superadmin`, `/api/auth/admin`, `src/proxy.ts` y `/api/screens/[id]/unpair` por tokens firmados con caducidad.
  - **Corrección de Límite en Fusión de Pantallas (Videowalls)**:
    - En `src/app/api/screens/fusion/route.ts`, se amplió la validación permitiendo grupos de 2 a 4 pantallas, habilitando oficialmente la fusión cuádruple (`quad_left`, etc.).
  - **Depuración de UI**:
    - Se eliminaron las sugerencias obsoletas en mensajes de error que invitaban a visitar `/api/db/init` en `src/app/tv/[slug]/page.tsx` y `src/app/admin/[slug]/page.tsx`.
    - Se tipó de forma resiliente el layout raíz `src/app/layout.tsx` sin dependencia frágil de tipos autogenerados.
    - Compilación con TypeScript (`npx tsc --noEmit`) en 0 errores.

- [2026-09-25] Modo Híbrido en Smart TV (`/tv/[slug]`): Dock Inferior Unificado, HUD Flotante, Modo Cine y Controles de Visibilidad Granular:
  - **Eliminación del 'Chrome Sandwich' y Ruido Cognitivo**: Se eliminó la cabecera fija superior de 85px y todos los textos ruidosos e invasivos (*"Menú en vivo"*, *"Video mostrador"*, *"Precios actualizados al instante"*, *"Servicio Abierto"*), liberando el 100% de la altura vertical de la pantalla para el contenido comercial.
  - **Plantilla "Reproductor & Live" (Edge-to-Edge 100%)**:
    - El video (archivo subido directo o enlace de YouTube/transmisión web compatible) se reproduce al 100% de la pantalla sin márgenes ni cabeceras.
    - **Floating HUD (Cápsulas de cristal traslúcidas)**:
      - Esquina superior izquierda: Cápsula flotante con el Logo y Nombre del negocio (`bg-black/50 backdrop-blur-md border-white/10`).
      - Esquina superior derecha: Cápsula con el Reloj en vivo en tipografía monoespaciada amber.
      - Esquina inferior derecha: Badge flotante con código QR compacto y texto de invitación (*"Menú Celular / Escanea aquí"*).
      - Base inferior: Cintillo ticker dinámico estilizado sobre fondo translúcido oscuro si está habilitado.
  - **Plantillas de Menú / Catálogo / Super / Banners / Cadena (Dock Inferior Unificado `h-14`)**:
    - Sin cabecera superior. Todo el lienzo vertical lo ocupan los productos y categorías.
    - Base con barra inferior unificada minimalista (`h-14 bg-zinc-950/95 backdrop-blur-md border-t border-zinc-800/80 px-6`):
      - *Izquierda*: Logo del negocio, nombre comercial y nombre de la pantalla.
      - *Centro*: Cintillo ticker dinámico integrado en un pill suave.
      - *Derecha*: Reloj digital en vivo + miniatura de código QR para menú móvil.
  - **Modo Cine & Control Granular de Visibilidad**:
    - Estado de visibilidad `uiPrefs` (`hideAll`, `showBrand`, `showClock`, `showQr`, `showTicker`) persistido automáticamente en `localStorage` (`ptv_tv_prefs_[slug]`) para mantenerse tras reiniciar la Smart TV.
    - Soporte para parámetros en URL (`?hideAll=true`, `?hideClock=true`, `?hideBrand=true`, `?hideQr=true`, `?hideTicker=true`).
    - **Atajos de teclado en TV o control remoto**:
      - `H`: **Modo Cine** (Oculta absolutamente todo dejando solo el contenido en pantalla).
      - `B`: Alternar visibilidad de la **Marca** (Logo/Nombre).
      - `C`: Alternar visibilidad del **Reloj**.
      - `Q`: Alternar visibilidad del **Código QR**.
      - `T`: Alternar visibilidad del **Cintillo Ticker**.
      - `F`: Pantalla completa (**Fullscreen**).
    - **Toolbar Flotante de Acciones Rápidas**: Se despliega automáticamente al mover el ratón o tocar la pantalla y se oculta tras 3.5 segundos de inactividad, con botones interactivos para alternar cada elemento visual.

- [2026-09-25] Carga de Medios Simplificada (Archivos Locales), Límite de Video a 1 Minuto y Cero Rotación en Reproductor:
  - **Eliminación de input URL para subida de archivos**: Se eliminó la pestaña de URL para subida de fotos y videos en el componente `MediaUpload`. Toda imagen o video comercial ahora se carga directamente desde los archivos locales del dispositivo y se almacena en Cloudinary CDN.
  - **Excepción exclusiva para "Reproductor"**: La opción de ingresar una URL se mantiene de forma estricta y exclusiva para la plantilla "Reproductor", permitiendo enlaces de YouTube o transmisiones web en vivo compatibles.
  - **Límite de video a 1 minuto**: Se estableció la especificación de video promocional de máximo 1 minuto para reproducción continua en bucle.
  - **Desactivación de rotación en "Reproductor"**: Al ser un video continuo o señal en vivo, se desactivó el intervalo de rotación/carrusel en esta plantilla tanto en la interfaz de administración como en el motor de la TV.

- [2026-09-25] Botón de Pegar Código en Pantalla de Emparejamiento y Homologación de Enlaces de TV:
  - En `PairingScreen` de la Smart TV (`/tv/[slug]`), se integró el botón interactivo de pegado rápido desde el portapapeles (`navigator.clipboard.readText()`) con feedback visual (icono de check y mensaje de éxito), facilitando el emparejamiento con el código de 6 caracteres copiado desde el panel.
  - Se homologaron todos los enlaces de "Abrir TV" en el panel admin para dirigir a `/tv/${slug}` limpio. Se eliminó el parámetro `?screenId=...` que saltaba la pantalla de emparejamiento, restringiendo el bypass únicamente a los iframes de previsualización interna (`preview=true`).

- [2026-09-25] Requisito Obligatorio de Categoría Previa antes de Crear Productos:
  - **Bloqueo en Frontend**: Si el negocio no cuenta con categorías (`categories.length === 0`), cualquier intento de pulsar "+ Nuevo Producto" es interceptado con un aviso informativo y redirige automáticamente al modal de creación de categoría. En el modal de producto, el botón de guardado se deshabilita si no hay categorías disponibles.
  - **Validación en Backend**: Endpoints `POST /api/products` y `PATCH /api/products/[id]` validan obligatoriamente que `categoryId` exista y pertenezca al `tenantId`, retornando error HTTP 400 descriptivo en caso contrario.

- [2026-09-25] Endpoint de Purga Segura de Base de Datos (`/api/db/clean`):
  - Creación del endpoint `POST /api/db/clean` con truncado en cascada (`TRUNCATE ... CASCADE`) de eventos QR, popups móviles, banners, productos, categorías, pantallas y tenants, garantizando que el entorno quede 100% limpio y listo para clientes reales sin residuos de pruebas.
  - **Base de datos 100% limpia**: Se ejecutó la purga en cascada de todos los negocios, pantallas, productos, banners y eventos QR falsos (quedando en 0 registros en PostgreSQL).
  - **Vaciado de `seed.sql`**: Se eliminaron todas las inserciones de prueba (`tacos-el-guero`, `burger-lab`, imágenes precargadas de Unsplash, métricas simuladas de escaneos y productos demo) para que ninguna inicialización futura vuelva a inyectar datos ficticios.
  - **Eliminación de botones de restauración demo**: Se retiraron los accesos a "Restaurar Demo" en el panel de SuperAdmin y en la landing page para garantizar que el sistema opere exclusivamente con cuentas y datos reales.
  - **Corrección de edición de PIN**: En el formulario de registro y creación de negocio se corrigió el `useEffect` para que el PIN pueda borrarse totalmente y el usuario teclee libremente su propio PIN sin que el sistema lo sobreescriba.

- [2026-09-25] Responsive Multipantalla (Móvil, Tablet y PC) y Gestión Completa de Suscripciones en SuperAdmin (`src/app/superadmin/page.tsx`, `src/lib/types.ts`, `src/lib/license.ts`, `src/lib/db/queries.ts`, `src/app/api/tenants/[id]/route.ts`, `src/app/tv/[slug]/page.tsx`):
  - **Diseño Adaptable Total**:
    - **Header responsivo**: En móvil presenta botones compactos con acceso inmediato al botón "+ Nuevo" y toggle de tema; en tablet y desktop despliega la botonera completa con restauración demo y estado de BD.
    - **Barra de filtros de estado**: Desplazamiento horizontal fluido sin saltos de línea molestos en smartphones (`overflow-x-auto min-w-max`) y ajuste adaptable en tablets/PC.
    - **Tarjetas de clientes y accesos directos**: En móvil los accesos a TV, Admin y Menú QR se organizan en un grid de 3 columnas de fácil toque táctil; en pantallas grandes se alinean horizontalmente a la derecha.
    - **Paneles de gestión y métricas**: Cuadrícula dinámica que conmuta de 1 columna (móvil) a 2 o 3 columnas (tablet/desktop) para fechas, escaneos QR, límites de contenido y cupos de banners.
    - **Modales adaptados (Bottom Sheet en móvil / Centrados en desktop)**: En pantallas pequeñas se abren anclados a la parte inferior con bordes redondeados superiores y scroll vertical interno, evitando que el teclado virtual tape los botones.
  - **Gestión Avanzada de Suscripciones**:
    - Acciones directas por negocio: **Reactivar / Renovar (+365 días)**, **Pausar Suscripción** (para negocios que piden un tiempo, conservando sus datos y mostrando pantalla azul en la Smart TV) y **Eliminar Negocio** (para clientes inactivos tras 3 meses, con confirmación de doble paso: checkbox explícito de advertencia + escribir el nombre exacto del negocio).
    - Endpoint API `DELETE /api/tenants/[id]` con borrado en cascada de eventos QR, popups, banners, productos, categorías y pantallas.

- [2026-09-24] Sistema de Diseño Unificado, Subagente Especializado en UX y Asistente Guiado de TV (`DESIGN_SYSTEM.md`, `src/components/admin/TvSetupWizard.tsx`, `src/app/admin/[slug]/page.tsx`):
  - **Subagente `ux_design_system_agent` registrado**: Agente especializado para auditar interfaces, erradicar sobrecarga de texto/ruido cognitivo, garantizar consistencia dual estricta (Claro y Oscuro sin parches negros) y diseñar flujos interactivos paso a paso.
  - **Publicación de `DESIGN_SYSTEM.md`**: Manual oficial de principios de producto, tokens semánticos de color dual, reglas de contraste WCAG AA, componentes unificados y eliminación de degradados oscuros hardcodeados.
  - **Nuevo Asistente Paso a Paso (`TvSetupWizard`)**: Flujo interactivo guiado en 3 pasos para configurar y transmitir en cualquier Smart TV sin fricción (Paso 1: Código de vinculación y guía rápida -> Paso 2: Elección visual de plantilla entre Menú, Banners, Cadena o PIP -> Paso 3: Activación de QR flotante y cintillo Ticker).
  - **Corrección visual de modo Claro/Oscuro en pantallas**: Se sustituyeron los fondos oscuros fijos (`bg-[#181a24]`, `bg-black/40`, `border-white/[0.08]`) por tokens duales semánticos (`bg-white dark:bg-zinc-900`, `border-slate-200 dark:border-zinc-800`), logrando una visualización nítida y limpia en ambos temas.
  - **Depuración de enlaces redundantes de TV**: Se eliminaron botones duplicados de "Abrir TV" que competían entre sí en la barra de acciones contextuales de desktop y en la cabecera de la pestaña Screens de móvil, centralizando el acceso principal en el header fijo y el sidebar.

- [2026-09-24] Modelo de Negocio Unificado y Venta de Paquetes de Banners (`src/app/superadmin/page.tsx`, `src/app/admin/[slug]/page.tsx`, `src/lib/license.ts`):
  - **Eliminación del concepto "modo premium"**: Al pagar la suscripción anual ($1,500 MXN) se desbloquea el 100% de la plataforma (Videowalls, Plantilla Cadena con video en bucle, Reproductor PIP, Menú QR, Ticker y Dayparting). Se removieron los candados y alertas de "Módulo Franquicia".
  - **Reglas oficiales de contenido**: 1 video permitido (máx. 1 minuto en bucle o YouTube) e imágenes de platillos ilimitadas vía Cloudinary CDN.
  - **Sistema de liberación de cupos de banners**:
    - Precios oficiales: 1 Banner individual ($105), Paquete de 5 ($457) y Paquete de 10 ($899).
    - En `/superadmin`: Tarjetas rediseñadas con botones de liberación rápida de cada paquete (+1, +5, +10) con confirmación detallada y botón para ajuste de cupo manual.
    - En `/admin/[slug]`: Pestaña de Banners con panel informativo de paquetes oficiales y botón directo de WhatsApp para solicitar ampliación al SuperAdmin con mensaje pre-rellenado.

- [2026-09-24] Almacenamiento Permanente en Cloudinary y Unificación de Imágenes sin Recorte (`src/lib/cloudinary.ts`, `src/app/api/upload/route.ts`, `src/app/tv/[slug]/page.tsx`, `src/app/admin/[slug]/page.tsx`, `src/app/m/[slug]/page.tsx`, `src/components/MediaUpload.tsx`, `.env.example`):
  - **Diagnóstico y solución de memoria/disco VPS**: Los uploads de usuarios se guardaban localmente en `public/uploads` dentro del contenedor Docker efímero, lo cual causaba pérdida de archivos en cada redeploy y riesgo de saturación del disco de la VPS. Se implementó la integración oficial con Cloudinary (`src/lib/cloudinary.ts`) con subida directa en buffer, conversión automática a WebP optimizado (ahorro del 30-70% en peso), limitación a 1920px máx y entrega vía CDN global segura. Incluye fallback local automático para entorno de desarrollo.
  - **Unificación visual de imágenes**: Se sustituyó el recorte agresivo de `object-cover` por `object-contain` con contenedores centrados y fondo elegante oscuro en todas las plantillas de TV (Super catálogo, Fusión complementaria, Cadena dividida y Category Split), en el preview del panel admin y en el modal de detalle del menú móvil del cliente (`/m/[slug]`). Las fotos de platillos y productos ahora se aprecian 100% completas sin recortar bordes independientemente de su relación de aspecto original (1:1, 4:3, 16:9, etc.).

- [2026-09-24] Sistema Completo de Videowall / Multipantalla (`src/lib/types.ts`, `src/lib/db/queries.ts`, `src/app/admin/[slug]/page.tsx`, `src/app/tv/[slug]/page.tsx`):
  - Añadidos roles `quad_left`, `quad_center_left`, `quad_center_right`, `quad_right` en `FusionRole` para grupos de 4 pantallas.
  - Ampliada función `fuseScreens` en queries.ts para asignar automáticamente roles a grupos de 2, 3 y 4 TVs.
  - **Nuevo modo `category_split`** implementado en la TV: cada pantalla fusionada muestra una categoría diferente del catálogo con cabecera de color único (azul/rojo/verde/morado), grid de productos con imágenes y precios sobre fondo degradado, paginación automática y soporte de asignación manual de categoría vía `assignedCategoryId`. Inspirado en el sistema de pantallas de Starbucks y McDonald's.
  - Modal de fusión completamente rediseñado: ilustraciones SVG inline para visualizar cada modo, numeración de orden de selección de pantallas (de izquierda a derecha), indicadores de estado online/offline, preview visual del muro de pantallas antes de fusionar, y soporte de 2–4 pantallas (límite actualizado de 3 a 4).
  - Tarjeta de fusión activa en admin actualizada: muestra el modo correcto para los 3 tipos (`category_split`, `complementary`, `panoramic`), roles de sección numerados (Sección 1–4), y grid dinámico de 2/3/4 columnas.
  - Simulador de videowall actualizado: grid de 4 columnas para grupos de 4 pantallas, iframe con `screenId` correcto para previsualización real de contenido.
  - Badge del header de TV actualizado con etiquetas para los 4 nuevos roles quad.

- [2026-09-23] Optimización Visual de Smart TV & QR Flotante (`src/app/tv/[slug]/page.tsx`):
  - Se eliminó la barra completa inferior que mostraba el texto de licencia (`Pantalla autorizada para... Licencia #LCN-...`), limpiando la pantalla de datos innecesarios para el comensal/cliente.
  - Cuando el código QR está habilitado (`screen.qrEnabled`), se muestra como una tarjeta flotante estilizada en la esquina inferior derecha con desenfoque de fondo (`backdrop-blur-md`), tamaño óptimo para escaneo con cámara (76x76px) y texto llamativo sin obstruir el contenido principal.
  - Se eliminó el bloque selector superior de pantallas (`[Pantalla 1] [Pantalla 2] [Pantalla 3]`), convirtiendo la TV en una pantalla de transmisión limpia.
  - Fijación estricta de pantalla individual: cada Smart TV física queda amarrada al `screenId` asignado y no conmuta de pantalla, comportándose de forma individual salvo cuando pertenezca a un grupo de pantallas fusionadas (`fusionGroupId`).
- [2026-09-23] Retiro de Imágenes Precargadas y Presets en todo el Sistema (`src/components/MediaUpload.tsx`, `src/app/admin/[slug]/page.tsx`, `src/app/api/tenants/route.ts`):
  - Se eliminó la constante `IMAGE_PRESETS` y los selectores rápidos de imágenes de demostración en `MediaUpload`.
  - Se limpió el valor inicial de `imageUrl` al crear productos (ahora inicia vacío en `''`).
  - Se removieron los fallbacks automáticos hacia Unsplash en `MediaUpload` (`onError` oculta el elemento sin forzar una imagen externa).
  - El usuario tiene control total para subir sus propias fotos desde su dispositivo o ingresar URLs directas de sus productos.
- [2026-09-23] Formulario de Auto-Registro de Prueba Gratuita en Landing (`src/components/RegisterTrialModal.tsx`, `src/app/page.tsx`, `src/app/api/tenants/route.ts`):
  - Implementado modal de registro directo sin tarjeta de crédito para clientes potenciales desde la landing page (`/`). Los botones del navbar, hero, pricing y CTA final abren el modal interactivo.
  - Generación de slug en tiempo real al escribir el nombre comercial, correo del propietario, WhatsApp/teléfono y PIN aleatorio editable de 6 dígitos.
  - Creación de cuenta 100% desde cero sin datos ni productos demo (`withDemoData: false`), con 3 pantallas asignadas y pop-up desactivado para que el usuario construya su catálogo con el onboarding.
  - Envío automático de correo de bienvenida con credenciales vía Resend y pantalla inmediata de éxito con accesos al panel (`/admin/[slug]`), TV (`/tv/[slug]`) y menú QR (`/m/[slug]`).
- [2026-09-25] Módulo de Configuración & Logotipo Oficial en Panel Admin (`src/app/admin/[slug]/page.tsx`):
  - Nueva pestaña "Configuración & Cuenta" junto a "Métricas", con acceso responsivo en desktop (Sidebar) y móvil (barra inferior de 6 accesos).
  - Nombre del Negocio Protegido: campo de solo lectura con candado de seguridad, banner explicativo de protección de licencias y botón directo de correo (`mailto:`) con plantilla pre-llenada para solicitudes de Rebranding oficial o corrección ortográfica (no válido para cesión o traspaso).
  - Gestor de Logotipo Oficial: zona drag-and-drop y selector de archivos PNG/WebP/SVG o URL directa, con recordatorio explícito de requisitos obligatorios (formato cuadrado 1:1, PNG con fondo transparente, nitidez $\ge 512$px), detector de dimensiones en vivo (con etiqueta `1:1 ✓`), previsualizador dual interactivo (Fondo TV vs Fondo Claro), y botones de guardado/eliminación.
  - Proyección del Logotipo: se sincroniza en tiempo real en la base de datos (`logo_url`) y se refleja en el sidebar y cabecera del panel admin, en la barra superior de Smart TVs (`object-contain`) y en la portada del Catálogo QR móvil.
  - Gestión de PIN de Administrador (mostrar/ocultar y cambio de 6 dígitos numéricos) y consulta de suscripción con capacidad autorizada en tiempo real.
- [2026-09-25] Eliminación Total de Notificaciones Nativas del Navegador (`alert`, `confirm`, `prompt`) y Adaptabilidad Multi-Dispositivo:
  - Eliminados todos los diálogos nativos del navegador (`alert()`, `confirm()`, `prompt()`) en toda la aplicación (`src/app/superadmin/page.tsx` y `src/app/admin/[slug]/page.tsx`).
  - Implementado sistema de notificación Toast flotante adaptativo y responsivo (móvil, tablet, PC) con modo oscuro/claro, auto-cierre, botón de descarte y diseño armonizado con ConvierTV Design System.
  - Reemplazado `confirm()` en liberación de paquetes de banners por modal [`ConfirmDialog.tsx`](file:///C:/Users/RECEPCION/Documents/EP/PantallaTV/src/components/admin/ConfirmDialog.tsx) con desglose de cupo actual y nuevo.
  - Reemplazado `prompt()` en ajuste de cupo por modal dedicado con input numérico validado, selector táctil y mensajes de error en tiempo real.
- [2026-09-23] Suite de Mejoras UX/UI en Panel Admin (`src/app/admin/[slug]/page.tsx` y `src/components/admin/`):
  - Reemplazo de `alert()` y `confirm()` nativos del navegador por el nuevo componente modal reutilizable [`ConfirmDialog.tsx`](file:///C:/Users/RECEPCION/Documents/EP/PantallaTV/src/components/admin/ConfirmDialog.tsx) con soporte para variantes de advertencia, peligro e información.
  - Implementación de [`ToggleSwitch.tsx`](file:///C:/Users/RECEPCION/Documents/EP/PantallaTV/src/components/admin/ToggleSwitch.tsx) animado para controles booleanos (código QR en TV, marquesina/ticker, pop-up de bienvenida y turnos de todo el día).
  - Integración de Drag-and-Drop táctil y con cursor mediante `@dnd-kit` con [`SortableItem.tsx`](file:///C:/Users/RECEPCION/Documents/EP/PantallaTV/src/components/admin/SortableItem.tsx) en productos, categorías y banners, eliminando las flechas estáticas ▲▼.
  - Unificación de Horarios y Turnos (Dayparting) como acordeón colapsable dentro de la pestaña Productos & Catálogo, eliminando la pestaña redundante de la navegación.
  - Filtros avanzados colapsables con chips de acceso rápido y badge contador de filtros activos.
  - Modal de producto reorganizado a 2 columnas con previsualización fija de imagen (`MediaUpload`).
  - Loading state con spinner `Loader2` en cambio de plantillas y orientación de pantalla para evitar doble clic.
  - Reubicación de tarjeta promocional de TV adicional fuera del grid principal de pantallas activas.
  - Miniatura de código QR y botón "Bloquear Panel" integrados en el pie del sidebar en desktop.
- [2026-09-25] Requisito Obligatorio de Categoría Previa para Creación de Productos (`src/app/admin/[slug]/page.tsx`, `src/app/api/products/route.ts`, `src/app/api/products/[id]/route.ts`):
  - **Bloqueo a Nivel de Frontend**:
    - Si el negocio no cuenta con categorías creadas (`categories.length === 0`), al pulsar cualquier botón de "+ Nuevo Producto" (encabezado desktop, cabecera móvil o lista de catálogo), el sistema intercepta la acción, muestra una notificación explicativa (`"Primero debes crear al menos una categoría o departamento antes de agregar productos."`) y abre automáticamente el modal de creación de categoría.
    - En el modal de producto, si no hay categorías, el selector se sustituye por una alerta visual con botón directo para crear la primera categoría y el botón de envío se desactiva (`disabled`).
    - En la vista vacía del catálogo, se presenta una tarjeta guiada "Paso 1: Crea tu primera categoría" con botón de acción destacado.
  - **Validación Estricta en API Backend**:
    - En `POST /api/products`, se valida que `categoryId` esté presente y que pertenezca efectivamente a una categoría registrada del `tenantId`. Si no hay categorías o el campo está vacío, retorna un error HTTP 400 descriptivo.
    - En `PATCH /api/products/[id]`, se previene desasociar la categoría o asignar un valor en blanco.
- [2026-09-25] Unificación del Enlace de Smart TV y Guardia de Vinculación (`src/app/admin/[slug]/page.tsx`, `src/app/tv/[slug]/page.tsx`):
  - **Homologación de Enlaces "Abrir en TV"**: Se corrigió el botón de acceso rápido dentro de la cabecera de "Control de Pantalla". Anteriormente incluía `?screenId=${screen.id}` en la URL, lo que saltaba indebidamente la pantalla de vinculación sin requerir el código de emparejamiento. Ahora apunta a la ruta estándar `/tv/${slug}` al igual que el botón superior del encabezado, garantizando que si el dispositivo o pestaña no está vinculado, solicite obligatoriamente el código de 6 caracteres.
  - **Protección de `screenId` en `src/app/tv/[slug]/page.tsx`**: Se restringió la omisión de la pantalla de vinculación (`PairingScreen`) exclusivamente a sesiones con `preview=true` (usado por los iframes internos del panel administrativo para vista previa a escala). En cualquier pestaña, navegador o Smart TV real, el flujo siempre exige la vinculación previa por código o persistencia en `localStorage`.
  - **Eliminación de Tarjeta Duplicada**: Se depuró un bloque duplicado de vista previa en vivo en la pestaña de Smart TVs.
- [2026-09-25] Rediseño UX/UI Móvil y Arquitectura de Información del Panel Admin (`src/app/admin/[slug]/page.tsx`, `DESIGN_SYSTEM.md`):
  - **Auditoría e Implementación con Subagente UX/UI**: Se resolvió la sobrecarga cognitiva en la pestaña de pantallas ("TVs") mediante la aplicación de las leyes de Miller y Hick, reorganizando la interfaz para uso intensivo en smartphones sin sacrificar ergonomía en tablet ni PC.
  - **Navegación Simplificada de 5 Módulos Principales**:
    - Se compactaron los módulos a 5 destinos claros: `Catálogo` (Productos & Departamentos), `Smart TVs` (Pantallas), `Marketing` (Banners publicitarios y Pop-up / Menú QR unificados), `Métricas` (Analítica de escaneos y KPIs) y `Configuración` (Identidad y suscripción).
    - La barra de navegación inferior móvil (`lg:hidden`) ahora muestra 5 botones perfectamente proporcionados y sin desbordes.
  - **Device Pill Bar (Barra de Dispositivos Compacta)**:
    - Se eliminaron las 3 gigantescas tarjetas verticales apiladas de pantallas de TV que forzaban scroll excesivo.
    - Se sustituyeron por una barra horizontal ergonómica (`Device Pill Bar`) con desplazamiento táctil fluido (`overflow-x-auto min-w-max`), badges de estado en vivo (En Línea / Pendiente), orientación (16:9 / 9:16) y botón rápido para agregar pantallas.
  - **Progressive Disclosure para la Smart TV Seleccionada**:
    - Los controles de la pantalla activa se segmentaron en 2 sub-pestañas:
      1. `[ 🎨 Contenido a Proyectar ]`: Enfocada en la operación diaria del negocio (selector estilizado de 4 plantillas compactas, departamento/promociones asignadas, cintillo Ticker, selector de video directo y código QR flotante).
      2. `[ ⚙️ Dispositivo & Red ]`: Enfocada en soporte y hardware (código de emparejamiento con copiado en 1 clic, botón de abrir en navegador, toggle de orientación horizontal/vertical, renombrado y desvinculación segura).
  - **Integridad Técnica**: Se mantuvieron intactos el 100% de los handlers, llamadas a API, estados de React y procesos en segundo plano. Cero errores de TypeScript (`npx tsc --noEmit`).
- [2026-09-25] Botón para Pegar Código de Emparejamiento en `src/app/tv/[slug]/page.tsx`: Se añadió la función y el botón interactivo de pegado rápido desde el portapapeles (`navigator.clipboard.readText()`) en la pantalla de vinculación de Smart TV (`PairingScreen`). Ahora el usuario, tras copiar el código con 1 clic en el panel de administración, puede hacer clic en el botón de pegar (icono en el campo de texto y botón con texto aclaratorio) para rellenar automáticamente el código sin tener que teclearlo manualmente.
- [2026-09-29] UX Feedback & Indicadores Visuales de Progreso en Panel Admin (`src/app/admin/[slug]/page.tsx`):
  1. **Barra Superior de Progreso (Top Loading Bar)**: Implementada una barra fija de 1px a lo largo de toda la parte superior (`fixed top-0 left-0 right-0 h-1 z-[100] bg-amber-500 shadow-[0_0_12px_#f59e0b] animate-pulse pointer-events-none`) activada de forma síncrona en operaciones asíncronas (`globalLoading`, `isSavingCategory`, `isSavingProduct`, `isSavingSchedule`, `updatingScreen`).
  2. **Estados de Carga en Botones de Guardado**: En `ProductModal`, `CategoryModal` y `ScheduleModal` los botones de envío muestran retroalimentación inmediata al hacer clic: estado deshabilitado (`disabled`), icono de spinner `<Loader2 className="animate-spin" />` y texto "Guardando...".
  3. **Cierre Inmediato de Modales y Elevación de Toast**: Se corrigió el congelamiento de modales. Al recibir `res.ok`, el modal se cierra instantáneamente (`setModalOpen(false)`), se dispara la notificación toast y la recarga de datos (`loadData()`) continúa en segundo plano con control de errores en bloque `try/catch/finally`. El toast de feedback fue elevado a `z-[100]` con duración extendida de 4 segundos para garantizar visibilidad total sobre cualquier backdrop.
- [2026-09-25] Ajuste en Plantilla "Reproductor & Live" y Desactivación de Rotación: En `src/app/admin/[slug]/page.tsx` se adaptó la configuración de la pantalla para ocultar el selector de tiempo de rotación cuando la plantilla activa es "Reproductor", mostrando un aviso indicando que la rotación no aplica debido a que reproduce de forma continua un video (hasta 1 min en bucle) o enlace web. En `src/app/tv/[slug]/page.tsx` se eliminaron los ciclos de Picture-in-Picture (PiP) e interrupciones de rotación de productos, permitiendo que la plantilla "Reproductor" reproduzca a pantalla completa tanto videos subidos directamente desde el dispositivo como transmisiones de YouTube / enlaces web.
- [2026-09-22] Corrección de Error SQL en Vinculación de Pantallas en `src/app/api/screens/activate/route.ts` y `src/lib/db/queries.ts`: Solucionado el error `"Syntax error at or near 'FROM'"` al emparejar una Smart TV. La constante local `SCREEN_COLS` incluía la cláusula `FROM screens` al final y se concatenaba directamente tras `RETURNING`, generando un query inválido (`UPDATE screens ... RETURNING ... FROM screens`). Se exportó `SCREEN_SELECT_COLS` centralizado desde `src/lib/db/queries.ts` con todas las columnas estándar de pantalla (incluyendo fusión y categoría asignada) y se corrigió la consulta `UPDATE screens ... RETURNING` y `SELECT ... JOIN tenants`.
- [2026-09-22] Ocultación Automática y Persistente del Onboarding en `src/app/admin/[slug]/page.tsx`: Corregido el bloque de progreso de "Primeros pasos". Si el usuario ya completó las 3 tareas básicas (categoría creada, producto creado y pantalla emparejada), el bloque no se renderiza (`allDone === true` retorna `null`) y se persiste de forma permanente en `localStorage` (`onboarding-completed-${tenantId}`) para que no vuelva a aparecer en futuras sesiones. Igualmente, si el usuario descarta manualmente el bloque con la "X", se guarda en `localStorage` además de `sessionStorage`.
- [2026-09-22] Corrección de Suspensión de Promesas No Cacheadas en Turbopack (Next.js 16.3.4):
  - Solucionado el error de consola de Turbopack *"A component was suspended by an uncached promise. Creating promises inside a Client Component or hook is not yet supported, except via a Suspense-compatible library or framework."*
  - Se sustituyó la resolución asíncrona de `params` (`async component`, `params.then` y `use(params)`) por el hook oficial síncrono `useParams<{ slug: string }>()` de `next/navigation` en todas las rutas cliente dinámicas: `src/app/admin/[slug]/page.tsx`, `src/app/tv/[slug]/page.tsx` y `src/app/m/[slug]/page.tsx`.
- [2026-09-22] Corrección UX Mobile & Unificación de Cabeceras en `src/app/admin/[slug]/page.tsx` y `next.config.ts`:
  1. **Rediseño Responsivo de Tarjetas de Producto**: Se resolvió el amontonamiento horizontal en pantallas móviles (pantallas < 640px) pasando de una sola fila apretada con 4 botones y texto truncado a un diseño estructurado de 2 niveles: fila superior con reordenamiento, fotografía con borde y ratio fijo, título a 2 líneas (`line-clamp-2`, eliminando el corte a 2 letras), badges de canal y categoría, precio grande y descripción legible; y una barra inferior de acciones táctiles amplias con botones tipo píldora (`[📺 En TV]` vs `[📱 Solo QR]`, `[✓ Disponible]` vs `[✕ Agotado]`, y botones de edición y eliminación).
  2. **Eliminación de Cabeceras Duplicadas en Desktop**: Se eliminaron las barras de título y botones redundantes apilados en las pestañas (`screens`, `products`, `categories`, `banners`, `mobile`, `stats`). Ahora la barra superior sticky (`hidden lg:flex`) funge como fuente única de verdad en desktop con todas las acciones contextuales, mientras que las cabeceras internas se activan exclusivamente en vistas móviles (`lg:hidden`).
  3. **Desactivación del Indicador Turbopack**: Se configuró `devIndicators: false` en `next.config.ts` para evitar que el indicador circular flotante de Next.js tape u obstruya las pestañas de navegación inferior en dispositivos móviles.
  4. **Margen de Desplazamiento Inferior**: Se añadió `pb-28 lg:pb-8` al contenedor `<main>` para garantizar que ningún elemento quede oculto detrás de la barra de navegación móvil fija.
- [2026-09-22] Separación Omnicanal de Productos (Pantalla TV vs Catálogo QR Extenso) en `src/app/admin/[slug]/page.tsx` y `src/app/tv/[slug]/page.tsx`: Implementada la capacidad de discriminar productos que se proyectan en pantalla vs los que se consultan en el catálogo digital móvil. En la configuración de cada pantalla TV se añadió un selector de fuente con 3 modalidades: "Solo Promociones en TV" (`__featured__`), "Todo el Catálogo" y "Por Departamento". En la TV (`src/app/tv/[slug]/page.tsx`) se corrigió el cálculo de paginación y filtrado (`screenProducts`) para que la TV solo cicle los productos asignados sin afectar el catálogo QR. En la administración de productos se añadieron badges de canal (`[📺 En TV]` vs `[📱 Solo QR]`), un botón de toggle rápido en 1 clic para añadir/retirar de la TV al vuelo sin abrir el modal, dos nuevos filtros (`📺 En Pantalla TV` y `📱 Solo Catálogo QR`) y tarjetas explicativas de canales en el modal de producto.
- [2026-09-22] Métricas & Visual Stats (Opción E) en `src/app/admin/[slug]/page.tsx`: Modernización total de la pestaña de analítica comercial. 4 KPI cards elevadas con acentos cromáticos individuales (Escaneos Totales, Escaneos Semanales con promedio diario calculado, Smart TVs activas con cuota en tiempo real y Artículos disponibles con conteo de categorías activas). Gráfica interactiva de barras CSS de los últimos 30 días con tooltips flotantes en tiempo real al pasar el cursor (fecha, escaneos exactos), resaltado lumínico del día actual ("Hoy") y detección de pico máximo de visitas. Gráfica horizontal de artículos y productos con mayor interés con ranking de medallas (#1 Oro, #2 Plata, #3 Bronce), tags de categoría y precios. Tarjeta de estado de suscripción y vigencia con cálculo dinámico de días restantes, PIN de licencia copiable con un clic y botón directo de renovación por WhatsApp.
- [2026-09-22] Banners Publicitarios Studio & Catálogo QR Móvil (Opción D) en `src/app/admin/[slug]/page.tsx`: Rediseño de Banners en formato estudio de 2 columnas con barra de progreso de cupo asignado (`banners.length / maxBanners`), selector visual de orientación (Horizontal 16:9 vs Vertical 9:16 Tótem) y tarjetas interactivas con índice ordinal, badges y toggle de activación. Rediseño del Catálogo QR Móvil con mockup interactivo de smartphone en vivo para el popup promocional, subida de fotografía con presets universales multi-rubro y Tarjeta de Código QR Oficial generada con `QRCodeSVG` (`qrcode.react`), botón de copiado de URL y enlace directo de prueba. Terminología 100% universal para todo giro comercial (retail, salud, tecnología, moda, alimentos).
- [2026-09-22] Gestión de Pantallas & Fusión Multi-TV (Opción C) en `src/app/admin/[slug]/page.tsx`: Renovación completa del módulo de Smart TVs. Grid responsivo de 4 columnas en desktop (`lg:grid-cols-4`) con diseño de bisel de TV, indicadores de estado en línea (ping verde vs esperando), orientación (16:9 vs 9:16), código de emparejamiento legible y badge de modo con iconos dedicados (`LayoutGrid`, `ImageIcon`, `Film`, `Play`). Selector interactivo de plantillas con 4 tarjetas visuales explicativas adaptadas a cualquier giro comercial (Catálogo Digital, Banners 1080p, Cadena Franquicia y Reproductor & Live). Toggle visual de orientación (Horizontal vs Tótem Vertical) con actualización en 1 clic. Guía de emparejamiento con código de 6 caracteres copiable y enlace directo para abrir/probar la TV en el navegador. Banner de fusión de videowalls y dípticos/trípticos modernizado con roles específicos ("Catálogo Principal", "Ofertas & QR"). Preview de TV en vivo a escala proporcional con recarga instantánea.
- [2026-09-22] Catálogo & Productos Multi-Giro (Opción B) en `src/app/admin/[slug]/page.tsx`: Adaptación completa para negocios de cualquier giro (farmacias, calzado, telefonía, abarrotes, ropa, supermercados, café y comida). Agregados 12 presets fotográficos multi-industria en `IMAGE_PRESETS` y chips rápidos de etiquetas comerciales en `BADGE_PRESETS` ('OFERTA', 'NUEVO', 'PROMO', '2x1', 'DESCUENTO', 'LIQUIDACIÓN', 'DESTACADO', 'MÁS VENDIDO'). Implementado filtro de estado dinámico (`Todos`, `Disponibles`, `Agotados`, `En Promoción`) con buscador inteligente extendido a badges. Reemplazada la terminología excluyente de gastronomía por conceptos universales de retail y comercio ("Productos & Catálogo", "Departamentos / Categorías", "Disponible en inventario / mostrador", "Catálogo QR"). Tarjetas de producto renovadas con insignia del departamento y tags de visualización ("TV", "PROMO"). Modales de creación/edición y borrado actualizados con chips de asignación rápida con un clic.
- [2026-09-22] Rediseño UX/UI del panel admin (`src/app/admin/[slug]/page.tsx` y `src/app/globals.css`): Implementado layout híbrido profesional responsivo con sidebar fija lateral en desktop (`lg:flex`), header contextual con acciones rápidas (`+ Nuevo Producto`, `+ Nueva Categoría`, `+ Nuevo Banner`, `Fusionar`, accesos directos a TV y Menú QR), contenedor ampliado de `max-w-2xl` a `max-w-7xl`, barra de navegación inferior optimizada para móviles (`lg:hidden`), grids responsivos para productos (2 columnas), turnos y categorías (3 columnas), banners publicitarios en formato estudio (2 columnas) y preview de smartphone en vivo para el popup emergente de comensales. Toast de confirmación moderno no invasivo. Protegida inicialización de Resend en build de Next.js.
- [2026-09-21] Reemplazado `src/app/page.tsx` — de demo interna hardcodeada a landing pública de ConvierTV: hero, problema/solución, 6 features, casos de uso, compatibilidad de TVs, planes de precio ($0 prueba / $1,500 anual), CTA a WhatsApp Business y footer limpio sin enlace al superadmin. Server Component (sin `'use client'`).
- [2026-09-21] Ampliadas métricas en `src/app/admin/[slug]/page.tsx` — nueva pestaña Stats con 4 KPIs, gráfica de barras CSS de escaneos QR (últimos 30 días), gráfica horizontal de top 8 productos por visitas. Nuevos archivos: `src/lib/db/migration_qr_events.sql`, `scripts/run_qr_events_migration.js`, `src/lib/db/queries.ts` (+2 funciones), `src/app/api/qr-scan/[tenantId]/route.ts` (actualizado), `src/app/api/qr-scan/[tenantId]/history/route.ts` (nuevo).
- [2026-09-21] Onboarding guiado en `src/app/admin/[slug]/page.tsx` — banner con 3 pasos (categoría → producto → emparejar TV), barra de progreso, botones de acción directos en cada paso, se descarta por sesión vía `sessionStorage`. Solo se muestra si no hay productos o no hay pantallas emparejadas.
- [2026-09-21] Correo de bienvenida con Resend en `src/app/superadmin/page.tsx` — reemplazado `alert()` por llamada a `/api/tenants/send-welcome` (nuevo) + modal de éxito con PIN copiable y estado de envío del correo. Email HTML oscuro con credenciales, código de emparejamiento y URL del panel. Variables nuevas: `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `NEXT_PUBLIC_APP_URL` en `.env.local` y `.env.example`.
- [2026-09-21] Implementada guardia de expiración de licencias en `src/lib/license.ts` (nuevo), `src/app/tv/[slug]/page.tsx`, `src/app/admin/[slug]/page.tsx`, `src/proxy.ts`, `src/app/superadmin/page.tsx`, `src/app/api/tenants/route.ts` y `src/app/api/tenants/[id]/route.ts`. Si la licencia vence (prueba 14 días o anual 365 días), la TV muestra pantalla con QR para renovar por WhatsApp (auto-reactivación al renovar cada 30s), el panel admin entra en modo solo lectura con banner de alerta bloqueando modificaciones, y el superadmin muestra el estado vencido con botón directo de reactivación.
- [2026-09-21] Corregido fallo de activación y carga de pantallas: la tabla `screens` en la BD carecía de las columnas de fusión (`fusion_group_id`, `fusion_role`, `fusion_layout`, `assigned_category_id`), provocando que `GET /api/screens` y `POST /api/screens` fallaran con error 500 y dejaran la lista de pantallas en blanco. Se creó y ejecutó `src/lib/db/migration_screens_fusion.sql` (`scripts/run_screens_fusion_migration.js`) y se blindaron los manejadores de creación en `src/app/admin/[slug]/page.tsx` con manejo de errores y selección inmediata.

## 5. Intentos fallidos — no repetir

1. **Anti-patrón de 'Chrome Sandwich' en Smart TVs**:
   - *Error*: Mantener una cabecera fija de 85px en la parte superior con textos redundantes ("Menú en vivo", "Servicio Abierto", "Precios al instante") combinada con cintillo ticker en la base y tarjetas flotantes.
   - *Impacto*: A una distancia de visualización comercial (2 a 5 metros), esto recorta drásticamente el espacio vertical del video o productos y genera sobrecarga visual en el comensal.
   - *Solución*: Modo Híbrido inteligente. En "Reproductor": 100% de pantalla completa con cápsulas de cristal (HUD flotante) en las esquinas. En plantillas de Menú: cabecera superior eliminada y Dock Inferior Unificado de 56px (`h-14`) que consolida marca, ticker, reloj y QR.

2. **Enlaces directos a TV con omisión del emparejamiento**:
   - *Error*: Añadir `?screenId=...` en los botones de "Abrir TV" del panel administrativo.
   - *Impacto*: Salta indebidamente la pantalla de vinculación en un televisor real sin exigir el código de emparejamiento de 6 caracteres.
   - *Solución*: Todos los enlaces a TV deben apuntar estrictamente a `/tv/${slug}` limpio. El bypass de emparejamiento solo está autorizado para previsualizaciones internas en iframes del panel admin con `?preview=true`.

3. **Productos huérfanos sin categoría asignada**:
   - *Error*: Permitir la creación de productos cuando el negocio aún no tiene categorías creadas, o admitir `categoryId` nulo/vacío.
   - *Impacto*: Genera productos invisibles en las plantillas de TV y descompone la navegación por departamentos en el menú móvil QR.
   - *Solución*: Bloqueo estricto dual (UI frontend que intercepta y redirige al modal de categoría + validación 400 en API `POST /api/products`).

4. **Rotación de carrusel sobre la plantilla "Reproductor & Live"**:
   - *Error*: Aplicar intervalos de cambio de diapositivas (`carouselIntervalSeconds`) sobre videos en bucle continuo o directos de YouTube.
   - *Impacto*: Interrumpe el buffer del video, reinicia la reproducción de manera caótica y produce parpadeos negros en el navegador del televisor.
   - *Solución*: La plantilla Reproductor es para 1 solo video promocional continuo (hasta 1 min en bucle) o stream web. La rotación temporal queda estrictamente desactivada.

## 6. Siguientes pasos

1. **Configurar variables de entorno en producción**:
   - Verificar y cargar `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL` y `NEXT_PUBLIC_APP_URL` en el panel de Coolify / entorno VPS.
2. **Validación en hardware físico de Smart TVs**:
   - Probar en navegadores nativos de Smart TVs populares (Samsung Tizen, LG webOS, Android TV / Google TV, Fire OS) el comportamiento del Modo Cine, auto-ocultación del cursor/toolbar y fluidez del video de 1 minuto en bucle edge-to-edge.
3. **Optimización de rendimiento para catálogos extensos**:
   - Verificar la paginación y renderizado cuando un restaurante o tienda supera los 50-100 productos en rotación de TV y vistas multipantalla fusionadas (`category_split`).
4. **Verificación de emparejamiento de TV en tiempo real**:
   - Explorar WebSockets o Server-Sent Events (SSE) para que al autorizar una pantalla desde el móvil o panel admin, la Smart TV se empareje en menos de 1 segundo sin esperar el ciclo de polling de 30 segundos.
