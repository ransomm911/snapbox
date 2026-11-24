/**
 * SnapBox Backend — Auth & RBAC Middleware
 * Verifies Supabase JWT tokens (HS256 default; optional ES256/RS256 via JWKS when AUTH_ALLOW_JWKS=true)
 * and enforces Role-Based Access Control.
 */

const crypto = require('crypto');

const JWKS_CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
let jwksCache = {
  url: null,
  keys: [],
  fetchedAt: 0,
};

/**
 * Clears in-memory JWKS cache (primarily for unit tests).
 */
function clearJwksCache() {
  jwksCache = {
    url: null,
    keys: [],
    fetchedAt: 0,
  };
}

/**
 * Checks whether asymmetric JWKS verification is explicitly enabled.
 * Default is false so local mode strictly enforces HS256-only.
 * @returns {boolean}
 */
function isJwksAllowed() {
  return String(process.env.AUTH_ALLOW_JWKS || '').trim().toLowerCase() === 'true';
}

/**
 * Resolves the JWKS endpoint URL from env.
 * @returns {string}
 */
function resolveJwksUrl() {
  const explicitUrl = String(process.env.SUPABASE_JWKS_URL || '').trim();
  if (explicitUrl) {
    return explicitUrl;
  }

  const supabaseUrl = String(process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  if (supabaseUrl) {
    return `${supabaseUrl}/auth/v1/.well-known/jwks.json`;
  }

  throw Object.assign(new Error('SUPABASE_JWKS_URL atau SUPABASE_URL belum dikonfigurasi'), {
    code: 'SERVER_CONFIG_ERROR',
  });
}

/**
 * Parses and validates raw JWT structure, header, and payload timing claims.
 * @param {string} token
 * @returns {{ headerB64: string, payloadB64: string, sigB64: string, header: object, payload: object }}
 */
function parseJwtParts(token) {
  if (!token || typeof token !== 'string') {
    throw new Error('Token tidak disediakan');
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Format JWT tidak valid');
  }

  const [headerB64, payloadB64, sigB64] = parts;

  let header;
  try {
    header = JSON.parse(Buffer.from(headerB64, 'base64url').toString('utf8'));
  } catch (_err) {
    throw new Error('Header token tidak dapat dibaca');
  }

  if (!header || typeof header !== 'object') {
    throw new Error('Header token tidak valid');
  }

  let payload;
  try {
    payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
  } catch (_err) {
    throw new Error('Payload token tidak dapat dibaca');
  }

  if (!payload || typeof payload !== 'object') {
    throw new Error('Payload token tidak valid');
  }

  return { headerB64, payloadB64, sigB64, header, payload };
}

/**
 * Validates exp and nbf claims in seconds.
 * @param {object} payload
 */
function assertTokenTimestamps(payload) {
  const nowSec = Math.floor(Date.now() / 1000);
  if (payload.exp && nowSec >= payload.exp) {
    throw new Error('Token sudah kedaluwarsa');
  }
  if (payload.nbf && nowSec < payload.nbf) {
    throw new Error('Token belum berlaku');
  }
}

/**
 * Verifies an HMAC-SHA256 JWT token synchronously using native Node.js crypto.
 * @param {string} token - The raw JWT token string
 * @param {string} secret - The JWT_SECRET from environment
 * @returns {object} Decoded JWT payload
 */
function verifySupabaseJWT(token, secret) {
  const { headerB64, payloadB64, sigB64, header, payload } = parseJwtParts(token);

  if (header.alg !== 'HS256') {
    throw new Error('Algoritma token tidak didukung');
  }

  const expectedSigBuf = crypto
    .createHmac('sha256', secret)
    .update(`${headerB64}.${payloadB64}`)
    .digest();
  const actualSigBuf = Buffer.from(sigB64, 'base64url');

  if (
    actualSigBuf.length !== expectedSigBuf.length ||
    actualSigBuf.toString('base64url') !== sigB64 ||
    !crypto.timingSafeEqual(actualSigBuf, expectedSigBuf)
  ) {
    throw new Error('Tanda tangan token tidak valid');
  }

  assertTokenTimestamps(payload);
  return payload;
}

/**
 * Fetches JWKS keys with a 10-minute in-memory cache.
 * @param {string} jwksUrl
 * @param {{ forceRefresh?: boolean }} [options]
 * @returns {Promise<Array<object>>}
 */
async function fetchJwksKeys(jwksUrl, { forceRefresh = false } = {}) {
  const now = Date.now();
  const cacheValid =
    !forceRefresh &&
    jwksCache.url === jwksUrl &&
    Array.isArray(jwksCache.keys) &&
    jwksCache.keys.length > 0 &&
    now - jwksCache.fetchedAt < JWKS_CACHE_TTL_MS;

  if (cacheValid) {
    return jwksCache.keys;
  }

  const response = await fetch(jwksUrl, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(`Gagal mengambil JWKS (HTTP ${response.status})`);
  }

  const body = await response.json();
  if (!body || !Array.isArray(body.keys)) {
    throw new Error('Format respons JWKS tidak valid');
  }

  jwksCache = {
    url: jwksUrl,
    keys: body.keys,
    fetchedAt: now,
  };

  return jwksCache.keys;
}

/**
 * Finds the matching JWK for a given JWT header algorithm and optional kid.
 * @param {Array<object>} keys
 * @param {object} header
 * @returns {object|null}
 */
function selectMatchingJwk(keys, header) {
  const expectedKty = header.alg === 'ES256' ? 'EC' : 'RSA';
  const candidates = keys.filter((k) => {
    if (!k || k.kty !== expectedKty) return false;
    if (k.use && k.use !== 'sig') return false;
    if (k.alg && k.alg !== header.alg) return false;
    return true;
  });

  if (header.kid) {
    return candidates.find((k) => k.kid === header.kid) || null;
  }

  return candidates.length === 1 ? candidates[0] : null;
}

/**
 * Verifies a Supabase JWT asynchronously:
 * - HS256 via JWT_SECRET (always supported when JWT_SECRET is set)
 * - ES256 / RS256 via JWKS (only when AUTH_ALLOW_JWKS=true)
 * @param {string} token
 * @returns {Promise<object>} Decoded JWT payload
 */
async function verifySupabaseTokenAsync(token) {
  const { headerB64, payloadB64, sigB64, header, payload } = parseJwtParts(token);

  if (header.alg === 'HS256') {
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw Object.assign(new Error('JWT_SECRET belum dikonfigurasi pada server'), {
        code: 'SERVER_CONFIG_ERROR',
      });
    }
    return verifySupabaseJWT(token, jwtSecret);
  }

  if (header.alg === 'ES256' || header.alg === 'RS256') {
    if (!isJwksAllowed()) {
      throw new Error('Algoritma token tidak didukung');
    }

    const jwksUrl = resolveJwksUrl();
    let keys = await fetchJwksKeys(jwksUrl, { forceRefresh: false });
    let jwk = selectMatchingJwk(keys, header);

    // Retry once with force refresh if key rotation introduced a new kid
    if (!jwk) {
      keys = await fetchJwksKeys(jwksUrl, { forceRefresh: true });
      jwk = selectMatchingJwk(keys, header);
    }

    if (!jwk) {
      throw new Error('Kunci JWKS yang cocok tidak ditemukan');
    }

    const sigBuf = Buffer.from(sigB64, 'base64url');
    if (sigBuf.length === 0 || sigBuf.toString('base64url') !== sigB64) {
      throw new Error('Tanda tangan token tidak valid');
    }

    const publicKey = crypto.createPublicKey({ key: jwk, format: 'jwk' });
    const signingInput = Buffer.from(`${headerB64}.${payloadB64}`);

    const verified =
      header.alg === 'ES256'
        ? crypto.verify('sha256', signingInput, { key: publicKey, dsaEncoding: 'ieee-p1363' }, sigBuf)
        : crypto.verify('RSA-SHA256', signingInput, publicKey, sigBuf);

    if (!verified) {
      throw new Error('Tanda tangan token tidak valid');
    }

    assertTokenTimestamps(payload);
    return payload;
  }

  throw new Error('Algoritma token tidak didukung');
}

