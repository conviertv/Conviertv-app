import test from 'node:test';
import assert from 'node:assert/strict';
import { checkTenantLicense } from '../src/lib/license.ts';
import { hashPin, verifyPinHash, createSessionToken, verifySessionToken } from '../src/lib/auth.ts';
import {
  updateScreenSchema,
  updateProductSchema,
  updateTenantAdminSchema,
  fusionActionSchema,
} from '../src/lib/validation.ts';
import { isCategoryActiveAt, toYouTubeEmbed, formatCurrency } from '../src/features/tv/utils/media.ts';

test('checkTenantLicense evalúa correctamente trial, active, paused y expired', () => {
  const future = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString();
  const past = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();

  const trialOk = checkTenantLicense({ licenseStatus: 'trial', trialEndsAt: future });
  assert.equal(trialOk.isExpired, false);
  assert.equal(trialOk.isPaused, false);
  assert.equal(trialOk.status, 'trial');

  const trialExpired = checkTenantLicense({ licenseStatus: 'trial', trialEndsAt: past });
  assert.equal(trialExpired.isExpired, true);
  assert.equal(trialExpired.status, 'expired');

  const paused = checkTenantLicense({ licenseStatus: 'paused', trialEndsAt: future });
  assert.equal(paused.isPaused, true);
  assert.equal(paused.isExpired, false);

  const activeOk = checkTenantLicense({
    licenseStatus: 'active',
    trialEndsAt: past,
    licenseExpiresAt: future,
  });
  assert.equal(activeOk.isExpired, false);
  assert.equal(activeOk.status, 'active');
});

test('hashPin y verifyPinHash protegen PINs con scrypt y migran legacy plaintext', () => {
  const hashed = hashPin('482910');
  assert.ok(hashed.startsWith('scrypt$'));

  const ok = verifyPinHash('482910', hashed);
  assert.equal(ok.valid, true);
  assert.equal(ok.needsUpgrade, false);

  const bad = verifyPinHash('000000', hashed);
  assert.equal(bad.valid, false);

  const legacy = verifyPinHash('123456', '123456');
  assert.equal(legacy.valid, true);
  assert.equal(legacy.needsUpgrade, true);
});

test('createSessionToken y verifySessionToken validan rol y slug', () => {
  const token = createSessionToken({ role: 'admin', slug: 'mi-escuela' });
  assert.equal(verifySessionToken(token, 'admin', 'mi-escuela'), true);
  assert.equal(verifySessionToken(token, 'admin', 'otro-slug'), false);
  assert.equal(verifySessionToken(token, 'superadmin'), false);
});

test('Zod rechaza mass-assignment de tenantId, isPaired, viewsCount y licenseStatus', () => {
  const screenAttack = updateScreenSchema.safeParse({
    screenName: 'TV 1',
    tenantId: 'otro-tenant',
    isPaired: true,
  });
  assert.equal(screenAttack.success, false);

  const productAttack = updateProductSchema.safeParse({
    name: 'Producto',
    tenantId: 'otro-tenant',
    viewsCount: 99999,
  });
  assert.equal(productAttack.success, false);

  const tenantAdminAttack = updateTenantAdminSchema.safeParse({
    businessName: 'Mi Negocio',
    licenseStatus: 'active',
    maxScreens: 99,
  });
  assert.equal(tenantAdminAttack.success, false);

  const quadFusion = fusionActionSchema.safeParse({
    action: 'fuse',
    tenantId: 'ten-1',
    screenIds: ['s1', 's2', 's3', 's4'],
    layout: 'panoramic',
  });
  assert.equal(quadFusion.success, true);
});

test('isCategoryActiveAt soporta horarios diurnos y nocturnos (22:00 a 04:00)', () => {
  const nightCat = {
    id: 'c1',
    tenantId: 't1',
    name: 'Nocturno',
    sortOrder: 1,
    timeStart: '22:00',
    timeEnd: '04:00',
    isActive: true,
  };
  assert.equal(isCategoryActiveAt(nightCat, new Date('2026-12-30T23:30:00')), true);
  assert.equal(isCategoryActiveAt(nightCat, new Date('2026-12-30T02:15:00')), true);
  assert.equal(isCategoryActiveAt(nightCat, new Date('2026-12-30T14:00:00')), false);

  const dayCat = { ...nightCat, timeStart: '08:00', timeEnd: '14:00' };
  assert.equal(isCategoryActiveAt(dayCat, new Date('2026-12-30T10:00:00')), true);
  assert.equal(isCategoryActiveAt(dayCat, new Date('2026-12-30T18:00:00')), false);
});

test('toYouTubeEmbed y formatCurrency funcionan correctamente', () => {
  assert.ok(toYouTubeEmbed('https://youtu.be/dQw4w9WgXcQ').includes('/embed/dQw4w9WgXcQ?'));
  assert.equal(formatCurrency(150, 'MXN'), '$150');
  assert.equal(formatCurrency(99.5, 'EUR'), '€99.50');
});
