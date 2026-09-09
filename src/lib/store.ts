'use client';

import {
  Tenant,
  Screen,
  Category,
  Product,
  PromoBanner,
  MobilePromoConfig,
  DisplayMode,
  ScreenOrientation,
} from './types';
import {
  INITIAL_TENANTS,
  INITIAL_SCREENS,
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_BANNERS,
  INITIAL_MOBILE_PROMO,
} from './initial-data';

const STORAGE_KEYS = {
  TENANTS: 'ptv_tenants_v1',
  SCREENS: 'ptv_screens_v1',
  CATEGORIES: 'ptv_categories_v1',
  PRODUCTS: 'ptv_products_v1',
  BANNERS: 'ptv_banners_v1',
  MOBILE_PROMO: 'ptv_mobile_promo_v1',
};

// BroadcastChannel para sincronizar cambios en vivo entre pestañas en tiempo real
let syncChannel: BroadcastChannel | null = null;
if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
  try {
    syncChannel = new BroadcastChannel('pantalla_tv_realtime_sync');
  } catch (e) {
    console.warn('BroadcastChannel no soportado o restringido', e);
  }
}

export const notifySync = (type: string, payload?: unknown) => {
  if (syncChannel) {
    syncChannel.postMessage({ type, payload, timestamp: Date.now() });
  }
};

export const subscribeToSync = (callback: (data: { type: string; payload?: unknown }) => void) => {
  if (!syncChannel) return () => {};
  const handler = (event: MessageEvent) => {
    callback(event.data);
  };
  syncChannel.addEventListener('message', handler);
  return () => syncChannel?.removeEventListener('message', handler);
};

// Helpers de lectura con fallback a LocalStorage
function getStored<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function setStored<T>(key: string, data: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.error('Error guardando en localStorage:', err);
  }
}

