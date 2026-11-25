/**
 * SnapBox Backend — Photo Storage & Session Routes
 * Local filesystem photo management with PostgreSQL integration
 */

const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const path = require('path');
const { requireAuth } = require('../middleware/auth');
const { supabaseFetch } = require('../services/supabase');
const {
  saveImageFile,
  readImageFile,
  deleteImageFile,
  getMimeTypeFromPath,
} = require('../services/storage');
const { isValidUUID, ALLOWED_TEMPLATES } = require('../utils/validators');
const { sendPhotoSavedEvent } = require('../services/n8nService');

// Apply auth to all routes in this router
router.use(requireAuth);

/**
 * Generate human-readable random 8-character session code
 */
function generateSessionCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

/**
 * POST /api/photos/sessions
 * Stores a photobooth session: saves files to disk and metadata to database
 */
router.post('/sessions', async (req, res) => {
  const userId = req.user.id;
  const {
    session_name,
    template_name = 'classic_vertical',
    background_color = '#FFFFFF',
    original_photos = [],
    edited_photos = [],
    strip_photo,
  } = req.body;

  // Validation
  if (!Array.isArray(original_photos) || original_photos.length < 1 || original_photos.length > 8) {
    return res.status(400).json({
      success: false,
      error: 'INVALID_PHOTOS_COUNT',
      message: 'Foto asli hasil capture wajib berupa array berisi 1 hingga 8 foto.',
    });
  }

  if (!ALLOWED_TEMPLATES.includes(template_name)) {
    return res.status(400).json({
      success: false,
      error: 'INVALID_TEMPLATE',
      message: `Template tidak valid. Pilihan: ${ALLOWED_TEMPLATES.join(', ')}.`,
    });
  }

  if (!strip_photo || typeof strip_photo !== 'string') {
    return res.status(400).json({
      success: false,
      error: 'INVALID_STRIP',
      message: 'Hasil photo strip komposit wajib disertakan.',
    });
  }

  let createdSessionId = null;
  const savedFilesToCleanup = [];

  try {
    // 1. Create Session row in public.sessions
    const sessionCode = generateSessionCode();
    const sessionPayload = {
      created_by: userId,
      user_id: userId,
      session_code: sessionCode,
      session_name: (session_name || 'Sesi Photobooth SnapBox').trim(),
      template_name: template_name,
      background_color: background_color,
      max_photos: original_photos.length,
      photo_count: original_photos.length,
      status: 'completed',
    };

    const sessionRes = await supabaseFetch('/rest/v1/sessions', {
      method: 'POST',
      headers: { 'Prefer': 'return=representation' },
      body: JSON.stringify(sessionPayload),
    });

    const session = sessionRes && sessionRes.length > 0 ? sessionRes[0] : null;
    if (!session) {
      throw new Error('Gagal mencatat data sesi ke database.');
    }

    const sessionId = session.id;
    createdSessionId = sessionId;

    // 2. Save Original Photos to disk & DB
    const savedPhotos = [];
    for (let i = 0; i < original_photos.length; i++) {
      const dataUrl = original_photos[i];
      const saved = await saveImageFile(dataUrl, 'photo', 'orig', sessionId, i + 1);
      savedFilesToCleanup.push(saved.filepath);

      const photoRow = {
        session_id: sessionId,
        user_id: userId,
        filename: saved.filename,
        filepath: saved.filepath,
        file_name: saved.filename,
        file_path: saved.filepath,
        mime_type: saved.mimeType,
        file_size_bytes: saved.sizeBytes,
        file_size: saved.sizeBytes,
        photo_type: 'original',
        sequence_number: i + 1,
      };

      const photoRes = await supabaseFetch('/rest/v1/photos', {
        method: 'POST',
        headers: { 'Prefer': 'return=representation' },
        body: JSON.stringify(photoRow),
      });

      if (photoRes && photoRes.length > 0) {
        savedPhotos.push(photoRes[0]);
      }
    }

    // 3. Save Edited Photos (if different / supplied)
    if (Array.isArray(edited_photos) && edited_photos.length > 0) {
      for (let i = 0; i < edited_photos.length; i++) {
        const dataUrl = edited_photos[i];
        if (!dataUrl) continue;

        const saved = await saveImageFile(dataUrl, 'photo', 'edit', sessionId, i + 1);
        savedFilesToCleanup.push(saved.filepath);

        const editRow = {
          session_id: sessionId,
          user_id: userId,
          filename: saved.filename,
          filepath: saved.filepath,
          file_name: saved.filename,
          file_path: saved.filepath,
          mime_type: saved.mimeType,
          file_size_bytes: saved.sizeBytes,
          file_size: saved.sizeBytes,
          photo_type: 'edited',
          sequence_number: i + 1,
        };

        await supabaseFetch('/rest/v1/photos', {
          method: 'POST',
          headers: { 'Prefer': 'return=representation' },
          body: JSON.stringify(editRow),
        });
      }
    }

    // 4. Save Photo Strip to disk & DB (in public.strips and public.photos)
    const savedStrip = await saveImageFile(strip_photo, 'strip', 'strip', sessionId);
    savedFilesToCleanup.push(savedStrip.filepath);

    const stripRow = {
      session_id: sessionId,
      filename: savedStrip.filename,
      filepath: savedStrip.filepath,
      template_name: template_name,
      photo_count: original_photos.length,
      download_count: 0,
    };

    const stripRes = await supabaseFetch('/rest/v1/strips', {
      method: 'POST',
      headers: { 'Prefer': 'return=representation' },
      body: JSON.stringify(stripRow),
    });

    const stripRecord = stripRes && stripRes.length > 0 ? stripRes[0] : null;

    // Also record strip in public.photos for unified query capability
    await supabaseFetch('/rest/v1/photos', {
      method: 'POST',
      headers: { 'Prefer': 'return=representation' },
      body: JSON.stringify({
        session_id: sessionId,
        user_id: userId,
        filename: savedStrip.filename,
        filepath: savedStrip.filepath,
        file_name: savedStrip.filename,
        file_path: savedStrip.filepath,
        mime_type: savedStrip.mimeType,
        file_size_bytes: savedStrip.sizeBytes,
        file_size: savedStrip.sizeBytes,
        photo_type: 'strip',
        sequence_number: 1,
      }),
    });

    res.status(201).json({
      success: true,
      message: 'Sesi photobooth berhasil disimpan ke penyimpanan lokal & database.',
      data: {
        session_id: sessionId,
        session_code: sessionCode,
        session_name: session.session_name,
        template_name: session.template_name,
        photos_count: savedPhotos.length,
        strip_id: stripRecord ? stripRecord.id : null,
        created_at: session.created_at,
      },
    });

    // Fire-and-forget: notify n8n after successful session save.
    // This runs AFTER the response is sent and must NEVER block or fail the save.
    setImmediate(() => {
      sendPhotoSavedEvent({
        session_id: sessionId,
        session_code: sessionCode,
        user_id: userId,
        photo_count: original_photos.length,
        strip_saved: !!stripRecord,
        created_at: session.created_at,
      }).catch((err) => {
        console.warn('[Photos] Unexpected error in n8n dispatch:', err.message);
      });
    });

    return;
  } catch (err) {
    console.error('[Photos] Error saving session:', err);

    // Atomic rollback: delete any files saved during this transaction
    for (const relPath of savedFilesToCleanup) {
      try {
        await deleteImageFile(relPath);
      } catch (_cleanupErr) {
        // Ignore individual cleanup errors
      }
    }

    // Atomic rollback: delete orphan session row if already created
    if (createdSessionId) {
      try {
        await supabaseFetch(`/rest/v1/sessions?id=eq.${createdSessionId}`, {
          method: 'DELETE',
        });
      } catch (rollbackErr) {
        console.warn('[Photos] Failed to rollback session row:', rollbackErr.message);
      }
    }

    if (err.statusCode === 400 || err.code === 'INVALID_IMAGE_DATA') {
      return res.status(400).json({
        success: false,
        error: err.code || 'INVALID_IMAGE_DATA',
        message: err.message,
      });
    }

    return res.status(500).json({
      success: false,
      error: 'SESSION_SAVE_FAILED',
      message: `Gagal menyimpan sesi foto: ${err.message}`,
    });
  }
});

