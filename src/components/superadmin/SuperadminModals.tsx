'use client';

import React, { useState } from 'react';
import { X, Loader2, CheckCircle2, Copy, Check, AlertTriangle } from 'lucide-react';
import type { LicenseStatus, Tenant } from '@/lib/types';

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 40);
}

// ─── 1. Crear Cuenta ────────────────────────────────────────────────────────

interface CreateTenantModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (created: Tenant & { firstScreenCode?: string }) => void;
}

export function CreateTenantModal({ open, onClose, onCreated }: CreateTenantModalProps) {
  const [businessName, setBusinessName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugManual, setSlugManual] = useState(false);
  const [ownerEmail, setOwnerEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [licenseStatus, setLicenseStatus] = useState<LicenseStatus>('active');
  const [maxScreens, setMaxScreens] = useState(3);
  const [maxBanners, setMaxBanners] = useState(10);
  const [adminPin, setAdminPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/tenants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessName: businessName.trim(),
          slug: (slug || slugify(businessName)).trim(),
          ownerEmail: ownerEmail.trim(),
          phone: phone.trim() || null,
          licenseStatus,
          maxScreens,
          maxBanners,
          ...(adminPin.trim() ? { adminPin: adminPin.trim() } : {}),
          withDemoData: false,
        }),
      });
      const data = (await res.json()) as (Tenant & { firstScreenCode?: string; error?: string });
      if (!res.ok) {
        setError(data.error || 'No se pudo crear la cuenta.');
        return;
      }
      onCreated(data);
    } catch {
      setError('Error de conexión.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Nueva cuenta cliente"
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl max-h-[92vh] overflow-y-auto space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            Nueva cuenta cliente
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="create-business-name" className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
                Nombre comercial / Institución *
              </label>
              <input
                id="create-business-name"
                name="businessName"
                type="text"
                required
                value={businessName}
                onChange={(e) => {
                  setBusinessName(e.target.value);
                  if (!slugManual) setSlug(slugify(e.target.value));
                }}
                placeholder="Ej. Café Central"
                className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="create-slug" className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
                Slug (enlace único) *
              </label>
              <input
                id="create-slug"
                name="slug"
                type="text"
                required
                value={slug}
                onChange={(e) => {
                  setSlugManual(true);
                  setSlug(slugify(e.target.value));
                }}
                placeholder="cafe-central"
                className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="create-owner-email" className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
                Correo del dueño *
              </label>
              <input
                id="create-owner-email"
                name="ownerEmail"
                type="email"
                required
                value={ownerEmail}
                onChange={(e) => setOwnerEmail(e.target.value)}
                placeholder="cliente@correo.com"
                className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="create-phone" className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
                WhatsApp / Teléfono
              </label>
              <input
                id="create-phone"
                name="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="52 228 000 0000"
                className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <label htmlFor="create-license-status" className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
                Estado inicial
              </label>
              <select
                id="create-license-status"
                name="licenseStatus"
                value={licenseStatus}
                onChange={(e) => setLicenseStatus(e.target.value as LicenseStatus)}
                className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
              >
                <option value="active">Activa (1 año)</option>
                <option value="trial">Prueba (14 días)</option>
              </select>
            </div>
            <div className="space-y-1">
              <label htmlFor="create-max-screens" className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
                Máx. pantallas (1–8)
              </label>
              <input
                id="create-max-screens"
                name="maxScreens"
                type="number"
                min={1}
                max={8}
                value={maxScreens}
                onChange={(e) => setMaxScreens(Math.min(8, Math.max(1, Number(e.target.value) || 1)))}
                className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="create-max-banners" className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
                Máx. banners
              </label>
              <input
                id="create-max-banners"
                name="maxBanners"
                type="number"
                min={1}
                max={200}
                value={maxBanners}
                onChange={(e) => setMaxBanners(Math.min(200, Math.max(1, Number(e.target.value) || 1)))}
                className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="create-admin-pin" className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
              PIN personalizado de 6 dígitos (dejar vacío para generar automático)
            </label>
            <input
              id="create-admin-pin"
              name="adminPin"
              type="text"
              maxLength={6}
              value={adminPin}
              onChange={(e) => setAdminPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="Ej. 482910"
              className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 font-bold text-xs"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-1.5"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Crear cuenta
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── 2. Cuenta Creada (Credenciales una sola vez) ───────────────────────────

interface CreatedSuccessModalProps {
  created: (Tenant & { firstScreenCode?: string }) | null;
  onClose: () => void;
}

export function CreatedSuccessModal({ created, onClose }: CreatedSuccessModalProps) {
  const [copied, setCopied] = useState<string | null>(null);
  if (!created) return null;

  const copy = (label: string, val: string) => {
    navigator.clipboard?.writeText(val).catch(() => {});
    setCopied(label);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Cuenta creada</h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">{created.businessName}</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-500 dark:text-zinc-400">PIN Admin (guárdalo ahora)</p>
              <p className="text-xl font-mono font-black tracking-widest text-slate-900 dark:text-white">
                {created.adminPin || '******'}
              </p>
            </div>
            {created.adminPin && (
              <button
                type="button"
                onClick={() => copy('pin', created.adminPin!)}
                className="px-3 py-1.5 rounded-lg bg-blue-600/10 text-blue-700 dark:text-blue-400 font-bold flex items-center gap-1"
              >
                {copied === 'pin' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied === 'pin' ? 'Copiado' : 'Copiar'}
              </button>
            )}
          </div>

          {created.firstScreenCode && (
            <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-zinc-800">
              <div>
                <p className="text-slate-500 dark:text-zinc-400">Código TV 1</p>
                <p className="text-lg font-mono font-bold text-blue-600 dark:text-blue-400">
                  {created.firstScreenCode}
                </p>
              </div>
              <button
                type="button"
                onClick={() => copy('tv', created.firstScreenCode!)}
                className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 font-semibold flex items-center gap-1"
              >
                {copied === 'tv' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                Copiar
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm"
        >
          Listo
        </button>
      </div>
    </div>
  );
}

// ─── 3. Editar Cuenta (Negocio, Pantallas, Banners, Reset PIN) ───────────────

interface EditTenantModalProps {
  tenant: Tenant | null;
  onClose: () => void;
  onSaved: (updated: Tenant) => void;
}

export function EditTenantModal({ tenant, onClose, onSaved }: EditTenantModalProps) {
  const [businessName, setBusinessName] = useState(tenant?.businessName ?? '');
  const [ownerEmail, setOwnerEmail] = useState(tenant?.ownerEmail ?? '');
  const [phone, setPhone] = useState(tenant?.phone ?? '');
  const [currency, setCurrency] = useState(tenant?.currency ?? 'MXN');
  const [maxScreens, setMaxScreens] = useState(tenant?.maxScreens ?? 3);
  const [maxBanners, setMaxBanners] = useState(tenant?.maxBanners ?? 10);
  const [newPin, setNewPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!tenant) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (newPin && !/^\d{6}$/.test(newPin)) {
      setError('El nuevo PIN debe tener exactamente 6 dígitos.');
      return;
    }
    setLoading(true);
    try {
      const payload: Record<string, unknown> = {
        businessName: businessName.trim(),
        ownerEmail: ownerEmail.trim(),
        phone: phone.trim() || null,
        currency: currency.trim() || 'MXN',
        maxScreens,
        maxBanners,
      };
      if (newPin) payload.adminPin = newPin;

      const res = await fetch(`/api/tenants/${tenant.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as Tenant & { error?: string };
      if (!res.ok) {
        setError(data.error || 'No se pudieron guardar los cambios.');
        return;
      }
      onSaved(data);
    } catch {
      setError('Error de conexión.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Editar cuenta"
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl max-h-[92vh] overflow-y-auto space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Editar cuenta
            </h2>
            <p className="text-xs font-mono text-slate-500 dark:text-zinc-400">/{tenant.slug}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="space-y-1">
            <label htmlFor="edit-business-name" className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
              Nombre comercial / Institución
            </label>
            <input
              id="edit-business-name"
              name="businessName"
              type="text"
              required
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="edit-owner-email" className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
                Correo propietario
              </label>
              <input
                id="edit-owner-email"
                name="ownerEmail"
                type="email"
                required
                value={ownerEmail}
                onChange={(e) => setOwnerEmail(e.target.value)}
                className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="edit-phone" className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
                WhatsApp / Teléfono
              </label>
              <input
                id="edit-phone"
                name="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <label htmlFor="edit-max-screens" className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
                Máx. pantallas (1–8)
              </label>
              <input
                id="edit-max-screens"
                name="maxScreens"
                type="number"
                min={1}
                max={8}
                value={maxScreens}
                onChange={(e) => setMaxScreens(Math.min(8, Math.max(1, Number(e.target.value) || 1)))}
                className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="edit-max-banners" className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
                Máx. banners
              </label>
              <input
                id="edit-max-banners"
                name="maxBanners"
                type="number"
                min={1}
                max={200}
                value={maxBanners}
                onChange={(e) => setMaxBanners(Math.min(200, Math.max(1, Number(e.target.value) || 1)))}
                className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="edit-currency" className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
                Moneda
              </label>
              <input
                id="edit-currency"
                name="currency"
                type="text"
                maxLength={10}
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="edit-new-pin" className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
              Restablecer PIN admin (opcional, 6 dígitos)
            </label>
            <input
              id="edit-new-pin"
              name="newPin"
              type="text"
              maxLength={6}
              value={newPin}
              onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="Dejar vacío para conservar el PIN actual"
              className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 font-bold text-xs"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-1.5"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Guardar cambios
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── 4. Pausar Cuenta (guarda pauseNote real en DB) ─────────────────────────

interface PauseTenantModalProps {
  tenant: Tenant | null;
  onClose: () => void;
  onConfirm: (tenant: Tenant, note: string) => void;
}

export function PauseTenantModal({ tenant, onClose, onConfirm }: PauseTenantModalProps) {
  const [note, setNote] = useState(tenant?.pauseNote ?? '');
  if (!tenant) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Pausar cuenta ${tenant.businessName}`}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
          Pausar cuenta: {tenant.businessName}
        </h2>
        <p className="text-xs text-slate-600 dark:text-zinc-400">
          Sus Smart TVs, catálogo QR y edición en panel quedarán pausados hasta que la reactives.
        </p>

        <div className="space-y-1">
          <label htmlFor="pause-note" className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
            Nota interna (opcional, se guarda en el historial)
          </label>
          <textarea
            id="pause-note"
            name="pauseNote"
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ej. Pendiente pago de mensualidad de enero"
            className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-600 resize-none"
          />
        </div>

        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 font-bold text-xs"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => onConfirm(tenant, note.trim())}
            className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs"
          >
            Pausar ahora
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── 5. Eliminar Cuenta (confirmación doble) ────────────────────────────────

interface DeleteTenantModalProps {
  tenant: Tenant | null;
  onClose: () => void;
  onConfirm: (tenant: Tenant) => void;
}

export function DeleteTenantModal({ tenant, onClose, onConfirm }: DeleteTenantModalProps) {
  const [confirmSlug, setConfirmSlug] = useState('');
  if (!tenant) return null;

  const canDelete = confirmSlug.trim().toLowerCase() === tenant.slug.toLowerCase();

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Eliminar cuenta ${tenant.businessName}`}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              Eliminar cuenta permanentemente
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Borra DB y archivos R2 de <strong>{tenant.businessName}</strong>
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="delete-confirm-slug" className="text-xs text-slate-600 dark:text-zinc-400">
            Escribe <span className="font-mono font-bold text-rose-600">{tenant.slug}</span> para confirmar:
          </label>
          <input
            id="delete-confirm-slug"
            name="confirmSlug"
            type="text"
            value={confirmSlug}
            onChange={(e) => setConfirmSlug(e.target.value)}
            placeholder={tenant.slug}
            className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:border-rose-500"
          />
        </div>

        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 font-bold text-xs"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={!canDelete}
            onClick={() => onConfirm(tenant)}
            className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white font-bold text-xs"
          >
            Eliminar definitivamente
          </button>
        </div>
      </div>
    </div>
  );
}
