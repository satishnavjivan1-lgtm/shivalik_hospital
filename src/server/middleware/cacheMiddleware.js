const crypto = require('crypto');
const cache = require('../config/cache');

function cacheMiddleware(keyPrefix, ttlSeconds = 300) {
  return (req, res, next) => {
    if (req.method !== 'GET') return next();

    const cacheKey = `${keyPrefix}:${req.originalUrl}`;
    const cached = cache.get(cacheKey);

    if (cached) {
      res.set('X-Cache', 'HIT');
      res.set('Cache-Control', `public, max-age=${Math.min(30, ttlSeconds)}, stale-while-revalidate=60`);
      if (cached.etag) {
        res.set('ETag', cached.etag);
        if (req.headers['if-none-match'] === cached.etag) {
          return res.status(304).end();
        }
      }
      return res.json(cached.body);
    }

    const originalJson = res.json.bind(res);
    res.json = (body) => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        const etag = `"${crypto.createHash('md5').update(JSON.stringify(body)).digest('hex')}"`;
        cache.set(cacheKey, { body, etag }, ttlSeconds);
        res.set('X-Cache', 'MISS');
        res.set('Cache-Control', `public, max-age=${Math.min(30, ttlSeconds)}, stale-while-revalidate=60`);
        res.set('ETag', etag);
      }
      return originalJson(body);
    };

    next();
  };
}

function noStoreMiddleware(_req, res, next) {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.set('X-Cache', 'BYPASS');
  next();
}

module.exports = {
  cacheMiddleware,
  noStoreMiddleware,
};
