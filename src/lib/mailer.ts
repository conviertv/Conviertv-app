/**
 * mailer.ts — Envío de correos transaccionales vía Google SMTP (Nodemailer)
 *
 * Variables de entorno:
 *   SMTP_HOST — Por defecto "smtp.gmail.com"
 *   SMTP_PORT — Por defecto 465 (SSL) o 587 (STARTTLS)
 *   SMTP_USER — Tu cuenta Gmail / Google Workspace (ej: "tu.correo@gmail.com")
 *   SMTP_PASS — Contraseña de aplicación de Google (16 caracteres, sin espacios)
 *   SMTP_FROM — Opcional (ej: "ConvierTV <tu.correo@gmail.com>")
 */

import nodemailer, { type Transporter } from 'nodemailer';

let transporter: Transporter | null = null;

export function isMailerConfigured(): boolean {
  return Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
}

function getTransporter(): Transporter {
  if (!isMailerConfigured()) {
    throw new Error('Google SMTP no está configurado. Define SMTP_USER y SMTP_PASS en las variables de entorno.');
  }

  if (!transporter) {
    const host = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
    const port = Number(process.env.SMTP_PORT || 465);
    transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: {
        user: process.env.SMTP_USER!.trim(),
        pass: process.env.SMTP_PASS!.trim(),
      },
    });
  }

  return transporter;
}

export interface WelcomeEmailData {
  businessName: string;
  ownerEmail: string;
  adminUrl: string;
  menuUrl: string;
  tvUrl: string;
  adminPin: string;
  pairingCode: string | null;
  screenName: string | null;
  licenseStatus: string;
  trialEndsAt: string;
}

const escHtml = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

