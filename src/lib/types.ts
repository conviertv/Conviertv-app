export type LicenseStatus = 'trial' | 'active' | 'expired' | 'paused';

export type DisplayMode = 'super' | 'banners' | 'cadena' | 'reproductor' | 'menu';

export type ScreenOrientation = 'landscape' | 'portrait';

export type FusionRole =
  | 'independent'
  | 'duo_left'
  | 'duo_right'
  | 'trio_left'
  | 'trio_center'
  | 'trio_right'
  | 'quad_left'
  | 'quad_center_left'
  | 'quad_center_right'
  | 'quad_right';

/**
 * FusionLayout define cómo se organiza el contenido entre pantallas:
 * - 'panoramic'      → Un solo lienzo ultrawide dividido entre 2, 3 o 4 pantallas (videowall continuo)
 * - 'complementary'  → Catálogo principal | Video/spot central | Promos & QR
 * - 'category_split' → Cada pantalla muestra artículos de una categoría diferente
 */
export type FusionLayout = 'panoramic' | 'complementary' | 'category_split';

export interface Tenant {
  id: string;
  licenseKey: string;
  slug: string;
  businessName: string;
  logoUrl?: string | null;
  ownerEmail: string;
  phone?: string | null;
  currency?: string | null; // Por defecto 'MXN'
  licenseStatus: LicenseStatus;
  trialEndsAt: string;
  licenseExpiresAt?: string | null;
  maxScreens: number;
  maxBanners: number;
  isPremiumEnabled: boolean;
  totalQrScans: number;
  contentVersion: number;
  pauseNote?: string | null;
  adminPin?: string;         // Solo expuesto en contextos autenticados internos cuando aplica
  createdAt: string;
  isLicenseExpired?: boolean; // Calculado dinámicamente según fechas
  // Conteos opcionales para panel Superadmin
  pairedScreensCount?: number;
  totalScreensCount?: number;
  bannersCount?: number;
  productsCount?: number;
}

/** Proyección pública segura para /tv/[slug] y /m/[slug] (sin email, PIN ni llave de licencia). */
export interface PublicTenant {
  id: string;
  slug: string;
  businessName: string;
  logoUrl?: string | null;
  phone?: string | null;
  currency?: string | null;
  licenseStatus: LicenseStatus;
  trialEndsAt: string;
  licenseExpiresAt?: string | null;
  contentVersion: number;
  isLicenseExpired: boolean;
}

export interface Screen {
  id: string;
  tenantId: string;
  pairingCode: string;
  isPaired: boolean;
  pairedAt?: string | null;
  deviceLabel?: string | null;
  screenName: string;
  displayMode: DisplayMode;
  orientation: ScreenOrientation;
  carouselIntervalSeconds: number;
  liveVideoUrl?: string | null;
  livePipIntervalMinutes: number;
  livePipDurationSeconds: number;
  loopVideoUrl?: string | null;
  qrEnabled: boolean;
  tickerEnabled: boolean;
  tickerText: string;
  lastPingAt: string;
  fusionGroupId?: string | null;
  fusionRole?: FusionRole;
  fusionLayout?: FusionLayout;
  assignedCategoryId?: string | null;
}

/** Proyección pública de pantalla para /api/tv/sync (sin pairingCode). */
export type PublicScreen = Omit<Screen, 'pairingCode'>;

export interface Category {
  id: string;
  tenantId: string;
  name: string;
  sortOrder: number;
  timeStart?: string | null; // ej. '07:00' (Dayparting)
  timeEnd?: string | null;   // ej. '12:00' (soporta nocturno ej. '22:00'–'04:00')
  isActive?: boolean;
}

export interface Product {
  id: string;
  tenantId: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number | null;
  badge?: string | null;
  imageUrl: string;
  isAvailable: boolean;
  isFeatured: boolean;
  isMonthlyPromo: boolean;
  viewsCount: number;
  sortOrder: number;
  updatedAt: string;
}

export interface PromoBanner {
  id: string;
  tenantId: string;
  title?: string | null;
  imageUrl: string;
  orientation: ScreenOrientation;
  isActive: boolean;
  sortOrder: number;
}

export interface MobilePromoConfig {
  id: string;
  tenantId: string;
  popupEnabled: boolean;
  popupTitle: string;
  popupDescription: string;
  popupImageUrl?: string | null;
  popupButtonText: string;
}
