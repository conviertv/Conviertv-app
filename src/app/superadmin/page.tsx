'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  Plus,
  Search,
  LogOut,
  Loader2,
  X,
} from 'lucide-react';
import type { Tenant } from '@/lib/types';
import { checkTenantLicense } from '@/lib/license';
import { ThemeToggle } from '@/lib/theme';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { KpiStrip } from '@/components/superadmin/KpiStrip';
import { TenantCard } from '@/components/superadmin/TenantCard';
import {
  CreateTenantModal,
  CreatedSuccessModal,
  EditTenantModal,
  PauseTenantModal,
  DeleteTenantModal,
} from '@/components/superadmin/SuperadminModals';

type FilterTab = 'all' | 'active' | 'trial' | 'paused' | 'expired';

export default function SuperAdminPage() {
  const router = useRouter();
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterTab>('all');
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState<{ msg: string; type: 'ok' | 'err' } | null>(null);

  // Modales
  const [createOpen, setCreateOpen] = useState(false);
  const [createdTenant, setCreatedTenant] = useState<(Tenant & { firstScreenCode?: string }) | null>(null);
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);
  const [pausingTenant, setPausingTenant] = useState<Tenant | null>(null);
  const [deletingTenant, setDeletingTenant] = useState<Tenant | null>(null);
  const [renewingTenant, setRenewingTenant] = useState<Tenant | null>(null);

  const notify = useCallback((msg: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const loadTenants = useCallback(async () => {
    try {
      const res = await fetch('/api/tenants', { cache: 'no-store' });
      if (res.status === 401) {
        router.push('/superadmin/login');
        return;
      }
      if (!res.ok) throw new Error('Error al cargar cuentas');
      const data = (await res.json()) as Tenant[];
      setTenants(data);
    } catch {
      notify('No se pudo cargar la lista de cuentas', 'err');
    } finally {
      setLoading(false);
    }
  }, [router, notify]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadTenants();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadTenants]);

  const filteredTenants = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tenants.filter((t) => {
      const lic = checkTenantLicense(t);
      if (filter === 'active' && (lic.status !== 'active' || lic.isExpired || lic.isPaused)) return false;
      if (filter === 'trial' && (lic.status !== 'trial' || lic.isExpired || lic.isPaused)) return false;
      if (filter === 'paused' && !lic.isPaused) return false;
      if (filter === 'expired' && !lic.isExpired) return false;

      if (q) {
        const hay = `${t.businessName} ${t.slug} ${t.ownerEmail} ${t.phone ?? ''} ${t.licenseKey}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tenants, filter, search]);

  const handleLogout = async () => {
    await fetch('/api/auth/superadmin', { method: 'DELETE' }).catch(() => {});
    router.push('/superadmin/login');
    router.refresh();
  };

  // Renovación segura: suma +365 días sobre max(ahora, vencimiento actual) sin perder días vigentes
  const handleConfirmRenew = async () => {
    if (!renewingTenant) return;
    const t = renewingTenant;
    setRenewingTenant(null);
    setBusyId(t.id);
    try {
      const baseDate = Math.max(
        Date.now(),
        t.licenseExpiresAt ? new Date(t.licenseExpiresAt).getTime() : 0,
      );
      const nextExp = new Date(baseDate + 365 * 24 * 60 * 60 * 1000).toISOString();
      const res = await fetch(`/api/tenants/${t.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          licenseStatus: 'active',
          licenseExpiresAt: nextExp,
          pauseNote: null,
        }),
      });
      if (!res.ok) throw new Error();
      await loadTenants();
      notify(`Licencia de ${t.businessName} renovada (+365 días).`);
    } catch {
      notify('Error al renovar la licencia.', 'err');
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmPause = async (t: Tenant, note: string) => {
    setPausingTenant(null);
    setBusyId(t.id);
    try {
      const res = await fetch(`/api/tenants/${t.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ licenseStatus: 'paused', pauseNote: note || null }),
      });
      if (!res.ok) throw new Error();
      await loadTenants();
      notify(`${t.businessName} pausado.`);
    } catch {
      notify('Error al pausar cuenta.', 'err');
    } finally {
      setBusyId(null);
    }
  };

  const handleResume = async (t: Tenant) => {
    setBusyId(t.id);
    try {
      // No promover silenciosamente un trial a licencia pagada activa al reactivar:
      // solo restaurar 'active' si ya tiene una licencia anual/mensual vigente (licenseExpiresAt > ahora).
      const now = Date.now();
      const hasPaidExpiry =
        Boolean(t.licenseExpiresAt) && new Date(t.licenseExpiresAt!).getTime() > now;
      const nextStatus: 'active' | 'trial' = hasPaidExpiry ? 'active' : 'trial';

      const res = await fetch(`/api/tenants/${t.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ licenseStatus: nextStatus, pauseNote: null }),
      });
      if (!res.ok) throw new Error();
      await loadTenants();
      notify(
        `${t.businessName} reactivado (${nextStatus === 'trial' ? 'en prueba' : 'licencia activa'}).`,
      );
    } catch {
      notify('Error al reactivar cuenta.', 'err');
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async (t: Tenant) => {
    setDeletingTenant(null);
    setBusyId(t.id);
    try {
      const res = await fetch(`/api/tenants/${t.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      setTenants((prev) => prev.filter((item) => item.id !== t.id));
      notify(`${t.businessName} eliminado permanentemente.`);
    } catch {
      notify('Error al eliminar cuenta.', 'err');
    } finally {
      setBusyId(null);
    }
  };

  const handleResendWelcome = async (t: Tenant) => {
    setBusyId(t.id);
    try {
      const res = await fetch('/api/tenants/send-welcome', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tenantId: t.id }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || 'Error enviando correo');
      notify(`Correo enviado a ${t.ownerEmail}`);
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Error al enviar correo', 'err');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0f0f12] text-slate-900 dark:text-white">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#141418]/95 backdrop-blur-md border-b border-slate-200 dark:border-zinc-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-extrabold leading-tight">
                ConvierTV · Panel Maestro
              </h1>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400 hidden sm:block">
                Gestión de clientes, licencias y capacidad de pantallas
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle variant="pill" size="sm" />
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition active:scale-95 whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Nueva cuenta</span>
              <span className="sm:hidden">Nueva</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="p-2 rounded-xl bg-slate-100 hover:bg-rose-500/10 text-slate-600 hover:text-rose-600 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:text-rose-400 transition shrink-0"
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <KpiStrip tenants={tenants} />

        {/* Buscador y Filtros */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="superadmin-search"
              name="search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nombre, slug, correo, teléfono o licencia..."
              aria-label="Buscar cuentas"
              className="w-full bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-xl pl-10 pr-9 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-600"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200"
                aria-label="Limpiar búsqueda"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {(
              [
                { id: 'all', label: 'Todas' },
                { id: 'active', label: 'Activas' },
                { id: 'trial', label: 'Prueba' },
                { id: 'paused', label: 'Pausadas' },
                { id: 'expired', label: 'Vencidas' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                  filter === tab.id
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Listado */}
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-2 text-slate-500">
            <Loader2 className="w-7 h-7 animate-spin text-blue-600" />
            <p className="text-xs font-semibold">Cargando cuentas...</p>
          </div>
        ) : filteredTenants.length === 0 ? (
          <div className="bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-2xl p-10 text-center space-y-2">
            <p className="text-sm font-bold text-slate-700 dark:text-zinc-200">
              No se encontraron cuentas
            </p>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Ajusta los filtros o crea una nueva cuenta desde el botón superior.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTenants.map((tenant) => (
              <TenantCard
                key={tenant.id}
                tenant={tenant}
                busy={busyId === tenant.id}
                onEdit={(t) => setEditingTenant(t)}
                onRenew={(t) => setRenewingTenant(t)}
                onPause={(t) => setPausingTenant(t)}
                onResume={handleResume}
                onDelete={(t) => setDeletingTenant(t)}
                onResendWelcome={handleResendWelcome}
              />
            ))}
          </div>
        )}
      </main>

      {/* Modales */}
      <CreateTenantModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={(created) => {
          setCreateOpen(false);
          setCreatedTenant(created);
          void loadTenants();
        }}
      />
      <CreatedSuccessModal created={createdTenant} onClose={() => setCreatedTenant(null)} />
      <EditTenantModal
        key={editingTenant?.id ?? 'edit-closed'}
        tenant={editingTenant}
        onClose={() => setEditingTenant(null)}
        onSaved={() => {
          setEditingTenant(null);
          void loadTenants();
          notify('Cuenta actualizada correctamente.');
        }}
      />
      <PauseTenantModal
        key={pausingTenant?.id ?? 'pause-closed'}
        tenant={pausingTenant}
        onClose={() => setPausingTenant(null)}
        onConfirm={handleConfirmPause}
      />
      <DeleteTenantModal
        key={deletingTenant?.id ?? 'delete-closed'}
        tenant={deletingTenant}
        onClose={() => setDeletingTenant(null)}
        onConfirm={handleConfirmDelete}
      />
      <ConfirmDialog
        open={Boolean(renewingTenant)}
        variant="info"
        title="Confirmar renovación (+365 días)"
        description={
          renewingTenant
            ? `Se sumarán 365 días a la vigencia de "${renewingTenant.businessName}" (conservando los días vigentes si aún no vence).`
            : ''
        }
        confirmLabel="Renovar +365 días"
        onCancel={() => setRenewingTenant(null)}
        onConfirm={handleConfirmRenew}
      />

      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl shadow-xl text-xs font-bold border ${
            toast.type === 'err'
              ? 'bg-rose-600 text-white border-rose-500'
              : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-800 dark:border-slate-200'
          }`}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}