/**
 * Middleware to require valid Supabase authentication
 */
async function requireAuth(req, res, next) {
  let token = null;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'UNAUTHORIZED',
      message: 'Autentikasi diperlukan. Silakan login terlebih dahulu.',
    });
  }

  const jwtSecret = process.env.JWT_SECRET;
  if (!isJwksAllowed() && !jwtSecret) {
    console.error('JWT_SECRET is not configured on the server');
    return res.status(500).json({
      success: false,
      error: 'SERVER_CONFIG_ERROR',
      message: 'Konfigurasi server bermasalah.',
    });
  }

  try {
    const payload = await verifySupabaseTokenAsync(token);

    req.user = {
      id: payload.sub,
      email: payload.email,
      role: payload.user_role || 'user',
      metadata: payload.user_metadata || {},
      raw: payload,
    };

    next();
  } catch (err) {
    if (err.code === 'SERVER_CONFIG_ERROR') {
      console.error(err.message);
      return res.status(500).json({
        success: false,
        error: 'SERVER_CONFIG_ERROR',
        message: 'Konfigurasi server bermasalah.',
      });
    }

    return res.status(401).json({
      success: false,
      error: 'INVALID_TOKEN',
      message: `Token tidak valid: ${err.message}`,
    });
  }
}

/**
 * Middleware to require 'admin' role
 * Must be placed after requireAuth
 */
function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: 'UNAUTHORIZED',
      message: 'Autentikasi diperlukan.',
    });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      error: 'FORBIDDEN',
      message: 'Akses ditolak. Endpoint ini hanya dapat diakses oleh administrator.',
      current_role: req.user.role,
    });
  }

  next();
}

module.exports = {
  verifySupabaseJWT,
  verifySupabaseTokenAsync,
  clearJwksCache,
  requireAuth,
  requireAdmin,
};