/**
 * POST /api/photos/sessions/init
 * Initializes a photobooth session metadata row before chunked asset uploads
 */
router.post('/sessions/init', async (req, res) => {
  const userId = req.user.id;
  const {
    session_name,
    template_name = 'classic_vertical',
    background_color = '#FFFFFF',
    photo_count,
  } = req.body;

  if (!Number.isInteger(photo_count) || photo_count < 1 || photo_count > 8) {
    return res.status(400).json({
      success: false,
      error: 'INVALID_PHOTOS_COUNT',
      message: 'Jumlah foto wajib berupa bilangan bulat antara 1 hingga 8.',
    });
  }

  if (!ALLOWED_TEMPLATES.includes(template_name)) {
    return res.status(400).json({
      success: false,
      error: 'INVALID_TEMPLATE',
      message: `Template tidak valid. Pilihan: ${ALLOWED_TEMPLATES.join(', ')}.`,
    });
  }

  try {
    const sessionCode = generateSessionCode();
    const sessionPayload = {
      created_by: userId,
      user_id: userId,
      session_code: sessionCode,
      session_name: (session_name || 'Sesi Photobooth SnapBox').trim(),
      template_name: template_name,
      background_color: background_color,
      max_photos: photo_count,
      photo_count: photo_count,
      status: 'completed',
    };

    const sessionRes = await supabaseFetch('/rest/v1/sessions', {
      method: 'POST',
      headers: { 'Prefer': 'return=representation' },
      body: JSON.stringify(sessionPayload),
    });

    const session = sessionRes && sessionRes.length > 0 ? sessionRes[0] : null;
    if (!session) {
      throw new Error('Gagal mencatat data sesi ke database.');
    }

    return res.status(201).json({
      success: true,
      data: {
        session_id: session.id,
        session_code: session.session_code,
        session_name: session.session_name,
        template_name: session.template_name,
        created_at: session.created_at,
      },
    });
  } catch (err) {
    console.error('[Photos] Error initializing session:', err);
    return res.status(500).json({
      success: false,
      error: 'SESSION_INIT_FAILED',
      message: `Gagal menginisialisasi sesi foto: ${err.message}`,
    });
  }
});