function buildWelcomeHtml(input: WelcomeEmailData): string {
  const d: WelcomeEmailData = {
    ...input,
    businessName: escHtml(input.businessName),
    ownerEmail: escHtml(input.ownerEmail),
    screenName: input.screenName ? escHtml(input.screenName) : null,
    pairingCode: input.pairingCode ? escHtml(input.pairingCode) : null,
    adminPin: escHtml(input.adminPin),
  };

  const trialDate = new Date(d.trialEndsAt).toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const pairingSection = d.pairingCode
    ? `
      <tr>
        <td style="padding: 24px 32px 0;">
          <div style="background:#f8fafc;border:1px solid #dbeafe;border-radius:16px;padding:20px;">
            <p style="margin:0 0 4px;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#64748b;">
              Código de vinculación — ${d.screenName ?? 'Pantalla 1'}
            </p>
            <p style="margin:0;font-size:30px;font-weight:800;letter-spacing:0.16em;color:#174ef2;font-family:monospace;">
              ${d.pairingCode}
            </p>
            <p style="margin:8px 0 0;font-size:12px;color:#475569;line-height:1.5;">
              En tu Smart TV abre el navegador, entra a <strong style="color:#0f172a;">${d.tvUrl}</strong>
              e ingresa este código para vincular la pantalla.
            </p>
          </div>
        </td>
      </tr>`
    : '';

  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>Bienvenido a ConvierTV</title></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:36px 16px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e2e8f0;border-radius:24px;overflow:hidden;">

          <tr>
            <td style="background:linear-gradient(135deg,#0d44e8,#174ef2);padding:28px 32px;">
              <p style="margin:0;font-size:20px;font-weight:800;color:#ffffff;letter-spacing:-0.02em;">ConvierTV</p>
              <p style="margin:4px 0 0;font-size:12px;color:#dbeafe;font-weight:500;">Cartelería Digital Inteligente y Catálogo QR</p>
            </td>
          </tr>

          <tr>
            <td style="padding:32px 32px 0;">
              <p style="margin:0 0 8px;font-size:22px;font-weight:800;color:#0f172a;line-height:1.3;">
                ¡Bienvenido, <span style="color:#174ef2;">${d.businessName}</span>!
              </p>
              <p style="margin:0;font-size:14px;color:#475569;line-height:1.6;">
                Tu espacio en ConvierTV ya está activo. Aquí tienes tus accesos para gestionar tus pantallas y tu catálogo QR desde cualquier dispositivo.
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:24px 32px 0;">
              <p style="margin:0 0 10px;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#64748b;">
                Tu panel de control
              </p>
              <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:20px;">
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="padding-bottom:12px;">
                      <p style="margin:0;font-size:11px;color:#64748b;font-weight:600;text-transform:uppercase;">URL del panel</p>
                      <a href="${d.adminUrl}" style="color:#174ef2;font-size:13px;font-weight:700;text-decoration:none;">${d.adminUrl}</a>
                    </td>
                  </tr>
                  <tr>
                    <td style="border-top:1px solid #e2e8f0;padding-top:12px;">
                      <p style="margin:0 0 4px;font-size:11px;color:#64748b;font-weight:600;text-transform:uppercase;">PIN de acceso (6 dígitos)</p>
                      <p style="margin:0;font-size:28px;font-weight:800;letter-spacing:0.2em;color:#0f172a;font-family:monospace;">${d.adminPin}</p>
                      <p style="margin:4px 0 0;font-size:11px;color:#64748b;">Guárdalo en un lugar seguro. Puedes cambiarlo desde Configuración.</p>
                    </td>
                  </tr>
                </table>
              </div>
            </td>
          </tr>

          ${pairingSection}

          <tr>
            <td style="padding:24px 32px 0;">
              <p style="margin:0 0 10px;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#64748b;">
                Tus enlaces directos
              </p>
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
                <tr>
                  <td style="padding:12px 20px;border-bottom:1px solid #e2e8f0;">
                    <p style="margin:0;font-size:11px;color:#64748b;font-weight:600;">Vista para Smart TV</p>
                    <a href="${d.tvUrl}" style="color:#174ef2;font-size:12px;text-decoration:none;">${d.tvUrl}</a>
                  </td>
                </tr>
                <tr>
                  <td style="padding:12px 20px;">
                    <p style="margin:0;font-size:11px;color:#64748b;font-weight:600;">Catálogo QR móvil</p>
                    <a href="${d.menuUrl}" style="color:#174ef2;font-size:12px;text-decoration:none;">${d.menuUrl}</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding:20px 32px 0;">
              <div style="background:${d.licenseStatus === 'active' ? '#ecfdf5' : '#eff6ff'};border:1px solid ${d.licenseStatus === 'active' ? '#a7f3d0' : '#bfdbfe'};border-radius:12px;padding:14px 18px;">
                <p style="margin:0;font-size:12px;color:${d.licenseStatus === 'active' ? '#047857' : '#1d4ed8'};font-weight:700;">
                  ${d.licenseStatus === 'active' ? '✓ Licencia Anual Activa' : `Prueba gratuita activa hasta el ${trialDate}`}
                </p>
                ${d.licenseStatus !== 'active' ? `<p style="margin:4px 0 0;font-size:11px;color:#475569;">Tienes 14 días para probar todas las plantillas y pantallas sin costo.</p>` : ''}
              </div>
            </td>
          </tr>

          <tr>
            <td style="padding:28px 32px;">
              <a href="${d.adminUrl}"
                style="display:block;background:#174ef2;color:#ffffff;text-align:center;font-weight:700;font-size:14px;padding:15px 24px;border-radius:14px;text-decoration:none;">
                Abrir mi panel de control →
              </a>
            </td>
          </tr>

          <tr>
            <td style="padding:20px 32px 28px;border-top:1px solid #e2e8f0;">
              <p style="margin:0;font-size:11px;color:#64748b;line-height:1.6;text-align:center;">
                Correo enviado a <strong>${d.ownerEmail}</strong> al crear tu cuenta en ConvierTV.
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

export async function sendWelcomeEmail(data: WelcomeEmailData): Promise<{ sent: boolean; reason?: string }> {
  if (!isMailerConfigured()) {
    return { sent: false, reason: 'SMTP no configurado' };
  }

  const from = process.env.SMTP_FROM?.trim() || `ConvierTV <${process.env.SMTP_USER!.trim()}>`;
  const tx = getTransporter();

  await tx.sendMail({
    from,
    to: data.ownerEmail,
    subject: `¡Bienvenido a ConvierTV! — Accesos para ${data.businessName}`,
    html: buildWelcomeHtml(data),
  });

  return { sent: true };
}
