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

/**
 * Validates and parses a base64 data URL
 * @param {string} dataUrl - e.g. "data:image/jpeg;base64,..."
 * @returns {{ buffer: Buffer, mimeType: string, extension: string, sizeBytes: number }}
 */
function parseBase64Image(dataUrl) {
  if (!dataUrl || typeof dataUrl !== 'string') {
    throw new Error('Data gambar tidak valid atau kosong.');
  }

  const matches = dataUrl.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
  if (!matches) {
    throw new Error('Format dataURL gambar tidak dikenali. Format yang didukung: JPEG atau PNG.');
  }

  const mimeType = matches[1].toLowerCase();
  const base64Data = matches[2];

  let extension = 'jpg';
  if (mimeType === 'image/png') {
    extension = 'png';
  } else if (mimeType === 'image/jpeg' || mimeType === 'image/jpg') {
    extension = 'jpg';
  } else {
    throw new Error(`Tipe gambar ${mimeType} tidak didukung. Hanya JPEG dan PNG yang diizinkan.`);
  }

  const buffer = Buffer.from(base64Data, 'base64');
  const sizeBytes = buffer.length;

  // Max 15MB per individual photo
  const MAX_BYTES = 15 * 1024 * 1024;
  if (sizeBytes > MAX_BYTES) {
    throw new Error('Ukuran file gambar melebihi batas maksimum 15MB.');
  }

  return { buffer, mimeType, extension, sizeBytes };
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

  // Prevent directory traversal
  const safeRelPath = path.normalize(relPath).replace(/^(\.\.[\/\\])+/, '');
  const absolutePath = path.join(UPLOADS_DIR, safeRelPath);

  // Must reside inside UPLOADS_DIR
  if (!absolutePath.startsWith(path.resolve(UPLOADS_DIR))) {
    return null;
  }

  return absolutePath;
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
};

