/**
 * SnapBox Frontend — Supabase Auth & Backend API Client
 * Manages user sessions, JWT decoding, login, signup, and backend calls
 */

const rawApiUrl = import.meta.env.VITE_API_URL;
const rawSupabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const API_BASE_URL = (rawApiUrl || '').replace(/\/+$/, '');
export const SUPABASE_URL = (rawSupabaseUrl || '').replace(/\/+$/, '');

const SUPABASE_AUTH_URL = `${SUPABASE_URL}/auth/v1`;
const BACKEND_API_URL = `${API_BASE_URL}/api`;
const STORAGE_KEY = 'snapbox_session';

/**
 * Decode JWT payload safely in browser
 */
export function decodeJwt(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (err) {
    return null;
  }
}

/**
 * Save session to localStorage
 */
export function saveSession(session) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

/**
 * Get stored session from localStorage
 */
export function getStoredSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (!session || !session.access_token) return null;

    // Check if access token is expired
    const decoded = decodeJwt(session.access_token);
    if (!decoded || (decoded.exp && Date.now() >= decoded.exp * 1000)) {
      clearSession();
      return null;
    }

    return { ...session, decoded };
  } catch (err) {
    clearSession();
    return null;
  }
}

/**
 * Clear stored session
 */
export function clearSession() {
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Translates Supabase Auth technical error messages to Indonesian
 */
function translateAuthError(errData) {
  const msg = (errData?.error_description || errData?.msg || errData?.message || '').toLowerCase();

  if (msg.includes('invalid login credentials') || msg.includes('invalid_grant')) {
    return 'Email atau password yang Anda masukkan salah.';
  }
  if (msg.includes('user already registered') || msg.includes('already exists')) {
    return 'Email ini sudah terdaftar. Silakan login atau gunakan email lain.';
  }
  if (msg.includes('password should be at least')) {
    return 'Password terlalu pendek. Minimal harus 6 karakter.';
  }
  if (msg.includes('email not confirmed')) {
    return 'Email belum dikonfirmasi. Hubungi admin untuk aktivasi.';
  }
  if (msg.includes('networkerror') || msg.includes('failed to fetch')) {
    return 'Gagal terhubung ke server autentikasi. Pastikan container Docker aktif.';
  }
  return errData?.error_description || errData?.message || 'Terjadi kesalahan pada server autentikasi.';
}

/**
 * Register a new user
 */
export async function registerUser({ email, password, fullName }) {
  try {
    const res = await fetch(`${SUPABASE_AUTH_URL}/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': ANON_KEY,
      },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        password: password,
        data: {
          full_name: fullName.trim(),
        },
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(translateAuthError(data));
    }

    return data;
  } catch (err) {
    throw new Error(err.message || 'Registrasi gagal.');
  }
}

/**
 * Login user
 */
export async function loginUser({ email, password }) {
  try {
    const res = await fetch(`${SUPABASE_AUTH_URL}/token?grant_type=password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': ANON_KEY,
      },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        password: password,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(translateAuthError(data));
    }

    const decoded = decodeJwt(data.access_token);
    const session = {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_in: data.expires_in,
      user: data.user,
      role: decoded?.user_role || 'user',
      decoded,
    };

    saveSession(session);
    return session;
  } catch (err) {
    throw new Error(err.message || 'Login gagal.');
  }
}

/**
 * Logout user
 */
