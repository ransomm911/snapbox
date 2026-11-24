/**
 * SnapBox Backend — Dual-Mode Storage Adapter
 * Supports:
 *   - STORAGE_DRIVER=local (default): Docker persistent storage (/app/uploads)
 *   - STORAGE_DRIVER=supabase: Supabase Storage private bucket via REST API (native fetch)
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const UPLOADS_DIR = process.env.STORAGE_PATH || path.join(__dirname, '../../uploads');
const PHOTOS_DIR = path.join(UPLOADS_DIR, 'photos');
const STRIPS_DIR = path.join(UPLOADS_DIR, 'strips');
const ALLOWED_DRIVERS = new Set(['local', 'supabase']);

/**
 * Returns the active storage driver ('local' | 'supabase').
 * Throws an explicit error if an unsupported driver is configured.
 */
function getStorageDriver() {
  const driver = (process.env.STORAGE_DRIVER || 'local').trim().toLowerCase();
  if (!ALLOWED_DRIVERS.has(driver)) {
    throw new Error(`Unsupported STORAGE_DRIVER: "${driver}". Allowed values: local, supabase.`);
  }
  return driver;
}

/**
 * Returns Supabase Storage configuration from environment variables.
 */
function getSupabaseStorageConfig() {
  const baseUrl = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const bucket = (process.env.SUPABASE_STORAGE_BUCKET || 'snapbox-media').trim();

  if (!baseUrl || !serviceKey) {
    throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required when STORAGE_DRIVER=supabase.');
  }

  return { baseUrl, serviceKey, bucket };
}

// Initialize local directories ONLY when running in local storage mode
if ((process.env.STORAGE_DRIVER || 'local').trim().toLowerCase() === 'local') {
  try {
    fs.mkdirSync(PHOTOS_DIR, { recursive: true });
    fs.mkdirSync(STRIPS_DIR, { recursive: true });
    console.log(`[Storage] Persistent local storage initialized at: ${UPLOADS_DIR}`);
  } catch (err) {
    console.error('[Storage] Error initializing local storage directories:', err);
  }
}

function createInvalidImageError(message) {
  const err = new Error(message);
  err.statusCode = 400;
  err.code = 'INVALID_IMAGE_DATA';
  return err;
}

/**
 * Validates and normalizes a relative storage path across drivers.
 * Strictly allows only paths under "photos/" or "strips/" with no traversal.
 * @param {string} relPath
 * @returns {string|null}
 */
function sanitizeRelativePath(relPath) {
  if (!relPath || typeof relPath !== 'string') return null;
  const trimmed = relPath.trim();
  if (!trimmed) return null;

  // Reject backslashes, null bytes, leading slashes, or drive letters
  if (
    trimmed.includes('\\') ||
    trimmed.includes('\0') ||
    trimmed.startsWith('/') ||
    /^[A-Za-z]:/.test(trimmed)
  ) {
    return null;
  }

  const segments = trimmed.split('/');
  if (segments.length < 2) return null;

  for (const seg of segments) {
    if (!seg || seg === '.' || seg === '..') {
      return null;
    }
  }

  const normalized = path.posix.normalize(trimmed);
  if (!normalized.startsWith('photos/') && !normalized.startsWith('strips/')) {
    return null;
  }

  return normalized;
}

/**
 * Encodes each segment of a validated relative path for Supabase Storage URLs.
 * @param {string} safeRelPath
 * @returns {string}
 */
function encodeStorageObjectPath(safeRelPath) {
  return safeRelPath.split('/').map(encodeURIComponent).join('/');
}

/**
 * Detects image format from buffer magic bytes (PNG, JPEG, WebP)
 * @param {Buffer} buffer
 * @returns {{ mimeType: string, extension: string }|null}
 */
function detectImageMagicBytes(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) {
    return null;
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4E &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0D &&
    buffer[5] === 0x0A &&
    buffer[6] === 0x1A &&
    buffer[7] === 0x0A
  ) {
    return { mimeType: 'image/png', extension: 'png' };
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF) {
    return { mimeType: 'image/jpeg', extension: 'jpg' };
  }

  // WebP: RIFF....WEBP
  if (
    buffer.slice(0, 4).toString('ascii') === 'RIFF' &&
    buffer.slice(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { mimeType: 'image/webp', extension: 'webp' };
  }

  return null;
}

/**
 * Validates and parses a base64 data URL
 * @param {string} dataUrl - e.g. "data:image/jpeg;base64,..."
 * @returns {{ buffer: Buffer, mimeType: string, extension: string, sizeBytes: number }}
 */
