-- ==============================================================================
-- MIGRACIÓN: Sistema de Autenticación — PantallaTV
-- Fecha: 2026-09-17
-- Ejecutar UNA SOLA VEZ sobre la BD existente de Coolify
-- ==============================================================================

-- 1. Agregar PIN de administrador a los tenants
ALTER TABLE tenants
  ADD COLUMN IF NOT EXISTS admin_pin VARCHAR(6) NOT NULL DEFAULT '000000';

-- 2. Agregar columnas de emparejamiento a screens
ALTER TABLE screens
  ADD COLUMN IF NOT EXISTS paired_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS device_label VARCHAR(100);

-- 3. Cambiar el default de is_paired a FALSE (nuevas pantallas empiezan sin emparejar)
-- Nota: Esto NO afecta filas existentes, solo nuevas inserciones
ALTER TABLE screens ALTER COLUMN is_paired SET DEFAULT FALSE;

-- 4. Marcar pantallas existentes como no emparejadas para forzar el flujo de vinculación
--    DESCOMENTA SI QUIERES RESETEAR EL EMPAREJAMIENTO DE PANTALLAS EXISTENTES:
-- UPDATE screens SET is_paired = FALSE, paired_at = NULL, device_label = NULL;

-- 5. Actualizar el PIN del tenant demo (tacos-el-guero) para pruebas
--    El PIN de demo es: 123456
UPDATE tenants SET admin_pin = '123456' WHERE slug = 'tacos-el-guero';

-- Verificar la migración
SELECT slug, admin_pin, max_screens FROM tenants;
SELECT screen_name, pairing_code, is_paired, paired_at FROM screens;
