-- ==============================================================================
-- MIGRACIÓN: qr_scan_events
-- Registra cada escaneo QR individual con su timestamp para poder generar
-- gráficas de tendencia por día (últimos 30 días).
-- Aplicar con: node scripts/run_qr_events_migration.js
-- ==============================================================================

CREATE TABLE IF NOT EXISTS qr_scan_events (
    id          BIGSERIAL PRIMARY KEY,
    tenant_id   VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    scanned_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_qr_events_tenant_date
    ON qr_scan_events (tenant_id, scanned_at DESC);
