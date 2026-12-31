-- ==============================================================================
-- CONVIERTV — ESQUEMA CANÓNICO DE BASE DE DATOS POSTGRESQL (SUPABASE / LOCAL)
-- ==============================================================================

-- 1. TENANTS (Negocios, Escuelas, Organizaciones)
CREATE TABLE IF NOT EXISTS tenants (
    id VARCHAR(64) PRIMARY KEY,
    license_key VARCHAR(50) UNIQUE NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    business_name VARCHAR(255) NOT NULL,
    logo_url TEXT,
    owner_email VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    currency VARCHAR(10) DEFAULT 'MXN',
    license_status VARCHAR(20) DEFAULT 'trial',
    trial_ends_at TIMESTAMPTZ NOT NULL,
    license_expires_at TIMESTAMPTZ,
    max_screens INT DEFAULT 3,
    max_banners INT DEFAULT 10,
    is_premium_enabled BOOLEAN DEFAULT TRUE,
    total_qr_scans INT DEFAULT 0,
    content_version BIGINT NOT NULL DEFAULT 1,
    pause_note TEXT,
    admin_pin VARCHAR(160) NOT NULL DEFAULT '000000',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. SCREENS (Smart TVs vinculadas)
CREATE TABLE IF NOT EXISTS screens (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    screen_name VARCHAR(150) NOT NULL,
    pairing_code VARCHAR(20) NOT NULL,
    is_paired BOOLEAN DEFAULT FALSE,
    paired_at TIMESTAMPTZ,
    device_label VARCHAR(100),
    display_mode VARCHAR(20) DEFAULT 'super',
    orientation VARCHAR(20) DEFAULT 'landscape',
    carousel_interval_seconds INT DEFAULT 8,
    live_video_url TEXT,
    loop_video_url TEXT,
    live_pip_interval_minutes INT DEFAULT 3,
    live_pip_duration_seconds INT DEFAULT 15,
    qr_enabled BOOLEAN DEFAULT TRUE,
    ticker_enabled BOOLEAN DEFAULT TRUE,
    ticker_text TEXT,
    last_ping_at TIMESTAMPTZ DEFAULT NOW(),
    fusion_group_id VARCHAR(64),
    fusion_role VARCHAR(30) DEFAULT 'independent',
    fusion_layout VARCHAR(30) DEFAULT 'complementary',
    assigned_category_id VARCHAR(64),
    CONSTRAINT uq_screens_tenant_pairing_code UNIQUE (tenant_id, pairing_code)
);

-- 3. CATEGORIES (Secciones / Departamentos + Dayparting)
CREATE TABLE IF NOT EXISTS categories (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    sort_order INT DEFAULT 1,
    time_start VARCHAR(10),
    time_end VARCHAR(10),
    is_active BOOLEAN DEFAULT TRUE
);

-- 4. PRODUCTS (Catálogo de artículos, productos, servicios o avisos)
CREATE TABLE IF NOT EXISTS products (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    category_id VARCHAR(64) REFERENCES categories(id) ON DELETE SET NULL,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    price NUMERIC(10, 2) NOT NULL DEFAULT 0,
    original_price NUMERIC(10, 2),
    badge VARCHAR(50),
    image_url TEXT NOT NULL DEFAULT '',
    is_available BOOLEAN DEFAULT TRUE,
    is_featured BOOLEAN DEFAULT FALSE,
    is_monthly_promo BOOLEAN DEFAULT FALSE,
    views_count INT DEFAULT 0,
    sort_order INT DEFAULT 1,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. PROMO_BANNERS (Carrusel Full HD / 4K)
CREATE TABLE IF NOT EXISTS promo_banners (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    title VARCHAR(200),
    image_url TEXT NOT NULL,
    orientation VARCHAR(20) DEFAULT 'landscape',
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INT DEFAULT 1
);

-- 6. MOBILE_PROMO_CONFIGS (Popup de bienvenida catálogo QR)
CREATE TABLE IF NOT EXISTS mobile_promo_configs (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) UNIQUE NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    popup_enabled BOOLEAN DEFAULT FALSE,
    popup_title VARCHAR(200) NOT NULL DEFAULT '',
    popup_description TEXT NOT NULL DEFAULT '',
    popup_image_url TEXT,
    popup_button_text VARCHAR(100) DEFAULT 'Ver Catálogo'
);

-- 7. QR_SCAN_EVENTS (Eventos individuales para analítica temporal de 30 días)
CREATE TABLE IF NOT EXISTS qr_scan_events (
    id BIGSERIAL PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    scanned_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. RATE_LIMIT_BUCKETS (Control de tasa distribuido para Vercel Serverless)
CREATE TABLE IF NOT EXISTS rate_limit_buckets (
    key VARCHAR(180) PRIMARY KEY,
    count INT NOT NULL DEFAULT 1,
    reset_at TIMESTAMPTZ NOT NULL
);

-- Índices compuestos para consultas de alta frecuencia
CREATE INDEX IF NOT EXISTS idx_screens_tenant ON screens(tenant_id);
CREATE INDEX IF NOT EXISTS idx_screens_code ON screens(pairing_code);
CREATE INDEX IF NOT EXISTS idx_screens_tenant_paired ON screens(tenant_id, is_paired);
CREATE INDEX IF NOT EXISTS idx_screens_fusion_group ON screens(fusion_group_id) WHERE fusion_group_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_categories_tenant_sort ON categories(tenant_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_products_tenant_sort ON products(tenant_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_banners_tenant_sort ON promo_banners(tenant_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_qr_events_tenant_date ON qr_scan_events(tenant_id, scanned_at DESC);
CREATE INDEX IF NOT EXISTS idx_rate_limit_reset ON rate_limit_buckets(reset_at);
