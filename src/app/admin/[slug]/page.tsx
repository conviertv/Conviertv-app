'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  Package,
  Tv,
  Megaphone,
  BarChart3,
  Settings,
  Lock,
  ExternalLink,
  AlertTriangle,
  Loader2,
  QrCode,
} from 'lucide-react';
import type { Category, Product, PromoBanner, Screen } from '@/lib/types';
import { checkTenantLicense, getRenewalWhatsAppUrl } from '@/lib/license';
import { ThemeToggle } from '@/lib/theme';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { useAdminStore } from '@/features/admin/hooks/useAdminStore';
import { AdminAuthGate } from '@/features/admin/components/AdminAuthGate';
import { OnboardingChecklist } from '@/features/admin/components/OnboardingChecklist';
import {
  CategoryModal,
  ProductModal,
  FusionModal,
  TvSetupWizardModal,
} from '@/features/admin/components/AdminModals';
import { CatalogTab } from '@/features/admin/tabs/CatalogTab';
import { ScreensTab } from '@/features/admin/tabs/ScreensTab';
import { MarketingTab } from '@/features/admin/tabs/MarketingTab';
import { StatsTab } from '@/features/admin/tabs/StatsTab';
import { SettingsTab } from '@/features/admin/tabs/SettingsTab';

type AdminTab = 'catalog' | 'screens' | 'marketing' | 'stats' | 'settings';

