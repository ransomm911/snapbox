/**
 * SnapBox Backend — Auth & RBAC Middleware
 * Verifies Supabase JWT tokens and enforces Role-Based Access Control
 */

const crypto = require('crypto');

/**
 * Verifies an HMAC-SHA256 JWT token using native Node.js crypto
 * @param {string} token - The raw JWT token string
 * @param {string} secret - The JWT_SECRET from environment
 * @returns {object} Decoded JWT payload
 */
function verifySupabaseJWT(token, secret) {
  if (!token || typeof token !== 'string') {
    throw new Error('Token tidak disediakan');
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Format JWT tidak valid');
  }

  const [headerB64, payloadB64, sigB64] = parts;

  // Parse and validate JWT header algorithm
  let header;
  try {
    header = JSON.parse(Buffer.from(headerB64, 'base64url').toString('utf8'));
  } catch (err) {
    throw new Error('Header token tidak dapat dibaca');
  }

  if (!header || header.alg !== 'HS256') {
    throw new Error('Algoritma token tidak didukung');
  }

  // Verify HMAC-SHA256 signature using timing-safe comparison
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

  // Parse payload
  let payload;
  try {
    payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
  } catch (err) {
    throw new Error('Payload token tidak dapat dibaca');
  }

  // Check expiration (exp) and not-before (nbf) in seconds
  const nowSec = Math.floor(Date.now() / 1000);
  if (payload.exp && nowSec >= payload.exp) {
    throw new Error('Token sudah kedaluwarsa');
  }
  if (payload.nbf && nowSec < payload.nbf) {
    throw new Error('Token belum berlaku');
  }

  return payload;
}

/**
 * Middleware to require valid Supabase authentication
 */
function requireAuth(req, res, next) {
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

  if (!jwtSecret) {
    console.error('JWT_SECRET is not configured on the server');
    return res.status(500).json({
      success: false,
      error: 'SERVER_CONFIG_ERROR',
      message: 'Konfigurasi server bermasalah.',
    });
  }

  try {
    const payload = verifySupabaseJWT(token, jwtSecret);

    // Attach user information to request
    req.user = {
      id: payload.sub,
      email: payload.email,
      role: payload.user_role || 'user',
      metadata: payload.user_metadata || {},
      raw: payload,
    };

    next();
  } catch (err) {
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
  requireAuth,
  requireAdmin,
};

