'use client';

import React, { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { Loader2, RefreshCw, AlertCircle } from 'lucide-react';
import { useTvSync } from '@/features/tv/hooks/useTvSync';
import { useTvClock } from '@/features/tv/hooks/useTvClock';
import { useTvControls } from '@/features/tv/hooks/useTvControls';
import { useWakeLockAndBurnIn } from '@/features/tv/hooks/useWakeLockAndBurnIn';
import { filterActiveProducts } from '@/features/tv/utils/media';
import { PairingScreen } from '@/features/tv/components/PairingScreen';
import { LicenseOverlay } from '@/features/tv/components/LicenseOverlay';
import { TvDock } from '@/features/tv/components/TvDock';
import { ControlToolbar } from '@/features/tv/components/ControlToolbar';
import { SuperTemplate } from '@/features/tv/templates/SuperTemplate';
import { BannersTemplate } from '@/features/tv/templates/BannersTemplate';
import { CadenaTemplate } from '@/features/tv/templates/CadenaTemplate';
import { MenuTemplate } from '@/features/tv/templates/MenuTemplate';
import { ReproductorTemplate } from '@/features/tv/templates/ReproductorTemplate';
import { PanoramicLayout } from '@/features/tv/templates/fusion/PanoramicLayout';
import { CategorySplitLayout } from '@/features/tv/templates/fusion/CategorySplitLayout';
import { ComplementaryLayout } from '@/features/tv/templates/fusion/ComplementaryLayout';

const emptySubscribe = () => () => {};

function readStoredScreenId(slug: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(`ptv_assigned_screen_${slug}`);
  } catch {
    return null;
  }
}

export default function TvPage() {
  const params = useParams<{ slug: string }>();
  const searchParams = useSearchParams();
  const slug = String(params?.slug || '').toLowerCase();

  const isPreview = searchParams.get('preview') === 'true';
  const queryScreenId = searchParams.get('screenId');
  const queryCode = searchParams.get('code') || '';

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const storedScreenId = useSyncExternalStore(
    emptySubscribe,
    () => readStoredScreenId(slug),
    () => null,
  );

  // Override manual tras vincular o desvincular en esta sesión
  const [sessionOverride, setSessionOverride] = useState<{ has: boolean; id: string | null }>({
    has: false,
    id: null,
  });

  const activeScreenId = isPreview
    ? queryScreenId || 'preview'
    : sessionOverride.has
      ? sessionOverride.id
      : storedScreenId;

  const handleUnpaired = useCallback(() => {
    setSessionOverride({ has: true, id: null });
  }, []);

  if (!mounted && !isPreview) {
    return (
      <div className="h-screen w-screen bg-slate-50 dark:bg-[#0f0f12] text-slate-700 dark:text-zinc-200 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
        <p className="text-sm font-semibold">Conectando pantalla...</p>
      </div>
    );
  }

  if (!activeScreenId) {
    return (
      <PairingScreen
        slug={slug}
        initialCode={queryCode}
        onPaired={(id) => setSessionOverride({ has: true, id })}
      />
    );
  }

  return (
    <TvPlayer
      slug={slug}
      screenId={activeScreenId}
      isPreview={isPreview}
      onUnpaired={handleUnpaired}
    />
  );
}

interface TvPlayerProps {
  slug: string;
  screenId: string;
  isPreview: boolean;
  onUnpaired: () => void;
}