export default function AdminSlugPage() {
  const params = useParams<{ slug: string }>();
  const slug = String(params?.slug || '').toLowerCase();

  const [authState, setAuthState] = useState<'checking' | 'locked' | 'authenticated'>('checking');

  useEffect(() => {
    let active = true;
    fetch(`/api/auth/admin?slug=${encodeURIComponent(slug)}`, { method: 'HEAD' })
      .then((res) => {
        if (!active) return;
        setAuthState(res.ok ? 'authenticated' : 'locked');
      })
      .catch(() => {
        if (active) setAuthState('locked');
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (authState === 'checking') {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#0f0f12] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (authState === 'locked') {
    return <AdminAuthGate slug={slug} onAuthenticated={() => setAuthState('authenticated')} />;
  }

  return <AdminDashboard slug={slug} onLock={() => setAuthState('locked')} />;
}

function AdminDashboard({ slug, onLock }: { slug: string; onLock: () => void }) {
  const store = useAdminStore(slug, true);

  const [activeTab, setActiveTab] = useState<AdminTab>('catalog');
  const [selectedScreenId, setSelectedScreenId] = useState<string>('');
  const [screenSubTab, setScreenSubTab] = useState<'content' | 'hardware'>('content');

  // Modales
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [prodModalOpen, setProdModalOpen] = useState(false);
  const [editingProd, setEditingProd] = useState<Product | null>(null);
  const [fusionModalOpen, setFusionModalOpen] = useState(false);
  const [wizardScreen, setWizardScreen] = useState<Screen | null>(null);

  // Confirmación unificada
  const [confirmState, setConfirmState] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    variant: 'danger' | 'warning';
    onConfirm: () => void;
  } | null>(null);

  const handleLockSession = async () => {
    await fetch(`/api/auth/admin?slug=${encodeURIComponent(slug)}`, { method: 'DELETE' }).catch(
      () => {},
    );
    onLock();
  };

  if (store.loading && !store.tenant) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#0f0f12] flex flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <p className="text-xs font-semibold">Cargando tu panel...</p>
      </div>
    );
  }

  if (store.loadError || !store.tenant) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#0f0f12] flex items-center justify-center p-6">
        <div className="max-w-sm w-full bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-3xl p-6 text-center space-y-4">
          <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto" />
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            {store.loadError || 'No se encontró la cuenta.'}
          </p>
          <button
            type="button"
            onClick={() => void store.reload()}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  const tenant = store.tenant;
  const lic = checkTenantLicense(tenant);
  const currentScreenId = selectedScreenId || store.screens[0]?.id || '';

  const navItems: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'catalog', label: 'Catálogo', icon: Package },
    { id: 'screens', label: 'Pantallas', icon: Tv },
    { id: 'marketing', label: 'Marketing', icon: Megaphone },
    { id: 'stats', label: 'Métricas', icon: BarChart3 },
    { id: 'settings', label: 'Ajustes', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0f0f12] text-slate-900 dark:text-white flex">
      {/* SIDEBAR DESKTOP */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-white dark:bg-[#141418] border-r border-slate-200 dark:border-zinc-800 p-4 justify-between sticky top-0 h-screen">
        <div className="space-y-6">
          <div className="flex items-center gap-2.5 px-2">
            {tenant.logoUrl ? (
              <img
                src={tenant.logoUrl}
                alt={tenant.businessName}
                className="w-9 h-9 rounded-xl object-contain bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-1 shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white font-bold text-base flex items-center justify-center shrink-0">
                {tenant.businessName.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-sm font-extrabold truncate leading-tight">{tenant.businessName}</p>
              <p className="text-[11px] font-mono text-slate-400 truncate">/{tenant.slug}</p>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition ${
                    active
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800/70'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Enlaces rápidos y acciones del sidebar (sin duplicados) */}
        <div className="space-y-2 pt-4 border-t border-slate-200 dark:border-zinc-800">
          <Link
            href={`/tv/${tenant.slug}?preview=true`}
            target="_blank"
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-xs font-semibold text-slate-700 dark:text-zinc-200 transition"
          >
            <span className="flex items-center gap-2">
              <Tv className="w-3.5 h-3.5 text-blue-600" /> Vista previa TV
            </span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
          </Link>

          <Link
            href={`/m/${tenant.slug}`}
            target="_blank"
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-xs font-semibold text-slate-700 dark:text-zinc-200 transition"
          >
            <span className="flex items-center gap-2">
              <QrCode className="w-3.5 h-3.5 text-blue-600" /> Catálogo QR móvil
            </span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
          </Link>

          <div className="flex items-center justify-between gap-2 pt-1">
            <ThemeToggle variant="pill" size="sm" />
            <button
              type="button"
              onClick={handleLockSession}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold transition"
              title="Bloquear panel"
            >
              <Lock className="w-3.5 h-3.5" /> Salir
            </button>
          </div>
        </div>
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <div className="flex-1 min-w-0 flex flex-col pb-24 lg:pb-8">
        {/* Header móvil */}
        <header className="lg:hidden sticky top-0 z-30 h-14 px-4 bg-white/95 dark:bg-[#141418]/95 backdrop-blur-md border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {tenant.logoUrl ? (
              <img
                src={tenant.logoUrl}
                alt={tenant.businessName}
                className="w-8 h-8 rounded-lg object-contain bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-0.5 shrink-0"
              />
            ) : (
              <div className="w-8 h-8 rounded-lg bg-blue-600 text-white font-bold text-sm flex items-center justify-center shrink-0">
                {tenant.businessName.charAt(0).toUpperCase()}
              </div>
            )}
            <p className="text-sm font-extrabold truncate">{tenant.businessName}</p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <Link
              href={`/tv/${tenant.slug}?preview=true`}
              target="_blank"
              className="p-2 rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400"
              aria-label="Vista previa TV"
              title="Vista previa TV"
            >
              <Tv className="w-4 h-4" />
            </Link>
            <Link
              href={`/m/${tenant.slug}`}
              target="_blank"
              className="p-2 rounded-xl bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300"
              aria-label="Catálogo QR móvil"
              title="Catálogo QR móvil"
            >
              <QrCode className="w-4 h-4" />
            </Link>
            <ThemeToggle variant="icon" size="sm" />
            <button
              type="button"
              onClick={handleLockSession}
              className="p-2 rounded-xl bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300"
              aria-label="Bloquear panel"
            >
              <Lock className="w-4 h-4" />
            </button>
          </div>
        </header>

        <main className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-5 space-y-5">
          {/* Banner de licencia vencida o pausada */}
          {(lic.isExpired || lic.isPaused) && (
            <div className="p-4 rounded-2xl bg-rose-600 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <div className="text-xs">
                  <p className="font-extrabold">
                    {lic.isPaused ? 'Suscripción pausada' : 'Tu licencia ha expirado'}
                  </p>
                  <p className="text-rose-100">
                    La edición y proyección en vivo están detenidas hasta reactivar tu cuenta.
                  </p>
                </div>
              </div>
              <a
                href={getRenewalWhatsAppUrl(tenant.businessName, tenant.licenseKey)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-white text-rose-700 font-bold text-xs text-center shrink-0 hover:bg-rose-50 transition"
              >
                Renovar por WhatsApp
              </a>
            </div>
          )}

          {/* Checklist de onboarding funcional (ignora el ejemplo demo inicial sin editar) */}
          {!store.loading && (
            <OnboardingChecklist
              slug={tenant.slug}
              hasCategories={
                store.categories.length > 1 ||
                (store.categories.length === 1 && store.categories[0]?.name !== 'Destacados')
              }
              hasProducts={store.products.some(
                (p) =>
                  p.name !== 'Artículo Destacado' ||
                  p.description !== 'Ejemplo inicial editable desde tu panel de control.',
              )}
              hasPairedScreen={store.screens.some((s) => s.isPaired)}
              onCreateCategory={() => {
                setEditingCat(null);
                setCatModalOpen(true);
              }}
              onCreateProduct={() => {
                if (store.categories.length === 0) {
                  setEditingCat(null);
                  setCatModalOpen(true);
                } else {
                  setEditingProd(null);
                  setProdModalOpen(true);
                }
              }}
              onOpenTvSetup={() => {
                setActiveTab('screens');
                setScreenSubTab('hardware');
                if (store.screens[0]) setWizardScreen(store.screens[0]);
              }}
            />
          )}

          {/* Pestaña activa */}
          {activeTab === 'catalog' && (
            <CatalogTab
              loading={store.loading}
              categories={store.categories}
              products={store.products}
              currency={tenant.currency}
              onAddCategory={() => {
                setEditingCat(null);
                setCatModalOpen(true);
              }}
              onEditCategory={(cat) => {
                setEditingCat(cat);
                setCatModalOpen(true);
              }}
              onDeleteCategory={(cat) =>
                setConfirmState({
                  title: `Eliminar sección "${cat.name}"`,
                  description:
                    'Los artículos dentro de esta sección quedarán sin categoría asignada.',
                  confirmLabel: 'Eliminar',
                  variant: 'danger',
                  onConfirm: () => {
                    setConfirmState(null);
                    void store.deleteCategory(cat.id);
                  },
                })
              }
              onReorderCategories={(next) => void store.reorderCategories(next)}
              onAddProduct={() => {
                setEditingProd(null);
                setProdModalOpen(true);
              }}
              onEditProduct={(prod) => {
                setEditingProd(prod);
                setProdModalOpen(true);
              }}
              onDeleteProduct={(prod) =>
                setConfirmState({
                  title: `Eliminar "${prod.name}"`,
                  description: 'Esta acción elimina el artículo y su imagen asociada en la nube.',
                  confirmLabel: 'Eliminar',
                  variant: 'danger',
                  onConfirm: () => {
                    setConfirmState(null);
                    void store.deleteProduct(prod.id);
                  },
                })
              }
              onPatchProduct={(id, fields) => void store.patchProduct(id, fields)}
              onReorderProducts={(next) => void store.reorderProducts(next)}
            />
          )}

          {activeTab === 'screens' && (
            <ScreensTab
              tenant={tenant}
              screens={store.screens}
              categories={store.categories}
              selectedScreenId={currentScreenId}
              subTab={screenSubTab}
              onSelectScreen={(id) => setSelectedScreenId(id)}
              onChangeSubTab={setScreenSubTab}
              onCreateScreen={store.createScreen}
              onUpdateScreen={store.updateScreen}
              onUnpairScreen={(sc) =>
                setConfirmState({
                  title: `Desvincular "${sc.screenName}"`,
                  description:
                    'La Smart TV dejará de transmitir y el código quedará libre para conectar otro televisor.',
                  confirmLabel: 'Desvincular',
                  variant: 'warning',
                  onConfirm: () => {
                    setConfirmState(null);
                    void store.unpairScreen(sc.id);
                  },
                })
              }
              onDeleteScreen={(sc) =>
                setConfirmState({
                  title: `Eliminar "${sc.screenName}"`,
                  description: 'Se eliminará esta pantalla y su configuración.',
                  confirmLabel: 'Eliminar',
                  variant: 'danger',
                  onConfirm: () => {
                    setConfirmState(null);
                    void store.deleteScreen(sc.id);
                  },
                })
              }
              onOpenWizard={(sc) => setWizardScreen(sc)}
              onOpenFusion={() => setFusionModalOpen(true)}
              onDissolveFusion={(gid) => void store.dissolveFusion(gid)}
            />
          )}

          {activeTab === 'marketing' && (
            <MarketingTab
              key={store.mobilePromo?.id ?? 'promo-empty'}
              tenant={tenant}
              banners={store.banners}
              mobilePromo={store.mobilePromo}
              onCreateBanner={store.createBanner}
              onPatchBanner={(id, fields) => void store.patchBanner(id, fields)}
              onDeleteBanner={(banner: PromoBanner) =>
                setConfirmState({
                  title: 'Eliminar banner',
                  description: 'Se retirará del carrusel y se borrará su imagen almacenada.',
                  confirmLabel: 'Eliminar',
                  variant: 'danger',
                  onConfirm: () => {
                    setConfirmState(null);
                    void store.deleteBanner(banner.id);
                  },
                })
              }
              onReorderBanners={(next) => void store.reorderBanners(next)}
              onSaveMobilePromo={store.saveMobilePromo}
            />
          )}

          {activeTab === 'stats' && (
            <StatsTab
              tenant={tenant}
              screens={store.screens}
              products={store.products}
              qrHistory={store.qrHistory}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsTab
              key={tenant.id + (tenant.logoUrl ?? '')}
              tenant={tenant}
              onUpdateTenant={store.updateTenantSettings}
              onLockSession={handleLockSession}
            />
          )}
        </main>
      </div>

      {/* Navegación inferior móvil */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-[#141418]/95 backdrop-blur-md border-t border-slate-200 dark:border-zinc-800 px-2 py-1.5 grid grid-cols-5 gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-bold transition ${
                active ? 'text-blue-600 dark:text-blue-400 bg-blue-600/10' : 'text-slate-500 dark:text-zinc-400'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Modales */}
      <CategoryModal
        key={editingCat?.id ?? (catModalOpen ? 'new-cat' : 'closed-cat')}
        open={catModalOpen}
        editing={editingCat}
        onClose={() => setCatModalOpen(false)}
        onSave={store.saveCategory}
      />

      <ProductModal
        key={editingProd?.id ?? (prodModalOpen ? 'new-prod' : 'closed-prod')}
        open={prodModalOpen}
        tenantId={tenant.id}
        categories={store.categories}
        editing={editingProd}
        onClose={() => setProdModalOpen(false)}
        onSave={store.saveProduct}
      />

      <FusionModal
        key={fusionModalOpen ? 'fusion-open' : 'fusion-closed'}
        open={fusionModalOpen}
        screens={store.screens}
        onClose={() => setFusionModalOpen(false)}
        onFuse={store.fuseScreens}
      />

      <TvSetupWizardModal
        key={wizardScreen?.id ?? 'wizard-closed'}
        open={Boolean(wizardScreen)}
        slug={tenant.slug}
        screen={wizardScreen}
        categories={store.categories}
        onClose={() => setWizardScreen(null)}
        onSave={store.updateScreen}
      />

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title ?? ''}
        description={confirmState?.description ?? ''}
        confirmLabel={confirmState?.confirmLabel ?? 'Confirmar'}
        variant={confirmState?.variant ?? 'danger'}
        onCancel={() => setConfirmState(null)}
        onConfirm={() => confirmState?.onConfirm()}
      />

      {/* Toast con contraste siempre correcto en Claro y Oscuro */}
      {store.toast && (
        <div
          className={`fixed bottom-20 lg:bottom-6 right-5 z-50 px-4 py-3 rounded-2xl shadow-xl text-xs font-bold border ${
            store.toast.type === 'err'
              ? 'bg-rose-600 text-white border-rose-500'
              : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-800 dark:border-slate-200'
          }`}
        >
          {store.toast.message}
        </div>
      )}
    </div>
  );
}
