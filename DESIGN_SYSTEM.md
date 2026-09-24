# Guía del Sistema de Diseño y Experiencia de Usuario (ConvierTV Design System)
<!-- Versión 1.0 — 2026-09-24 -->

Este documento establece las reglas obligatorias de interfaz, jerarquía visual, tokens de color y flujos de interacción para todas las aplicaciones de ConvierTV (`/admin`, `/superadmin`, `/m`, `/tv`).

---

## 1. Filosofía de Producto: Simplicidad Radical

1. **Cero Muros de Texto**:
   - Una interfaz no es un manual de usuario. Si una función requiere 3 párrafos de explicación para entenderse, está mal diseñada.
   - Los textos deben ser concisos (máx. 1 a 2 líneas de microcopy orientativo).
   - Eliminar adjetivos redundantes ("increíble", "potente", "revolucionario", "franquicia exclusiva").

2. **Flujos Guiados (Wizards / Steppers)**:
   - Toda configuración de primer uso o proceso de más de 2 pasos debe ofrecerse como un asistente paso a paso:
     * **Paso 1: Identificación / Conexión**
     * **Paso 2: Personalización / Selección de Plantilla**
     * **Paso 3: Verificación / Transmisión en Vivo**

3. **Arquitectura de Información Limpia**:
   - Máximo **3 niveles de anidación visual**:
     - Nivel 0: Fondo de la pantalla.
     - Nivel 1: Tarjeta o contenedor principal.
     - Nivel 2: Elemento de lista, campo de formulario o pozo de datos.
   - Las opciones avanzadas (como Dayparting, PIP, Ticker) deben organizarse en acordeones colapsables o pestañas contextuales, nunca mostradas todas abiertas al mismo tiempo.

---

## 2. Paleta de Colores Dual (Modo Claro & Modo Oscuro)

Para garantizar que **nada se rompa al alternar entre Claro y Oscuro**, está **estrictamente prohibido usar colores oscuros o blancos fijos en contenedores** (`bg-[#181a24]`, `bg-zinc-950`, `border-white/[0.08]`, etc.).

### Tokens Semánticos Obligatorios:

| Elemento | Modo Claro | Modo Oscuro | Clases Tailwind recomendadas |
|---|---|---|---|
| **Fondo de página** | `#f8fafc` (Slate 50) | `#09090b` (Zinc 950) | `bg-slate-50 dark:bg-zinc-950` |
| **Tarjeta contenedora** | `#ffffff` (White) | `#181a24` / `#14161f` | `bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800` |
| **Pozo / Subtarjeta interna** | `#f1f5f9` (Slate 100) | `#0e1015` / `#12141c` | `bg-slate-100/80 dark:bg-zinc-950/70 border border-slate-200/60 dark:border-zinc-800/80` |
| **Borde estándar** | `#e2e8f0` (Slate 200) | `rgba(255,255,255,0.08)` | `border-slate-200 dark:border-zinc-800` |
| **Borde destacado** | `#cbd5e1` (Slate 300) | `rgba(255,255,255,0.16)` | `border-slate-300 dark:border-zinc-700` |
| **Texto principal** | `#0f172a` (Slate 900) | `#ffffff` (White) | `text-slate-900 dark:text-white` |
| **Texto secundario** | `#475569` (Slate 600) | `#a1a1aa` (Zinc 400) | `text-slate-600 dark:text-zinc-400` |
| **Texto tenue / muted** | `#94a3b8` (Slate 400) | `#71717a` (Zinc 500) | `text-slate-400 dark:text-zinc-500` |

### Colores de Acento y Marca:
* **Primario (Ámbar Brand)**: `bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black shadow-lg shadow-amber-500/20`.
* **Éxito (Esmeralda)**: `text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20`.
* **Alerta / Destructivo (Rojo/Rosa)**: `text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/20`.

---

## 3. Reglas para Degradados y Sombras

1. **Degradados**:
   - Nunca uses un degradado con `from-black` o `to-[#181a24]` en elementos comunes porque en modo claro lucen como parches negros.
   - En modo claro usa fondos sutiles: `bg-gradient-to-r from-amber-500/10 to-transparent dark:from-amber-500/15 dark:to-zinc-900`.
2. **Sombras**:
   - En Modo Claro: las sombras dan profundidad (`shadow-sm`, `shadow-md`, `shadow-xl`).
   - En Modo Oscuro: las sombras son casi invisibles; la profundidad se da con bordes sutiles (`border border-white/[0.08]`) y contrastes de superficie.

---

## 4. Estándar de Componentes

1. **Botones**:
   - Altura mínima táctil: `40px` a `44px` (`py-2.5 px-4`).
   - Radio de curvatura unificado: `rounded-2xl` para tarjetas y modales, `rounded-xl` para botones e inputs.
   - Efecto activo táctil: `active:scale-95 transition-all`.
2. **Campos de Formulario**:
   - `w-full bg-white dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 focus:outline-none focus:border-amber-500 transition`
3. **Modales**:
   - Overlay: `fixed inset-0 z-50 bg-black/50 dark:bg-black/80 backdrop-blur-md flex items-center justify-center p-4`
   - Contenedor modal: `bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-3xl p-6 shadow-2xl`

---

## 5. Auditoría Continua con `ux_design_system_agent`

Cualquier cambio a la interfaz debe pasar por estos 4 filtros:
1. **¿Se entiende sin leer más de 5 palabras?** (Filtro de claridad).
2. **¿Se ve impecable tanto en Modo Claro como en Modo Oscuro?** (Filtro de consistencia).
3. **¿El usuario nuevo sabe exactamente qué paso sigue?** (Filtro de flujo).
4. **¿Los controles están ubicados donde el usuario esperaría encontrarlos?** (Filtro de ergonomía).
