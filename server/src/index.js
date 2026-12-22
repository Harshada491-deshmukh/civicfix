require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const fs = require('fs');
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const cloud = require('./utils/cloudinary');

for (const k of ['MONGODB_URI', 'JWT_SECRET']) {
  if (!process.env[k]) {
    console.error(`\n✖ Missing required environment variable: ${k}\n  Copy server/.env.example to server/.env and fill it in.\n`);
    process.exit(1);
  }
}
if (!cloud.isConfigured()) console.warn('⚠ Cloudinary is not configured – photo uploads will be rejected until you set it.');
if (!process.env.OFFICER_INVITE_CODE) console.warn('⚠ OFFICER_INVITE_CODE not set – nobody can register as an officer.');

const app = express();
app.set('trust proxy', 1);
app.use(
  helmet({
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    contentSecurityPolicy: {
      useDefaults: false,
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'blob:', 'https://res.cloudinary.com', 'https://*.tile.openstreetmap.org'],
        connectSrc: ["'self'", 'https://nominatim.openstreetmap.org'],
        fontSrc: ["'self'", 'data:'],
        objectSrc: ["'none'"],
        frameAncestors: ["'self'"],
      },
    },
    crossOriginEmbedderPolicy: false,
  })
);
app.use(compression());
if (process.env.CLIENT_ORIGIN) app.use(cors({ origin: process.env.CLIENT_ORIGIN.split(',').map((s) => s.trim()) }));
if (process.env.NODE_ENV !== 'test') app.use(morgan(process.env.NODE_ENV === 'production' ? 'tiny' : 'dev'));
app.use(express.json({ limit: '100kb' }));

const wrap = (router) => {
  // Express 4 does not catch async errors – forward them to the error handler.
  router.stack.forEach((layer) => {
    if (layer.route) layer.route.stack.forEach((l) => {
      const fn = l.handle;
      if (fn.length <= 3) l.handle = (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
    });
  });
  return router;
};

app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 40, standardHeaders: true, legacyHeaders: false, message: { message: 'Too many attempts. Try again in a few minutes.' } }));
app.use('/api', rateLimit({ windowMs: 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false }));

app.get('/api/health', (_req, res) =>
  res.json({ ok: true, db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected', storage: cloud.isConfigured() ? 'cloudinary' : 'not-configured', time: new Date().toISOString() })
);
app.use('/api/auth', wrap(require('./routes/auth')));
app.use('/api/complaints', wrap(require('./routes/complaints')));
app.use('/api/stats', wrap(require('./routes/stats')));
app.use('/api', (_req, res) => res.status(404).json({ message: 'Endpoint not found.' }));

const dist = path.join(__dirname, '../../client/dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist, { maxAge: '1y', index: false, setHeaders: (res, p) => p.endsWith('.html') && res.setHeader('Cache-Control', 'no-cache') }));
  app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err.name === 'MulterError') return res.status(400).json({ message: err.code === 'LIMIT_FILE_SIZE' ? 'Photo must be under 8 MB.' : err.message });
  if (err.message?.startsWith('Only JPG')) return res.status(400).json({ message: err.message });
  if (err.name === 'ValidationError') return res.status(400).json({ message: Object.values(err.errors)[0].message });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid request body.' });
  console.error(err);
  res.status(500).json({ message: 'Something went wrong on our side. Please try again.' });
});

const PORT = process.env.PORT || 5000;
mongoose
  .connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 })
  .then(() => {
    console.log('✔ MongoDB connected');
    app.listen(PORT, () => console.log(`✔ CivicFix running on http://localhost:${PORT}`));
  })
  .catch((e) => {
    console.error('✖ MongoDB connection failed:', e.message);
    process.exit(1);
  });
