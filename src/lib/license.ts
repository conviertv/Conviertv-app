// src/lib/license.ts
// Lógica centralizada para cálculo y validación del estado de licencias en ConvierTV

import type { LicenseStatus } from './types';

export interface LicenseStatusInfo {
  isExpired: boolean;
  isPaused: boolean;
  status: LicenseStatus;
  expiresAt: string;
  daysRemaining: number;
  reason?: 'trial_ended' | 'license_expired' | 'manual_expired' | 'manual_paused';
  humanStatus: string;
}

export function checkTenantLicense(tenant: {
  licenseStatus: LicenseStatus | string;
  trialEndsAt: string;
  licenseExpiresAt?: string | null;
}): LicenseStatusInfo {
  const now = new Date();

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

    const dayWord = diffDays === 1 ? 'día restante' : 'días restantes';
    return {
      isExpired: false,
      isPaused: false,
      status: 'trial',
      expiresAt: tenant.trialEndsAt,
      daysRemaining: Math.max(0, diffDays),
      humanStatus: `Prueba (${diffDays} ${dayWord})`,
    };
  }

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

    const dayWord = diffDays === 1 ? 'día restante' : 'días restantes';
    return {
      isExpired: false,
      isPaused: false,
      status: 'active',
      expiresAt: tenant.licenseExpiresAt,
      daysRemaining: Math.max(0, diffDays),
      humanStatus: `Activa (${diffDays} ${dayWord})`,
    };
  }

  return {
    isExpired: false,
    isPaused: false,
    status: 'active',
    expiresAt: tenant.trialEndsAt,
    daysRemaining: 365,
    humanStatus: 'Licencia Activa',
  };
}

export function getRenewalWhatsAppUrl(businessName: string, licenseKey: string): string {
  const number = '5212281146267';
  const msg = encodeURIComponent(
    `Hola ConvierTV, deseo renovar la suscripción de "${businessName}" (Licencia: ${licenseKey}).`,
  );
  return `https://wa.me/${number}?text=${msg}`;
}

export function getBannerPackageWhatsAppUrl(
  businessName: string,
  packageLabel = 'Ampliación de capacidad',
): string {
  const number = '5212281146267';
  const msg = encodeURIComponent(
    `Hola ConvierTV, deseo ampliar la capacidad de mi cuenta "${businessName}" (${packageLabel}).`,
  );
  return `https://wa.me/${number}?text=${msg}`;
}
