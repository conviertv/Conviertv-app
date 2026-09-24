# Blueprint — PantallaTV
<!-- Actualizado: 2026-09-24 12:32 -->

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

## 6. Siguientes pasos

1. **Configurar variables de entorno en producción** — cargar `RESEND_API_KEY`, `RESEND_FROM_EMAIL` y `NEXT_PUBLIC_APP_URL` en `.env.production` y en el panel de Coolify para activar el envío de correos.
2. **Ejecutar migraciones pendientes en producción** — correr `scripts/run_qr_events_migration.js` y `scripts/run_screens_fusion_migration.js` en el VPS.
3. **Personalización visual de marca en la TV** — permitir en `src/app/admin/[slug]/page.tsx` definir color de acento y logotipo para las plantillas de TV `super` y `banners`.
4. **Verificación de emparejamiento de TV en tiempo real** — optimizar en `src/app/tv/[slug]/page.tsx` la pantalla de emparejamiento con reintento automático y detección visual instantánea.