/**
 * POST /api/photos/sessions/:id/assets
 * Uploads a single photo or strip asset for an existing session
 */
router.post('/sessions/:id/assets', async (req, res) => {
  const { id } = req.params;
  if (!isValidUUID(id)) {
    return res.status(400).json({
      success: false,
      error: 'INVALID_UUID',
      message: 'Format ID tidak valid (harus UUID).',
    });
  }

  const userId = req.user.id;
  const { asset_type, data_url, sequence_number = 1 } = req.body;

  if (!['original', 'edited', 'strip'].includes(asset_type)) {
    return res.status(400).json({
      success: false,
      error: 'INVALID_ASSET_TYPE',
      message: 'asset_type harus salah satu dari: original, edited, strip.',
    });
  }

  if (!data_url || typeof data_url !== 'string' || !data_url.trim()) {
    return res.status(400).json({
      success: false,
      error: 'INVALID_IMAGE_DATA',
      message: 'Data gambar tidak valid atau kosong.',
    });
  }

  const seq = Number(sequence_number);
  if (asset_type !== 'strip' && (!Number.isInteger(seq) || seq < 1 || seq > 8)) {
    return res.status(400).json({
      success: false,
      error: 'INVALID_SEQUENCE_NUMBER',
      message: 'sequence_number harus berupa bilangan bulat antara 1 hingga 8.',
    });
  }

  let savedFilePath = null;

  try {
    const sessions = await supabaseFetch(`/rest/v1/sessions?id=eq.${id}&select=*`);
    if (!sessions || sessions.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'SESSION_NOT_FOUND',
        message: 'Sesi photobooth tidak ditemukan.',
      });
    }

    const session = sessions[0];
    const isOwner = session.user_id === userId || session.created_by === userId;
    if (!isOwner) {
      return res.status(403).json({
        success: false,
        error: 'FORBIDDEN',
        message: 'Akses ditolak. Anda tidak memiliki izin untuk mengunggah ke sesi ini.',
      });
    }

    if (asset_type === 'original' || asset_type === 'edited') {
      const prefix = asset_type === 'original' ? 'orig' : 'edit';
      const saved = await saveImageFile(data_url, 'photo', prefix, id, seq);
      savedFilePath = saved.filepath;

      const photoRow = {
        session_id: id,
        user_id: userId,
        filename: saved.filename,
        filepath: saved.filepath,
        file_name: saved.filename,
        file_path: saved.filepath,
        mime_type: saved.mimeType,
        file_size_bytes: saved.sizeBytes,
        file_size: saved.sizeBytes,
        photo_type: asset_type,
        sequence_number: seq,
      };

      const photoRes = await supabaseFetch('/rest/v1/photos', {
        method: 'POST',
        headers: { 'Prefer': 'return=representation' },
        body: JSON.stringify(photoRow),
      });

      const record = photoRes && photoRes.length > 0 ? photoRes[0] : null;
      return res.status(201).json({
        success: true,
        data: {
          asset_type,
          id: record ? record.id : null,
          strip_id: null,
        },
      });
    }

    const savedStrip = await saveImageFile(data_url, 'strip', 'strip', id);
    savedFilePath = savedStrip.filepath;

    const stripRow = {
      session_id: id,
      filename: savedStrip.filename,
      filepath: savedStrip.filepath,
      template_name: session.template_name || 'classic_vertical',
      photo_count: session.photo_count || 4,
      download_count: 0,
    };

    const stripRes = await supabaseFetch('/rest/v1/strips', {
      method: 'POST',
      headers: { 'Prefer': 'return=representation' },
      body: JSON.stringify(stripRow),
    });

    const stripRecord = stripRes && stripRes.length > 0 ? stripRes[0] : null;

    await supabaseFetch('/rest/v1/photos', {
      method: 'POST',
      headers: { 'Prefer': 'return=representation' },
      body: JSON.stringify({
        session_id: id,
        user_id: userId,
        filename: savedStrip.filename,
        filepath: savedStrip.filepath,
        file_name: savedStrip.filename,
        file_path: savedStrip.filepath,
        mime_type: savedStrip.mimeType,
        file_size_bytes: savedStrip.sizeBytes,
        file_size: savedStrip.sizeBytes,
        photo_type: 'strip',
        sequence_number: 1,
      }),
    });

    const stripId = stripRecord ? stripRecord.id : null;
    return res.status(201).json({
      success: true,
      data: {
        asset_type: 'strip',
        id: stripId,
        strip_id: stripId,
      },
    });
  } catch (err) {
    console.error('[Photos] Error saving chunked asset:', err);

    if (savedFilePath) {
      try {
        await deleteImageFile(savedFilePath);
      } catch (_cleanupErr) {
        // Ignore cleanup errors
      }
    }

    if (err.statusCode === 400 || err.code === 'INVALID_IMAGE_DATA') {
      return res.status(400).json({
        success: false,
        error: err.code || 'INVALID_IMAGE_DATA',
        message: err.message,
      });
    }

    return res.status(500).json({
      success: false,
      error: 'ASSET_SAVE_FAILED',
      message: `Gagal menyimpan aset gambar: ${err.message}`,
    });
  }
});