export const Store = {
  // TENANTS
  getTenants(): Tenant[] {
    return getStored<Tenant[]>(STORAGE_KEYS.TENANTS, INITIAL_TENANTS);
  },

  getTenantBySlug(slug: string): Tenant | undefined {
    return this.getTenants().find((t) => t.slug === slug);
  },

  updateTenant(updated: Tenant): void {
    const tenants = this.getTenants().map((t) => (t.id === updated.id ? updated : t));
    setStored(STORAGE_KEYS.TENANTS, tenants);
    notifySync('TENANT_UPDATED', updated);
  },

  activateTenantLicense(tenantId: string, days: number = 365): void {
    const tenants = this.getTenants().map((t) => {
      if (t.id === tenantId) {
        const expires = new Date();
        expires.setDate(expires.getDate() + days);
        return {
          ...t,
          licenseStatus: 'active' as const,
          licenseExpiresAt: expires.toISOString(),
        };
      }
      return t;
    });
    setStored(STORAGE_KEYS.TENANTS, tenants);
    notifySync('LICENSE_UPDATED', { tenantId });
  },

  toggleTenantPremium(tenantId: string, enabled: boolean): void {
    const tenants = this.getTenants().map((t) =>
      t.id === tenantId ? { ...t, isPremiumEnabled: enabled } : t
    );
    setStored(STORAGE_KEYS.TENANTS, tenants);
    notifySync('PREMIUM_TOGGLED', { tenantId, enabled });
  },

  addBannerQuota(tenantId: string, additionalQuota: number = 5): void {
    const tenants = this.getTenants().map((t) =>
      t.id === tenantId ? { ...t, maxBanners: t.maxBanners + additionalQuota } : t
    );
    setStored(STORAGE_KEYS.TENANTS, tenants);
    notifySync('BANNER_QUOTA_UPDATED', { tenantId });
  },

  incrementQrScans(tenantId: string): void {
    const tenants = this.getTenants().map((t) =>
      t.id === tenantId ? { ...t, totalQrScans: (t.totalQrScans || 0) + 1 } : t
    );
    setStored(STORAGE_KEYS.TENANTS, tenants);
  },

  // SCREENS
  getScreens(tenantId?: string): Screen[] {
    const screens = getStored<Screen[]>(STORAGE_KEYS.SCREENS, INITIAL_SCREENS);
    return tenantId ? screens.filter((s) => s.tenantId === tenantId) : screens;
  },

  getScreenById(screenId: string): Screen | undefined {
    return this.getScreens().find((s) => s.id === screenId);
  },

  getScreenByPairingCode(code: string): Screen | undefined {
    return this.getScreens().find((s) => s.pairingCode.toUpperCase() === code.trim().toUpperCase());
  },

  addScreen(screen: Omit<Screen, 'id' | 'lastPingAt'>): Screen {
    const all = getStored<Screen[]>(STORAGE_KEYS.SCREENS, INITIAL_SCREENS);
    const newScreen: Screen = {
      ...screen,
      id: `screen-${Date.now()}`,
      lastPingAt: new Date().toISOString(),
    };
    all.push(newScreen);
    setStored(STORAGE_KEYS.SCREENS, all);
    notifySync('SCREEN_ADDED', newScreen);
    return newScreen;
  },

  updateScreen(updated: Screen): void {
    const screens = this.getScreens().map((s) => (s.id === updated.id ? { ...updated, lastPingAt: new Date().toISOString() } : s));
    setStored(STORAGE_KEYS.SCREENS, screens);
    notifySync('SCREEN_UPDATED', updated);
  },

  deleteScreen(screenId: string): void {
    const all = getStored<Screen[]>(STORAGE_KEYS.SCREENS, INITIAL_SCREENS).filter((s) => s.id !== screenId);
    setStored(STORAGE_KEYS.SCREENS, all);
    notifySync('SCREEN_DELETED', { screenId });
  },

  updateDisplayMode(screenId: string, mode: DisplayMode): void {
    const screens = this.getScreens().map((s) => (s.id === screenId ? { ...s, displayMode: mode } : s));
    setStored(STORAGE_KEYS.SCREENS, screens);
    notifySync('DISPLAY_MODE_CHANGED', { screenId, mode });
  },

  updateOrientation(screenId: string, orientation: ScreenOrientation): void {
    const screens = this.getScreens().map((s) => (s.id === screenId ? { ...s, orientation } : s));
    setStored(STORAGE_KEYS.SCREENS, screens);
    notifySync('ORIENTATION_CHANGED', { screenId, orientation });
  },

  updateTicker(screenId: string, text: string, enabled: boolean): void {
    const screens = this.getScreens().map((s) =>
      s.id === screenId ? { ...s, tickerText: text, tickerEnabled: enabled } : s
    );
    setStored(STORAGE_KEYS.SCREENS, screens);
    notifySync('TICKER_UPDATED', { screenId, text, enabled });
  },

  // CATEGORIES
  getCategories(tenantId: string): Category[] {
    return getStored<Category[]>(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES)
      .filter((c) => c.tenantId === tenantId)
      .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  },

  addCategory(tenantId: string, name: string, timeStart?: string, timeEnd?: string): Category {
    const all = getStored<Category[]>(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
    const tenantCats = all.filter((c) => c.tenantId === tenantId);
    const newCat: Category = {
      id: `cat-${Date.now()}`,
      tenantId,
      name,
      sortOrder: tenantCats.length + 1,
      timeStart: timeStart || undefined,
      timeEnd: timeEnd || undefined,
      isActive: true,
    };
    all.push(newCat);
    setStored(STORAGE_KEYS.CATEGORIES, all);
    notifySync('CATEGORY_ADDED', newCat);
    return newCat;
  },

  updateCategory(updated: Category): void {
    const all = getStored<Category[]>(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES).map((c) =>
      c.id === updated.id ? updated : c
    );
    setStored(STORAGE_KEYS.CATEGORIES, all);
    notifySync('CATEGORY_UPDATED', updated);
  },

  deleteCategory(categoryId: string): void {
    const all = getStored<Category[]>(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES).filter(
      (c) => c.id !== categoryId
    );
    setStored(STORAGE_KEYS.CATEGORIES, all);
    notifySync('CATEGORY_DELETED', { categoryId });
  },

  // PRODUCTS
  getProducts(tenantId: string): Product[] {
    return getStored<Product[]>(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS)
      .filter((p) => p.tenantId === tenantId)
      .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  },

  toggleProductAvailability(productId: string): void {
    const all = getStored<Product[]>(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS).map((p) =>
      p.id === productId ? { ...p, isAvailable: !p.isAvailable, updatedAt: new Date().toISOString() } : p
    );
    setStored(STORAGE_KEYS.PRODUCTS, all);
    notifySync('PRODUCT_AVAILABILITY_TOGGLED', { productId });
  },

  updateProductPrice(productId: string, newPrice: number): void {
    const all = getStored<Product[]>(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS).map((p) =>
      p.id === productId ? { ...p, price: newPrice, updatedAt: new Date().toISOString() } : p
    );
    setStored(STORAGE_KEYS.PRODUCTS, all);
    notifySync('PRODUCT_PRICE_UPDATED', { productId, newPrice });
  },

  addProduct(product: Omit<Product, 'id' | 'viewsCount' | 'updatedAt'>): Product {
    const all = getStored<Product[]>(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
    const newProd: Product = {
      ...product,
      id: `prod-${Date.now()}`,
      viewsCount: 0,
      updatedAt: new Date().toISOString(),
    };
    all.push(newProd);
    setStored(STORAGE_KEYS.PRODUCTS, all);
    notifySync('PRODUCT_ADDED', newProd);
    return newProd;
  },

  updateProduct(updated: Product): void {
    const all = getStored<Product[]>(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS).map((p) =>
      p.id === updated.id ? { ...updated, updatedAt: new Date().toISOString() } : p
    );
    setStored(STORAGE_KEYS.PRODUCTS, all);
    notifySync('PRODUCT_UPDATED', updated);
  },

  deleteProduct(productId: string): void {
    const all = getStored<Product[]>(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS).filter(
      (p) => p.id !== productId
    );
    setStored(STORAGE_KEYS.PRODUCTS, all);
    notifySync('PRODUCT_DELETED', { productId });
  },

  incrementProductViews(productId: string): void {
    const all = getStored<Product[]>(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS).map((p) =>
      p.id === productId ? { ...p, viewsCount: (p.viewsCount || 0) + 1 } : p
    );
    setStored(STORAGE_KEYS.PRODUCTS, all);
  },

  // BANNERS
  getBanners(tenantId: string): PromoBanner[] {
    return getStored<PromoBanner[]>(STORAGE_KEYS.BANNERS, INITIAL_BANNERS)
      .filter((b) => b.tenantId === tenantId)
      .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  },

  addBanner(tenantId: string, imageUrl: string, orientation: ScreenOrientation, title?: string): boolean {
    const tenant = this.getTenants().find((t) => t.id === tenantId);
    const banners = this.getBanners(tenantId);
    const max = tenant ? tenant.maxBanners : 10;
    if (banners.length >= max) {
      return false; // Límite alcanzado
    }
    const all = getStored<PromoBanner[]>(STORAGE_KEYS.BANNERS, INITIAL_BANNERS);
    const newBanner: PromoBanner = {
      id: `ban-${Date.now()}`,
      tenantId,
      imageUrl,
      title: title || `Banner publicitario ${banners.length + 1}`,
      orientation,
      isActive: true,
      sortOrder: banners.length + 1,
    };
    all.push(newBanner);
    setStored(STORAGE_KEYS.BANNERS, all);
    notifySync('BANNER_ADDED', newBanner);
    return true;
  },

  toggleBannerActive(bannerId: string): void {
    const all = getStored<PromoBanner[]>(STORAGE_KEYS.BANNERS, INITIAL_BANNERS).map((b) =>
      b.id === bannerId ? { ...b, isActive: !b.isActive } : b
    );
    setStored(STORAGE_KEYS.BANNERS, all);
    notifySync('BANNER_UPDATED', { bannerId });
  },

  deleteBanner(bannerId: string): void {
    const all = getStored<PromoBanner[]>(STORAGE_KEYS.BANNERS, INITIAL_BANNERS).filter(
      (b) => b.id !== bannerId
    );
    setStored(STORAGE_KEYS.BANNERS, all);
    notifySync('BANNER_DELETED', { bannerId });
  },

  // MOBILE PROMO
  getMobilePromo(tenantId: string): MobilePromoConfig {
    const all = getStored<MobilePromoConfig>(STORAGE_KEYS.MOBILE_PROMO, INITIAL_MOBILE_PROMO);
    return all.tenantId === tenantId ? all : { ...INITIAL_MOBILE_PROMO, tenantId };
  },

  updateMobilePromo(promo: MobilePromoConfig): void {
    setStored(STORAGE_KEYS.MOBILE_PROMO, promo);
    notifySync('MOBILE_PROMO_UPDATED', promo);
  },

  // RESET A VALORES INICIALES (UTILIDAD DEV)
  resetToDefaults(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(STORAGE_KEYS.TENANTS);
    localStorage.removeItem(STORAGE_KEYS.SCREENS);
    localStorage.removeItem(STORAGE_KEYS.CATEGORIES);
    localStorage.removeItem(STORAGE_KEYS.PRODUCTS);
    localStorage.removeItem(STORAGE_KEYS.BANNERS);
    localStorage.removeItem(STORAGE_KEYS.MOBILE_PROMO);
    notifySync('RESET_ALL');
  },
};

