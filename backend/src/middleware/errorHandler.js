function errorHandler(err, _req, res, _next) {
  console.error('[API Error]', err);
  if (err?.name === 'ZodError') {
    return res.status(400).json({
      error: 'Validation failed',
      details: err.errors?.map((e) => `${e.path.join('.')}: ${e.message}`) || [],
    });
  }
  if (err?.code === 'P2002') {
    return res.status(409).json({ error: 'Duplicate record already exists' });
  }
  if (err?.code === 'P2025') {
    return res.status(404).json({ error: 'Record not found' });
  }
  return res.status(err?.status || 500).json({
    error: err?.message || 'Internal server error',
  });
}

module.exports = errorHandler;
