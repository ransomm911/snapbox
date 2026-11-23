/**
 * SnapBox Backend — Auth Routes
 * Profile retrieval and safe profile updates
 */

const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');
const { supabaseFetch } = require('../services/supabase');
const { validateFullName } = require('../utils/validators');

/**
 * GET /api/auth/me
 * Returns current authenticated user details and profile
 */
router.get('/me', requireAuth, async (req, res) => {
  try {
    // Fetch profile from database using service role key
    const profiles = await supabaseFetch(`/rest/v1/profiles?id=eq.${req.user.id}&select=*`);
    const profile = profiles && profiles.length > 0 ? profiles[0] : null;

    return res.json({
      success: true,
      data: {
        id: req.user.id,
        email: req.user.email,
        role: profile ? profile.role : req.user.role,
        full_name: profile ? profile.full_name : (req.user.metadata.full_name || ''),
        created_at: profile ? profile.created_at : null,
      },
    });
  } catch (err) {
    console.error('Error fetching /me profile:', err);
    return res.status(500).json({
      success: false,
      error: 'PROFILE_FETCH_FAILED',
      message: 'Gagal mengambil data profil pengguna.',
    });
  }
});

/**
 * PATCH /api/auth/profile
 * Allows users to update their profile (full_name)
 * STRICT RULE: Changing role is forbidden here.
 */
router.patch('/profile', requireAuth, async (req, res) => {
  const { full_name, role } = req.body;

  // Security check: Reject if regular user tries to send a role change
  if (role !== undefined && req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      error: 'ROLE_MODIFICATION_FORBIDDEN',
      message: 'Pengguna biasa dilarang keras mengubah role miliknya sendiri.',
    });
  }

  const updates = {};
  if (full_name !== undefined) {
    const nameCheck = validateFullName(full_name);
    if (!nameCheck.valid) {
      return res.status(400).json({
        success: false,
        error: 'INVALID_FULL_NAME',
        message: 'Nama lengkap wajib berupa teks dengan panjang 1 hingga 100 karakter.',
      });
    }
    updates.full_name = nameCheck.value;
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({
      success: false,
      error: 'NO_UPDATES',
      message: 'Tidak ada data pembaruan yang dikirim.',
    });
  }

  updates.updated_at = new Date().toISOString();

  try {
    const updated = await supabaseFetch(
      `/rest/v1/profiles?id=eq.${req.user.id}`,
      {
        method: 'PATCH',
        headers: { 'Prefer': 'return=representation' },
        body: JSON.stringify(updates),
      }
    );

    return res.json({
      success: true,
      message: 'Profil berhasil diperbarui.',
      data: updated && updated.length > 0 ? updated[0] : null,
    });
  } catch (err) {
    console.error('Error updating profile:', err);
    return res.status(500).json({
      success: false,
      error: 'UPDATE_FAILED',
      message: 'Gagal memperbarui profil pengguna.',
    });
  }
});

module.exports = router;

