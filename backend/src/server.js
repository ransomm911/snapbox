/**
 * SnapBox Backend API — server.js
 * Phase 1 Stub: Infrastructure verification only
 *
 * What this does right now (Phase 1):
 *   GET /health          → confirms Express is running
 *   GET /health/supabase → tests connection to Supabase via Kong API gateway
 *   ALL /api/*           → 501 Not Implemented (placeholder for future phases)
 *
 * Full API implementation begins in Phase 3.
 */

'use strict';

require('dotenv').config();

const express = require('express');
const cors    = require('cors');

const app  = express();
const PORT = process.env.PORT || 3001;

// ─── Middleware ───────────────────────────────────────────────────────────────

app.use(cors({
  // Allow requests from both the React dev server and Supabase Studio
  origin: [
    'http://localhost:5173',  // React frontend
    'http://localhost:3000',  // Supabase Studio
    'http://localhost:5678',  // n8n
  ],
  credentials: true,
}));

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
    status      : 'ok',
    service     : 'snapbox-backend',
    version     : '1.0.0',
    phase       : 'Phase 1 — Infrastructure',
    timestamp   : new Date().toISOString(),
    environment : process.env.NODE_ENV || 'development',
    uptime_sec  : Math.floor(process.uptime()),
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

app.listen(PORT, '0.0.0.0', () => {
  console.log('\n╔══════════════════════════════════════════════╗');
  console.log('║          SnapBox Backend — Phase 1           ║');
  console.log('╚══════════════════════════════════════════════╝');
  console.log(`\n  🚀 Server     : http://localhost:${PORT}`);
  console.log(`  ✅ Health     : http://localhost:${PORT}/health`);
  console.log(`  🔌 Supabase  : http://localhost:${PORT}/health/supabase`);
  console.log(`  🌍 Env       : ${process.env.NODE_ENV || 'development'}`);
  console.log(`  📡 Supabase  : ${process.env.SUPABASE_URL || '(not set)'}\n`);
});

