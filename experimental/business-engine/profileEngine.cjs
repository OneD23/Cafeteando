'use strict';

/**
 * Prototipo aislado: describe capacidades por rubro.
 * NO habilita rutas, permisos, ventas ni funciones en producción.
 * El backend debe autorizar cada capacidad y aislar todos los datos por tenant.
 */
const CAPABILITIES = Object.freeze({
  recipes: { label: 'Recetas', module: 'recipes' },
  ingredients: { label: 'Ingredientes', module: 'inventory' },
  modifiers: { label: 'Modificadores', module: 'pos' },
  combos: { label: 'Combos', module: 'pos' },
  measured_items: { label: 'Artículos por medida', module: 'inventory' },
  wholesale_prices: { label: 'Precios mayoristas', module: 'pos' },
  quotations: { label: 'Cotizaciones', module: 'quotations' },
  suppliers: { label: 'Proveedores', module: 'suppliers' },
  purchase_orders: { label: 'Compras', module: 'purchases' },
  variants: { label: 'Tallas, colores y variantes SKU', module: 'inventory' },
  barcodes: { label: 'Códigos de barras', module: 'inventory' },
  returns: { label: 'Cambios y devoluciones', module: 'pos' },
  discounts: { label: 'Descuentos', module: 'pos' },
  services: { label: 'Servicios', module: 'services' },
  appointments: { label: 'Citas', module: 'appointments' },
  team_commissions: { label: 'Comisiones', module: 'staff' },
  supplies_consumption: { label: 'Insumos por servicio', module: 'inventory' },
  expiry_dates: { label: 'Fechas de vencimiento', module: 'inventory' },
});

const PROFILES = Object.freeze({
  cafeteria: { label: 'Cafetería / Restaurante', capabilities: ['recipes','ingredients','modifiers','combos'] },
  hardware: { label: 'Ferretería', capabilities: ['measured_items','wholesale_prices','quotations','suppliers','purchase_orders','barcodes'] },
  boutique: { label: 'Boutique / Moda', capabilities: ['variants','barcodes','returns','discounts'] },
  beauty: { label: 'Beauty / Salón', capabilities: ['services','appointments','team_commissions','supplies_consumption'] },
  minimarket: { label: 'Colmado / Minimarket', capabilities: ['barcodes','expiry_dates','suppliers','purchase_orders'] },
  general: { label: 'Comercio general', capabilities: ['barcodes'] },
});

function listProfiles() {
  return Object.entries(PROFILES).map(([id, profile]) => ({
    id, label: profile.label, suggestedCapabilities: [...profile.capabilities],
  }));
}

function getProfile(id) {
  if (!Object.prototype.hasOwnProperty.call(PROFILES, id)) throw new Error('UNKNOWN_BUSINESS_PROFILE');
  const profile = PROFILES[id];
  return { id, label: profile.label, suggestedCapabilities: [...profile.capabilities] };
}

function createDraftProfileSelection(tenantId, profileId) {
  if (typeof tenantId !== 'string' || !tenantId.trim()) throw new Error('TENANT_REQUIRED');
  const profile = getProfile(profileId);
  return {
    schemaVersion: 1,
    tenantId: tenantId.trim(),
    profileId,
    status: 'draft',
    requestedCapabilities: [...profile.suggestedCapabilities],
    enabledCapabilities: [],
  };
}

function previewNavigation(profileId) {
  const profile = getProfile(profileId);
  const modules = new Map();
  for (const capabilityId of profile.suggestedCapabilities) {
    const capability = CAPABILITIES[capabilityId];
    if (!capability) throw new Error('UNKNOWN_CAPABILITY');
    const existing = modules.get(capability.module) || [];
    existing.push({ id: capabilityId, label: capability.label });
    modules.set(capability.module, existing);
  }
  return Array.from(modules, ([moduleId, capabilities]) => ({
    moduleId,
    capabilities,
    availability: 'proposal_only',
  }));
}

function getApprovedCapabilities(profileId, serverApproved = []) {
  // Solo intersección para UI; el servidor sigue siendo autoridad en TODA operación.
  const profile = getProfile(profileId);
  if (!Array.isArray(serverApproved)) throw new Error('INVALID_APPROVAL_LIST');
  return profile.suggestedCapabilities.filter(id => serverApproved.includes(id));
}

module.exports = {
  CAPABILITIES, PROFILES, listProfiles, getProfile,
  createDraftProfileSelection, previewNavigation, getApprovedCapabilities,
};
