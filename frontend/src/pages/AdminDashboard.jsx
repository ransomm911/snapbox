import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  fetchAdminUsers,
  updateAdminUserRole,
  fetchAdminStats,
  fetchAdminSessions,
  fetchAdminSessionDetail,
  downloadAuthenticatedFile,
} from '../services/auth';
import Icon from '../components/Icon';

const PAGE_SIZE = 12;

function formatBytes(bytes) {
  if (bytes === null || bytes === undefined || Number.isNaN(Number(bytes))) return '—';
  const num = Number(bytes);
  if (num === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(num) / Math.log(k));
  return parseFloat((num / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function formatTemplateName(templateName) {
  switch (templateName) {
    case 'classic_vertical':
      return 'Classic Vertical';
    case 'modern_grid':
      return 'Modern Grid';
    case 'vintage_film':
      return 'Vintage Film';
    default:
      return templateName || '—';
  }
}

export default function AdminDashboard({ navigate }) {
  const { user, token } = useAuth();
  const [users, setUsers] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', message: '' });
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'sessions'
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, activeTab]);

  // Admin Session Inspection Modal
  const [inspectSessionId, setInspectSessionId] = useState(null);
  const [sessionDetail, setSessionDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const loadData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setFeedback({ type: '', message: '' });

    try {
      const [usersData, statsData, sessionsData] = await Promise.all([
        fetchAdminUsers(token),
        fetchAdminStats(token),
        fetchAdminSessions(token).catch(() => []),
      ]);
      setUsers(usersData || []);
      setStats(statsData || null);
      setSessions(sessionsData || []);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Gagal memuat data admin.' });
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle role modification
  const handleToggleRole = async (targetUser) => {
    if (targetUser.id === user.id) {
      setFeedback({
        type: 'error',
        message: 'Demi keamanan, Anda tidak dapat mengubah role akun administrator Anda sendiri.',
      });
      return;
    }

    const newRole = targetUser.role === 'admin' ? 'user' : 'admin';
    const confirmMsg =
      newRole === 'admin'
        ? `Apakah Anda yakin ingin menaikkan "${targetUser.full_name || targetUser.email}" menjadi administrator?`
        : `Apakah Anda yakin ingin menurunkan "${targetUser.full_name || targetUser.email}" menjadi pengguna reguler?`;

    if (!window.confirm(confirmMsg)) return;

    setUpdatingId(targetUser.id);
    setFeedback({ type: '', message: '' });

    try {
      await updateAdminUserRole(token, targetUser.id, newRole);
      setFeedback({
        type: 'success',
        message: `Peran untuk "${targetUser.email}" berhasil diubah menjadi "${newRole}".`,
      });
      await loadData();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Gagal mengubah role pengguna.' });
    } finally {
      setUpdatingId(null);
    }
  };

  // Inspect Session Modal
  const handleInspectSession = async (sessionId) => {
    setInspectSessionId(sessionId);
    setLoadingDetail(true);
    setSessionDetail(null);

    try {
      const detail = await fetchAdminSessionDetail(token, sessionId);
      setSessionDetail(detail);
    } catch (err) {
      alert(`Gagal memuat detail sesi: ${err.message}`);
      setInspectSessionId(null);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleCloseInspect = () => {
    setInspectSessionId(null);
    setSessionDetail(null);
  };

  const handleDownloadFile = async (endpointPath, fallbackFilename) => {
    try {
      await downloadAuthenticatedFile(endpointPath, token, fallbackFilename);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'Gagal mengunduh file.',
      });
    }
  };

  // Filtered lists
  const filteredUsers = users.filter((u) => {
    const term = searchTerm.toLowerCase();
    const nameMatch = (u.full_name || '').toLowerCase().includes(term);
    const emailMatch = (u.email || '').toLowerCase().includes(term);
    return nameMatch || emailMatch;
  });

  const filteredSessions = sessions.filter((s) => {
    const term = searchTerm.toLowerCase();
    const codeMatch = (s.session_code || '').toLowerCase().includes(term);
    const nameMatch = (s.session_name || '').toLowerCase().includes(term);
    const emailMatch = (s.user_email || '').toLowerCase().includes(term);
    const templateMatch = (s.template_name || '').toLowerCase().includes(term);
    return codeMatch || nameMatch || emailMatch || templateMatch;
  });

  const totalUserPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const safeUserPage = Math.min(currentPage, totalUserPages);
  const userStartIdx = (safeUserPage - 1) * PAGE_SIZE;
  const paginatedUsers = filteredUsers.slice(userStartIdx, userStartIdx + PAGE_SIZE);

  const totalSessionPages = Math.max(1, Math.ceil(filteredSessions.length / PAGE_SIZE));
  const safeSessionPage = Math.min(currentPage, totalSessionPages);
  const sessionStartIdx = (safeSessionPage - 1) * PAGE_SIZE;
  const paginatedSessions = filteredSessions.slice(sessionStartIdx, sessionStartIdx + PAGE_SIZE);

  return (
    <div className="sb-admin-page">
      <div className="sb-admin-container">
        {/* Page Header */}
        <div className="sb-admin-header">
          <div>
            <h1 className="sb-admin-title">Admin</h1>
            <p className="sb-admin-subtitle">
              Kelola akun pengguna dan pantau sesi photobooth.
            </p>
          </div>
          <button
            type="button"
            className="sb-btn-secondary"
            onClick={loadData}
            disabled={loading}
          >
            <Icon name="refresh" size={16} />
            <span>{loading ? 'Memuat...' : 'Segarkan'}</span>
          </button>
        </div>

        {/* Feedback */}
        {feedback.message && (
          <div className={`sb-admin-feedback ${feedback.type === 'error' ? 'error' : 'success'}`}>
            <Icon name={feedback.type === 'error' ? 'alert' : 'check'} size={16} />
            <span>{feedback.message}</span>
          </div>
        )}

        {/* Stats Row (6-Column Proportional KPI Grid) */}
        {stats && (
          <div className="sb-admin-stats-row">
            <div className="sb-admin-stat">
              <span className="sb-admin-stat-value">{stats.total_accounts ?? users.length}</span>
              <span className="sb-admin-stat-label">Akun terdaftar</span>
            </div>
            <div className="sb-admin-stat">
              <span className="sb-admin-stat-value">{stats.total_sessions ?? sessions.length}</span>
              <span className="sb-admin-stat-label">Sesi photobooth</span>
            </div>
            <div className="sb-admin-stat">
              <span className="sb-admin-stat-value">{stats.total_photos ?? 0}</span>
              <span className="sb-admin-stat-label">File foto</span>
            </div>
            <div className="sb-admin-stat">
              <span className="sb-admin-stat-value">{stats.total_strips ?? 0}</span>
              <span className="sb-admin-stat-label">Photo strip</span>
            </div>
            <div className="sb-admin-stat">
              <span className="sb-admin-stat-value">{formatBytes(stats.storage_bytes ?? 0)}</span>
              <span className="sb-admin-stat-label">Storage terpakai</span>
            </div>
            <div className="sb-admin-stat">
              <span className="sb-admin-stat-value">
                {stats.admin_count ?? 1} / {stats.user_count ?? 0}
              </span>
              <span className="sb-admin-stat-label">Admin / Member</span>
            </div>
          </div>
        )}

        {/* Tab Switcher */}
        <div className="sb-admin-tabs">
          <button
            type="button"
            className={`sb-admin-tab ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => { setActiveTab('users'); setSearchTerm(''); }}
          >
            <Icon name="users" size={15} />
            <span>Daftar akun ({users.length})</span>
          </button>
          <button
            type="button"
            className={`sb-admin-tab ${activeTab === 'sessions' ? 'active' : ''}`}
            onClick={() => { setActiveTab('sessions'); setSearchTerm(''); }}
          >
            <Icon name="film" size={15} />
            <span>Sesi photobooth ({sessions.length})</span>
          </button>
        </div>

        {/* Tab 1: Users Table */}
        {activeTab === 'users' && (
          <div className="sb-admin-table-card">
            <div className="sb-admin-table-toolbar">
              <div>
                <h2 className="sb-admin-table-title">Daftar akun pengguna</h2>
                <p className="sb-admin-table-subtitle">
                  Kelola peran akun yang terdaftar di database.
                </p>
              </div>
              <div className="sb-admin-search-wrap">
                <Icon name="search" size={15} style={{ color: 'var(--muted)', flexShrink: 0 }} />
                <input
                  type="text"
                  placeholder="Cari nama atau email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="sb-admin-search-input"
                />
              </div>
            </div>

            {loading ? (
              <div className="sb-admin-loading">
                <div className="sb-spinner" />
                <span>Memuat data pengguna...</span>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="sb-admin-empty">
                <span>Tidak ada pengguna yang sesuai pencarian.</span>
              </div>
            ) : (
              <>
                <div className="sb-admin-table-wrap">
                  <table className="sb-admin-table">
                    <thead>
                      <tr className="sb-admin-thead-row">
                        <th className="sb-admin-th">Pengguna</th>
                        <th className="sb-admin-th">Email</th>
                        <th className="sb-admin-th">Peran</th>
                        <th className="sb-admin-th">Terdaftar</th>
                        <th className="sb-admin-th sb-admin-th-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedUsers.map((u) => {
                        const isSelf = u.id === user.id;
                        const isAdminUser = u.role === 'admin';
                        const isUpdating = updatingId === u.id;

                        return (
                          <tr key={u.id} className="sb-admin-tr">
                            {/* Name & Avatar */}
                            <td className="sb-admin-td">
                              <div className="sb-admin-user-cell">
                                <div className="sb-admin-avatar">
                                  {(u.full_name || u.email || 'U')[0].toUpperCase()}
                                </div>
                                <div>
                                  <div className="sb-admin-user-name">
                                    {u.full_name || 'Tanpa Nama'}
                                    {isSelf && <span className="sb-admin-self-pill">Anda</span>}
                                  </div>
                                  <div className="sb-admin-user-id">ID: {u.id.slice(0, 8)}...</div>
                                </div>
                              </div>
                            </td>

                            {/* Email */}
                            <td className="sb-admin-td">
                              <span className="sb-admin-email">{u.email}</span>
                            </td>

                            {/* Role */}
                            <td className="sb-admin-td">
                              <span
                                className={`sb-admin-role-pill ${isAdminUser ? 'is-admin' : ''}`.trim()}
                              >
                                {isAdminUser && <Icon name="shield" size={12} />}
                                <span>{isAdminUser ? 'Admin' : 'User'}</span>
                              </span>
                            </td>

                            {/* Date */}
                            <td className="sb-admin-td sb-admin-td-nowrap">
                              <span className="sb-admin-date">
                                {u.created_at
                                  ? new Date(u.created_at).toLocaleDateString('id-ID', {
                                      year: 'numeric',
                                      month: 'short',
                                      day: 'numeric',
                                    })
                                  : '-'}
                              </span>
                            </td>

                            {/* Action */}
                            <td className="sb-admin-td sb-admin-td-right">
                              {isSelf ? (
                                <span className="sb-admin-locked">Akun aktif (terkunci)</span>
                              ) : (
                                <button
                                  type="button"
                                  className={`sb-admin-role-btn ${isAdminUser ? 'demote' : ''}`}
                                  onClick={() => handleToggleRole(u)}
                                  disabled={isUpdating}
                                >
                                  {isUpdating
                                    ? 'Memproses...'
                                    : isAdminUser
                                    ? 'Ubah ke user'
                                    : 'Jadikan admin'}
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="sb-admin-pagination">
                  <span className="sb-admin-page-info">
                    Menampilkan {userStartIdx + 1}-
                    {Math.min(userStartIdx + PAGE_SIZE, filteredUsers.length)} dari{' '}
                    {filteredUsers.length} akun
                  </span>
                  <div className="sb-admin-page-controls">
                    <button
                      type="button"
                      className="sb-admin-page-btn"
                      onClick={() => setCurrentPage(Math.max(1, safeUserPage - 1))}
                      disabled={safeUserPage <= 1}
                    >
                      <Icon name="chevron-left" size={14} />
                      <span>Sebelumnya</span>
                    </button>
                    <span className="sb-admin-page-indicator">
                      Halaman {safeUserPage} / {totalUserPages}
                    </span>
                    <button
                      type="button"
                      className="sb-admin-page-btn"
                      onClick={() => setCurrentPage(Math.min(totalUserPages, safeUserPage + 1))}
                      disabled={safeUserPage >= totalUserPages}
                    >
                      <span>Berikutnya</span>
                      <Icon name="chevron-right" size={14} />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* Tab 2: Sessions Table */}
        {activeTab === 'sessions' && (
          <div className="sb-admin-table-card">
            <div className="sb-admin-table-toolbar">
              <div>
                <h2 className="sb-admin-table-title">Audit sesi pemotretan</h2>
                <p className="sb-admin-table-subtitle">
                  Semua sesi photobooth dan file tersimpan di storage.
                </p>
              </div>
              <div className="sb-admin-search-wrap">
                <Icon name="search" size={15} style={{ color: 'var(--muted)', flexShrink: 0 }} />
                <input
                  type="text"
                  placeholder="Cari kode, sesi, atau email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="sb-admin-search-input"
                />
              </div>
            </div>

            {loading ? (
              <div className="sb-admin-loading">
                <div className="sb-spinner" />
                <span>Memuat daftar sesi...</span>
              </div>
            ) : filteredSessions.length === 0 ? (
              <div className="sb-admin-empty">
                <span>Belum ada sesi photobooth tersimpan.</span>
              </div>
            ) : (
              <>
                <div className="sb-admin-table-wrap">
                  <table className="sb-admin-table">
                    <thead>
                      <tr className="sb-admin-thead-row">
                        <th className="sb-admin-th">Kode sesi</th>
                        <th className="sb-admin-th">Nama sesi</th>
                        <th className="sb-admin-th">Pemilik</th>
                        <th className="sb-admin-th">Template</th>
                        <th className="sb-admin-th">Foto</th>
                        <th className="sb-admin-th">Photo strip</th>
                        <th className="sb-admin-th">Tanggal</th>
                        <th className="sb-admin-th sb-admin-th-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedSessions.map((s) => (
                        <tr key={s.id} className="sb-admin-tr">
                          {/* Session Code */}
                          <td className="sb-admin-td sb-admin-td-nowrap">
                            <span className="sb-admin-code-pill">{s.session_code || '-'}</span>
                          </td>

                          {/* Session Name */}
                          <td className="sb-admin-td">
                            <span className="sb-admin-session-name">
                              {s.session_name || 'Sesi Photobooth'}
                            </span>
                          </td>

                          {/* Owner */}
                          <td className="sb-admin-td">
                            <div className="sb-admin-owner-name">{s.user_name || 'Tanpa Nama'}</div>
                            <div className="sb-admin-owner-email">{s.user_email}</div>
                          </td>

                          {/* Template */}
                          <td className="sb-admin-td">
                            <span className="sb-admin-template-pill">
                              {formatTemplateName(s.template_name)}
                            </span>
                          </td>

                          {/* Photo Count */}
                          <td className="sb-admin-td sb-admin-td-nowrap">
                            <span className="sb-admin-count-text">{s.photo_count || 4} foto</span>
                          </td>

                          {/* Strip Status */}
                          <td className="sb-admin-td sb-admin-td-nowrap">
                            <span className={`sb-admin-strip-pill ${s.has_strip ? 'has-strip' : ''}`}>
                              {s.has_strip ? `PNG (${s.download_count}x unduh)` : 'Belum ada'}
                            </span>
                          </td>

                          {/* Created At */}
                          <td className="sb-admin-td sb-admin-td-nowrap">
                            <span className="sb-admin-date">
                              {s.created_at
                                ? new Date(s.created_at).toLocaleDateString('id-ID', {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })
                                : '-'}
                            </span>
                          </td>

                          {/* Action: Inspect */}
                          <td className="sb-admin-td sb-admin-td-right">
                            <button
                              type="button"
                              className="sb-admin-inspect-btn"
                              onClick={() => handleInspectSession(s.id)}
                            >
                              <Icon name="eye" size={14} />
                              <span>Detail</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="sb-admin-pagination">
                  <span className="sb-admin-page-info">
                    Menampilkan {sessionStartIdx + 1}-
                    {Math.min(sessionStartIdx + PAGE_SIZE, filteredSessions.length)} dari{' '}
                    {filteredSessions.length} sesi
                  </span>
                  <div className="sb-admin-page-controls">
                    <button
                      type="button"
                      className="sb-admin-page-btn"
                      onClick={() => setCurrentPage(Math.max(1, safeSessionPage - 1))}
                      disabled={safeSessionPage <= 1}
                    >
                      <Icon name="chevron-left" size={14} />
                      <span>Sebelumnya</span>
                    </button>
                    <span className="sb-admin-page-indicator">
                      Halaman {safeSessionPage} / {totalSessionPages}
                    </span>
                    <button
                      type="button"
                      className="sb-admin-page-btn"
                      onClick={() => setCurrentPage(Math.min(totalSessionPages, safeSessionPage + 1))}
                      disabled={safeSessionPage >= totalSessionPages}
                    >
                      <span>Berikutnya</span>
                      <Icon name="chevron-right" size={14} />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* Modal: Admin Session Detail */}
        {inspectSessionId && (
          <div className="sb-modal-overlay" onClick={handleCloseInspect}>
            <div className="sb-modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="sb-modal-header">
                <span className="sb-modal-title">Detail file sesi</span>
                <button
                  type="button"
                  className="sb-modal-close"
                  onClick={handleCloseInspect}
                  aria-label="Tutup"
                >
                  <Icon name="x" size={18} />
                </button>
              </div>

              {loadingDetail ? (
                <div className="sb-admin-loading" style={{ padding: '40px 24px' }}>
                  <div className="sb-spinner" />
                  <span>Memuat metadata file...</span>
                </div>
              ) : sessionDetail ? (
                <div className="sb-modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  {/* Info Grid */}
                  <div className="sb-admin-info-grid">
                    <div className="sb-admin-info-item">
                      <span className="sb-admin-info-label">Nama sesi</span>
                      <span className="sb-admin-info-val">
                        {sessionDetail.session?.session_name || '-'}
                      </span>
                    </div>
                    <div className="sb-admin-info-item">
                      <span className="sb-admin-info-label">Kode sesi</span>
                      <span className="sb-admin-info-val sb-admin-mono">
                        {sessionDetail.session?.session_code || '-'}
                      </span>
                    </div>
                    <div className="sb-admin-info-item">
                      <span className="sb-admin-info-label">Pemilik akun</span>
                      <span className="sb-admin-info-val">
                        {sessionDetail.user?.full_name || sessionDetail.user?.email || '-'}
                      </span>
                    </div>
                    <div className="sb-admin-info-item">
                      <span className="sb-admin-info-label">Template dan warna</span>
                      <span className="sb-admin-info-val">
                        {formatTemplateName(sessionDetail.session?.template_name)} (
                        {sessionDetail.session?.background_color || '#FFF'})
                      </span>
                    </div>
                  </div>

                  {/* Strip file */}
                  {sessionDetail.strip && (
                    <div>
                      <h4 className="sb-admin-section-heading">File photo strip (PNG)</h4>
                      <div className="sb-admin-file-row">
                        <div>
                          <div className="sb-admin-file-name">{sessionDetail.strip.filename}</div>
                          <div className="sb-admin-file-meta">
                            {formatBytes(sessionDetail.strip.file_size_bytes ?? sessionDetail.strip.file_size)} · {sessionDetail.strip.download_count}x diunduh
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleDownloadFile(
                              `/api/photos/strips/${sessionDetail.strip.id}/download?download=1`,
                              sessionDetail.strip.filename || `strip-${sessionDetail.strip.id}.png`
                            )
                          }
                          className="sb-btn-secondary"
                          style={{ height: 36, padding: '0 14px', fontSize: 13 }}
                        >
                          <Icon name="download" size={14} />
                          <span>Unduh strip</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Photos list */}
                  {(() => {
                    const filteredDetailPhotos = (sessionDetail.photos || []).filter(
                      (p) => p.photo_type !== 'strip'
                    );
                    return (
                      <div>
                        <h4 className="sb-admin-section-heading">
                          File foto tersimpan ({filteredDetailPhotos.length} file)
                        </h4>
                        <div className="sb-admin-photos-list">
                          {filteredDetailPhotos.map((p) => (
                            <div key={p.id} className="sb-admin-photo-row">
                              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <span className="sb-admin-photo-type-pill">
                                  {p.photo_type ? p.photo_type : 'photo'}
                                </span>
                                <span className="sb-admin-file-name">{p.file_name}</span>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <span className="sb-admin-file-meta">{formatBytes(p.file_size)}</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleDownloadFile(
                                      `/api/photos/${p.id}/download?download=1`,
                                      p.file_name || `photo-${p.id}.jpg`
                                    )
                                  }
                                  className="sb-btn-secondary"
                                  style={{ height: 30, padding: '0 10px', fontSize: 12 }}
                                >
                                  <Icon name="download" size={12} />
                                  <span>Unduh</span>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              ) : null}

              <div className="sb-modal-footer">
                <button type="button" className="sb-btn-secondary" onClick={handleCloseInspect}>
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
