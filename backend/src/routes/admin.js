/**
 * SnapBox Backend — Admin Routes
 * Protected endpoints accessible strictly by users with 'admin' role
 */

const express = require('express');
const router = express.Router();
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { supabaseFetch } = require('../services/supabase');
const { getStorageStats, getFileSize } = require('../services/storage');
const { isValidUUID } = require('../utils/validators');

// Apply auth and admin check to all routes in this router
router.use(requireAuth, requireAdmin);

/**
 * GET /api/admin/users
 * Returns list of all registered user profiles
 */
router.get('/users', async (req, res) => {
  try {
    const users = await supabaseFetch(
      '/rest/v1/profiles?select=*&order=created_at.desc'
    );

    return res.json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (err) {
    console.error('Error fetching users list:', err);
    return res.status(500).json({
      success: false,
      error: 'USERS_FETCH_FAILED',
      message: 'Gagal mengambil daftar pengguna.',
    });
  }
});

/**
 * PATCH /api/admin/users/:id/role
 * Admin-only: Updates the role of a specific user
 */
router.patch('/users/:id/role', async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;

  if (!isValidUUID(id)) {
    return res.status(400).json({
      success: false,
      error: 'INVALID_UUID',
      message: 'Format ID tidak valid (harus UUID).',
    });
  }

  if (req.user && id === req.user.id) {
    return res.status(400).json({
      success: false,
      error: 'SELF_ROLE_CHANGE_FORBIDDEN',
      message: 'Administrator tidak dapat mengubah role akunnya sendiri.',
    });
  }

  if (!role || !['admin', 'user'].includes(role)) {
    return res.status(400).json({
      success: false,
      error: 'INVALID_ROLE',
      message: 'Role tidak valid. Pilihan yang diizinkan hanya: "admin" atau "user".',
    });
  }

  try {
    // 1. Update the profile table (which automatically fires sync_profile_role trigger)
    const updated = await supabaseFetch(
      `/rest/v1/profiles?id=eq.${id}`,
      {
        method: 'PATCH',
        headers: { 'Prefer': 'return=representation' },
        body: JSON.stringify({
          role: role,
          updated_at: new Date().toISOString(),
        }),
      }
    );

    if (!updated || updated.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'USER_NOT_FOUND',
        message: 'Pengguna dengan ID tersebut tidak ditemukan.',
      });
    }

    return res.json({
      success: true,
      message: `Role pengguna berhasil diubah menjadi "${role}".`,
      data: updated[0],
    });
  } catch (err) {
    console.error('Error updating user role:', err);
    return res.status(500).json({
      success: false,
      error: 'ROLE_UPDATE_FAILED',
      message: 'Gagal memperbarui role pengguna.',
    });
  }
});

/**
 * GET /api/admin/stats
 * Admin dashboard overview stats including photos and storage metrics
 */
router.get('/stats', async (req, res) => {
  try {
    const [profiles, sessions, photos, strips, storageStats] = await Promise.all([
      supabaseFetch('/rest/v1/profiles?select=role'),
      supabaseFetch('/rest/v1/sessions?select=id'),
      supabaseFetch('/rest/v1/photos?select=id,photo_type'),
      supabaseFetch('/rest/v1/strips?select=id'),
      getStorageStats(),
    ]);

    const totalUsers = profiles ? profiles.length : 0;
    const totalAdmins = profiles ? profiles.filter((p) => p.role === 'admin').length : 0;
    const totalRegular = profiles ? profiles.filter((p) => p.role === 'user').length : 0;
    const nonStripPhotos = photos ? photos.filter((p) => p.photo_type !== 'strip') : [];

    return res.json({
      success: true,
      data: {
        total_accounts: totalUsers,
        admin_count: totalAdmins,
        user_count: totalRegular,
        total_sessions: sessions ? sessions.length : 0,
        total_photos: nonStripPhotos.length,
        total_strips: strips ? strips.length : 0,
        storage_bytes: storageStats.totalBytes,
        storage_files: storageStats.fileCount,
        system_status: 'healthy',
        timestamp: new Date().toISOString(),
      },
    });
  } catch (err) {
    console.error('Error fetching admin stats:', err);
    return res.status(500).json({
      success: false,
      error: 'STATS_FETCH_FAILED',
      message: 'Gagal memuat statistik platform.',
    });
  }
});

