/**
 * SnapBox Backend API — server.js
 * Phase 2 — Stabilized Local Runtime
 *
 * Endpoints:
 *   GET /health          → confirms Express is running
 *   GET /health/supabase → tests connection to Supabase via Kong API gateway
 *   /api/auth, /api/admin, /api/photos
 */

'use strict';

require('dotenv').config();

const express = require('express');
const cors    = require('cors');
const { getStorageDriver } = require('./services/storage');

const app  = express();
const PORT = process.env.PORT || 3001;

app.disable('x-powered-by');

const rawTrustProxy = (process.env.TRUST_PROXY || '').trim();
if (rawTrustProxy) {
  const parsedTrustProxy =
    rawTrustProxy === 'true'
      ? 1
      : rawTrustProxy === 'false'
        ? false
        : isNaN(Number(rawTrustProxy))
          ? rawTrustProxy
          : Number(rawTrustProxy);
  app.set('trust proxy', parsedTrustProxy);
}

// ─── Security Headers ─────────────────────────────────────────────────────────
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'camera=(self), microphone=(), geolocation=()');
  next();
});

// ─── Middleware ───────────────────────────────────────────────────────────────

const defaultOrigins = [
  'http://localhost:5173',  // React frontend
  'http://localhost:3000',  // Supabase Studio
  'http://localhost:5678',  // n8n
];
const allowedOrigins = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean)
  : defaultOrigins;

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true,
}));

// ─── Rate Limiter (/api) ──────────────────────────────────────────────────────
const RATE_LIMIT_WINDOW_MS = parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 60000;
const RATE_LIMIT_MAX = parseInt(process.env.RATE_LIMIT_MAX, 10) || 300;
const rateLimitStore = new Map();

const rateLimitCleanup = setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of rateLimitStore.entries()) {
    if (now >= entry.resetAt) {
      rateLimitStore.delete(ip);
    }
  }
}, RATE_LIMIT_WINDOW_MS);
if (typeof rateLimitCleanup.unref === 'function') {
  rateLimitCleanup.unref();
}

function apiRateLimiter(req, res, next) {
  const now = Date.now();
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  let entry = rateLimitStore.get(ip);

  if (!entry || now >= entry.resetAt) {
    entry = { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS };
    rateLimitStore.set(ip, entry);
    return next();
  }

  entry.count += 1;
  if (entry.count > RATE_LIMIT_MAX) {
    const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
    res.setHeader('Retry-After', String(retryAfterSec));
    return res.status(429).json({
      success: false,
      error: 'RATE_LIMIT_EXCEEDED',
      message: 'Terlalu banyak permintaan. Silakan coba lagi beberapa saat.',
    });
  }

  return next();
}

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// ─── Request logger (dev only) ────────────────────────────────────────────────
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// =============================================================================
// HEALTH CHECK ENDPOINTS
// =============================================================================

/**
 * GET /health
 * Basic liveness check — always returns 200 if Express is running.
 */
app.get('/health', (req, res) => {
  res.json({
    status        : 'ok',
    service       : 'snapbox-backend',
    version       : '1.0.0',
    phase         : 'Phase 2 — Stabilized Local Runtime',
    storage_driver: getStorageDriver(),
    timestamp     : new Date().toISOString(),
    environment   : process.env.NODE_ENV || 'development',
    uptime_sec    : Math.floor(process.uptime()),
  });
});

/**
 * GET /health/supabase
 * Checks whether the backend can reach Supabase via the Kong API gateway.
 * Tests the /rest/v1/filters endpoint using the service role key.
 */
app.get('/health/supabase', async (req, res) => {
  const supabaseUrl    = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return res.status(503).json({
      status  : 'error',
      supabase: 'not configured',
      message : 'SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY missing from environment',
    });
  }

  try {
    const response = await fetch(
      `${supabaseUrl}/rest/v1/filters?select=name&limit=1`,
      {
        headers: {
          apikey       : serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
        },
        // 5-second timeout
        signal: AbortSignal.timeout(5000),
      }
    );

    if (response.ok) {
      const data = await response.json();
      res.json({
        status      : 'ok',
        supabase    : 'connected',
        supabase_url: supabaseUrl,
        filters_found: data.length,
        message     : 'Successfully queried Supabase via Kong gateway',
      });
    } else {
      const text = await response.text();
      res.status(503).json({
        status      : 'error',
        supabase    : 'reachable but returned error',
        http_status : response.status,
        body        : text,
      });
    }
  } catch (err) {
    res.status(503).json({
      status  : 'error',
      supabase: 'unreachable',
      message : err.message,
      hint    : 'Check that Kong and the db containers are healthy.',
    });
  }
});

// =============================================================================
// API ROUTES
// =============================================================================

const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const photosRoutes = require('./routes/photos');

app.use('/api', apiRateLimiter);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/photos', photosRoutes);

// =============================================================================
// PLACEHOLDER API ROUTES (for phases 3+)
// =============================================================================

app.use('/api', (req, res) => {
  res.status(501).json({
    success: false,
    error  : 'NOT_IMPLEMENTED',
    message: `API route ${req.method} /api${req.path} is not yet implemented.`,
    hint   : 'Full API implementation starts in Phase 3.',
  });
});

// =============================================================================
// GLOBAL ERROR HANDLER
// =============================================================================

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, _next) => {
  console.error('Unhandled error:', err.stack);
  res.status(500).json({
    success: false,
    error  : 'INTERNAL_SERVER_ERROR',
    message: 'An unexpected error occurred.',
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error  : 'NOT_FOUND',
    message: `Route ${req.method} ${req.path} not found.`,
  });
});

// =============================================================================
// START SERVER
// =============================================================================

if (require.main === module) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log('\n╔══════════════════════════════════════════════╗');
    console.log('║             SnapBox Backend API              ║');
    console.log('╚══════════════════════════════════════════════╝');
    console.log(`\n  🚀 Server     : http://localhost:${PORT}`);
    console.log(`  ✅ Health     : http://localhost:${PORT}/health`);
    console.log(`  🔌 Supabase  : http://localhost:${PORT}/health/supabase`);
    console.log(`  🌍 Env       : ${process.env.NODE_ENV || 'development'}`);
    console.log(`  📡 Supabase  : ${process.env.SUPABASE_URL || '(not set)'}\n`);
  });
}

module.exports = app;

