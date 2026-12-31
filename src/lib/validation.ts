import { z } from 'zod';

const DISPLAY_MODES = ['super', 'banners', 'cadena', 'reproductor', 'menu'] as const;
const ORIENTATIONS = ['landscape', 'portrait'] as const;
const FUSION_LAYOUTS = ['panoramic', 'complementary', 'category_split'] as const;
const LICENSE_STATUSES = ['trial', 'active', 'expired', 'paused'] as const;

const optionalTrimmedString = (max: number) =>
  z.string().trim().max(max).nullable().optional();

const timeHHMM = z
  .string()
  .trim()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Formato de hora inválido (HH:MM)')
  .or(z.literal(''))
  .nullable()
  .optional();

// ─── Tenants ────────────────────────────────────────────────────────────────

export const createTenantSchema = z.object({
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9][a-z0-9-]{1,59}$/, 'Slug inválido (2-60 caracteres: minúsculas, números y guiones)'),
  businessName: z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres').max(120),
  ownerEmail: z.string().trim().email('Correo electrónico inválido').max(255),
  phone: optionalTrimmedString(40),
  logoUrl: optionalTrimmedString(1000),
  currency: z.string().trim().min(1).max(10).optional(),
  adminPin: z.string().regex(/^\d{6}$/, 'El PIN debe tener exactamente 6 dígitos').optional(),
  withDemoData: z.boolean().optional(),
  // Campos exclusivos de superadmin (ignorados si es registro público)
  licenseKey: z.string().trim().max(50).optional(),
  licenseStatus: z.enum(LICENSE_STATUSES).optional(),
  trialEndsAt: z.string().optional(),
  licenseExpiresAt: z.string().nullable().optional(),
  maxScreens: z.coerce.number().int().min(1).max(8).optional(),
  maxBanners: z.coerce.number().int().min(1).max(200).optional(),
});

export const updateTenantAdminSchema = z
  .object({
    businessName: z.string().trim().min(2).max(120).optional(),
    logoUrl: optionalTrimmedString(1000),
    phone: optionalTrimmedString(40),
    ownerEmail: z.string().trim().email().max(255).optional(),
    currency: z.string().trim().min(1).max(10).optional(),
    adminPin: z.string().regex(/^\d{6}$/, 'El PIN debe tener exactamente 6 dígitos').optional(),
  })
  .strict();

export const updateTenantSuperadminSchema = updateTenantAdminSchema
  .extend({
    slug: z.string().trim().toLowerCase().regex(/^[a-z0-9][a-z0-9-]{1,59}$/).optional(),
    licenseKey: z.string().trim().min(3).max(50).optional(),
    licenseStatus: z.enum(LICENSE_STATUSES).optional(),
    trialEndsAt: z.string().optional(),
    licenseExpiresAt: z.string().nullable().optional(),
    maxScreens: z.coerce.number().int().min(1).max(8).optional(),
    maxBanners: z.coerce.number().int().min(1).max(200).optional(),
    isPremiumEnabled: z.boolean().optional(),
    pauseNote: optionalTrimmedString(500),
  })
  .strict();

// ─── Screens ────────────────────────────────────────────────────────────────

export const createScreenSchema = z.object({
  tenantId: z.string().min(1).max(64),
  screenName: z.string().trim().min(1).max(120),
  displayMode: z.enum(DISPLAY_MODES).default('super'),
  orientation: z.enum(ORIENTATIONS).default('landscape'),
  carouselIntervalSeconds: z.coerce.number().int().min(3).max(120).default(8),
  liveVideoUrl: optionalTrimmedString(1000),
  loopVideoUrl: optionalTrimmedString(1000),
  qrEnabled: z.boolean().default(true),
  tickerEnabled: z.boolean().default(true),
  tickerText: z.string().max(500).default(''),
  assignedCategoryId: optionalTrimmedString(64),
});

export const updateScreenSchema = z
  .object({
    screenName: z.string().trim().min(1).max(120).optional(),
    displayMode: z.enum(DISPLAY_MODES).optional(),
    orientation: z.enum(ORIENTATIONS).optional(),
    carouselIntervalSeconds: z.coerce.number().int().min(3).max(120).optional(),
    liveVideoUrl: optionalTrimmedString(1000),
    loopVideoUrl: optionalTrimmedString(1000),
    qrEnabled: z.boolean().optional(),
    tickerEnabled: z.boolean().optional(),
    tickerText: z.string().max(500).optional(),
    assignedCategoryId: optionalTrimmedString(64),
  })
  .strict();

export const activateScreenSchema = z.object({
  pairingCode: z.string().trim().min(3).max(20),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9][a-z0-9-]{1,59}$/),
});