function parseBase64Image(dataUrl) {
  if (!dataUrl || typeof dataUrl !== 'string') {
    throw createInvalidImageError('Data gambar tidak valid atau kosong.');
  }

  const matches = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+_-]+);base64,([A-Za-z0-9+/=\r\n]+)$/);
  if (!matches) {
    throw createInvalidImageError('Format dataURL gambar tidak dikenali. Format yang didukung: JPEG, PNG, atau WebP.');
  }

  const declaredMime = matches[1].toLowerCase();
  const base64Data = matches[2];

  if (!['image/png', 'image/jpeg', 'image/jpg', 'image/webp'].includes(declaredMime)) {
    throw createInvalidImageError(`Tipe gambar ${declaredMime} tidak didukung. Hanya JPEG, PNG, dan WebP yang diizinkan.`);
  }

  const buffer = Buffer.from(base64Data, 'base64');
  const sizeBytes = buffer.length;

  if (sizeBytes === 0) {
    throw createInvalidImageError('Payload gambar kosong.');
  }

  // Max 15MB per individual photo
  const MAX_BYTES = 15 * 1024 * 1024;
  if (sizeBytes > MAX_BYTES) {
    throw createInvalidImageError('Ukuran file gambar melebihi batas maksimum 15MB.');
  }

  const detected = detectImageMagicBytes(buffer);
  if (!detected) {
    throw createInvalidImageError('Isi biner file bukan gambar PNG, JPEG, atau WebP yang valid.');
  }

  return {
    buffer,
    mimeType: detected.mimeType,
    extension: detected.extension,
    sizeBytes,
  };
}

/**
 * Saves an image using the configured storage driver ('local' | 'supabase')
 * @param {string} dataUrl - base64 data URL
 * @param {'photo'|'strip'} type - subfolder target
 * @param {string} prefix - filename prefix, e.g. "orig" | "edit" | "strip"
 * @param {string} sessionId - session UUID
 * @param {number|string} seq - sequence number
 * @returns {Promise<{ filename: string, filepath: string, mimeType: string, sizeBytes: number, fullPath: string|null }>}
 */
async function saveImageFile(dataUrl, type, prefix, sessionId, seq = '') {
  const driver = getStorageDriver();
  const { buffer, mimeType, extension, sizeBytes } = parseBase64Image(dataUrl);

  const randomHash = crypto.randomBytes(4).toString('hex');
  const seqStr = seq !== '' ? `_${seq}` : '';
  const filename = `${prefix}_${sessionId.slice(0, 8)}${seqStr}_${randomHash}.${extension}`;

  // Relative path stored in database
  const relPath = type === 'strip' ? `strips/${filename}` : `photos/${filename}`;

  if (driver === 'supabase') {
    const { baseUrl, serviceKey, bucket } = getSupabaseStorageConfig();
    const objectUrl = `${baseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${encodeStorageObjectPath(relPath)}`;

    const res = await fetch(objectUrl, {
      method: 'POST',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': mimeType,
        'x-upsert': 'true',
      },
      body: buffer,
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Supabase Storage upload failed (HTTP ${res.status}): ${errText || res.statusText}`);
    }

    return {
      filename,
      filepath: relPath,
      mimeType,
      sizeBytes,
      fullPath: null,
    };
  }

  const targetDir = type === 'strip' ? STRIPS_DIR : PHOTOS_DIR;
  const fullPath = path.join(targetDir, filename);

  await fs.promises.writeFile(fullPath, buffer);

  return {
    filename,
    filepath: relPath,
    mimeType,
    sizeBytes,
    fullPath,
  };
}

/**
 * Resolves safe absolute path on disk preventing directory traversal
 * @param {string} relPath - relative path stored in database, e.g. "photos/xxx.jpg"
 * @returns {string|null} safe absolute path or null if invalid
 */
function getSafeAbsolutePath(relPath) {
  if (!relPath || typeof relPath !== 'string') return null;

  const baseDir = path.resolve(UPLOADS_DIR);
  const safeRelPath = path.normalize(relPath).replace(/^(\.\.[\/\\])+/, '');
  const absolutePath = path.resolve(baseDir, safeRelPath);

  // Must reside strictly inside UPLOADS_DIR
  if (!absolutePath.startsWith(baseDir + path.sep)) {
    return null;
  }

  return absolutePath;
}

/**
 * Reads an image file through the active storage driver.
 * @param {string} relPath
 * @returns {Promise<{ mode: 'local', localPath: string, mimeType: string } | { mode: 'supabase', buffer: Buffer, mimeType: string } | null>}
 */
async function readImageFile(relPath) {
  const driver = getStorageDriver();
  const safeRel = sanitizeRelativePath(relPath);
  if (!safeRel) return null;

  if (driver === 'supabase') {
    const { baseUrl, serviceKey, bucket } = getSupabaseStorageConfig();
    const objectUrl = `${baseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${encodeStorageObjectPath(safeRel)}`;

    const res = await fetch(objectUrl, {
      method: 'GET',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
      },
    });

    if (res.status === 404 || res.status === 400) {
      return null;
    }

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Supabase Storage read failed (HTTP ${res.status}): ${errText || res.statusText}`);
    }

    const buffer = Buffer.from(await res.arrayBuffer());
    const mimeType = res.headers.get('content-type') || getMimeTypeFromPath(safeRel);
    return {
      mode: 'supabase',
      buffer,
      mimeType,
    };
  }

  const fullPath = getSafeAbsolutePath(safeRel);
  if (!fullPath || !fs.existsSync(fullPath)) {
    return null;
  }

  return {
    mode: 'local',
    localPath: fullPath,
    mimeType: getMimeTypeFromPath(safeRel),
  };
}

