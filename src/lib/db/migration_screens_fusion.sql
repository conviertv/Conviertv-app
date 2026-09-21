-- Migración: Agrega columnas de Fusión Multipantalla y Categoría Asignada a screens
ALTER TABLE screens ADD COLUMN IF NOT EXISTS fusion_group_id VARCHAR(64);
ALTER TABLE screens ADD COLUMN IF NOT EXISTS fusion_role VARCHAR(30) DEFAULT 'independent';
ALTER TABLE screens ADD COLUMN IF NOT EXISTS fusion_layout VARCHAR(30) DEFAULT 'complementary';
ALTER TABLE screens ADD COLUMN IF NOT EXISTS assigned_category_id VARCHAR(64);

-- Índices para optimizar búsquedas por grupo de fusión
CREATE INDEX IF NOT EXISTS idx_screens_fusion_group ON screens(fusion_group_id);
