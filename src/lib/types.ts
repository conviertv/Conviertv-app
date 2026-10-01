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
 * - 'panoramic'       → Un solo lienzo ultrawide dividido entre pantallas (videowall continuo)
 * - 'complementary'  → Catálogo principal | Video/spot central | Promos & QR
 * - 'category_split' → Cada pantalla muestra productos de una categoría diferente (Menú de secciones)
 */
export type FusionLayout = 'panoramic' | 'complementary' | 'category_split';

export interface Tenant {
  id: string;
  licenseKey: string;
  slug: string;
  businessName: string;
  logoUrl?: string;
  ownerEmail: string;
  phone?: string;
  currency?: string; // Por defecto 'MXN' o '$'
  licenseStatus: LicenseStatus;
  trialEndsAt: string;
  licenseExpiresAt?: string;
  maxScreens: number;
  maxBanners: number;
  isPremiumEnabled: boolean; // Habilita CADENA y REPRODUCTOR
  totalQrScans: number;
  adminPin?: string;         // PIN de 6 dígitos para acceso al panel admin (protegido)
  createdAt: string;
  isLicenseExpired?: boolean; // Calculado dinámicamente según fechas
}

export interface Screen {
  id: string;
  tenantId: string;
  pairingCode: string;
  isPaired: boolean;
  pairedAt?: string;         // Fecha en que se emparejó la TV
  deviceLabel?: string;      // Nombre del dispositivo: "TV Sala Principal"
  screenName: string;
  displayMode: DisplayMode;
  orientation: ScreenOrientation;
  carouselIntervalSeconds: number;
  liveVideoUrl?: string;
  livePipIntervalMinutes: number;
  livePipDurationSeconds: number;
  loopVideoUrl?: string; // Para plantilla CADENA (micro-clip en bucle)
  qrEnabled: boolean;
  tickerEnabled: boolean;
  tickerText: string;
  lastPingAt: string;
  fusionGroupId?: string | null;
  fusionRole?: FusionRole;
  fusionLayout?: FusionLayout;
  assignedCategoryId?: string | null;
}

export interface Category {
  id: string;
  tenantId: string;
  name: string;
  sortOrder: number;
  timeStart?: string; // ej. '07:00' (Dayparting)
  timeEnd?: string;   // ej. '12:00'
  isActive?: boolean;
}

export interface Product {
  id: string;
  tenantId: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number; // Para mostrar tachado en promociones
  imageUrl: string;
  badge?: string;         // Etiqueta destacada: 'POPULAR', 'NUEVO', '2x1', etc.
  isAvailable: boolean;
  isFeatured: boolean;    // Destacado en TV
  isMonthlyPromo: boolean;// Promo del mes en app cliente
  viewsCount: number;
  sortOrder: number;
  updatedAt: string;
}

export interface PromoBanner {
  id: string;
  tenantId: string;
  title?: string;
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
  popupImageUrl?: string;
  popupButtonText: string;
}

