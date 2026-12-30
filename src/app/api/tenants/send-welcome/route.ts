export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { isSuperadmin } from '@/lib/api-auth';
import { rateLimit, clientIp, TOO_MANY } from '@/lib/rate-limit';
import { Resend } from 'resend';
import { getTenantById } from '@/lib/db/queries';
import { queryDb } from '@/lib/db/client';

const APP_URL = (process.env.NEXT_PUBLIC_APP_URL ?? '').replace(/\/$/, '');
const FROM_EMAIL = process.env.RESEND_FROM_EMAIL ?? 'ConvierTV <hola@convierte.tv>';

// POST /api/tenants/send-welcome
// body: { tenantId: string }
// Envía el correo de bienvenida al ownerEmail del tenant recién creado.
export async function POST(req: NextRequest) {
  if (!process.env.RESEND_API_KEY) {
    return NextResponse.json(
      { error: 'RESEND_API_KEY no configurada en el servidor' },
      { status: 503 },
    );
  }

  const resend = new Resend(process.env.RESEND_API_KEY);

  try {
    const { tenantId } = await req.json();
    if (!tenantId) {
      return NextResponse.json({ error: 'tenantId es requerido' }, { status: 400 });
    }

    const tenant = await getTenantById(tenantId);
    if (!tenant) {
      return NextResponse.json({ error: 'Tenant no encontrado' }, { status: 404 });
    }

    // Solo superadmin, o el correo inicial de un negocio recién creado (registro público)
    const isRecent = Date.now() - new Date(tenant.createdAt).getTime() < 15 * 60 * 1000;
    if (!isSuperadmin(req) && !isRecent) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }
    if (!isSuperadmin(req) && !rateLimit(`welcome:${clientIp(req)}`, 10, 60 * 60 * 1000)) {
      return NextResponse.json(TOO_MANY, { status: 429 });
    }

    // Obtener la primera pantalla del tenant para el código de emparejamiento
    const screens = await queryDb<{ pairing_code: string; screen_name: string }>(
      `SELECT pairing_code, screen_name FROM screens WHERE tenant_id = $1 ORDER BY id ASC LIMIT 1`,
      [tenantId],
    );
    const firstScreen = screens[0] ?? null;

    const adminUrl  = `${APP_URL}/admin/${tenant.slug}`;
    const menuUrl   = `${APP_URL}/m/${tenant.slug}`;
    const tvUrl     = `${APP_URL}/tv/${tenant.slug}`;

    // Obtener PIN de forma interna y aislada para el correo de credenciales
    const pinRows = await queryDb<{ admin_pin: string }>(
      `SELECT admin_pin FROM tenants WHERE id = $1`,
      [tenantId],
    );
    const adminPin = pinRows[0]?.admin_pin ?? '123456';

    const html = buildEmailHtml({
      businessName:  tenant.businessName,
      ownerEmail:    tenant.ownerEmail,
      adminUrl,
      menuUrl,
      tvUrl,
      adminPin,
      pairingCode:   firstScreen?.pairing_code ?? null,
      screenName:    firstScreen?.screen_name ?? null,
      licenseStatus: tenant.licenseStatus,
      trialEndsAt:   tenant.trialEndsAt,
    });

    const { error } = await resend.emails.send({
      from: FROM_EMAIL,
      to:   tenant.ownerEmail,
      subject: `¡Bienvenido a ConvierTV! — Tus accesos para ${tenant.businessName}`,
      html,
    });

    if (error) {
      console.error('[send-welcome] Resend error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, sentTo: tenant.ownerEmail });
  } catch (err: unknown) {
    console.error('[API]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

// ─── Plantilla de correo ──────────────────────────────────────────────────────

interface EmailData {
  businessName:  string;
  ownerEmail:    string;
  adminUrl:      string;
  menuUrl:       string;
  tvUrl:         string;
  adminPin:      string;
  pairingCode:   string | null;
  screenName:    string | null;
  licenseStatus: string;
  trialEndsAt:   string;
}

const escHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

function buildEmailHtml(input: EmailData): string {
  const d: EmailData = {
    ...input,
    businessName: escHtml(input.businessName),
    ownerEmail: escHtml(input.ownerEmail),
    screenName: input.screenName ? escHtml(input.screenName) : null,
    pairingCode: input.pairingCode ? escHtml(input.pairingCode) : null,
    adminPin: escHtml(input.adminPin),
  };
  const trialDate = new Date(d.trialEndsAt).toLocaleDateString('es-MX', {
    year: 'numeric', month: 'long', day: 'numeric',
  });

  const pairingSection = d.pairingCode
    ? `
      <tr>
        <td style="padding: 24px 32px 0;">
          <div style="background:#1a1c26;border:1px solid rgba(245,158,11,0.25);border-radius:16px;padding:20px;">
            <p style="margin:0 0 4px;font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#6b7280;">
              Código de emparejamiento — ${d.screenName ?? 'Pantalla 1'}
            </p>
            <p style="margin:0;font-size:32px;font-weight:900;letter-spacing:0.18em;color:#f59e0b;font-family:monospace;">
              ${d.pairingCode}
            </p>
            <p style="margin:8px 0 0;font-size:12px;color:#6b7280;line-height:1.5;">
              En la Smart TV abre el navegador, entra a <strong style="color:#9ca3af;">${d.tvUrl}</strong>
              e ingresa este código cuando se te pida.
            </p>
          </div>
        </td>
      </tr>`
    : '';

  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>Bienvenido a ConvierTV</title></head>
<body style="margin:0;padding:0;background:#09090b;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#09090b;padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#111318;border:1px solid rgba(255,255,255,0.08);border-radius:24px;overflow:hidden;">

          <!-- HEADER -->
          <tr>
            <td style="background:linear-gradient(135deg,#b45309,#f59e0b);padding:28px 32px;">
              <table cellpadding="0" cellspacing="0">
                <tr>
                  <td style="width:40px;height:40px;background:rgba(0,0,0,0.2);border-radius:12px;text-align:center;vertical-align:middle;">
                    <span style="font-size:20px;">📺</span>
                  </td>
                  <td style="padding-left:12px;">
                    <p style="margin:0;font-size:18px;font-weight:900;color:#0f0f0f;letter-spacing:-0.02em;">ConvierTV</p>
                    <p style="margin:0;font-size:11px;color:rgba(0,0,0,0.6);font-weight:600;">Digital Signage &amp; Menú Interactivo</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- SALUDO -->
          <tr>
            <td style="padding:32px 32px 0;">
              <p style="margin:0 0 8px;font-size:22px;font-weight:900;color:#f9fafb;line-height:1.3;">
                ¡Bienvenido a ConvierTV, <span style="color:#f59e0b;">${d.businessName}</span>! 🎉
              </p>
              <p style="margin:0;font-size:14px;color:#9ca3af;line-height:1.6;">
                Tu sistema de cartelera digital ya está listo. Aquí están todos tus accesos
                para empezar a transformar tus pantallas en este momento.
              </p>
            </td>
          </tr>

          <!-- CREDENCIALES PANEL ADMIN -->
          <tr>
            <td style="padding:24px 32px 0;">
              <p style="margin:0 0 12px;font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#6b7280;">
                Tu panel de administración
              </p>
              <div style="background:#1a1c26;border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:20px;">
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="padding-bottom:12px;">
                      <p style="margin:0;font-size:11px;color:#6b7280;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;">URL del panel</p>
                      <a href="${d.adminUrl}" style="color:#f59e0b;font-size:13px;font-weight:700;text-decoration:none;">${d.adminUrl}</a>
                    </td>
                  </tr>
                  <tr>
                    <td style="border-top:1px solid rgba(255,255,255,0.06);padding-top:12px;">
                      <p style="margin:0 0 4px;font-size:11px;color:#6b7280;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;">PIN de acceso</p>
                      <p style="margin:0;font-size:28px;font-weight:900;letter-spacing:0.2em;color:#f59e0b;font-family:monospace;">${d.adminPin}</p>
                      <p style="margin:4px 0 0;font-size:11px;color:#6b7280;">Guárdalo en un lugar seguro.</p>
                    </td>
                  </tr>
                </table>
              </div>
            </td>
          </tr>

          <!-- CÓDIGO DE EMPAREJAMIENTO -->
          ${pairingSection}

          <!-- ENLACES RÁPIDOS -->
          <tr>
            <td style="padding:24px 32px 0;">
              <p style="margin:0 0 12px;font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#6b7280;">
                Tus URLs
              </p>
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#1a1c26;border:1px solid rgba(255,255,255,0.08);border-radius:16px;overflow:hidden;">
                <tr>
                  <td style="padding:12px 20px;border-bottom:1px solid rgba(255,255,255,0.06);">
                    <p style="margin:0;font-size:11px;color:#6b7280;font-weight:600;">📺 Vista en TV</p>
                    <a href="${d.tvUrl}" style="color:#f59e0b;font-size:12px;text-decoration:none;">${d.tvUrl}</a>
                  </td>
                </tr>
                <tr>
                  <td style="padding:12px 20px;">
                    <p style="margin:0;font-size:11px;color:#6b7280;font-weight:600;">📱 Menú QR para clientes</p>
                    <a href="${d.menuUrl}" style="color:#f59e0b;font-size:12px;text-decoration:none;">${d.menuUrl}</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- LICENCIA -->
          <tr>
            <td style="padding:20px 32px 0;">
              <div style="background:${d.licenseStatus === 'active' ? 'rgba(16,185,129,0.08)' : 'rgba(245,158,11,0.08)'};border:1px solid ${d.licenseStatus === 'active' ? 'rgba(16,185,129,0.2)' : 'rgba(245,158,11,0.2)'};border-radius:12px;padding:14px 18px;">
                <p style="margin:0;font-size:12px;color:${d.licenseStatus === 'active' ? '#34d399' : '#f59e0b'};font-weight:700;">
                  ${d.licenseStatus === 'active' ? '✓ Licencia Anual Activa' : `⏱ Periodo de Prueba — ${trialDate}`}
                </p>
                ${d.licenseStatus !== 'active' ? `<p style="margin:4px 0 0;font-size:11px;color:#6b7280;">Tienes 14 días para explorar el sistema sin costo.</p>` : ''}
              </div>
            </td>
          </tr>

          <!-- CTA PRINCIPAL -->
          <tr>
            <td style="padding:28px 32px;">
              <a href="${d.adminUrl}"
                style="display:block;background:linear-gradient(135deg,#d97706,#f59e0b);color:#0f0f0f;text-align:center;font-weight:900;font-size:14px;padding:16px 24px;border-radius:16px;text-decoration:none;letter-spacing:-0.01em;">
                Abrir mi panel de administración →
              </a>
            </td>
          </tr>

          <!-- FOOTER -->
          <tr>
            <td style="padding:0 32px 32px;border-top:1px solid rgba(255,255,255,0.06);padding-top:24px;">
              <p style="margin:0;font-size:11px;color:#4b5563;line-height:1.6;text-align:center;">
                Este correo fue enviado a <strong style="color:#6b7280;">${d.ownerEmail}</strong> porque se creó una cuenta en ConvierTV.<br>
                ¿Dudas? Escríbenos por WhatsApp.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