export async function logoutUser() {
  const session = getStoredSession();
  if (session?.access_token) {
    try {
      await fetch(`${SUPABASE_AUTH_URL}/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': ANON_KEY,
          'Authorization': `Bearer ${session.access_token}`,
        },
      });
    } catch (err) {
      // Ignore network errors during logout
    }
  }
  clearSession();
}

/**
 * Fetch current user profile from Express backend
 */
export async function fetchMyProfile(accessToken) {
  const res = await fetch(`${BACKEND_API_URL}/auth/me`, {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  });

  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data.message || 'Gagal memuat profil pengguna.');
    err.status = res.status;
    throw err;
  }
  return data.data;
}

/**
 * Update current user profile
 */
export async function updateMyProfile(accessToken, { fullName }) {
  const res = await fetch(`${BACKEND_API_URL}/auth/profile`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ full_name: fullName }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Gagal memperbarui profil.');
  }
  return data.data;
}

/**
 * Admin: Fetch all users
 */
export async function fetchAdminUsers(accessToken) {
  const res = await fetch(`${BACKEND_API_URL}/admin/users`, {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Gagal memuat daftar pengguna.');
  }
  return data.data;
}

/**
 * Admin: Update user role
 */
export async function updateAdminUserRole(accessToken, userId, newRole) {
  const res = await fetch(`${BACKEND_API_URL}/admin/users/${userId}/role`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ role: newRole }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Gagal mengubah role pengguna.');
  }
  return data.data;
}

/**
 * Admin: Fetch stats
 */
export async function fetchAdminStats(accessToken) {
  const res = await fetch(`${BACKEND_API_URL}/admin/stats`, {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Gagal memuat statistik admin.');
  }
  return data.data;
}

/**
 * Photos: Save photobooth session
 */
export async function savePhotoSession(accessToken, sessionData) {
  const res = await fetch(`${BACKEND_API_URL}/photos/sessions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`,
    },
    body: JSON.stringify(sessionData),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Gagal menyimpan sesi photobooth ke database.');
  }
  return data.data;
}

/**
 * Photos: Fetch user photobooth sessions
 */
export async function fetchUserSessions(accessToken) {
  const res = await fetch(`${BACKEND_API_URL}/photos/sessions`, {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Gagal memuat daftar galeri foto.');
  }
  return data.data;
}

/**
 * Photos: Fetch single session detail
 */
export async function fetchSessionDetail(accessToken, sessionId) {
  const res = await fetch(`${BACKEND_API_URL}/photos/sessions/${sessionId}`, {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Gagal memuat detail sesi foto.');
  }
  return data.data;
}

/**
 * Photos: Delete a session and its files
 */
export async function deleteUserSession(accessToken, sessionId) {
  const res = await fetch(`${BACKEND_API_URL}/photos/sessions/${sessionId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Gagal menghapus sesi foto.');
  }
  return data;
}

/**
 * Admin: Fetch all sessions across users
 */
export async function fetchAdminSessions(accessToken) {
  const res = await fetch(`${BACKEND_API_URL}/admin/sessions`, {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Gagal memuat daftar sesi untuk admin.');
  }
  return data.data;
}

/**
 * Admin: Fetch session detail
 */
export async function fetchAdminSessionDetail(accessToken, sessionId) {
  const res = await fetch(`${BACKEND_API_URL}/admin/sessions/${sessionId}`, {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Gagal memuat detail sesi admin.');
  }
  return data.data;
}

/**
 * Download a protected file using Authorization Bearer header (no token in URL query string)
 */
export async function downloadAuthenticatedFile(endpointPath, accessToken, fallbackFilename = 'download') {
  if (!accessToken) {
    throw new Error('Autentikasi diperlukan untuk mengunduh file.');
  }

  const normalizedPath = endpointPath.startsWith('/') ? endpointPath : `/${endpointPath}`;
  const res = await fetch(`${API_BASE_URL}${normalizedPath}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!res.ok) {
    let errMsg = `Gagal mengunduh file (HTTP ${res.status}).`;
    try {
      const errData = await res.json();
      if (errData?.message) errMsg = errData.message;
    } catch (_err) {
      // Ignore JSON parse errors on non-JSON error responses
    }
    throw new Error(errMsg);
  }

  let filename = fallbackFilename;
  const disposition = res.headers.get('Content-Disposition') || res.headers.get('content-disposition');
  if (disposition) {
    const match = disposition.match(/filename\*?=(?:UTF-8''|")?([^\";]+)/i);
    if (match && match[1]) {
      filename = decodeURIComponent(match[1].replace(/["']/g, '').trim());
    }
  }

  const blob = await res.blob();
  const objectUrl = URL.createObjectURL(blob);
  try {
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } finally {
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }
}