export const fusionActionSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('fuse'),
    tenantId: z.string().min(1).max(64),
    screenIds: z.array(z.string().min(1).max(64)).min(2).max(4),
    layout: z.enum(FUSION_LAYOUTS).default('complementary'),
  }),
  z.object({
    action: z.literal('dissolve'),
    tenantId: z.string().min(1).max(64),
    fusionGroupId: z.string().min(1).max(64),
  }),
]);

// ─── Categories ─────────────────────────────────────────────────────────────

export const createCategorySchema = z.object({
  tenantId: z.string().min(1).max(64),
  name: z.string().trim().min(1, 'El nombre de la categoría es requerido').max(120),
  sortOrder: z.coerce.number().int().min(0).max(10000).default(1),
  timeStart: timeHHMM,
  timeEnd: timeHHMM,
  isActive: z.boolean().default(true),
});

export const updateCategorySchema = z
  .object({
    name: z.string().trim().min(1).max(120).optional(),
    sortOrder: z.coerce.number().int().min(0).max(10000).optional(),
    timeStart: timeHHMM,
    timeEnd: timeHHMM,
    isActive: z.boolean().optional(),
  })
  .strict();

// ─── Products ───────────────────────────────────────────────────────────────

export const createProductSchema = z.object({
  tenantId: z.string().min(1).max(64),
  categoryId: z.string().trim().min(1, 'Debes seleccionar una categoría válida').max(64),
  name: z.string().trim().min(1, 'El nombre del artículo es requerido').max(180),
  description: z.string().max(1000).default(''),
  price: z.coerce.number().min(0).max(9999999),
  originalPrice: z.coerce.number().min(0).max(9999999).nullable().optional(),
  badge: optionalTrimmedString(40),
  imageUrl: z.string().trim().max(1000).default(''),
  isAvailable: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  isMonthlyPromo: z.boolean().default(false),
  sortOrder: z.coerce.number().int().min(0).max(10000).default(1),
});

export const updateProductSchema = z
  .object({
    categoryId: z.string().trim().min(1).max(64).optional(),
    name: z.string().trim().min(1).max(180).optional(),
    description: z.string().max(1000).optional(),
    price: z.coerce.number().min(0).max(9999999).optional(),
    originalPrice: z.coerce.number().min(0).max(9999999).nullable().optional(),
    badge: optionalTrimmedString(40),
    imageUrl: z.string().trim().max(1000).optional(),
    isAvailable: z.boolean().optional(),
    isFeatured: z.boolean().optional(),
    isMonthlyPromo: z.boolean().optional(),
    sortOrder: z.coerce.number().int().min(0).max(10000).optional(),
  })
  .strict();

// ─── Banners ────────────────────────────────────────────────────────────────

export const createBannerSchema = z.object({
  tenantId: z.string().min(1).max(64),
  title: optionalTrimmedString(180),
  imageUrl: z.string().trim().min(1, 'La imagen del banner es requerida').max(1000),
  orientation: z.enum(ORIENTATIONS).default('landscape'),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(10000).default(1),
});

export const updateBannerSchema = z
  .object({
    title: optionalTrimmedString(180),
    imageUrl: z.string().trim().min(1).max(1000).optional(),
    orientation: z.enum(ORIENTATIONS).optional(),
    isActive: z.boolean().optional(),
    sortOrder: z.coerce.number().int().min(0).max(10000).optional(),
  })
  .strict();

// ─── Mobile Promo ───────────────────────────────────────────────────────────

export const updateMobilePromoSchema = z
  .object({
    popupEnabled: z.boolean().optional(),
    popupTitle: z.string().max(180).optional(),
    popupDescription: z.string().max(600).optional(),
    popupImageUrl: optionalTrimmedString(1000),
    popupButtonText: z.string().max(80).optional(),
  })
  .strict();

// ─── Signed Upload (Cloudflare R2) ──────────────────────────────────────────

export const ALLOWED_IMAGE_MIME = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'] as const;
export const ALLOWED_VIDEO_MIME = ['video/mp4', 'video/webm', 'video/quicktime'] as const;
export const MAX_IMAGE_BYTES = 15 * 1024 * 1024; // 15 MB
export const MAX_VIDEO_BYTES = 80 * 1024 * 1024; // 80 MB

export const uploadSignSchema = z.object({
  filename: z.string().trim().min(1).max(160),
  contentType: z.enum([...ALLOWED_IMAGE_MIME, ...ALLOWED_VIDEO_MIME]),
  size: z.coerce.number().int().min(1).max(MAX_VIDEO_BYTES),
  folder: z.enum(['products', 'banners', 'logos', 'videos', 'promo', 'media']).default('media'),
  tenantId: z.string().trim().max(64).optional(),
});

export function formatZodError(error: z.ZodError): string {
  const first = error.issues[0];
  if (!first) return 'Datos inválidos';
  const path = first.path.length > 0 ? `${first.path.join('.')}: ` : '';
  return `${path}${first.message}`;
}
