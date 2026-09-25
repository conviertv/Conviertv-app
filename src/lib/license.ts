// src/lib/license.ts
// Lógica centralizada para cálculo y validación del estado de licencias en ConvierTV

import { Tenant, LicenseStatus } from './types';

export interface LicenseStatusInfo {
  isExpired: boolean;
  isPaused: boolean;
  status: LicenseStatus;
  expiresAt: string;
  daysRemaining: number;
  reason?: 'trial_ended' | 'license_expired' | 'manual_expired' | 'manual_paused';
  humanStatus: string;
}

/**
 * Evalúa si la licencia de un tenant está vencida o pausada según su estado actual,
 * fecha de prueba (trialEndsAt) y fecha de expiración (licenseExpiresAt).
 */
export function checkTenantLicense(tenant: {
  licenseStatus: LicenseStatus | string;
  trialEndsAt: string;
  licenseExpiresAt?: string | null;
}): LicenseStatusInfo {
  const now = new Date();

  // 0. Estado 'paused' — congelado voluntariamente por el superadmin
  if (tenant.licenseStatus === 'paused') {
    const exp = tenant.licenseExpiresAt || tenant.trialEndsAt;
    return {
      isExpired: false,
      isPaused: true,
      status: 'paused',
      expiresAt: exp,
      daysRemaining: 0,
      reason: 'manual_paused',
      humanStatus: 'Suscripción Pausada',
    };
  }

  // 1. Estado explícito 'expired'
  if (tenant.licenseStatus === 'expired') {
    const exp = tenant.licenseExpiresAt || tenant.trialEndsAt;
    const diffDays = Math.ceil((new Date(exp).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return {
      isExpired: true,
      isPaused: false,
      status: 'expired',
      expiresAt: exp,
      daysRemaining: Math.min(0, diffDays),
      reason: 'manual_expired',
      humanStatus: 'Licencia Expirada',
    };
  }

  // 2. Periodo de prueba ('trial')
  if (tenant.licenseStatus === 'trial') {
    const trialEnd = new Date(tenant.trialEndsAt);
    const diffDays = Math.ceil((trialEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (trialEnd < now) {
      return {
        isExpired: true,
        isPaused: false,
        status: 'expired',
        expiresAt: tenant.trialEndsAt,
        daysRemaining: Math.min(0, diffDays),
        reason: 'trial_ended',
        humanStatus: 'Prueba Gratuita Vencida',
      };
    }

    return {
      isExpired: false,
      isPaused: false,
      status: 'trial',
      expiresAt: tenant.trialEndsAt,
      daysRemaining: Math.max(0, diffDays),
      humanStatus: `Prueba (${diffDays} días restantes)`,
    };
  }

  // 3. Licencia anual activa ('active')
  if (tenant.licenseExpiresAt) {
    const expDate = new Date(tenant.licenseExpiresAt);
    const diffDays = Math.ceil((expDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (expDate < now) {
      return {
        isExpired: true,
        isPaused: false,
        status: 'expired',
        expiresAt: tenant.licenseExpiresAt,
        daysRemaining: Math.min(0, diffDays),
        reason: 'license_expired',
        humanStatus: 'Licencia Anual Vencida',
      };
    }

    return {
      isExpired: false,
      isPaused: false,
      status: 'active',
      expiresAt: tenant.licenseExpiresAt,
      daysRemaining: Math.max(0, diffDays),
      humanStatus: `Activa (${diffDays} días restantes)`,
    };
  }

  // Activa sin fecha explícita
  return {
    isExpired: false,
    isPaused: false,
    status: 'active',
    expiresAt: tenant.trialEndsAt,
    daysRemaining: 365,
    humanStatus: 'Licencia Activa',
  };
}

/**
 * Retorna el mensaje predeterminado de WhatsApp para renovación
 */
export function getRenewalWhatsAppUrl(businessName: string, licenseKey: string): string {
  const number = '5212281146267';
  const msg = encodeURIComponent(
    `Hola ConvierTV, deseo renovar la licencia anual de mi negocio "${businessName}" (Licencia: ${licenseKey}).`
  );
  return `https://wa.me/${number}?text=${msg}`;
}

/**
 * Retorna el mensaje predeterminado de WhatsApp para solicitar paquetes de banners
 */
export function getBannerPackageWhatsAppUrl(businessName: string, packageLabel: string = 'Paquete de Banners'): string {
  const number = '5212281146267';
  const msg = encodeURIComponent(
    `Hola ConvierTV, deseo adquirir el cupo adicional de banners para mi negocio "${businessName}" (${packageLabel}).`
  );
  return `https://wa.me/${number}?text=${msg}`;
}