/**
 * POST /api/photos/sessions/:id/finalize
 * Finalizes chunked upload session and triggers non-blocking n8n webhook
 */
router.post('/sessions/:id/finalize', async (req, res) => {
  const { id } = req.params;
  if (!isValidUUID(id)) {
    return res.status(400).json({
      success: false,
      error: 'INVALID_UUID',
      message: 'Format ID tidak valid (harus UUID).',
    });
  }

  const userId = req.user.id;

  try {
    const sessions = await supabaseFetch(`/rest/v1/sessions?id=eq.${id}&select=*`);
    if (!sessions || sessions.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'SESSION_NOT_FOUND',
        message: 'Sesi photobooth tidak ditemukan.',
      });
    }

    const session = sessions[0];
    const isOwner = session.user_id === userId || session.created_by === userId;
    if (!isOwner) {
      return res.status(403).json({
        success: false,
        error: 'FORBIDDEN',
        message: 'Akses ditolak. Anda tidak memiliki izin untuk menyelesaikan sesi ini.',
      });
    }

    const [origPhotos, strips] = await Promise.all([
      supabaseFetch(`/rest/v1/photos?session_id=eq.${id}&photo_type=eq.original&select=id`),
      supabaseFetch(`/rest/v1/strips?session_id=eq.${id}&select=id&limit=1`),
    ]);

    const photosCount = Array.isArray(origPhotos) ? origPhotos.length : 0;
    const stripRecord = Array.isArray(strips) && strips.length > 0 ? strips[0] : null;
    const stripId = stripRecord ? stripRecord.id : null;

    res.status(200).json({
      success: true,
      message: 'Sesi photobooth berhasil disimpan.',
      data: {
        session_id: session.id,
        session_code: session.session_code,
        session_name: session.session_name,
        template_name: session.template_name,
        photos_count: photosCount,
        strip_id: stripId,
        created_at: session.created_at,
      },
    });

    setImmediate(() => {
      sendPhotoSavedEvent({
        session_id: session.id,
        session_code: session.session_code,
        user_id: userId,
        photo_count: photosCount || session.photo_count,
        strip_saved: !!stripRecord,
        created_at: session.created_at,
      }).catch((err) => {
        console.warn('[Photos] Unexpected error in n8n dispatch:', err.message);
      });
    });

    return;
  } catch (err) {
    console.error('[Photos] Error finalizing session:', err);
    return res.status(500).json({
      success: false,
      error: 'SESSION_FINALIZE_FAILED',
      message: `Gagal menyelesaikan sesi foto: ${err.message}`,
    });
  }
});