function TvPlayer({ slug, screenId, isPreview, onUnpaired }: TvPlayerProps) {
  const {
    tenant,
    screens,
    products,
    categories,
    banners,
    locked,
    lockReason,
    loading,
    error,
    isOnline,
    retry,
  } = useTvSync({ slug, screenId, isPreview, onUnpaired });

  const { now, formattedTime } = useTvClock();
  const { prefs, showControls, isFullscreen, togglePref, toggleFullscreen } = useTvControls(
    slug,
    isPreview,
  );
  const { shiftX, shiftY } = useWakeLockAndBurnIn(isPreview);

  const currentScreen = useMemo(() => {
    if (screens.length === 0) return null;
    return screens.find((s) => s.id === screenId) || screens[0];
  }, [screens, screenId]);

  const activeProducts = useMemo(
    () => filterActiveProducts(products, categories, now, currentScreen?.assignedCategoryId),
    [products, categories, now, currentScreen?.assignedCategoryId],
  );

  // Timers unificados de rotación (funcionan en plantillas estándar Y modos de fusión)
  const intervalMs = Math.max(3, currentScreen?.carouselIntervalSeconds || 8) * 1000;
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setTick((t) => t + 1);
    }, intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);

  const origin = useSyncExternalStore(
    emptySubscribe,
    () => window.location.origin,
    () => '',
  );
  const mobileUrl = origin ? `${origin}/m/${slug}` : `/m/${slug}`;

  if (loading && !tenant) {
    return (
      <div className="h-screen w-screen bg-slate-50 dark:bg-[#0f0f12] text-slate-700 dark:text-zinc-200 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
        <p className="text-sm font-semibold">Conectando pantalla...</p>
      </div>
    );
  }

  if (error && !tenant) {
    return (
      <div className="h-screen w-screen bg-slate-50 dark:bg-[#0f0f12] text-slate-900 dark:text-white flex items-center justify-center p-8">
        <div className="max-w-md w-full bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-3xl p-8 text-center space-y-4 shadow-xl">
          <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
          <h1 className="text-xl font-bold">No se pudo iniciar la pantalla</h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400">{error}</p>
          <button
            type="button"
            onClick={retry}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition"
          >
            <RefreshCw className="w-4 h-4" /> Reintentar
          </button>
        </div>
      </div>
    );
  }

  if (tenant && (locked || tenant.isLicenseExpired || tenant.licenseStatus === 'paused')) {
    return (
      <LicenseOverlay
        tenant={tenant}
        reason={lockReason ?? (tenant.licenseStatus === 'paused' ? 'paused' : 'expired')}
        onRetry={retry}
      />
    );
  }

  if (!tenant || !currentScreen) {
    return (
      <div className="h-screen w-screen bg-slate-50 dark:bg-[#0f0f12] flex items-center justify-center text-slate-500">
        <p className="text-sm font-semibold">Configurando pantalla...</p>
      </div>
    );
  }

  const isFused =
    Boolean(currentScreen.fusionGroupId) &&
    Boolean(currentScreen.fusionRole) &&
    currentScreen.fusionRole !== 'independent';

  const isReproductor = !isFused && currentScreen.displayMode === 'reproductor';
  const showFooterDock =
    !isReproductor && !(isFused && currentScreen.fusionLayout === 'panoramic');

  const renderMainContent = () => {
    if (isFused) {
      if (currentScreen.fusionLayout === 'panoramic') {
        return (
          <PanoramicLayout
            screen={currentScreen}
            banners={banners}
            bannerIndex={tick}
            isOnline={isOnline}
          />
        );
      }
      if (currentScreen.fusionLayout === 'category_split') {
        return (
          <CategorySplitLayout
            screen={currentScreen}
            products={activeProducts}
            categories={categories}
            currency={tenant.currency}
            pageIndex={tick}
          />
        );
      }
      return (
        <ComplementaryLayout
          screen={currentScreen}
          products={activeProducts}
          banners={banners}
          currency={tenant.currency}
          pageIndex={tick}
          bannerIndex={tick}
          isOnline={isOnline}
          mobileUrl={mobileUrl}
        />
      );
    }

    switch (currentScreen.displayMode) {
      case 'banners':
        return (
          <BannersTemplate
            banners={banners}
            orientation={currentScreen.orientation}
            bannerIndex={tick}
          />
        );
      case 'cadena':
        return (
          <CadenaTemplate
            screen={currentScreen}
            products={activeProducts}
            banners={banners}
            currency={tenant.currency}
            pageIndex={tick}
            bannerIndex={tick}
            isOnline={isOnline}
          />
        );
      case 'menu':
        return (
          <MenuTemplate
            products={activeProducts}
            categories={categories}
            orientation={currentScreen.orientation}
            currency={tenant.currency}
          />
        );
      case 'reproductor':
        return (
          <ReproductorTemplate
            tenant={tenant}
            screen={currentScreen}
            banners={banners}
            bannerIndex={tick}
            formattedTime={formattedTime}
            isOnline={isOnline}
            prefs={prefs}
            mobileUrl={mobileUrl}
          />
        );
      case 'super':
      default:
        return (
          <SuperTemplate
            products={activeProducts}
            orientation={currentScreen.orientation}
            currency={tenant.currency}
            pageIndex={tick}
          />
        );
    }
  };

  return (
    <main
      className="h-screen w-screen overflow-hidden bg-slate-50 dark:bg-[#0f0f12] text-slate-900 dark:text-white flex flex-col select-none"
      style={{
        transform: shiftX || shiftY ? `translate3d(${shiftX}px, ${shiftY}px, 0)` : undefined,
        transition: 'transform 1.2s ease',
      }}
    >
      {renderMainContent()}

      {showFooterDock && (
        <TvDock
          tenant={tenant}
          screen={currentScreen}
          formattedTime={formattedTime}
          isOnline={isOnline}
          prefs={prefs}
          mobileUrl={mobileUrl}
        />
      )}

      {!isPreview && (
        <ControlToolbar
          visible={showControls}
          prefs={prefs}
          isFullscreen={isFullscreen}
          onTogglePref={togglePref}
          onToggleFullscreen={toggleFullscreen}
        />
      )}
    </main>
  );
}
