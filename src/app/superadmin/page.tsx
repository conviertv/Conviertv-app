'use client';

import React, { useState, useEffect } from 'react';
import { Tenant } from '@/lib/types';
import {
  ShieldCheck,
  Building,
  CheckCircle,
  Clock,
  Sparkles,
  PlusCircle,
  ExternalLink,
  Tv,
  Smartphone,
  QrCode,
  Calendar,
  Plus,
  Lock,
  Key,
  Copy,
  Check,
  RefreshCw,
  X,
  Video,
  Image as ImageIcon,
  Tag,
  Sliders,
  PauseCircle,
  Trash2,
  Play,
  AlertTriangle,
  Filter,
  ChevronDown,
  ChevronUp,
  Info,
} from 'lucide-react';
import Link from 'next/link';
import { ThemeToggle } from '@/lib/theme';
import { checkTenantLicense } from '@/lib/license';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';

// ─── Tipos locales ────────────────────────────────────────────────────────────

type FilterStatus = 'all' | 'active' | 'trial' | 'paused' | 'expired';

// ─── Helper de badge de estado ────────────────────────────────────────────────

function StatusBadge({ lic, licenseStatus }: { lic: ReturnType<typeof checkTenantLicense>; licenseStatus: string }) {
  if (lic.isPaused) {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/10 dark:text-sky-400 dark:border-sky-500/30">
        <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
        Pausada
      </span>
    );
  }
  if (lic.isExpired) {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/30">
        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
        Vencida
      </span>
    );
  }
  if (licenseStatus === 'active') {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/30">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        Activa
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/30">
      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
      Prueba ({lic.daysRemaining}d)
    </span>
  );
}

// ─── Componente principal ─────────────────────────────────────────────────────

