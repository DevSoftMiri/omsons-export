/**
 * Tiny in-process memo for read-only storefront endpoints.
 *
 * The catalogue only changes when an admin saves something, but the storefront
 * re-reads it on every page render. Holding the serialized result for a short
 * TTL turns a burst of identical requests into a single database round trip.
 * Concurrent callers share one in-flight promise so a cold cache cannot start
 * the same query several times.
 */
const store = new Map();

function withCache(key, ttlMs, loader) {
  const entry = store.get(key);
  const now = Date.now();

  if (entry && entry.expiresAt > now) {
    return entry.promise;
  }

  const promise = Promise.resolve()
    .then(loader)
    .catch((error) => {
      // Never cache a failure: drop it so the next caller retries.
      store.delete(key);
      throw error;
    });

  store.set(key, { promise, expiresAt: now + ttlMs });
  return promise;
}

function invalidateCache(prefix = "") {
  if (!prefix) {
    store.clear();
    return;
  }

  for (const key of store.keys()) {
    if (key.startsWith(prefix)) store.delete(key);
  }
}

module.exports = { withCache, invalidateCache };