/**
 * GET /api/photos/sessions
 * Returns all sessions belonging to the logged-in user
 */
router.get('/sessions', async (req, res) => {
  try {
    const userId = req.user.id;

    // Query sessions owned by this user
    const sessions = await supabaseFetch(
      `/rest/v1/sessions?or=(user_id.eq.${userId},created_by.eq.${userId})&order=created_at.desc`
    );

    // Fetch corresponding strips for gallery previews
    const sessionIds = sessions.map((s) => s.id);
    let strips = [];
    if (sessionIds.length > 0) {
      strips = await supabaseFetch(
        `/rest/v1/strips?session_id=in.(${sessionIds.join(',')})&select=*`
      );
    }

    const stripMap = {};
    for (const strip of strips) {
      stripMap[strip.session_id] = strip;
    }

    // Format safe client items without exposing internal paths
    const formatted = sessions.map((s) => {
      const strip = stripMap[s.id] || null;
      return {
        id: s.id,
        session_code: s.session_code,
        session_name: s.session_name || 'Sesi Photobooth',
        template_name: s.template_name || 'classic_vertical',
        background_color: s.background_color || '#FFFFFF',
        photo_count: s.photo_count || 4,
        created_at: s.created_at,
        strip: strip
          ? {
              id: strip.id,
              download_count: strip.download_count,
              download_url: `/api/photos/strips/${strip.id}/download`,
            }
          : null,
      };
    });

    return res.json({
      success: true,
      count: formatted.length,
      data: formatted,
    });
  } catch (err) {
    console.error('[Photos] Error fetching sessions:', err);
    return res.status(500).json({
      success: false,
      error: 'FETCH_SESSIONS_FAILED',
      message: 'Gagal mengambil daftar sesi foto.',
    });
  }
});

/**
 * GET /api/photos/sessions/:id
 * Fetches details of a specific session with its photos and strip
 */
router.get('/sessions/:id', async (req, res) => {
  const { id } = req.params;
  if (!isValidUUID(id)) {
    return res.status(400).json({
      success: false,
      error: 'INVALID_UUID',
      message: 'Format ID tidak valid (harus UUID).',
    });
  }

  const userId = req.user.id;
  const isAdmin = req.user.role === 'admin';

  try {
    const sessions = await supabaseFetch(`/rest/v1/sessions?id=eq.${id}&select=*`);
    if (!sessions || sessions.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'SESSION_NOT_FOUND',
        message: 'Sesi photobooth tidak ditemukan.',
      });
    }

    const session = sessions[0];

    // Ownership check
    const isOwner = session.user_id === userId || session.created_by === userId;
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        error: 'FORBIDDEN',
        message: 'Akses ditolak. Anda tidak memiliki izin untuk melihat sesi ini.',
      });
    }

    // Fetch related photos and strips
    const [photos, strips] = await Promise.all([
      supabaseFetch(`/rest/v1/photos?session_id=eq.${id}&order=sequence_number.asc`),
      supabaseFetch(`/rest/v1/strips?session_id=eq.${id}&select=*`),
    ]);

    // Format safe photo list without server filesystem paths
    // Filter out 'strip' so only individual original & edited poses are included in photos list
    const safePhotos = (photos || [])
      .filter((p) => p.photo_type !== 'strip')
      .map((p) => ({
        id: p.id,
        sequence_number: p.sequence_number,
        photo_type: p.photo_type || 'original',
        mime_type: p.mime_type || 'image/jpeg',
        file_size: p.file_size || p.file_size_bytes,
        created_at: p.created_at || p.captured_at,
        download_url: `/api/photos/${p.id}/download`,
      }));

    const safeStrip = strips && strips.length > 0 ? {
      id: strips[0].id,
      template_name: strips[0].template_name,
      download_count: strips[0].download_count,
      created_at: strips[0].created_at,
      download_url: `/api/photos/strips/${strips[0].id}/download`,
    } : null;

    return res.json({
      success: true,
      data: {
        id: session.id,
        session_code: session.session_code,
        session_name: session.session_name,
        template_name: session.template_name,
        background_color: session.background_color,
        status: session.status,
        created_at: session.created_at,
        photos: safePhotos,
        strip: safeStrip,
      },
    });
  } catch (err) {
    console.error('[Photos] Error fetching session detail:', err);
    return res.status(500).json({
      success: false,
      error: 'FETCH_DETAIL_FAILED',
      message: 'Gagal memuat detail sesi foto.',
    });
  }
});