/**
 * GET /api/admin/sessions
 * Returns all photobooth sessions with user metadata for audit
 */
router.get('/sessions', async (req, res) => {
  try {
    const [sessions, profiles, strips] = await Promise.all([
      supabaseFetch('/rest/v1/sessions?select=*&order=created_at.desc'),
      supabaseFetch('/rest/v1/profiles?select=id,email,full_name'),
      supabaseFetch('/rest/v1/strips?select=id,session_id,download_count'),
    ]);

    const profileMap = {};
    if (profiles) {
      profiles.forEach((p) => {
        profileMap[p.id] = p;
      });
    }

    const stripMap = {};
    if (strips) {
      strips.forEach((s) => {
        stripMap[s.session_id] = s;
      });
    }

    const data = (sessions || []).map((s) => {
      const user = profileMap[s.user_id || s.created_by] || null;
      const strip = stripMap[s.id] || null;

      return {
        id: s.id,
        session_code: s.session_code,
        session_name: s.session_name || 'Sesi Photobooth',
        template_name: s.template_name,
        photo_count: s.photo_count,
        user_email: user ? user.email : 'Unknown',
        user_name: user ? user.full_name : 'Tanpa Nama',
        created_at: s.created_at,
        has_strip: !!strip,
        download_count: strip ? strip.download_count : 0,
      };
    });

    return res.json({
      success: true,
      count: data.length,
      data,
    });
  } catch (err) {
    console.error('Error fetching admin sessions:', err);
    return res.status(500).json({
      success: false,
      error: 'ADMIN_SESSIONS_FAILED',
      message: 'Gagal mengambil daftar sesi admin.',
    });
  }
});

/**
 * GET /api/admin/sessions/:id
 * Admin inspect session metadata and photos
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

  try {
    const [sessions, photos, strips] = await Promise.all([
      supabaseFetch(`/rest/v1/sessions?id=eq.${id}&select=*`),
      supabaseFetch(`/rest/v1/photos?session_id=eq.${id}&order=sequence_number.asc`),
      supabaseFetch(`/rest/v1/strips?session_id=eq.${id}&select=*`),
    ]);

    if (!sessions || sessions.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'SESSION_NOT_FOUND',
        message: 'Sesi tidak ditemukan.',
      });
    }

    const session = sessions[0];
    const userProfiles = await supabaseFetch(
      `/rest/v1/profiles?id=eq.${session.user_id || session.created_by}&select=id,email,full_name`
    );

    const allPhotos = photos || [];
    const nonStripPhotos = allPhotos.filter((p) => p.photo_type !== 'strip');
    const stripPhotoMeta = allPhotos.find((p) => p.photo_type === 'strip') || null;
    const rawStrip = strips && strips.length > 0 ? strips[0] : null;
    let enrichedStrip = null;
    if (rawStrip) {
      const diskSize = getFileSize(rawStrip.filepath);
      const resolvedSize =
        diskSize ??
        rawStrip.file_size_bytes ??
        rawStrip.file_size ??
        stripPhotoMeta?.file_size_bytes ??
        stripPhotoMeta?.file_size ??
        0;
      enrichedStrip = {
        ...rawStrip,
        file_size_bytes: resolvedSize,
        file_size: resolvedSize,
      };
    }

    return res.json({
      success: true,
      data: {
        session,
        user: userProfiles && userProfiles.length > 0 ? userProfiles[0] : null,
        photos_count: nonStripPhotos.length,
        photos: nonStripPhotos.map((p) => ({
          id: p.id,
          photo_type: p.photo_type,
          file_name: p.file_name || p.filename,
          file_size: p.file_size || p.file_size_bytes,
          mime_type: p.mime_type,
          created_at: p.created_at || p.captured_at,
        })),
        strip: enrichedStrip,
      },
    });
  } catch (err) {
    console.error('Error fetching admin session detail:', err);
    return res.status(500).json({
      success: false,
      error: 'ADMIN_SESSION_DETAIL_FAILED',
      message: 'Gagal memuat detail sesi admin.',
    });
  }
});

module.exports = router;

