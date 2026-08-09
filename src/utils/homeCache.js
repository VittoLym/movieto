// Cache en memoria del lado del cliente, vive mientras la pestaña esté abierta (se pierde en un F5 completo — eso es intencional, así nomostrás datos viejos post-reload)
const store = new Map(); // key -> { data, expiresAt }

export function getCached(key) {
  const entry = store.get(key);
  if (!entry) return null;
  if (entry.expiresAt < Date.now()) {
    store.delete(key);
    return null;
  }
  return entry.data;
}

export function setCached(key, data, ttlMs) {
  store.set(key, { data, expiresAt: Date.now() + ttlMs });
}

export function clearCached(key) {
  store.delete(key);
}