/**
 * SnapBox Backend — Local Storage Service
 * Manages saving, validating, reading, and deleting photo files
 * in Docker persistent storage (/app/uploads).
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const UPLOADS_DIR = process.env.STORAGE_PATH || path.join(__dirname, '../../uploads');
const PHOTOS_DIR = path.join(UPLOADS_DIR, 'photos');
const STRIPS_DIR = path.join(UPLOADS_DIR, 'strips');

// Ensure directories exist on startup
try {
  fs.mkdirSync(PHOTOS_DIR, { recursive: true });
  fs.mkdirSync(STRIPS_DIR, { recursive: true });
  console.log(`[Storage] Persistent storage initialized at: ${UPLOADS_DIR}`);
} catch (err) {
  console.error('[Storage] Error initializing storage directories:', err);
}

function createInvalidImageError(message) {
  const err = new Error(message);
  err.statusCode = 400;
  err.code = 'INVALID_IMAGE_DATA';
  return err;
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
 * Saves an image to local filesystem
 * @param {string} dataUrl - base64 data URL
 * @param {'photo'|'strip'} type - subfolder target
 * @param {string} prefix - filename prefix, e.g. "orig" | "edit" | "strip"
 * @param {string} sessionId - session UUID
 * @param {number|string} seq - sequence number
 * @returns {Promise<{ filename: string, filepath: string, mimeType: string, sizeBytes: number }>}
 */
async function saveImageFile(dataUrl, type, prefix, sessionId, seq = '') {
  const { buffer, mimeType, extension, sizeBytes } = parseBase64Image(dataUrl);

  const randomHash = crypto.randomBytes(4).toString('hex');
  const seqStr = seq !== '' ? `_${seq}` : '';
  const filename = `${prefix}_${sessionId.slice(0, 8)}${seqStr}_${randomHash}.${extension}`;

  const targetDir = type === 'strip' ? STRIPS_DIR : PHOTOS_DIR;
  const fullPath = path.join(targetDir, filename);

  // Relative path stored in database
  const relPath = type === 'strip' ? `strips/${filename}` : `photos/${filename}`;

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
 * Safely returns file size in bytes for a stored relative path
 * @param {string} relPath
 * @returns {number|null}
 */
function getFileSize(relPath) {
  const fullPath = getSafeAbsolutePath(relPath);
  if (!fullPath) return null;
  try {
    return fs.statSync(fullPath).size;
  } catch (_err) {
    return null;
  }
}

/**
 * Deletes a file safely
 * @param {string} relPath - relative path e.g. "photos/abc.jpg"
 */
async function deleteImageFile(relPath) {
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
 * Calculate total storage size in bytes
 */
async function getStorageStats() {
  let totalBytes = 0;
  let fileCount = 0;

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
  parseBase64Image,
  saveImageFile,
  getSafeAbsolutePath,
  deleteImageFile,
  getStorageStats,
  getMimeTypeFromPath,
  getFileSize,
};

