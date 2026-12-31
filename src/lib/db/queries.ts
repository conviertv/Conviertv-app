// Barrel de compatibilidad que re-exporta los repositorios modulares de base de datos.
export * from './repositories/tenants';
export * from './repositories/screens';
export * from './repositories/catalog';
export * from './repositories/marketing';
export * from './repositories/analytics';
export { bumpTenantVersion, newId } from './shared';
