'use client';

import React, { useState, useSyncExternalStore } from 'react';
import { Building2, KeyRound, Lock, Copy, Check, Loader2 } from 'lucide-react';
import type { Tenant } from '@/lib/types';
import { MediaUpload } from '@/components/MediaUpload';

interface SettingsTabProps {
  tenant: Tenant;
  onUpdateTenant: (fields: {
    businessName?: string;
    logoUrl?: string | null;
    phone?: string | null;
    ownerEmail?: string;
    currency?: string;
    adminPin?: string;
  }) => Promise<boolean>;
  onLockSession: () => void;
}

const emptySubscribe = () => () => {};

export function SettingsTab({ tenant, onUpdateTenant, onLockSession }: SettingsTabProps) {
  const [businessName, setBusinessName] = useState(tenant.businessName);
  const [ownerEmail, setOwnerEmail] = useState(tenant.ownerEmail);
  const [phone, setPhone] = useState(tenant.phone ?? '');
  const [currency, setCurrency] = useState(tenant.currency ?? 'MXN');
  const [logoUrl, setLogoUrl] = useState(tenant.logoUrl ?? '');
  const [newPin, setNewPin] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPin, setSavingPin] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const origin = useSyncExternalStore(
    emptySubscribe,
    () => window.location.origin,
    () => '',
  );

  const urls = [
    { label: 'Panel de control', value: `${origin}/admin/${tenant.slug}` },
    { label: 'Reproductor Smart TV', value: `${origin}/tv/${tenant.slug}` },
    { label: 'Catálogo QR móvil', value: `${origin}/m/${tenant.slug}` },
  ];

  const handleCopy = (label: string, val: string) => {
    navigator.clipboard?.writeText(val).catch(() => {});
    setCopiedUrl(label);
    setTimeout(() => setCopiedUrl(null), 1600);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    await onUpdateTenant({
      businessName: businessName.trim(),
      ownerEmail: ownerEmail.trim(),
      phone: phone.trim() || null,
      currency: currency.trim() || 'MXN',
      logoUrl: logoUrl.trim() || null,
    });
    setSavingProfile(false);
  };

  const handleSavePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(newPin)) return;
    setSavingPin(true);
    const ok = await onUpdateTenant({ adminPin: newPin });
    setSavingPin(false);
    if (ok) setNewPin('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Perfil e identidad */}
      <form
        onSubmit={handleSaveProfile}
        className="lg:col-span-7 bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm space-y-4"
      >
        <div className="flex items-center gap-2">
          <Building2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Datos e identidad visual
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label htmlFor="settings-business-name" className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
              Nombre comercial / Institución
            </label>
            <input
              id="settings-business-name"
              name="businessName"
              type="text"
              required
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="settings-owner-email" className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
              Correo electrónico
            </label>
            <input
              id="settings-owner-email"
              name="ownerEmail"
              type="email"
              required
              value={ownerEmail}
              onChange={(e) => setOwnerEmail(e.target.value)}
              className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label htmlFor="settings-phone" className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
              WhatsApp para pedidos/consultas
            </label>
            <input
              id="settings-phone"
              name="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Ej. 52 228 123 4567"
              className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="settings-currency" className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
              Moneda
            </label>
            <select
              id="settings-currency"
              name="currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white"
            >
              <option value="MXN">MXN ($)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="COP">COP ($)</option>
              <option value="PEN">PEN (S/)</option>
              <option value="ARS">ARS ($)</option>
            </select>
          </div>
        </div>

        <MediaUpload
          value={logoUrl}
          onChange={setLogoUrl}
          accept="image"
          folder="logos"
          tenantId={tenant.id}
          preserveTransparency
          label="Logotipo (PNG o WebP cuadrado recomendado)"
        />

        {/* Vista previa dual real (fondo claro y fondo TV oscuro) */}
        {logoUrl && (
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-white border border-slate-200 flex items-center gap-2.5">
              <img src={logoUrl} alt="Logo claro" className="w-10 h-10 object-contain" />
              <span className="text-[11px] font-semibold text-slate-600">Fondo Claro</span>
            </div>
            <div className="p-3 rounded-xl bg-[#0f0f12] border border-zinc-800 flex items-center gap-2.5">
              <img src={logoUrl} alt="Logo oscuro" className="w-10 h-10 object-contain" />
              <span className="text-[11px] font-semibold text-zinc-300">Fondo TV Oscuro</span>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={savingProfile}
          className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-1.5"
        >
          {savingProfile && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          Guardar cambios
        </button>
      </form>

      {/* Enlaces, PIN y Bloqueo */}
      <div className="lg:col-span-5 space-y-5">
        <section className="bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Tus enlaces directos
          </h3>
          <div className="space-y-2">
            {urls.map((u) => (
              <div
                key={u.label}
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800"
              >
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase text-slate-500">{u.label}</p>
                  <p className="text-xs font-mono text-slate-800 dark:text-zinc-200 truncate">
                    {u.value}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(u.label, u.value)}
                  className="p-2 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-blue-600 dark:text-blue-400 shrink-0"
                  title="Copiar enlace"
                >
                  {copiedUrl === u.label ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            ))}
          </div>
        </section>

        <form
          onSubmit={handleSavePin}
          className="bg-white dark:bg-[#161618] border border-slate-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm space-y-3"
        >
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Cambiar PIN de acceso
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Tu PIN se guarda encriptado. Ingresa 6 dígitos nuevos si deseas reemplazarlo.
          </p>
          <input
            id="settings-new-pin"
            name="newPin"
            autoComplete="new-password"
            aria-label="Nuevo PIN de 6 dígitos"
            type="password"
            inputMode="numeric"
            maxLength={6}
            value={newPin}
            onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="Nuevo PIN de 6 dígitos"
            className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm font-mono tracking-widest text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
          />
          <button
            type="submit"
            disabled={savingPin || newPin.length !== 6}
            className="w-full py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 disabled:opacity-40 text-xs font-bold flex items-center justify-center gap-1.5"
          >
            {savingPin && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Actualizar PIN
          </button>
        </form>

        <button
          type="button"
          onClick={onLockSession}
          className="w-full py-3 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-600 dark:text-rose-400 text-xs font-bold flex items-center justify-center gap-2 transition"
        >
          <Lock className="w-4 h-4" /> Bloquear panel (Cerrar sesión)
        </button>
      </div>
    </div>
  );
}
