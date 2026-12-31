'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  Category,
  FusionLayout,
  MobilePromoConfig,
  Product,
  PromoBanner,
  Screen,
  Tenant,
} from '@/lib/types';

export interface DailyQrPoint {
  date: string;
  count: number;
}

export interface AdminToast {
  message: string;
  type: 'ok' | 'err';
}

async function parseError(res: Response, fallback: string): Promise<string> {
  try {
    const data = (await res.json()) as { error?: string };
    return data.error || fallback;
  } catch {
    return fallback;
  }
}

export function useAdminStore(slug: string, authenticated: boolean) {
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [screens, setScreens] = useState<Screen[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [banners, setBanners] = useState<PromoBanner[]>([]);
  const [mobilePromo, setMobilePromo] = useState<MobilePromoConfig | null>(null);
  const [qrHistory, setQrHistory] = useState<DailyQrPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [toast, setToast] = useState<AdminToast | null>(null);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string, type: 'ok' | 'err' = 'ok') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 3500);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const loadAll = useCallback(async () => {
    if (!authenticated || !slug) return;
    setLoading(true);
    setLoadError(null);
    try {
      const tRes = await fetch(`/api/tenants?slug=${encodeURIComponent(slug)}`, {
        cache: 'no-store',
      });
      if (!tRes.ok) {
        setLoadError(await parseError(tRes, 'No se pudo cargar tu cuenta.'));
        setLoading(false);
        return;
      }
      const tData = (await tRes.json()) as Tenant;
      setTenant(tData);

      const [scRes, prRes, catRes, bnRes, mpRes, qrRes] = await Promise.all([
        fetch(`/api/screens?tenantId=${tData.id}`, { cache: 'no-store' }),
        fetch(`/api/products?tenantId=${tData.id}`, { cache: 'no-store' }),
        fetch(`/api/categories?tenantId=${tData.id}`, { cache: 'no-store' }),
        fetch(`/api/banners?tenantId=${tData.id}`, { cache: 'no-store' }),
        fetch(`/api/mobile-promo/${tData.id}`, { cache: 'no-store' }),
        fetch(`/api/qr-scan/${tData.id}/history?days=30`, { cache: 'no-store' }),
      ]);

      if (scRes.ok) setScreens((await scRes.json()) as Screen[]);
      if (prRes.ok) setProducts((await prRes.json()) as Product[]);
      if (catRes.ok) setCategories((await catRes.json()) as Category[]);
      if (bnRes.ok) setBanners((await bnRes.json()) as PromoBanner[]);
      if (mpRes.ok) setMobilePromo((await mpRes.json()) as MobilePromoConfig);
      if (qrRes.ok) setQrHistory((await qrRes.json()) as DailyQrPoint[]);
    } catch {
      setLoadError('Error de conexión con el servidor.');
    } finally {
      setLoading(false);
    }
  }, [slug, authenticated]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadAll();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadAll]);

  // ─── Mutaciones granulares (sin recargar los 6 endpoints) ─────────────────

  const saveCategory = useCallback(
    async (
      id: string | null,
      payload: {
        name: string;
        timeStart?: string | null;
        timeEnd?: string | null;
        isActive?: boolean;
      },
    ): Promise<boolean> => {
      if (!tenant) return false;
      setBusy(true);
      try {
        const res = await fetch(id ? `/api/categories/${id}` : '/api/categories', {
          method: id ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(
            id ? payload : { ...payload, tenantId: tenant.id, sortOrder: categories.length + 1 },
          ),
        });
        if (!res.ok) {
          showToast(await parseError(res, 'No se pudo guardar la categoría.'), 'err');
          return false;
        }
        const saved = (await res.json()) as Category;
        setCategories((prev) =>
          id ? prev.map((c) => (c.id === id ? saved : c)) : [...prev, saved],
        );
        showToast(id ? 'Categoría actualizada.' : 'Categoría creada.');
        return true;
      } catch {
        showToast('Error de red al guardar la categoría.', 'err');
        return false;
      } finally {
        setBusy(false);
      }
    },
    [tenant, categories.length, showToast],
  );

  const deleteCategory = useCallback(
    async (id: string): Promise<boolean> => {
      setBusy(true);
      try {
        const res = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
        if (!res.ok) {
          showToast(await parseError(res, 'No se pudo eliminar la categoría.'), 'err');
          return false;
        }
        setCategories((prev) => prev.filter((c) => c.id !== id));
        showToast('Categoría eliminada.');
        return true;
      } catch {
        showToast('Error de red al eliminar la categoría.', 'err');
        return false;
      } finally {
        setBusy(false);
      }
    },
    [showToast],
  );

  const reorderCategories = useCallback(
    async (nextOrder: Category[]) => {
      const prev = categories;
      setCategories(nextOrder);
      try {
        const results = await Promise.all(
          nextOrder.map((cat, idx) =>
            fetch(`/api/categories/${cat.id}`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ sortOrder: idx + 1 }),
            }),
          ),
        );
        if (results.some((r) => !r.ok)) throw new Error();
      } catch {
        setCategories(prev);
        showToast('No se pudo guardar el nuevo orden de categorías.', 'err');
      }
    },
    [categories, showToast],
  );

  const saveProduct = useCallback(
    async (
      id: string | null,
      payload: {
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
      },
    ): Promise<boolean> => {
      if (!tenant) return false;
      setBusy(true);
      try {
        const res = await fetch(id ? `/api/products/${id}` : '/api/products', {
          method: id ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(
            id ? payload : { ...payload, tenantId: tenant.id, sortOrder: products.length + 1 },
          ),
        });
        if (!res.ok) {
          showToast(await parseError(res, 'No se pudo guardar el artículo.'), 'err');
          return false;
        }
        const saved = (await res.json()) as Product;
        setProducts((prev) =>
          id ? prev.map((p) => (p.id === id ? saved : p)) : [...prev, saved],
        );
        showToast(id ? 'Artículo actualizado.' : 'Artículo creado.');
        return true;
      } catch {
        showToast('Error de red al guardar el artículo.', 'err');
        return false;
      } finally {
        setBusy(false);
      }
    },
    [tenant, products.length, showToast],
  );

  const patchProduct = useCallback(
    async (id: string, fields: Partial<Product>) => {
      const prev = products;
      setProducts((list) => list.map((p) => (p.id === id ? { ...p, ...fields } : p)));
      try {
        const res = await fetch(`/api/products/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(fields),
        });
        if (!res.ok) {
          setProducts(prev);
          showToast(await parseError(res, 'No se pudo actualizar el artículo.'), 'err');
          return;
        }
        const saved = (await res.json()) as Product;
        setProducts((list) => list.map((p) => (p.id === id ? saved : p)));
      } catch {
        setProducts(prev);
        showToast('Error de red al actualizar.', 'err');
      }
    },
    [products, showToast],
  );

  const deleteProduct = useCallback(
    async (id: string) => {
      setBusy(true);
      try {
        const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
        if (!res.ok) {
          showToast(await parseError(res, 'No se pudo eliminar el artículo.'), 'err');
          return;
        }
        setProducts((prev) => prev.filter((p) => p.id !== id));
        showToast('Artículo eliminado.');
      } catch {
        showToast('Error de red al eliminar.', 'err');
      } finally {
        setBusy(false);
      }
    },
    [showToast],
  );

  const reorderProducts = useCallback(
    async (nextOrder: Product[]) => {
      const prev = products;
      setProducts(nextOrder);
      try {
        const results = await Promise.all(
          nextOrder.map((p, idx) =>
            fetch(`/api/products/${p.id}`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ sortOrder: idx + 1 }),
            }),
          ),
        );
        if (results.some((r) => !r.ok)) throw new Error();
      } catch {
        setProducts(prev);
        showToast('No se pudo guardar el orden del catálogo.', 'err');
      }
    },
    [products, showToast],
  );

  const createScreen = useCallback(
    async (screenName: string): Promise<Screen | null> => {
      if (!tenant) return null;
      setBusy(true);
      try {
        const res = await fetch('/api/screens', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tenantId: tenant.id,
            screenName,
            displayMode: 'super',
            orientation: 'landscape',
            carouselIntervalSeconds: 8,
            qrEnabled: true,
            tickerEnabled: true,
            tickerText: `¡Bienvenidos a ${tenant.businessName}!`,
          }),
        });
        if (!res.ok) {
          showToast(await parseError(res, 'No se pudo agregar la pantalla.'), 'err');
          return null;
        }
        const created = (await res.json()) as Screen;
        setScreens((prev) => [...prev, created]);
        showToast(`Pantalla "${created.screenName}" creada.`);
        return created;
      } catch {
        showToast('Error de red al crear pantalla.', 'err');
        return null;
      } finally {
        setBusy(false);
      }
    },
    [tenant, showToast],
  );

  const updateScreen = useCallback(
    async (id: string, fields: Partial<Screen>, silent = false): Promise<boolean> => {
      const prev = screens;
      setScreens((list) => list.map((s) => (s.id === id ? { ...s, ...fields } : s)));
      try {
        const res = await fetch(`/api/screens/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(fields),
        });
        if (!res.ok) {
          setScreens(prev);
          showToast(await parseError(res, 'No se pudo actualizar la pantalla.'), 'err');
          return false;
        }
        const saved = (await res.json()) as Screen;
        setScreens((list) => list.map((s) => (s.id === id ? saved : s)));
        if (!silent) showToast('Cambios enviados a la pantalla.');
        return true;
      } catch {
        setScreens(prev);
        showToast('Error de red al actualizar pantalla.', 'err');
        return false;
      }
    },
    [screens, showToast],
  );

  const unpairScreen = useCallback(
    async (id: string) => {
      setBusy(true);
      try {
        const res = await fetch(`/api/screens/${id}/unpair`, { method: 'DELETE' });
        if (!res.ok) {
          showToast(await parseError(res, 'No se pudo desvincular la pantalla.'), 'err');
          return;
        }
        const data = (await res.json()) as { screen: Screen };
        setScreens((prev) => prev.map((s) => (s.id === id ? data.screen : s)));
        showToast('Pantalla desvinculada. El código está listo para otro dispositivo.');
      } catch {
        showToast('Error de red al desvincular.', 'err');
      } finally {
        setBusy(false);
      }
    },
    [showToast],
  );

  const deleteScreen = useCallback(
    async (id: string) => {
      setBusy(true);
      try {
        const res = await fetch(`/api/screens/${id}`, { method: 'DELETE' });
        if (!res.ok) {
          showToast(await parseError(res, 'No se pudo eliminar la pantalla.'), 'err');
          return;
        }
        setScreens((prev) => prev.filter((s) => s.id !== id));
        showToast('Pantalla eliminada.');
      } catch {
        showToast('Error de red al eliminar pantalla.', 'err');
      } finally {
        setBusy(false);
      }
    },
    [showToast],
  );

  const fuseScreens = useCallback(
    async (screenIds: string[], layout: FusionLayout): Promise<boolean> => {
      if (!tenant) return false;
      setBusy(true);
      try {
        const res = await fetch('/api/screens/fusion', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'fuse', tenantId: tenant.id, screenIds, layout }),
        });
        if (!res.ok) {
          showToast(await parseError(res, 'No se pudo crear el videowall.'), 'err');
          return false;
        }
        const data = (await res.json()) as { screens: Screen[] };
        setScreens(data.screens);
        showToast(`Videowall de ${screenIds.length} pantallas activado.`);
        return true;
      } catch {
        showToast('Error de red al fusionar pantallas.', 'err');
        return false;
      } finally {
        setBusy(false);
      }
    },
    [tenant, showToast],
  );

  const dissolveFusion = useCallback(
    async (fusionGroupId: string) => {
      if (!tenant) return;
      setBusy(true);
      try {
        const res = await fetch('/api/screens/fusion', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'dissolve', tenantId: tenant.id, fusionGroupId }),
        });
        if (!res.ok) {
          showToast(await parseError(res, 'No se pudo separar el videowall.'), 'err');
          return;
        }
        const data = (await res.json()) as { screens: Screen[] };
        setScreens(data.screens);
        showToast('Pantallas separadas a modo independiente.');
      } catch {
        showToast('Error de red al separar pantallas.', 'err');
      } finally {
        setBusy(false);
      }
    },
    [tenant, showToast],
  );

  const createBanner = useCallback(
    async (payload: {
      title?: string | null;
      imageUrl: string;
      orientation: 'landscape' | 'portrait';
    }): Promise<boolean> => {
      if (!tenant) return false;
      setBusy(true);
      try {
        const res = await fetch('/api/banners', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...payload,
            tenantId: tenant.id,
            isActive: true,
            sortOrder: banners.length + 1,
          }),
        });
        if (!res.ok) {
          showToast(await parseError(res, 'No se pudo crear el banner.'), 'err');
          return false;
        }
        const created = (await res.json()) as PromoBanner;
        setBanners((prev) => [...prev, created]);
        showToast('Banner agregado.');
        return true;
      } catch {
        showToast('Error de red al crear banner.', 'err');
        return false;
      } finally {
        setBusy(false);
      }
    },
    [tenant, banners.length, showToast],
  );

  const patchBanner = useCallback(
    async (id: string, fields: Partial<PromoBanner>) => {
      const prev = banners;
      setBanners((list) => list.map((b) => (b.id === id ? { ...b, ...fields } : b)));
      try {
        const res = await fetch(`/api/banners/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(fields),
        });
        if (!res.ok) {
          setBanners(prev);
          showToast(await parseError(res, 'No se pudo actualizar el banner.'), 'err');
          return;
        }
        const saved = (await res.json()) as PromoBanner;
        setBanners((list) => list.map((b) => (b.id === id ? saved : b)));
      } catch {
        setBanners(prev);
        showToast('Error de red al actualizar banner.', 'err');
      }
    },
    [banners, showToast],
  );

  const deleteBanner = useCallback(
    async (id: string) => {
      setBusy(true);
      try {
        const res = await fetch(`/api/banners/${id}`, { method: 'DELETE' });
        if (!res.ok) {
          showToast(await parseError(res, 'No se pudo eliminar el banner.'), 'err');
          return;
        }
        setBanners((prev) => prev.filter((b) => b.id !== id));
        showToast('Banner eliminado.');
      } catch {
        showToast('Error de red al eliminar banner.', 'err');
      } finally {
        setBusy(false);
      }
    },
    [showToast],
  );

  const reorderBanners = useCallback(
    async (nextOrder: PromoBanner[]) => {
      const prev = banners;
      setBanners(nextOrder);
      try {
        const results = await Promise.all(
          nextOrder.map((b, idx) =>
            fetch(`/api/banners/${b.id}`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ sortOrder: idx + 1 }),
            }),
          ),
        );
        if (results.some((r) => !r.ok)) throw new Error();
      } catch {
        setBanners(prev);
        showToast('No se pudo guardar el orden de banners.', 'err');
      }
    },
    [banners, showToast],
  );

  const saveMobilePromo = useCallback(
    async (fields: Partial<MobilePromoConfig>): Promise<boolean> => {
      if (!tenant) return false;
      setBusy(true);
      try {
        const res = await fetch(`/api/mobile-promo/${tenant.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(fields),
        });
        if (!res.ok) {
          showToast(await parseError(res, 'No se pudo guardar el popup móvil.'), 'err');
          return false;
        }
        const saved = (await res.json()) as MobilePromoConfig;
        setMobilePromo(saved);
        showToast('Popup del catálogo QR guardado.');
        return true;
      } catch {
        showToast('Error de red al guardar el popup.', 'err');
        return false;
      } finally {
        setBusy(false);
      }
    },
    [tenant, showToast],
  );

  const updateTenantSettings = useCallback(
    async (fields: {
      businessName?: string;
      logoUrl?: string | null;
      phone?: string | null;
      ownerEmail?: string;
      currency?: string;
      adminPin?: string;
    }): Promise<boolean> => {
      if (!tenant) return false;
      setBusy(true);
      try {
        const res = await fetch(`/api/tenants/${tenant.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(fields),
        });
        if (!res.ok) {
          showToast(await parseError(res, 'No se pudieron guardar los ajustes.'), 'err');
          return false;
        }
        const updated = (await res.json()) as Tenant;
        setTenant(updated);
        showToast('Configuración guardada.');
        return true;
      } catch {
        showToast('Error de red al guardar ajustes.', 'err');
        return false;
      } finally {
        setBusy(false);
      }
    },
    [tenant, showToast],
  );

  return {
    tenant,
    screens,
    products,
    categories,
    banners,
    mobilePromo,
    qrHistory,
    loading,
    busy,
    loadError,
    toast,
    showToast,
    reload: loadAll,
    saveCategory,
    deleteCategory,
    reorderCategories,
    saveProduct,
    patchProduct,
    deleteProduct,
    reorderProducts,
    createScreen,
    updateScreen,
    unpairScreen,
    deleteScreen,
    fuseScreens,
    dissolveFusion,
    createBanner,
    patchBanner,
    deleteBanner,
    reorderBanners,
    saveMobilePromo,
    updateTenantSettings,
  };
}
