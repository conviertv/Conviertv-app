# Guía del Sistema de Diseño y Experiencia de Usuario (ConvierTV Design System)
<!-- Versión 2.0 — Multi-giro · Azul Eléctrico + Neutrales Duales -->

Este documento establece las reglas obligatorias de interfaz, jerarquía visual, tokens de color y flujos de interacción para todas las superficies de ConvierTV (`/`, `/admin`, `/superadmin`, `/m`, `/tv`).

---

## 1. Filosofía de Producto: Simplicidad Multi-giro

1. **Cero Muros de Texto:** Máx. 1–2 líneas de microcopy orientativo. Terminología neutral y multi-giro (*artículos, catálogo, avisos, pantallas, secciones*) válida para comercios, restaurantes, clínicas, salones y escuelas.
2. **Flujos Guiados:** Onboarding directo (sin doble login al registrarse) y asistentes paso a paso para vincular pantallas y configurar videowalls de 2, 3 o 4 TVs.
3. **Jerarquía Limpia:** Máximo 3 niveles de anidación visual. Opciones avanzadas (Dayparting, Fusión) en paneles dedicados.

---

## 2. Paleta Semántica Dual (Modo Claro & Modo Oscuro)

Están **prohibidos los overrides globales con `!important`** y los colores fijos sin variante `dark:`.

| Elemento | Modo Claro | Modo Oscuro | Clases Tailwind |
|---|---|---|---|
| **Fondo de página** | `#f8fafc` | `#0f0f12` | `bg-slate-50 dark:bg-[#0f0f12]` |
| **Tarjeta principal** | `#ffffff` | `#161618` | `bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800` |
| **Pozo / Subtarjeta** | `#f1f5f9` | `#09090b` | `bg-slate-100/80 dark:bg-zinc-950/70 border border-slate-200/80 dark:border-zinc-800` |
| **Texto principal** | `#0f172a` | `#ffffff` | `text-slate-900 dark:text-white` |
| **Texto secundario** | `#475569` | `#a1a1aa` | `text-slate-600 dark:text-zinc-400` |
| **Texto tenue** | `#94a3b8` | `#71717a` | `text-slate-400 dark:text-zinc-500` |

### Colores de Marca y Estado
- **Marca / Acción Primaria (Azul Eléctrico):** `bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-lg shadow-blue-600/20` (`#174ef2` / `#2563eb`).
- **Activo / En Línea / Éxito (Esmeralda):** `text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/25`.
- **Advertencia / Prueba / Pausa (Ámbar — exclusivo alertas):** `text-amber-700 dark:text-amber-400 bg-amber-500/10 border-amber-500/25`.
- **Destructivo / Expirado (Rojo/Rosa):** `text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/25`.

### Smart TVs (`/tv/[slug]`)
Las pantallas conservan selector independiente **Claro / Oscuro** para regular el brillo según la iluminación ambiental del espacio, usando superficies neutras de alto contraste para que el contenido y la marca del cliente sean siempre los protagonistas.
