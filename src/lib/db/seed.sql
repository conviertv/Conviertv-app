-- ==============================================================================
-- PANTALLA TV & CARTELERA DIGITAL - DATOS SEMILLA (SEED)
-- ==============================================================================

-- 1. TENANTS
INSERT INTO tenants (id, license_key, slug, business_name, logo_url, owner_email, phone, currency, license_status, trial_ends_at, license_expires_at, max_screens, max_banners, is_premium_enabled, total_qr_scans)
VALUES
(
  'tenant-1',
  'LCN-2026-0819',
  'tacos-el-guero',
  'Tacos El Güero & Grill',
  'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=160&auto=format&fit=crop&q=80',
  'guero@tacoselguero.mx',
  '+52 55 1234 5678',
  'MXN',
  'active',
  NOW() + INTERVAL '14 days',
  NOW() + INTERVAL '365 days',
  3,
  10,
  TRUE,
  342
),
(
  'tenant-2',
  'LCN-2026-0901',
  'burger-lab',
  'Burger Lab Craft',
  'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=160&auto=format&fit=crop&q=80',
  'admin@burgerlab.mx',
  '+52 55 9876 5432',
  'MXN',
  'trial',
  NOW() + INTERVAL '14 days',
  NULL,
  3,
  10,
  FALSE,
  85
)
ON CONFLICT (id) DO NOTHING;

-- 2. SCREENS
INSERT INTO screens (id, tenant_id, screen_name, pairing_code, is_paired, display_mode, orientation, carousel_interval_seconds, live_video_url, loop_video_url, live_pip_interval_minutes, live_pip_duration_seconds, qr_enabled, ticker_enabled, ticker_text)
VALUES
(
  'screen-1',
  'tenant-1',
  'Pantalla 1 - Mostrador Principal',
  'TV-8421',
  TRUE,
  'super',
  'landscape',
  8,
  'https://www.youtube.com/embed/jfKfPfyJRdk?autoplay=1&mute=1&controls=0&loop=1',
  'https://assets.mixkit.co/videos/preview/mixkit-tacos-on-a-plate-with-lemon-and-onion-43403-large.mp4',
  3,
  15,
  TRUE,
  TRUE,
  '🌮 ¡Bienvenidos a Tacos El Güero! • 📶 Wi-Fi: GueroWifi (Clave: tacos2026) • 💳 Aceptamos pagos con tarjeta • 🕒 Horario: 8:00 AM - 11:00 PM'
),
(
  'screen-2',
  'tenant-1',
  'Pantalla 2 - Terraza y Bar',
  'TV-3920',
  TRUE,
  'banners',
  'landscape',
  6,
  'https://www.youtube.com/embed/jfKfPfyJRdk?autoplay=1&mute=1&controls=0&loop=1',
  'https://assets.mixkit.co/videos/preview/mixkit-tacos-on-a-plate-with-lemon-and-onion-43403-large.mp4',
  2,
  20,
  TRUE,
  TRUE,
  '🍻 2x1 en Cervezas Nacionales de 5pm a 8pm • Paquetes taqueros para grupos'
),
(
  'screen-bl-1',
  'tenant-2',
  'Pantalla 1 - Mostrador Hamburguesas',
  'TV-7712',
  TRUE,
  'super',
  'landscape',
  8,
  '',
  '',
  3,
  15,
  TRUE,
  TRUE,
  '🍔 ¡Bienvenidos a Burger Lab Craft! • Las mejores smash burgers con carne 100% Angus • Pregunta por nuestro combo del día'
),
(
  'screen-bl-2',
  'tenant-2',
  'Pantalla 2 - Terraza y Cervezas',
  'TV-7713',
  FALSE,
  'banners',
  'landscape',
  6,
  '',
  '',
  2,
  20,
  TRUE,
  FALSE,
  ''
)
ON CONFLICT (id) DO NOTHING;

-- 3. CATEGORIES
INSERT INTO categories (id, tenant_id, name, sort_order, time_start, time_end, is_active)
VALUES
('cat-1', 'tenant-1', 'Tacos Tradicionales', 1, NULL, NULL, TRUE),
('cat-2', 'tenant-1', 'Especialidades & Costras', 2, NULL, NULL, TRUE),
('cat-3', 'tenant-1', 'Bebidas & Cervezas', 3, NULL, NULL, TRUE),
('cat-4', 'tenant-1', 'Desayunos (8am - 12pm)', 4, '08:00', '12:00', TRUE)
ON CONFLICT (id) DO NOTHING;

