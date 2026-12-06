const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

const publicRoutes = require('./routes/publicRoutes');
const adminRoutes = require('./routes/adminRoutes');
const adminCtrl = require('./controllers/adminController');
const errorHandler = require('./middleware/errorHandler');
const { noStoreMiddleware } = require('./middleware/cacheMiddleware');

const app = express();

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  exposedHeaders: ['X-Cache', 'ETag', 'Cache-Control'],
}));
app.use(express.json({ limit: '5mb' }));
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads'), { maxAge: '30d' }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 600,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', limiter);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'shivalik-hospital-api', timestamp: new Date().toISOString() });
});

app.post('/api/auth/login', noStoreMiddleware, adminCtrl.login);
app.use('/api', publicRoutes);
app.use('/api/admin', adminRoutes);

app.use(errorHandler);

module.exports = app;