/**
 * Returns MIME type based on file extension
 * @param {string} filePathOrName
 * @returns {string}
 */
function getMimeTypeFromPath(filePathOrName) {
  const ext = path.extname(filePathOrName || '').toLowerCase();
  switch (ext) {
    case '.png':
      return 'image/png';
    case '.jpg':
    case '.jpeg':
      return 'image/jpeg';
    case '.webp':
      return 'image/webp';
    default:
      return 'application/octet-stream';
  }
}

/**
 * Safely returns file size in bytes for a stored relative path (local mode only).
 * Returns null in supabase mode so callers fall back to DB metadata.
 * @param {string} relPath
 * @returns {number|null}
 */
function getFileSize(relPath) {
  if (getStorageDriver() === 'supabase') {
    return null;
  }

  const fullPath = getSafeAbsolutePath(relPath);
  if (!fullPath) return null;
  try {
    return fs.statSync(fullPath).size;
  } catch (_err) {
    return null;
  }
}

/**
 * Deletes a file safely using the configured storage driver
 * @param {string} relPath - relative path e.g. "photos/abc.jpg"
 */
async function deleteImageFile(relPath) {
  const driver = getStorageDriver();

  if (driver === 'supabase') {
    const safeRel = sanitizeRelativePath(relPath);
    if (!safeRel) return;

    try {
      const { baseUrl, serviceKey, bucket } = getSupabaseStorageConfig();
      const deleteUrl = `${baseUrl}/storage/v1/object/${encodeURIComponent(bucket)}`;

      const res = await fetch(deleteUrl, {
        method: 'DELETE',
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prefixes: [safeRel] }),
      });

      if (!res.ok && res.status !== 404) {
        const errText = await res.text().catch(() => '');
        console.warn(`[Storage] Failed to delete Supabase object ${safeRel} (HTTP ${res.status}): ${errText}`);
      }
    } catch (err) {
      console.warn(`[Storage] Failed to delete Supabase object ${safeRel}:`, err.message);
    }
    return;
  }

  const fullPath = getSafeAbsolutePath(relPath);
  if (!fullPath) return;

  try {
    if (fs.existsSync(fullPath)) {
      await fs.promises.unlink(fullPath);
    }
  } catch (err) {
    console.warn(`[Storage] Failed to delete file ${fullPath}:`, err.message);
  }
}

/**
 * Calculate total storage size in bytes and file count
 */
async function getStorageStats() {
  const driver = getStorageDriver();
  let totalBytes = 0;
  let fileCount = 0;

  if (driver === 'supabase') {
    const { baseUrl, serviceKey, bucket } = getSupabaseStorageConfig();
    const listUrl = `${baseUrl}/storage/v1/object/list/${encodeURIComponent(bucket)}`;

    for (const prefix of ['photos', 'strips']) {
      let offset = 0;
      const limit = 1000;

      while (true) {
        const res = await fetch(listUrl, {
          method: 'POST',
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            prefix,
            limit,
            offset,
            sortBy: { column: 'name', order: 'asc' },
          }),
        });

        if (!res.ok) {
          const errText = await res.text().catch(() => '');
          console.warn(`[Storage] Failed to list Supabase prefix "${prefix}" (HTTP ${res.status}): ${errText}`);
          break;
        }

        const items = await res.json();
        if (!Array.isArray(items) || items.length === 0) {
          break;
        }

        for (const item of items) {
          if (item && (item.id != null || (item.metadata && item.metadata.size != null))) {
            fileCount++;
            const sz = Number(item.metadata?.size || 0);
            if (!Number.isNaN(sz) && sz > 0) {
              totalBytes += sz;
            }
          }
        }

        if (items.length < limit) {
          break;
        }
        offset += limit;
      }
    }

    return { totalBytes, fileCount };
  }

  async function scanDir(dir) {
    try {
      if (!fs.existsSync(dir)) return;
      const entries = await fs.promises.readdir(dir, { withFileTypes: true });
      for (const entry of entries) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          await scanDir(full);
        } else if (entry.isFile()) {
          const stat = await fs.promises.stat(full);
          totalBytes += stat.size;
          fileCount++;
        }
      }
    } catch (e) {
      console.warn('[Storage] Error scanning directory:', e.message);
    }
  }

  await scanDir(PHOTOS_DIR);
  await scanDir(STRIPS_DIR);

  return { totalBytes, fileCount };
}

module.exports = {
  UPLOADS_DIR,
  PHOTOS_DIR,
  STRIPS_DIR,
  getStorageDriver,
  sanitizeRelativePath,
  parseBase64Image,
  saveImageFile,
  readImageFile,
  getSafeAbsolutePath,
  deleteImageFile,
  getStorageStats,
  getMimeTypeFromPath,
  getFileSize,
};
