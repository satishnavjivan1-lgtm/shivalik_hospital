const NodeCache = require('node-cache');

const store = new NodeCache({ stdTTL: 300, checkperiod: 60, useClones: false });

const cacheStats = {
  hits: 0,
  misses: 0,
  invalidations: 0,
  lastClearedAt: null,
};

function get(key) {
  const val = store.get(key);
  if (val !== undefined) {
    cacheStats.hits += 1;
    return val;
  }
  cacheStats.misses += 1;
  return undefined;
}

function set(key, value, ttlSeconds = 300) {
  return store.set(key, value, ttlSeconds);
}

function invalidatePrefix(prefix) {
  const keys = store.keys().filter((k) => k.startsWith(prefix));
  if (keys.length > 0) {
    store.del(keys);
    cacheStats.invalidations += keys.length;
  }
  return keys.length;
}

function clearAll() {
  const count = store.keys().length;
  store.flushAll();
  cacheStats.invalidations += count;
  cacheStats.lastClearedAt = new Date().toISOString();
  return count;
}

function getStats() {
  return {
    ...cacheStats,
    activeKeysCount: store.keys().length,
    activeKeys: store.keys(),
  };
}

module.exports = {
  get,
  set,
  invalidatePrefix,
  clearAll,
  getStats,
};