-- 4. PRODUCTS
INSERT INTO products (id, tenant_id, category_id, name, description, price, original_price, badge, image_url, is_available, is_featured, is_monthly_promo, views_count, sort_order)
VALUES
('prod-1', 'tenant-1', 'cat-1', 'Taco al Pastor Especial', 'Carne de cerdo adobada al trompo con piña asada, cebolla y cilantro fresco en tortilla taquera.', 28.00, 35.00, 'MÁS VENDIDO', 'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=600&auto=format&fit=crop&q=80', TRUE, TRUE, TRUE, 142, 1),
('prod-2', 'tenant-1', 'cat-1', 'Taco de Suadero Dorado', 'Suadero confitado suave con terminación dorada a la plancha.', 30.00, NULL, 'TRADICIONAL', 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&auto=format&fit=crop&q=80', TRUE, TRUE, FALSE, 98, 2),
('prod-3', 'tenant-1', 'cat-2', 'Gringa de Pastor con Queso', 'Tortilla de harina grande rellena de queso gouda fundido y abundante pastor con piña.', 75.00, 85.00, 'FAVORITO', 'https://images.unsplash.com/photo-1615870216519-2f9fa575fa5c?w=600&auto=format&fit=crop&q=80', TRUE, TRUE, TRUE, 210, 3),
('prod-4', 'tenant-1', 'cat-2', 'Costra de Sirloin con Queso', 'Cama crujiente de queso fundido enrollando jugosos trozos de sirloin con aguacate.', 95.00, NULL, 'PREMIUM', 'https://images.unsplash.com/photo-1599974579688-8dbdd335c77f?w=600&auto=format&fit=crop&q=80', TRUE, TRUE, FALSE, 180, 4),
('prod-5', 'tenant-1', 'cat-1', 'Taco de Asada al Carbón', 'Corte de res marinado asado a las brasas con cebollitas cambray.', 35.00, NULL, NULL, 'https://images.unsplash.com/photo-1504544750208-dc0358e63f7f?w=600&auto=format&fit=crop&q=80', TRUE, FALSE, FALSE, 76, 5),
('prod-6', 'tenant-1', 'cat-3', 'Agua de Horchata Artesanal 1L', 'Receta tradicional con canela fresca, leche condensada y vainilla.', 45.00, NULL, '100% NATURAL', 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600&auto=format&fit=crop&q=80', TRUE, FALSE, FALSE, 65, 6),
('prod-7', 'tenant-1', 'cat-3', 'Cerveza Victoria / Corona 355ml', 'Cerveza fría servida con limón y sal o en vaso michelado.', 50.00, NULL, 'PROMO 2x1', 'https://images.unsplash.com/photo-1608270114002-39f8f2b3e8a7?w=600&auto=format&fit=crop&q=80', TRUE, TRUE, TRUE, 190, 7),
('prod-8', 'tenant-1', 'cat-4', 'Chilaquiles Verdes con Cecina', 'Totopos bañados en salsa verde tatemada con crema de rancho, queso fresco y cecina artesanal.', 110.00, NULL, 'DESAYUNO', 'https://images.unsplash.com/photo-1592417817098-8f3d6910985b?w=600&auto=format&fit=crop&q=80', TRUE, FALSE, FALSE, 54, 8)
ON CONFLICT (id) DO NOTHING;

-- 5. PROMO_BANNERS
INSERT INTO promo_banners (id, tenant_id, title, image_url, orientation, is_active, sort_order)
VALUES
('ban-1', 'tenant-1', 'Festival del Taco al Pastor', 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=1920&auto=format&fit=crop&q=80', 'landscape', TRUE, 1),
('ban-2', 'tenant-1', 'Gringas y Costras al Carbón', 'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=1920&auto=format&fit=crop&q=80', 'landscape', TRUE, 2),
('ban-3', 'tenant-1', 'Bebidas Heladas y Micheladas', 'https://images.unsplash.com/photo-1615870216519-2f9fa575fa5c?w=1920&auto=format&fit=crop&q=80', 'landscape', TRUE, 3)
ON CONFLICT (id) DO NOTHING;

-- 6. MOBILE_PROMO_CONFIGS
INSERT INTO mobile_promo_configs (id, tenant_id, popup_enabled, popup_title, popup_description, popup_image_url, popup_button_text)
VALUES
(
  'promo-1',
  'tenant-1',
  TRUE,
  '🔥 ¡Promoción de la Semana!',
  'En la compra de 4 Tacos al Pastor, ¡llévate una orden de cebollitas o tu agua fresca al 50% de descuento!',
  'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=800&auto=format&fit=crop&q=80',
  '¡Aprovechar Promo!'
)
ON CONFLICT (id) DO NOTHING;
