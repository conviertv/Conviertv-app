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
} from 'lucide-react';
import Link from 'next/link';
import { ThemeToggle } from '@/lib/theme';
import { checkTenantLicense } from '@/lib/license';

export default function SuperAdminPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [copiedPin, setCopiedPin] = useState<string | null>(null);

  // Modal para crear nuevo negocio
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createError, setCreateError] = useState('');

  // Modal de confirmación post-creación (muestra accesos + estado del correo)
  const [successModal, setSuccessModal] = useState<{
    businessName: string;
    slug: string;
    adminPin: string;
    ownerEmail: string;
    emailSent: boolean;
  } | null>(null);

  const [form, setForm] = useState({
    businessName: '',
    slug: '',
    ownerEmail: '',
    phone: '',
    adminPin: '',
    licenseStatus: 'active' as 'active' | 'trial',
    isPremiumEnabled: true,
  });

  const generateRandomPin = () => {
    const random = Math.floor(100000 + Math.random() * 900000).toString();
    setForm((prev) => ({ ...prev, adminPin: random }));
  };

  const handleNameChange = (name: string) => {
    // Generar slug automáticamente a partir del nombre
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

      // Intentar enviar correo de bienvenida (no bloquea si falla)
      let emailSent = false;
      try {
        const emailRes = await fetch('/api/tenants/send-welcome', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tenantId: data.id }),
        });
        emailSent = emailRes.ok;
      } catch {
        // Resend no configurado o fallo de red — no bloquear el flujo
      }

      setIsCreateModalOpen(false);
      await loadData();

      // Abrir modal de éxito con las credenciales y el estado del correo
      setSuccessModal({
        businessName: data.businessName,
        slug:         data.slug,
        adminPin:     data.adminPin,
        ownerEmail:   data.ownerEmail,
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

  useEffect(() => {
    loadData();
  }, []);

  const handleActivateLicense = async (tenantId: string) => {
    if (!confirm('¿Confirmas la activación de la licencia por 365 días ($1,500 MXN)?')) return;
    const expiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();
    const res = await fetch(`/api/tenants/${tenantId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ licenseStatus: 'active', licenseExpiresAt: expiresAt }),
    });
    if (res.ok) {
      alert('¡Licencia anual activada con éxito!');
      loadData();
    }
  };

  const handleReleaseBannerPackage = async (
    tenantId: string,
    businessName: string,
    currentMax: number,
    addCount: number,
    priceLabel: string
  ) => {
    const newMax = currentMax + addCount;
    if (
      !confirm(
        `¿Liberar paquete de ${addCount} banner${addCount > 1 ? 's' : ''} (${priceLabel}) para "${businessName}"?\n\n` +
        `• Cupo actual: ${currentMax} banners\n` +
        `• Nuevo cupo a asignar: ${newMax} banners`
      )
    ) {
      return;
    }

    try {
      const res = await fetch(`/api/tenants/${tenantId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ maxBanners: newMax }),
      });

      if (res.ok) {
        alert(`¡Paquete ${priceLabel} liberado con éxito!\n\n"${businessName}" ahora cuenta con un cupo total de ${newMax} banners.`);
        loadData();
      } else {
        alert('Error al actualizar el cupo en el servidor.');
      }
    } catch {
      alert('Error de conexión al liberar el paquete.');
    }
  };

  const handleSetCustomQuota = async (tenantId: string, businessName: string, currentMax: number) => {
    const input = prompt(
      `Ingresa el nuevo cupo total de banners para "${businessName}":`,
      currentMax.toString()
    );
    if (input === null) return;
    const parsed = parseInt(input.trim(), 10);
    if (isNaN(parsed) || parsed < 0) {
      alert('Por favor ingresa un número válido (mayor o igual a 0).');
      return;
    }

    try {
      const res = await fetch(`/api/tenants/${tenantId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ maxBanners: parsed }),
      });

      if (res.ok) {
        alert(`Cupo actualizado a ${parsed} banners para "${businessName}".`);
        loadData();
      } else {
        alert('Error al actualizar el cupo en el servidor.');
      }
    } catch {
      alert('Error de conexión al actualizar el cupo.');
    }
  };

  const handleResetDefaults = async () => {
    if (!confirm('¿Restaurar todos los datos a la versión inicial de demostración? Se recargarán platillos, categorías y pantallas demo.')) return;
    const res = await fetch('/api/db/init');
    if (res.ok) {
      alert('¡Datos restaurados a valores iniciales!');
      loadData();
    }
  };

  return (
    <div className="admin-theme min-h-screen bg-slate-50 dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 font-sans pb-16 transition-colors duration-200">
      {/* HEADER SUPERADMIN */}
      <header className="bg-white dark:bg-zinc-900 border-b border-slate-200 dark:border-zinc-800 px-6 py-4 flex items-center justify-between sticky top-0 z-30 transition-colors duration-200 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-500">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-base font-black text-slate-900 dark:text-white">Panel Maestro de Licencias (SuperAdmin)</h1>
            <p className="text-xs text-slate-500 dark:text-zinc-400">Administración de cuentas, suscripciones anuales y add-ons</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle variant="pill" size="md" />

          <button
            onClick={handleOpenCreateModal}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black transition shadow-lg shadow-amber-500/20 active:scale-95"
          >
            <Plus className="w-4 h-4" /> Nuevo Negocio
          </button>
          <button
            onClick={handleResetDefaults}
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-300 dark:hover:text-white text-xs font-bold border border-slate-200 dark:border-zinc-700 transition"
            title="Recargar datos demo"
          >
            Restaurar Datos Demo
          </button>
          <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
            PostgreSQL: Activo
          </span>
        </div>
      </header>

      {/* CONTENIDO */}
      <main className="max-w-4xl mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Building className="w-5 h-5 text-amber-500" /> Clientes y Sucursales ({tenants.length})
          </h2>
          <button
            onClick={handleOpenCreateModal}
            className="sm:hidden flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 text-zinc-950 text-xs font-black"
          >
            <Plus className="w-4 h-4" /> Crear
          </button>
        </div>

        <div className="space-y-4">
          {tenants.map((t) => {
            const lic = checkTenantLicense(t);
            return (
            <div
              key={t.id}
              className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-3xl p-5 shadow-sm dark:shadow-xl hover:border-amber-500/40 dark:hover:border-zinc-700 transition"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-zinc-800">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-black text-slate-900 dark:text-white">{t.businessName}</h3>
                    <span
                      className={`text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${
                        lic.isExpired
                          ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/30'
                          : t.licenseStatus === 'active'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/30'
                          : 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/30'
                      }`}
                    >
                      {lic.isExpired
                        ? 'Licencia Vencida'
                        : t.licenseStatus === 'active'
                        ? 'Licencia Activa'
                        : `Prueba (${lic.daysRemaining}d)`}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                    Slug: <code className="text-amber-600 dark:text-amber-400 font-mono font-bold">/{t.slug}</code> • Email:{' '}
                    <span className="text-slate-700 dark:text-zinc-300 font-medium">{t.ownerEmail}</span>
                  </p>
                  <div className="flex items-center gap-3 mt-1.5">
                    <p className="text-xs font-mono text-slate-400 dark:text-zinc-500">
                      Licencia: <span className="text-slate-700 dark:text-zinc-400 font-semibold">{t.licenseKey}</span>
                    </p>
                    <div className="flex items-center gap-1 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 px-2 py-0.5 rounded-md">
                      <Lock className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                      <span className="text-[11px] font-mono font-black text-amber-700 dark:text-amber-400">
                        PIN: {t.adminPin || '123456'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyPin(t.adminPin || '123456')}
                        className="ml-1 text-slate-400 hover:text-amber-600 dark:text-zinc-400 dark:hover:text-amber-400 transition"
                        title="Copiar PIN"
                      >
                        {copiedPin === (t.adminPin || '123456') ? (
                          <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <Link
                    href={`/tv/${t.slug}`}
                    target="_blank"
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200/80 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-200 dark:border-transparent text-xs font-bold transition"
                  >
                    <Tv className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" /> TV
                    <ExternalLink className="w-3 h-3 text-slate-400 dark:text-zinc-500" />
                  </Link>

                  <Link
                    href={`/admin/${t.slug}`}
                    target="_blank"
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200/80 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-200 dark:border-transparent text-xs font-bold transition"
                  >
                    <Smartphone className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" /> Admin
                    <ExternalLink className="w-3 h-3 text-slate-400 dark:text-zinc-500" />
                  </Link>

                  <Link
                    href={`/m/${t.slug}`}
                    target="_blank"
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200/80 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-200 dark:border-transparent text-xs font-bold transition"
                  >
                    <QrCode className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" /> Menú QR
                    <ExternalLink className="w-3 h-3 text-slate-400 dark:text-zinc-500" />
                  </Link>
                </div>
              </div>

              {/* PANEL DE CONTROL DE LA CUENTA */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mt-4">
                {/* Control 1: Activar / Renovar 365 días */}
                <div className="bg-slate-50 dark:bg-zinc-950 p-4 rounded-2xl border border-slate-200 dark:border-zinc-800/90 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800 dark:text-zinc-200 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-amber-500" /> Suscripción ConvierTV
                      </span>
                      <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                        lic.isExpired
                          ? 'bg-rose-500/20 text-rose-500'
                          : t.licenseStatus === 'active'
                          ? 'bg-emerald-500/20 text-emerald-500'
                          : 'bg-amber-500/20 text-amber-500'
                      }`}>
                        {lic.isExpired ? 'Vencida' : t.licenseStatus === 'active' ? 'Activa' : 'Prueba'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1.5 font-medium">
                      {lic.isExpired
                        ? `Venció el: ${new Date(lic.expiresAt).toLocaleDateString()}`
                        : t.licenseStatus === 'active'
                        ? `Vence: ${new Date(t.licenseExpiresAt || '').toLocaleDateString()}`
                        : `Prueba termina: ${new Date(t.trialEndsAt).toLocaleDateString()}`}
                    </p>
                    <p className="text-[10px] text-slate-400 dark:text-zinc-500 mt-2 leading-relaxed">
                      Desbloquea todo el sistema: Menú digital en vivo, Videowalls, Plantilla Cadena, Reproductor, Códigos QR y Ticker.
                    </p>
                  </div>
                  <button
                    onClick={() => handleActivateLicense(t.id)}
                    className={`mt-3 w-full py-2.5 rounded-xl text-white font-extrabold text-xs shadow transition ${
                      lic.isExpired
                        ? 'bg-rose-600 hover:bg-rose-500 animate-pulse'
                        : 'bg-emerald-600 hover:bg-emerald-500'
                    }`}
                  >
                    {lic.isExpired ? 'Reactivar Suscripción (+365 Días)' : 'Renovar +365 Días ($1,500 MXN)'}
                  </button>
                </div>

                {/* Control 2: Reglas de Contenido Incluidas */}
                <div className="bg-slate-50 dark:bg-zinc-950 p-4 rounded-2xl border border-slate-200 dark:border-zinc-800/90 flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold text-slate-800 dark:text-zinc-200 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-500" /> Límites de Contenido
                    </span>
                    <div className="mt-2.5 space-y-2">
                      <div className="flex items-center justify-between text-xs bg-white dark:bg-zinc-900 p-2 rounded-xl border border-slate-200/60 dark:border-zinc-800">
                        <span className="text-slate-600 dark:text-zinc-400 flex items-center gap-1.5 font-medium">
                          <Video className="w-3.5 h-3.5 text-amber-500" /> Video en bucle / spot
                        </span>
                        <span className="text-[11px] font-black text-slate-900 dark:text-white">
                          1 video (máx. 1 min)
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs bg-white dark:bg-zinc-900 p-2 rounded-xl border border-slate-200/60 dark:border-zinc-800">
                        <span className="text-slate-600 dark:text-zinc-400 flex items-center gap-1.5 font-medium">
                          <ImageIcon className="w-3.5 h-3.5 text-emerald-500" /> Fotos de productos
                        </span>
                        <span className="text-[11px] font-black text-emerald-600 dark:text-emerald-400">
                          Ilimitadas (Cloudinary)
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs bg-white dark:bg-zinc-900 p-2 rounded-xl border border-slate-200/60 dark:border-zinc-800">
                        <span className="text-slate-600 dark:text-zinc-400 flex items-center gap-1.5 font-medium">
                          <Tv className="w-3.5 h-3.5 text-blue-500" /> Smart TVs incluidas
                        </span>
                        <span className="text-[11px] font-black text-slate-900 dark:text-white">
                          Hasta {t.maxScreens || 3} Pantallas
                        </span>
                      </div>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-400 dark:text-zinc-500 mt-2">
                    Todo incluido sin costo extra al pagar la suscripción anual.
                  </p>
                </div>

                {/* Control 3: Liberación de Paquetes de Banners */}
                <div className="bg-slate-50 dark:bg-zinc-950 p-4 rounded-2xl border border-slate-200 dark:border-zinc-800/90 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800 dark:text-zinc-200 flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5 text-amber-500" /> Cupo de Banners Publicitarios
                      </span>
                      <span className="text-xs font-mono font-black text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-lg border border-amber-500/20">
                        {t.maxBanners} contratados
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">
                      Liberar paquete cuando el cliente confirme su pago:
                    </p>

                    <div className="grid grid-cols-3 gap-1.5 mt-2.5">
                      <button
                        onClick={() => handleReleaseBannerPackage(t.id, t.businessName, t.maxBanners, 1, '$105 MXN')}
                        className="p-2 rounded-xl bg-white hover:bg-amber-50 text-slate-800 dark:bg-zinc-900 dark:hover:bg-zinc-800 dark:text-zinc-100 border border-slate-200 dark:border-zinc-800 text-center transition flex flex-col items-center hover:border-amber-400 shadow-sm active:scale-95"
                        title="Liberar 1 Banner Individual por $105 MXN"
                      >
                        <span className="text-xs font-black">+1 Banner</span>
                        <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400 font-bold">$105</span>
                      </button>

                      <button
                        onClick={() => handleReleaseBannerPackage(t.id, t.businessName, t.maxBanners, 5, '$457 MXN')}
                        className="p-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30 text-center transition flex flex-col items-center shadow-sm active:scale-95"
                        title="Liberar Paquete de 5 Banners por $457 MXN"
                      >
                        <span className="text-xs font-black">+5 Banners</span>
                        <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400 font-black">$457</span>
                      </button>

                      <button
                        onClick={() => handleReleaseBannerPackage(t.id, t.businessName, t.maxBanners, 10, '$899 MXN')}
                        className="p-2 rounded-xl bg-white hover:bg-amber-50 text-slate-800 dark:bg-zinc-900 dark:hover:bg-zinc-800 dark:text-zinc-100 border border-slate-200 dark:border-zinc-800 text-center transition flex flex-col items-center hover:border-amber-400 shadow-sm active:scale-95"
                        title="Liberar Paquete de 10 Banners por $899 MXN"
                      >
                        <span className="text-xs font-black">+10 Banners</span>
                        <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400 font-bold">$899</span>
                      </button>
                    </div>
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-slate-200/60 dark:border-zinc-800/80 flex items-center justify-between">
                    <span className="text-[10px] text-slate-400 dark:text-zinc-500">
                      Venta adicional de banners
                    </span>
                    <button
                      onClick={() => handleSetCustomQuota(t.id, t.businessName, t.maxBanners)}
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

      {/* MODAL: DAR DE ALTA NUEVO NEGOCIO */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 dark:bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700/80 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-500">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">Dar de Alta Nuevo Negocio</h3>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400">Crea la cuenta, asigna el PIN y genera sus 3 pantallas</p>
                </div>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-400 dark:hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTenant} className="space-y-4">
              {createError && (
                <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold">
                  {createError}
                </div>
              )}

              {/* Nombre del Negocio */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-zinc-300">Nombre del Negocio / Restaurante *</label>
                <input
                  type="text"
                  required
                  value={form.businessName}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="Ej: Cafetería San Ángel"
                  className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 focus:outline-none focus:border-amber-500 transition"
                />
              </div>

              {/* Slug / URL Identificador */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-zinc-300">Slug de URL (identificador único) *</label>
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
                  URLs generadas: <span className="text-slate-600 dark:text-zinc-400">/admin/{form.slug || '...'}</span> y <span className="text-slate-600 dark:text-zinc-400">/tv/{form.slug || '...'}</span>
                </p>
              </div>

              {/* PIN de Acceso (6 dígitos) */}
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
                    <RefreshCw className="w-3 h-3" /> Generar al azar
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

              {/* Email del Dueño */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-zinc-300">Email de Contacto del Dueño</label>
                <input
                  type="email"
                  value={form.ownerEmail}
                  onChange={(e) => setForm({ ...form, ownerEmail: e.target.value })}
                  placeholder="contacto@restaurante.com"
                  className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 focus:outline-none focus:border-amber-500 transition"
                />
              </div>

              {/* Teléfono */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-zinc-300">Teléfono / WhatsApp</label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+52 55 1234 5678"
                  className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600 focus:outline-none focus:border-amber-500 transition"
                />
              </div>

              {/* Estado de Licencia */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, licenseStatus: 'active' })}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition flex flex-col items-center gap-1 ${
                    form.licenseStatus === 'active'
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-500/20 dark:border-emerald-500/50 dark:text-emerald-400'
                      : 'bg-slate-50 border-slate-200 text-slate-600 dark:bg-zinc-950 dark:border-zinc-800 dark:text-zinc-400 hover:border-slate-300 dark:hover:border-zinc-700'
                  }`}
                >
                  <span>Licencia Anual ($1,500)</span>
                  <span className="text-[10px] opacity-70">365 días activos</span>
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, licenseStatus: 'trial' })}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition flex flex-col items-center gap-1 ${
                    form.licenseStatus === 'trial'
                      ? 'bg-amber-50 border-amber-300 text-amber-800 dark:bg-amber-500/20 dark:border-amber-500/50 dark:text-amber-400'
                      : 'bg-slate-50 border-slate-200 text-slate-600 dark:bg-zinc-950 dark:border-zinc-800 dark:text-zinc-400 hover:border-slate-300 dark:hover:border-zinc-700'
                  }`}
                >
                  <span>Periodo de Prueba</span>
                  <span className="text-[10px] opacity-70">14 días gratis</span>
                </button>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-zinc-800">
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
                  {isSubmitting ? 'Creando y enviando correo...' : 'Crear Negocio'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL DE ÉXITO POST-CREACIÓN ──────────────────────────────────── */}
      {successModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700/80 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5">
            {/* Encabezado */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-500 text-xl">
                  ✓
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    ¡Negocio creado!
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                    {successModal.businessName}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSuccessModal(null)}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-400 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Estado del correo */}
            <div className={`flex items-center gap-2.5 p-3 rounded-2xl text-xs font-bold border ${
              successModal.emailSent
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/10 dark:border-emerald-500/20 dark:text-emerald-400'
                : 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-500/10 dark:border-amber-500/20 dark:text-amber-400'
            }`}>
              <span className="text-base">{successModal.emailSent ? '📧' : '⚠️'}</span>
              {successModal.emailSent
                ? `Correo de bienvenida enviado a ${successModal.ownerEmail}`
                : `No se pudo enviar el correo — comparte los accesos manualmente`}
            </div>

            {/* Credenciales */}
            <div className="space-y-3">
              {/* URL Admin */}
              <div className="bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-2xl p-3.5">
                <p className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-1">
                  URL del panel admin
                </p>
                <p className="text-xs font-mono text-amber-600 dark:text-amber-400 font-bold break-all">
                  /admin/{successModal.slug}
                </p>
              </div>

              {/* PIN */}
              <div className="bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-2xl p-3.5 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-1">
                    PIN de acceso
                  </p>
                  <p className="text-2xl font-black font-mono tracking-widest text-amber-600 dark:text-amber-400">
                    {successModal.adminPin}
                  </p>
                </div>
                <button
                  onClick={() => handleCopyPin(successModal.adminPin)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-bold border border-amber-500/20 transition"
                >
                  {copiedPin === successModal.adminPin
                    ? <><Check className="w-3.5 h-3.5" /> Copiado</>
                    : <><Copy className="w-3.5 h-3.5" /> Copiar PIN</>
                  }
                </button>
              </div>
            </div>

            {/* Botón de cierre */}
            <button
              onClick={() => setSuccessModal(null)}
              className="w-full py-2.5 rounded-2xl bg-slate-900 dark:bg-zinc-800 hover:bg-slate-800 dark:hover:bg-zinc-700 text-white font-black text-xs transition"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