/**
 * GET /api/photos/:id/download
 * Downloads/streams a single photo file with authentication and ownership check
 */
router.get('/:id/download', async (req, res) => {
  const { id } = req.params;
  if (!isValidUUID(id)) {
    return res.status(400).json({
      success: false,
      error: 'INVALID_UUID',
      message: 'Format ID tidak valid (harus UUID).',
    });
  }

  const userId = req.user.id;
  const isAdmin = req.user.role === 'admin';

  try {
    const photos = await supabaseFetch(`/rest/v1/photos?id=eq.${id}&select=*`);
    if (!photos || photos.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'PHOTO_NOT_FOUND',
        message: 'Foto tidak ditemukan.',
      });
    }

    const photo = photos[0];

    // Check ownership through session
    const sessions = await supabaseFetch(`/rest/v1/sessions?id=eq.${photo.session_id}&select=user_id,created_by`);
    const session = sessions && sessions.length > 0 ? sessions[0] : null;

    const isOwner = session && (session.user_id === userId || session.created_by === userId);
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        error: 'FORBIDDEN',
        message: 'Akses ditolak. Anda bukan pemilik foto ini.',
      });
    }

    const fileObj = await readImageFile(photo.file_path || photo.filepath);
    if (!fileObj) {
      return res.status(404).json({
        success: false,
        error: 'FILE_NOT_FOUND_ON_DISK',
        message: 'File foto tidak ditemukan pada penyimpanan server.',
      });
    }

    const isDownload = req.query.download === '1' || req.query.download === 'true';
    const disposition = isDownload ? 'attachment' : 'inline';
    res.setHeader('Content-Type', photo.mime_type || fileObj.mimeType || 'image/jpeg');
    res.setHeader('Content-Disposition', `${disposition}; filename="${photo.file_name || photo.filename}"`);
    if (fileObj.mode === 'local') {
      return res.sendFile(fileObj.localPath);
    }
    return res.send(fileObj.buffer);
  } catch (err) {
    console.error('[Photos] Error downloading photo:', err);
    return res.status(500).json({
      success: false,
      error: 'DOWNLOAD_FAILED',
      message: 'Gagal mengunduh file foto.',
    });
  }
});

/**
 * GET /api/photos/strips/:id/download
 * Downloads/streams the photo strip image file and increments download counter
 */
