export function toId(prefix = 'id') {
  const segment = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${segment}`;
}

export function sanitizeModuleName(name) {
  return String(name || 'module')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'module';
}

export function normalizeAction(action) {
  return String(action || '').trim().toLowerCase().replace(/\s+/g, '_');
}