export default function SuperAdminPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [copiedPin, setCopiedPin] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [expandedSubscriptions, setExpandedSubscriptions] = useState<Record<string, boolean>>({});

  // Modal para crear nuevo negocio
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createError, setCreateError] = useState('');

  // Modal de confirmación post-creación
  const [successModal, setSuccessModal] = useState<{
    businessName: string;
    slug: string;
    adminPin: string;
    ownerEmail: string;
    emailSent: boolean;
  } | null>(null);

  // Modal de Pausar suscripción
  const [pauseModal, setPauseModal] = useState<{ tenant: Tenant } | null>(null);
  const [pauseNote, setPauseNote] = useState('');
  const [isPausing, setIsPausing] = useState(false);

  // Modal de Eliminar tenant (doble confirmación)
  const [deleteModal, setDeleteModal] = useState<{ tenant: Tenant } | null>(null);
  const [deleteConfirmName, setDeleteConfirmName] = useState('');
  const [deleteAgreed, setDeleteAgreed] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  // Toast feedback
  const [toast, setToast] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);

  const triggerToast = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Modal para confirmar liberación de paquete de banners
  const [packageConfirm, setPackageConfirm] = useState<{
    tenantId: string;
    businessName: string;
    currentMax: number;
    addCount: number;
    priceLabel: string;
  } | null>(null);

  // Modal para ajustar cupo personalizado
  const [customQuotaModal, setCustomQuotaModal] = useState<{
    tenantId: string;
    businessName: string;
    currentMax: number;
    value: string;
    error: string;
  } | null>(null);

  const [isUpdatingQuota, setIsUpdatingQuota] = useState(false);

  const [form, setForm] = useState({
    businessName: '',
    slug: '',
    ownerEmail: '',
    phone: '',
    adminPin: '',
    licenseStatus: 'active' as 'active' | 'trial',
    isPremiumEnabled: true,
  });

  // ── Helpers de formulario ──────────────────────────────────────────────────

  const generateRandomPin = () => {
    const random = Math.floor(100000 + Math.random() * 900000).toString();
    setForm((prev) => ({ ...prev, adminPin: random }));
  };

  const handleNameChange = (name: string) => {
    const autoSlug = name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-');
    setForm((prev) => ({
      ...prev,
      businessName: name,
      slug: prev.slug === '' || prev.slug === autoSlug.slice(0, -1) ? autoSlug : prev.slug,
    }));
  };

  const handleOpenCreateModal = () => {
    setCreateError('');
    setForm({
      businessName: '',
      slug: '',
      ownerEmail: '',
      phone: '',
      adminPin: Math.floor(100000 + Math.random() * 900000).toString(),
      licenseStatus: 'active',
      isPremiumEnabled: true,
    });
    setIsCreateModalOpen(true);
  };

  const handleCreateTenant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.businessName.trim() || !form.slug.trim()) {
      setCreateError('Nombre y Slug son requeridos');
      return;
    }
    if (!form.adminPin || form.adminPin.length !== 6) {
      setCreateError('El PIN debe tener exactamente 6 dígitos numéricos');
      return;
    }
    setIsSubmitting(true);
    setCreateError('');
    try {
      const res = await fetch('/api/tenants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessName: form.businessName.trim(),
          slug: form.slug.trim().toLowerCase(),
          ownerEmail: form.ownerEmail.trim() || `contacto@${form.slug.trim()}.com`,
          phone: form.phone.trim() || null,
          adminPin: form.adminPin,
          licenseStatus: form.licenseStatus,
          isPremiumEnabled: form.isPremiumEnabled,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCreateError(data.error || 'Error al crear el negocio');
        return;
      }
      let emailSent = false;
      try {
        const emailRes = await fetch('/api/tenants/send-welcome', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tenantId: data.id }),
        });
        emailSent = emailRes.ok;
      } catch { /* Resend no configurado — no bloquear */ }

      setIsCreateModalOpen(false);
      await loadData();
      setSuccessModal({
        businessName: data.businessName,
        slug: data.slug,
        adminPin: data.adminPin,
        ownerEmail: data.ownerEmail,
        emailSent,
      });
    } catch {
      setCreateError('Error de conexión con el servidor');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyPin = (pin: string) => {
    navigator.clipboard.writeText(pin);
    setCopiedPin(pin);
    triggerToast('PIN copiado al portapapeles', 'info');
    setTimeout(() => setCopiedPin(null), 2000);
  };

  const loadData = async () => {
    try {
      const res = await fetch('/api/tenants');
      if (res.ok) {
        const data = await res.json();
        setTenants(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error('Error cargando tenants:', err);
    }
  };

  useEffect(() => { loadData(); }, []);

  // ── Acciones de suscripción ────────────────────────────────────────────────

  const handleActivateLicense = async (tenantId: string, businessName: string) => {
    const expiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();
    try {
      const res = await fetch(`/api/tenants/${tenantId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ licenseStatus: 'active', licenseExpiresAt: expiresAt }),
      });
      if (res.ok) {
        await loadData();
        triggerToast(`Licencia activada con éxito para "${businessName}".`, 'success');
      } else {
        triggerToast(`Error al activar la licencia de "${businessName}".`, 'error');
      }
    } catch {
      triggerToast('Error de conexión al activar la licencia.', 'error');
    }
  };

  const handlePauseConfirm = async () => {
    if (!pauseModal) return;
    setIsPausing(true);
    try {
      const res = await fetch(`/api/tenants/${pauseModal.tenant.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ licenseStatus: 'paused' }),
      });
      if (res.ok) {
        const name = pauseModal.tenant.businessName;
        setPauseModal(null);
        setPauseNote('');
        await loadData();
        triggerToast(`Suscripción pausada para "${name}".`, 'info');
      } else {
        triggerToast('Error al pausar la suscripción.', 'error');
      }
    } catch {
      triggerToast('Error de conexión al pausar la suscripción.', 'error');
    } finally {
      setIsPausing(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModal) return;
    if (deleteConfirmName.trim() !== deleteModal.tenant.businessName) {
      setDeleteError('El nombre no coincide exactamente. Intenta de nuevo.');
      return;
    }
    if (!deleteAgreed) {
      setDeleteError('Debes aceptar la advertencia para continuar.');
      return;
    }
    setIsDeleting(true);
    setDeleteError('');
    try {
      const res = await fetch(`/api/tenants/${deleteModal.tenant.id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        const deletedName = deleteModal.tenant.businessName;
        setDeleteModal(null);
        setDeleteConfirmName('');
        setDeleteAgreed(false);
        await loadData();
        triggerToast(`Negocio "${deletedName}" eliminado definitivamente.`, 'info');
      } else {
        setDeleteError(data.error || 'Error del servidor al eliminar. Intenta de nuevo.');
      }
    } catch {
      setDeleteError('Error de conexión al eliminar.');
    } finally {
      setIsDeleting(false);
    }
  };

  // ── Modales de Paquete y Cupo de Banners ────────────────────────────────────

  const handleOpenReleasePackage = (
    tenantId: string,
    businessName: string,
    currentMax: number,
    addCount: number,
    priceLabel: string,
  ) => {
    setPackageConfirm({
      tenantId,
      businessName,
      currentMax,
      addCount,
      priceLabel,
    });
  };

  const handleConfirmReleasePackage = async () => {
    if (!packageConfirm) return;
    const { tenantId, businessName, currentMax, addCount } = packageConfirm;
    const newMax = currentMax + addCount;
    setIsUpdatingQuota(true);
    try {
      const res = await fetch(`/api/tenants/${tenantId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ maxBanners: newMax }),
      });
      if (res.ok) {
        setPackageConfirm(null);
        await loadData();
        triggerToast(`Cupo ampliado a ${newMax} banners para "${businessName}".`, 'success');
      } else {
        triggerToast('Error al actualizar el cupo de banners.', 'error');
      }
    } catch {
      triggerToast('Error de conexión al actualizar el cupo.', 'error');
    } finally {
      setIsUpdatingQuota(false);
    }
  };

  const handleOpenCustomQuota = (tenantId: string, businessName: string, currentMax: number) => {
    setCustomQuotaModal({
      tenantId,
      businessName,
      currentMax,
      value: currentMax.toString(),
      error: '',
    });
  };

  const handleSaveCustomQuota = async () => {
    if (!customQuotaModal) return;
    const parsed = parseInt(customQuotaModal.value.trim(), 10);
    if (isNaN(parsed) || parsed < 0) {
      setCustomQuotaModal((prev) => (prev ? { ...prev, error: 'Ingresa un número entero válido (≥ 0).' } : null));
      return;
    }
    setIsUpdatingQuota(true);
    try {
      const res = await fetch(`/api/tenants/${customQuotaModal.tenantId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ maxBanners: parsed }),
      });
      if (res.ok) {
        const name = customQuotaModal.businessName;
        setCustomQuotaModal(null);
        await loadData();
        triggerToast(`Cupo actualizado a ${parsed} banners para "${name}".`, 'success');
      } else {
        setCustomQuotaModal((prev) => (prev ? { ...prev, error: 'Error del servidor al actualizar el cupo.' } : null));
      }
    } catch {
      setCustomQuotaModal((prev) => (prev ? { ...prev, error: 'Error de conexión con el servidor.' } : null));
    } finally {
      setIsUpdatingQuota(false);
    }
  };

  // ── Filtrado ───────────────────────────────────────────────────────────────

  const filteredTenants = tenants.filter((t) => {
    const lic = checkTenantLicense(t);
    if (filterStatus === 'all') return true;
    if (filterStatus === 'paused') return lic.isPaused;
    if (filterStatus === 'expired') return lic.isExpired && !lic.isPaused;
    if (filterStatus === 'active') return !lic.isExpired && !lic.isPaused && t.licenseStatus === 'active';
    if (filterStatus === 'trial') return !lic.isExpired && !lic.isPaused && t.licenseStatus === 'trial';
    return true;
  });

  // Contadores para el filtro
  const counts = tenants.reduce((acc, t) => {
    const lic = checkTenantLicense(t);
    acc.all++;
    if (lic.isPaused) acc.paused++;
    else if (lic.isExpired) acc.expired++;
    else if (t.licenseStatus === 'active') acc.active++;
    else if (t.licenseStatus === 'trial') acc.trial++;
    return acc;
  }, { all: 0, active: 0, trial: 0, paused: 0, expired: 0 });

  const toggleSubscriptionPanel = (id: string) => {
    setExpandedSubscriptions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="admin-theme min-h-screen bg-slate-50 dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 font-sans pb-20 md:pb-16 transition-colors duration-200">
      {/* HEADER SUPERADMIN RESPONSIVE */}
      <header className="bg-white dark:bg-zinc-900 border-b border-slate-200 dark:border-zinc-800 px-3 sm:px-6 py-3 sm:py-4 sticky top-0 z-30 transition-colors duration-200 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Logo y Título */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-500 shrink-0">
                <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <h1 className="text-sm sm:text-base font-black text-slate-900 dark:text-white leading-tight">
                  Panel Maestro
                  <span className="hidden sm:inline text-xs font-semibold text-slate-500 dark:text-zinc-400 ml-1.5">(SuperAdmin)</span>
                </h1>
                <p className="text-[10px] sm:text-xs text-slate-500 dark:text-zinc-400 line-clamp-1">
                  Cuentas, suscripciones y cuotas
                </p>
              </div>
            </div>

            {/* Acciones compactas en móvil */}
            <div className="flex sm:hidden items-center gap-1.5">
              <ThemeToggle variant="pill" size="sm" />
              <button
                onClick={handleOpenCreateModal}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-500 text-zinc-950 text-xs font-black shadow-sm active:scale-95 transition"
              >
                <Plus className="w-3.5 h-3.5" /> Nuevo
              </button>
            </div>
          </div>

          {/* Acciones en Tablet y Desktop */}
          <div className="hidden sm:flex items-center gap-2.5">
            <ThemeToggle variant="pill" size="md" />
            <button
              onClick={handleOpenCreateModal}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black transition shadow-lg shadow-amber-500/20 active:scale-95"
            >
              <Plus className="w-4 h-4" /> Nuevo Negocio
            </button>
            <span className="hidden md:inline-flex text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
              PostgreSQL: Activo
            </span>
          </div>
        </div>
      </header>

      {/* CONTENIDO PRINCIPAL ADAPTABLE: MÓVIL (1 col) -> TABLET (ancho medio) -> PC (max-w-6xl / 7xl) */}
      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6 space-y-4 sm:space-y-6">

        {/* Encabezado de sección + Botón Nuevo */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Building className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500" /> Clientes y Sucursales ({tenants.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                Supervisa y gestiona las licencias de cada negocio registrado
              </p>
            </div>
          </div>

          {/* Filtros de estado: Scroll horizontal fluido en móviles, flex-wrap en pantallas grandes */}
          <div className="overflow-x-auto pb-1 -mx-3 px-3 sm:mx-0 sm:px-0 scrollbar-none">
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-max">
              {(
                [
                  { key: 'all', label: 'Todos', count: counts.all },
                  { key: 'active', label: 'Activos', count: counts.active },
                  { key: 'trial', label: 'En Prueba', count: counts.trial },
                  { key: 'paused', label: 'Pausados', count: counts.paused },
                  { key: 'expired', label: 'Vencidos', count: counts.expired },
                ] as { key: FilterStatus; label: string; count: number }[]
              ).map(({ key, label, count }) => (
                <button
                  key={key}
                  onClick={() => setFilterStatus(key)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-xl text-xs font-bold border transition shrink-0 ${
                    filterStatus === key
                      ? 'bg-amber-500 text-zinc-950 border-amber-500 shadow-sm'
                      : 'bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 border-slate-200 dark:border-zinc-800 hover:border-amber-400 dark:hover:border-amber-500/50'
                  }`}
                >
                  {label}
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                    filterStatus === key ? 'bg-zinc-950/20 text-zinc-900' : 'bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400'
                  }`}>
                    {count}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Lista de tenants en grid: 1 columna en móvil/tablet, opción de grid fluido en monitor ancho */}
        <div className="grid grid-cols-1 gap-4 sm:gap-5">
          {filteredTenants.length === 0 && (
            <div className="text-center py-16 px-4 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-3xl text-slate-400 dark:text-zinc-500 text-sm">
              <Building className="w-8 h-8 mx-auto mb-2 text-slate-300 dark:text-zinc-700" />
              No se encontraron negocios con el estado seleccionado.
            </div>
          )}

          {filteredTenants.map((t) => {
            const lic = checkTenantLicense(t);
            const isSubscriptionExpanded = expandedSubscriptions[t.id] ?? false;

            return (
              <div
                key={t.id}
                className={`bg-white dark:bg-zinc-900 border rounded-3xl p-4 sm:p-5 lg:p-6 shadow-sm dark:shadow-xl transition ${
                  lic.isPaused
                    ? 'border-sky-200 dark:border-sky-900/60'
                    : lic.isExpired
                    ? 'border-rose-200 dark:border-rose-900/60'
                    : 'border-slate-200 dark:border-zinc-800 hover:border-amber-500/40 dark:hover:border-zinc-700'
                }`}
              >
                {/* 1. Cabecera del negocio */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-zinc-800">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white break-words">
                        {t.businessName}
                      </h3>
                      <StatusBadge lic={lic} licenseStatus={t.licenseStatus} />
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-zinc-400">
                      <span>
                        Slug: <code className="text-amber-600 dark:text-amber-400 font-mono font-bold">/{t.slug}</code>
                      </span>
                      {t.ownerEmail && (
                        <span className="hidden sm:inline text-slate-300 dark:text-zinc-700">•</span>
                      )}
                      <span className="break-all">{t.ownerEmail}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                      <p className="text-xs font-mono text-slate-400 dark:text-zinc-500">
                        Licencia: <span className="text-slate-700 dark:text-zinc-300 font-semibold">{t.licenseKey}</span>
                      </p>
                      {t.adminPin ? (
                        <div className="flex items-center gap-1 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 px-2 py-0.5 rounded-md">
                          <Lock className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
                          <span className="text-[11px] font-mono font-black text-amber-700 dark:text-amber-400">
                            PIN: {t.adminPin}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyPin(t.adminPin!)}
                            className="ml-1 text-slate-400 hover:text-amber-600 dark:text-zinc-400 dark:hover:text-amber-400 transition"
                            title="Copiar PIN"
                          >
                            {copiedPin === t.adminPin ? (
                              <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 bg-slate-100 dark:bg-zinc-800/60 border border-slate-200 dark:border-zinc-700/60 px-2 py-0.5 rounded-md" title="El PIN está protegido por seguridad">
                          <Lock className="w-3 h-3 text-slate-400 dark:text-zinc-500 shrink-0" />
                          <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-zinc-400">
                            PIN: Protegido
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Botones de accesos directos: cuadrícula compacta en móvil, fila en tablet/desktop */}
                  <div className="grid grid-cols-3 sm:flex items-center gap-2">
                    <Link
                      href={`/tv/${t.slug}`}
                      target="_blank"
                      className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200/80 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-200 dark:border-transparent text-xs font-bold transition active:scale-95 text-center"
                    >
                      <Tv className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                      <span>TV</span>
                      <ExternalLink className="w-3 h-3 text-slate-400 dark:text-zinc-500 hidden sm:inline" />
                    </Link>

                    <Link
                      href={`/admin/${t.slug}`}
                      target="_blank"
                      className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200/80 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-200 dark:border-transparent text-xs font-bold transition active:scale-95 text-center"
                    >
                      <Smartphone className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                      <span>Admin</span>
                      <ExternalLink className="w-3 h-3 text-slate-400 dark:text-zinc-500 hidden sm:inline" />
                    </Link>

                    <Link
                      href={`/m/${t.slug}`}
                      target="_blank"
                      className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200/80 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-200 dark:border-transparent text-xs font-bold transition active:scale-95 text-center"
                    >
                      <QrCode className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                      <span>Menú QR</span>
                      <ExternalLink className="w-3 h-3 text-slate-400 dark:text-zinc-500 hidden sm:inline" />
                    </Link>
                  </div>
                </div>

                {/* 2. Acordeón de Gestión de Suscripción */}
                <div className="mt-4">
                  <button
                    onClick={() => toggleSubscriptionPanel(t.id)}
                    className="w-full flex items-center justify-between px-3.5 sm:px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 hover:border-amber-500/40 text-xs font-bold text-slate-700 dark:text-zinc-300 transition"
                  >
                    <span className="flex items-center gap-2 truncate pr-2">
                      <Calendar className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span className="truncate">Gestión de Suscripción</span>
                      <span className={`hidden xs:inline-flex text-[10px] font-black uppercase px-2 py-0.5 rounded-full shrink-0 ${
                        lic.isPaused
                          ? 'bg-sky-500/20 text-sky-600 dark:text-sky-400'
                          : lic.isExpired
                          ? 'bg-rose-500/20 text-rose-500'
                          : t.licenseStatus === 'active'
                          ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                          : 'bg-amber-500/20 text-amber-600 dark:text-amber-400'
                      }`}>
                        {lic.humanStatus}
                      </span>
                    </span>
                    {isSubscriptionExpanded
                      ? <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                      : <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />}
                  </button>

                  {isSubscriptionExpanded && (
                    <div className="mt-3 space-y-3">
                      {/* Grid de Métricas de Suscripción (2 col móvil -> 3 col tablet/pc) */}
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 px-0.5">
                        <div className="bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl p-3">
                          <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 dark:text-zinc-500 mb-0.5">Creado</p>
                          <p className="text-xs font-bold text-slate-700 dark:text-zinc-200">
                            {new Date(t.createdAt).toLocaleDateString('es-MX', { year: 'numeric', month: 'short', day: 'numeric' })}
                          </p>
                        </div>
                        <div className="bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl p-3">
                          <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 dark:text-zinc-500 mb-0.5">
                            {t.licenseStatus === 'trial' ? 'Prueba termina' : 'Licencia vence'}
                          </p>
                          <p className={`text-xs font-bold ${lic.isExpired ? 'text-rose-600 dark:text-rose-400' : 'text-slate-700 dark:text-zinc-200'}`}>
                            {new Date(lic.expiresAt).toLocaleDateString('es-MX', { year: 'numeric', month: 'short', day: 'numeric' })}
                          </p>
                        </div>
                        <div className="col-span-2 md:col-span-1 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl p-3">
                          <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 dark:text-zinc-500 mb-0.5">Escaneos QR</p>
                          <p className="text-xs font-bold text-slate-700 dark:text-zinc-200">{t.totalQrScans ?? 0} registrados</p>
                        </div>
                      </div>

                      {/* Notificación cuando está pausada */}
                      {lic.isPaused && (
                        <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-sky-50 dark:bg-sky-500/10 border border-sky-200 dark:border-sky-500/30">
                          <PauseCircle className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                          <p className="text-xs text-sky-700 dark:text-sky-300 font-medium leading-relaxed">
                            Suscripción <strong>pausada temporalmente</strong>. La TV muestra pantalla de pausa y el panel admin está en solo lectura. Reactiva para reanudar cuando el cliente lo pida.
                          </p>
                        </div>
                      )}

                      {/* Botones de acción de la suscripción (1 col móvil -> 3 col tablet/pc) */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {/* Botón Activar / Renovar */}
                        <button
                          onClick={() => handleActivateLicense(t.id, t.businessName)}
                          className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl font-extrabold text-xs shadow transition active:scale-95 ${
                            lic.isExpired || lic.isPaused
                              ? 'bg-emerald-600 hover:bg-emerald-500 text-white animate-pulse'
                              : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                          }`}
                        >
                          <Play className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {lic.isExpired
                              ? 'Reactivar (+365 días)'
                              : lic.isPaused
                              ? 'Reactivar Suscripción'
                              : 'Renovar +365d ($1,500)'}
                          </span>
                        </button>

                        {/* Botón Pausar */}
                        <button
                          disabled={lic.isPaused}
                          onClick={() => { setPauseNote(''); setPauseModal({ tenant: t }); }}
                          className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl font-extrabold text-xs border transition active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed bg-sky-50 hover:bg-sky-100 text-sky-700 border-sky-200 dark:bg-sky-500/10 dark:hover:bg-sky-500/20 dark:text-sky-400 dark:border-sky-500/30"
                        >
                          <PauseCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{lic.isPaused ? 'Ya está pausada' : 'Pausar Suscripción'}</span>
                        </button>

                        {/* Botón Eliminar */}
                        <button
                          onClick={() => { setDeleteConfirmName(''); setDeleteAgreed(false); setDeleteError(''); setDeleteModal({ tenant: t }); }}
                          className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl font-extrabold text-xs border transition active:scale-95 bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 dark:text-rose-400 dark:border-rose-500/30"
                        >
                          <Trash2 className="w-3.5 h-3.5 shrink-0" />
                          <span>Eliminar Negocio</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* 3. Panel de Banners y Cuotas de Contenido (1 col móvil -> 2 col tablet/desktop) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4 pt-4 border-t border-slate-100 dark:border-zinc-800">
                  {/* Límites de contenido */}
                  <div className="bg-slate-50 dark:bg-zinc-950 p-3.5 sm:p-4 rounded-2xl border border-slate-200 dark:border-zinc-800/90 flex flex-col justify-between">
                    <div>
                      <span className="text-xs font-bold text-slate-800 dark:text-zinc-200 flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-amber-500 shrink-0" /> Límites de Contenido
                      </span>
                      <div className="mt-2 space-y-1.5 sm:space-y-2">
                        <div className="flex items-center justify-between text-xs bg-white dark:bg-zinc-900 p-2 rounded-xl border border-slate-200/60 dark:border-zinc-800">
                          <span className="text-slate-600 dark:text-zinc-400 flex items-center gap-1.5 font-medium">
                            <Video className="w-3.5 h-3.5 text-amber-500 shrink-0" /> Video spot
                          </span>
                          <span className="text-[11px] font-black text-slate-900 dark:text-white">1 (máx 1m)</span>
                        </div>
                        <div className="flex items-center justify-between text-xs bg-white dark:bg-zinc-900 p-2 rounded-xl border border-slate-200/60 dark:border-zinc-800">
                          <span className="text-slate-600 dark:text-zinc-400 flex items-center gap-1.5 font-medium">
                            <ImageIcon className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Fotos productos
                          </span>
                          <span className="text-[11px] font-black text-emerald-600 dark:text-emerald-400">Ilimitadas</span>
                        </div>
                        <div className="flex items-center justify-between text-xs bg-white dark:bg-zinc-900 p-2 rounded-xl border border-slate-200/60 dark:border-zinc-800">
                          <span className="text-slate-600 dark:text-zinc-400 flex items-center gap-1.5 font-medium">
                            <Tv className="w-3.5 h-3.5 text-blue-500 shrink-0" /> Smart TVs
                          </span>
                          <span className="text-[11px] font-black text-slate-900 dark:text-white">Hasta {t.maxScreens || 3}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Cupo de banners */}
                  <div className="bg-slate-50 dark:bg-zinc-950 p-3.5 sm:p-4 rounded-2xl border border-slate-200 dark:border-zinc-800/90 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-800 dark:text-zinc-200 flex items-center gap-1.5">
                          <Tag className="w-3.5 h-3.5 text-amber-500 shrink-0" /> Cupo de Banners
                        </span>
                        <span className="text-xs font-mono font-black text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-lg border border-amber-500/20">
                          {t.maxBanners} asignados
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">Liberar paquete pagado:</p>
                      <div className="grid grid-cols-3 gap-1.5 mt-2">
                        <button
                          onClick={() => handleOpenReleasePackage(t.id, t.businessName, t.maxBanners, 1, '$105 MXN')}
                          className="p-1.5 sm:p-2 rounded-xl bg-white hover:bg-amber-50 text-slate-800 dark:bg-zinc-900 dark:hover:bg-zinc-800 dark:text-zinc-100 border border-slate-200 dark:border-zinc-800 text-center transition flex flex-col items-center hover:border-amber-400 shadow-sm active:scale-95"
                        >
                          <span className="text-xs font-black">+1</span>
                          <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400 font-bold">$105</span>
                        </button>
                        <button
                          onClick={() => handleOpenReleasePackage(t.id, t.businessName, t.maxBanners, 5, '$457 MXN')}
                          className="p-1.5 sm:p-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30 text-center transition flex flex-col items-center shadow-sm active:scale-95"
                        >
                          <span className="text-xs font-black">+5</span>
                          <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400 font-black">$457</span>
                        </button>
                        <button
                          onClick={() => handleOpenReleasePackage(t.id, t.businessName, t.maxBanners, 10, '$899 MXN')}
                          className="p-1.5 sm:p-2 rounded-xl bg-white hover:bg-amber-50 text-slate-800 dark:bg-zinc-900 dark:hover:bg-zinc-800 dark:text-zinc-100 border border-slate-200 dark:border-zinc-800 text-center transition flex flex-col items-center hover:border-amber-400 shadow-sm active:scale-95"
                        >
                          <span className="text-xs font-black">+10</span>
                          <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400 font-bold">$899</span>
                        </button>
                      </div>
                    </div>
                    <div className="mt-2.5 pt-2 border-t border-slate-200/60 dark:border-zinc-800/80 flex items-center justify-between">
                      <span className="text-[10px] text-slate-400 dark:text-zinc-500">Venta adicional</span>
                      <button
                        onClick={() => handleOpenCustomQuota(t.id, t.businessName, t.maxBanners)}
                        className="text-[10px] font-bold text-slate-600 hover:text-amber-600 dark:text-zinc-400 dark:hover:text-amber-400 underline transition"
                      >
                        Ajustar cupo
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* ── MODAL: DAR DE ALTA NUEVO NEGOCIO ──────────────────────────────── */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 dark:bg-black/80 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700/80 rounded-t-[2rem] sm:rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-4 overflow-y-auto max-h-[88vh] sm:max-h-[90vh] animate-in slide-in-from-bottom-4 sm:zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-500 shrink-0">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">Dar de Alta Negocio</h3>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400">Crea la cuenta, asigna PIN y genera pantallas</p>
                </div>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-400 dark:hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTenant} className="space-y-3.5">
              {createError && (
                <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold">
                  {createError}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-zinc-300">Nombre del Negocio *</label>
                <input
                  type="text"
                  required
                  value={form.businessName}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="Ej: Cafetería San Ángel"
                  className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 focus:outline-none focus:border-amber-500 transition"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-zinc-300">Slug de URL *</label>
                <div className="flex items-center bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-700 rounded-xl px-3.5 py-2 focus-within:border-amber-500 transition">
                  <span className="text-xs text-slate-400 dark:text-zinc-500 select-none mr-1">/</span>
                  <input
                    type="text"
                    required
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}
                    placeholder="cafeteria-san-angel"
                    className="w-full bg-transparent text-xs text-amber-600 dark:text-amber-400 font-mono font-bold focus:outline-none"
                  />
                </div>
                <p className="text-[10px] text-slate-400 dark:text-zinc-500">
                  URLs: <span className="text-slate-600 dark:text-zinc-400">/admin/{form.slug || '...'}</span> y <span className="text-slate-600 dark:text-zinc-400">/tv/{form.slug || '...'}</span>
                </p>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 dark:text-zinc-300 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" /> PIN de Acceso Admin (6 dígitos) *
                  </label>
                  <button
                    type="button"
                    onClick={generateRandomPin}
                    className="text-[10px] text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 font-bold flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" /> Generar azar
                  </button>
                </div>
                <input
                  type="text"
                  maxLength={6}
                  required
                  value={form.adminPin}
                  onChange={(e) => setForm({ ...form, adminPin: e.target.value.replace(/\D/g, '') })}
                  placeholder="123456"
                  className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm font-mono font-bold tracking-widest text-amber-600 dark:text-amber-400 focus:outline-none focus:border-amber-500 text-center transition"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-zinc-300">Email de Contacto</label>
                  <input
                    type="email"
                    value={form.ownerEmail}
                    onChange={(e) => setForm({ ...form, ownerEmail: e.target.value })}
                    placeholder="contacto@restaurante.com"
                    className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 focus:outline-none focus:border-amber-500 transition"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-zinc-300">WhatsApp / Teléfono</label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+52 55 1234 5678"
                    className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 focus:outline-none focus:border-amber-500 transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, licenseStatus: 'active' })}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition flex flex-col items-center gap-1 ${
                    form.licenseStatus === 'active'
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-500/20 dark:border-emerald-500/50 dark:text-emerald-400'
                      : 'bg-slate-50 border-slate-200 text-slate-600 dark:bg-zinc-950 dark:border-zinc-800 dark:text-zinc-400'
                  }`}
                >
                  <span>Licencia Anual</span>
                  <span className="text-[10px] opacity-70">365 días activos</span>
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, licenseStatus: 'trial' })}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition flex flex-col items-center gap-1 ${
                    form.licenseStatus === 'trial'
                      ? 'bg-amber-50 border-amber-300 text-amber-800 dark:bg-amber-500/20 dark:border-amber-500/50 dark:text-amber-400'
                      : 'bg-slate-50 border-slate-200 text-slate-600 dark:bg-zinc-950 dark:border-zinc-800 dark:text-zinc-400'
                  }`}
                >
                  <span>Prueba Gratis</span>
                  <span className="text-[10px] opacity-70">14 días</span>
                </button>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-300 text-xs font-bold transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-zinc-950 text-xs font-black transition shadow-lg shadow-amber-500/20 flex items-center gap-1.5"
                >
                  {isSubmitting ? 'Creando...' : 'Crear Negocio'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL DE ÉXITO POST-CREACIÓN ──────────────────────────────────────── */}
      {successModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700/80 rounded-t-[2rem] sm:rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-4 animate-in slide-in-from-bottom-4 sm:zoom-in-95 duration-150">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-500 text-xl font-bold shrink-0">
                  ✓
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">¡Negocio creado!</h3>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400 truncate max-w-[200px]">{successModal.businessName}</p>
                </div>
              </div>
              <button
                onClick={() => setSuccessModal(null)}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-400 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className={`flex items-center gap-2 p-3 rounded-2xl text-xs font-bold border ${
              successModal.emailSent
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/10 dark:border-emerald-500/20 dark:text-emerald-400'
                : 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-500/10 dark:border-amber-500/20 dark:text-amber-400'
            }`}>
              <span className="text-base shrink-0">{successModal.emailSent ? '📧' : '⚠️'}</span>
              <span className="line-clamp-2">
                {successModal.emailSent
                  ? `Correo enviado a ${successModal.ownerEmail}`
                  : 'Comparte las credenciales manualmente con el cliente'}
              </span>
            </div>
            <div className="space-y-2.5">
              <div className="bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-2xl p-3">
                <p className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-0.5">URL del panel admin</p>
                <p className="text-xs font-mono text-amber-600 dark:text-amber-400 font-bold break-all">/admin/{successModal.slug}</p>
              </div>
              <div className="bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-2xl p-3 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-0.5">PIN de acceso</p>
                  <p className="text-xl sm:text-2xl font-black font-mono tracking-widest text-amber-600 dark:text-amber-400">{successModal.adminPin}</p>
                </div>
                <button
                  onClick={() => handleCopyPin(successModal.adminPin)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-bold border border-amber-500/20 transition active:scale-95"
                >
                  {copiedPin === successModal.adminPin ? <><Check className="w-3.5 h-3.5" /> Copiado</> : <><Copy className="w-3.5 h-3.5" /> Copiar PIN</>}
                </button>
              </div>
            </div>
            <button
              onClick={() => setSuccessModal(null)}
              className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-xs transition active:scale-95 shadow-lg shadow-amber-500/20 flex items-center justify-center gap-1.5"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              Entendido
            </button>
          </div>
        </div>
      )}

      {/* ── MODAL: PAUSAR SUSCRIPCIÓN ─────────────────────────────────────────── */}
      {pauseModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-zinc-900 border border-sky-200 dark:border-sky-900/60 rounded-t-[2rem] sm:rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-4 animate-in slide-in-from-bottom-4 sm:zoom-in-95 duration-150">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center shrink-0">
                <PauseCircle className="w-5 h-5 text-sky-500" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-black text-slate-900 dark:text-white">Pausar Suscripción</h3>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">{pauseModal.tenant.businessName}</p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-sky-50 dark:bg-sky-500/10 border border-sky-200 dark:border-sky-500/30 space-y-1.5 text-xs text-sky-700 dark:text-sky-300">
              <p className="font-bold flex items-center gap-1.5"><PauseCircle className="w-3.5 h-3.5 shrink-0" /> Efectos de la pausa:</p>
              <ul className="list-disc list-inside space-y-0.5 text-sky-600 dark:text-sky-400 font-medium">
                <li>La Smart TV muestra pantalla de pausa.</li>
                <li>Panel admin pasa a modo solo lectura.</li>
                <li>Los datos de productos y pantallas se conservan.</li>
              </ul>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-zinc-300">Nota interna (opcional)</label>
              <textarea
                value={pauseNote}
                onChange={(e) => setPauseNote(e.target.value)}
                placeholder="Ej: Pausa por remodelación, reactivar en 3 semanas."
                rows={3}
                className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 focus:outline-none focus:border-sky-500 transition resize-none"
              />
            </div>

            <div className="flex gap-2.5 pt-1">
              <button
                onClick={() => setPauseModal(null)}
                className="flex-1 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-300 text-xs font-bold transition active:scale-95"
              >
                Cancelar
              </button>
              <button
                onClick={handlePauseConfirm}
                disabled={isPausing}
                className="flex-1 py-2.5 rounded-2xl bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white text-xs font-black transition flex items-center justify-center gap-1.5 active:scale-95"
              >
                <PauseCircle className="w-3.5 h-3.5" />
                {isPausing ? 'Pausando...' : 'Confirmar Pausa'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: ELIMINAR NEGOCIO ───────────────────────────────────────────── */}
      {deleteModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-zinc-900 border border-rose-300 dark:border-rose-900/60 rounded-t-[2rem] sm:rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto animate-in slide-in-from-bottom-4 sm:zoom-in-95 duration-150">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5 text-rose-500" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-black text-rose-700 dark:text-rose-400">Eliminar Negocio</h3>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">{deleteModal.tenant.businessName}</p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 space-y-1.5 text-xs text-rose-700 dark:text-rose-400">
              <p className="font-black flex items-center gap-1.5"><AlertTriangle className="w-3.5 h-3.5 shrink-0" /> ACCIÓN IRREVERSIBLE</p>
              <p className="font-medium">Se borrarán de forma definitiva todos los datos:</p>
              <ul className="list-disc list-inside space-y-0.5 font-medium text-[11px]">
                <li>Productos, categorías y precios</li>
                <li>Banners y referencias de imágenes</li>
                <li>Smart TVs vinculadas e historial QR</li>
              </ul>
              <p className="font-bold text-[11px] text-rose-800 dark:text-rose-300 mt-1">
                Asegúrate de que lleve más de 3 meses sin renovar.
              </p>
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer group">
              <input
                type="checkbox"
                checked={deleteAgreed}
                onChange={(e) => setDeleteAgreed(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-rose-600 cursor-pointer shrink-0"
              />
              <span className="text-xs text-slate-700 dark:text-zinc-300 font-medium leading-tight">
                Entiendo que esta acción es <strong className="text-rose-600 dark:text-rose-400">permanente</strong> y los datos no se podrán recuperar.
              </span>
            </label>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-zinc-300">
                Escribe el nombre del negocio para confirmar:
              </label>
              <p className="text-[11px] text-rose-600 dark:text-rose-400 font-mono font-black break-words">
                {deleteModal.tenant.businessName}
              </p>
              <input
                type="text"
                value={deleteConfirmName}
                onChange={(e) => { setDeleteConfirmName(e.target.value); setDeleteError(''); }}
                placeholder="Escribe el nombre exacto..."
                className="w-full bg-slate-50 dark:bg-zinc-950 border border-rose-300 dark:border-rose-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 focus:outline-none focus:border-rose-500 transition"
              />
            </div>

            {deleteError && (
              <p className="text-xs font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl px-3 py-1.5">
                {deleteError}
              </p>
            )}

            <div className="flex gap-2.5 pt-1">
              <button
                onClick={() => setDeleteModal(null)}
                className="flex-1 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-300 text-xs font-bold transition active:scale-95"
              >
                Cancelar
              </button>
              <button
                onClick={handleDeleteConfirm}
                disabled={isDeleting || !deleteAgreed || deleteConfirmName.trim() !== deleteModal.tenant.businessName}
                className="flex-1 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-black transition flex items-center justify-center gap-1.5 active:scale-95"
              >
                <Trash2 className="w-3.5 h-3.5 shrink-0" />
                {isDeleting ? 'Eliminando...' : 'Eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: CONFIRMAR PAQUETE DE BANNERS ───────────────────────────────── */}
      {packageConfirm && (
        <ConfirmDialog
          open={true}
          variant="warning"
          title="Liberar Paquete de Banners"
          description={
            <div className="space-y-3 text-left">
              <p className="text-slate-600 dark:text-zinc-300">
                ¿Deseas liberar un paquete de{' '}
                <strong className="text-amber-500 font-bold">
                  +{packageConfirm.addCount} banner{packageConfirm.addCount > 1 ? 's' : ''}
                </strong>{' '}
                ({packageConfirm.priceLabel}) para{' '}
                <strong className="text-slate-900 dark:text-white font-bold">
                  {packageConfirm.businessName}
                </strong>
                ?
              </p>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 space-y-1.5 text-[11px] font-mono">
                <div className="flex justify-between text-slate-500 dark:text-zinc-400">
                  <span>Cupo actual:</span>
                  <span>{packageConfirm.currentMax} banners</span>
                </div>
                <div className="flex justify-between font-bold text-amber-600 dark:text-amber-400 border-t border-slate-200 dark:border-zinc-800 pt-1">
                  <span>Nuevo cupo:</span>
                  <span>{packageConfirm.currentMax + packageConfirm.addCount} banners</span>
                </div>
              </div>
            </div>
          }
          confirmLabel={isUpdatingQuota ? 'Actualizando...' : 'Confirmar Liberación'}
          cancelLabel="Cancelar"
          onCancel={() => { if (!isUpdatingQuota) setPackageConfirm(null); }}
          onConfirm={handleConfirmReleasePackage}
        />
      )}

      {/* ── MODAL: AJUSTAR CUPO PERSONALIZADO ─────────────────────────────────── */}
      {customQuotaModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-t-[2rem] sm:rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-4 animate-in slide-in-from-bottom-4 sm:zoom-in-95 duration-150">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
                <Sliders className="w-5 h-5 text-amber-500" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-black text-slate-900 dark:text-white">Ajustar Cupo de Banners</h3>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">{customQuotaModal.businessName}</p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 dark:text-zinc-300">
                Cupo total de banners permitidos
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0"
                  value={customQuotaModal.value}
                  onChange={(e) => setCustomQuotaModal({ ...customQuotaModal, value: e.target.value, error: '' })}
                  className="flex-1 bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-base font-mono font-bold text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 transition"
                  placeholder="Ej: 15"
                  autoFocus
                />
                <span className="text-xs text-slate-400 dark:text-zinc-500 font-bold pr-2">banners</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                Cupo actual: <strong className="text-slate-800 dark:text-zinc-200">{customQuotaModal.currentMax}</strong>. Puedes aumentarlo o reducirlo según el plan o acuerdo comercial.
              </p>
            </div>

            {customQuotaModal.error && (
              <p className="text-xs font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl px-3 py-2">
                {customQuotaModal.error}
              </p>
            )}

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setCustomQuotaModal(null)}
                disabled={isUpdatingQuota}
                className="flex-1 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-300 text-xs font-bold transition active:scale-95"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveCustomQuota}
                disabled={isUpdatingQuota}
                className="flex-1 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black transition flex items-center justify-center gap-1.5 active:scale-95 shadow-lg shadow-amber-500/20 disabled:opacity-40"
              >
                {isUpdatingQuota ? 'Guardando...' : 'Guardar Cupo'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── TOAST NOTIFICATION MODERNO Y RESPONSIVO ──────────────────────────── */}
      {toast && (
        <div className="fixed top-5 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 flex items-center gap-3 backdrop-blur-xl border px-4 py-3 rounded-2xl shadow-2xl transition-all duration-300 animate-in slide-in-from-top-3 fade-in bg-white/95 dark:bg-zinc-900/95 border-slate-200/80 dark:border-zinc-800 text-slate-900 dark:text-white">
          <div
            className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${
              toast.type === 'error'
                ? 'bg-rose-500/15 border-rose-500/30 text-rose-500'
                : toast.type === 'info'
                ? 'bg-sky-500/15 border-sky-500/30 text-sky-500'
                : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-500'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertTriangle className="w-4 h-4" />
            ) : toast.type === 'info' ? (
              <Info className="w-4 h-4" />
            ) : (
              <CheckCircle className="w-4 h-4" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-black truncate">{toast.text}</p>
            <p className="text-[10px] text-slate-500 dark:text-zinc-400">
              {toast.type === 'error' ? 'Ocurrió un error' : 'Sincronizado correctamente'}
            </p>
          </div>
          <button
            onClick={() => setToast(null)}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:text-zinc-500 dark:hover:text-zinc-300 transition shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