router.get('/strips/:id/download', async (req, res) => {
  const { id } = req.params;
  if (!isValidUUID(id)) {
    return res.status(400).json({
      success: false,
      error: 'INVALID_UUID',
      message: 'Format ID tidak valid (harus UUID).',
    });
  }

  const userId = req.user.id;
  const isAdmin = req.user.role === 'admin';

  try {
    const strips = await supabaseFetch(`/rest/v1/strips?id=eq.${id}&select=*`);
    if (!strips || strips.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'STRIP_NOT_FOUND',
        message: 'Photo strip tidak ditemukan.',
      });
    }

    const strip = strips[0];

    // Check ownership through session
    const sessions = await supabaseFetch(`/rest/v1/sessions?id=eq.${strip.session_id}&select=user_id,created_by`);
    const session = sessions && sessions.length > 0 ? sessions[0] : null;

    const isOwner = session && (session.user_id === userId || session.created_by === userId);
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        error: 'FORBIDDEN',
        message: 'Akses ditolak. Anda bukan pemilik photo strip ini.',
      });
    }

    const fileObj = await readImageFile(strip.filepath);
    if (!fileObj) {
      return res.status(404).json({
        success: false,
        error: 'FILE_NOT_FOUND_ON_DISK',
        message: 'File photo strip tidak ditemukan pada disk server.',
      });
    }

    const isDownload = req.query.download === '1' || req.query.download === 'true';

    // Increment download_count ONLY when explicitly downloading (not inline preview)
    if (isDownload) {
      try {
        await supabaseFetch(`/rest/v1/strips?id=eq.${id}`, {
          method: 'PATCH',
          body: JSON.stringify({ download_count: (strip.download_count || 0) + 1 }),
        });
      } catch (e) {
        console.warn('[Photos] Error incrementing download_count:', e.message);
      }
    }

    const disposition = isDownload ? 'attachment' : 'inline';
    const contentType = getMimeTypeFromPath(strip.filepath || strip.filename);
    const ext = path.extname(strip.filename || strip.filepath || '') || '.png';
    const downloadFilename = `SnapBox_Strip_${strip.id.slice(0, 8)}${ext}`;
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `${disposition}; filename="${downloadFilename}"`);
    if (fileObj.mode === 'local') {
      return res.sendFile(fileObj.localPath);
    }
    return res.send(fileObj.buffer);
  } catch (err) {
    console.error('[Photos] Error downloading strip:', err);
    return res.status(500).json({
      success: false,
      error: 'DOWNLOAD_STRIP_FAILED',
      message: 'Gagal mengunduh photo strip.',
    });
  }
});

/**
 * DELETE /api/photos/sessions/:id
 * Deletes a session, its database rows (via CASCADE), and associated files from disk
 */
router.delete('/sessions/:id', async (req, res) => {
  const { id } = req.params;
  if (!isValidUUID(id)) {
    return res.status(400).json({
      success: false,
      error: 'INVALID_UUID',
      message: 'Format ID tidak valid (harus UUID).',
    });
  }

  const userId = req.user.id;
  const isAdmin = req.user.role === 'admin';

  try {
    const sessions = await supabaseFetch(`/rest/v1/sessions?id=eq.${id}&select=*`);
    if (!sessions || sessions.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'SESSION_NOT_FOUND',
        message: 'Sesi foto yang ingin dihapus tidak ditemukan.',
      });
    }

    const session = sessions[0];
    const isOwner = session.user_id === userId || session.created_by === userId;
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        error: 'FORBIDDEN',
        message: 'Akses ditolak. Anda tidak memiliki izin untuk menghapus sesi ini.',
      });
    }

    // 1. Collect all filepaths before deletion
    const [photos, strips] = await Promise.all([
      supabaseFetch(`/rest/v1/photos?session_id=eq.${id}&select=filepath,file_path`),
      supabaseFetch(`/rest/v1/strips?session_id=eq.${id}&select=filepath`),
    ]);

    const filesToDelete = [];
    if (photos) {
      photos.forEach((p) => {
        const fp = p.file_path || p.filepath;
        if (fp && !filesToDelete.includes(fp)) filesToDelete.push(fp);
      });
    }
    if (strips) {
      strips.forEach((s) => {
        if (s.filepath && !filesToDelete.includes(s.filepath)) filesToDelete.push(s.filepath);
      });
    }

    // 2. Delete session in database (foreign keys ON DELETE CASCADE clean photos and strips)
    await supabaseFetch(`/rest/v1/sessions?id=eq.${id}`, {
      method: 'DELETE',
    });

    // 3. Delete files from disk safely
    for (const relPath of filesToDelete) {
      await deleteImageFile(relPath);
    }

    return res.json({
      success: true,
      message: 'Sesi photobooth dan seluruh file foto terkait berhasil dihapus.',
      deleted_files_count: filesToDelete.length,
    });
  } catch (err) {
    console.error('[Photos] Error deleting session:', err);
    return res.status(500).json({
      success: false,
      error: 'DELETE_SESSION_FAILED',
      message: 'Gagal menghapus sesi photobooth.',
    });
  }
});

module.exports = router;

