import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  fetchAdminUsers,
  updateAdminUserRole,
  fetchAdminStats,
  fetchAdminSessions,
  fetchAdminSessionDetail,
} from '../services/auth';

const API_BASE_URL = 'http://localhost:3001';

function formatBytes(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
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
        ? `Apakah Anda yakin ingin menaikkan "${targetUser.full_name || targetUser.email}" menjadi ADMINISTRATOR?`
        : `Apakah Anda yakin ingin menurunkan "${targetUser.full_name || targetUser.email}" menjadi PENGGUNA REGULER?`;

    if (!window.confirm(confirmMsg)) return;

    setUpdatingId(targetUser.id);
    setFeedback({ type: '', message: '' });

    try {
      await updateAdminUserRole(token, targetUser.id, newRole);
      setFeedback({
        type: 'success',
        message: `Role untuk "${targetUser.email}" berhasil diubah menjadi "${newRole.toUpperCase()}".`,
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

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        {/* Admin Header */}
        <div style={styles.headerCard}>
          <div>
            <div style={styles.adminBadgeRow}>
              <span style={styles.adminTag}>🛡️ PANEL KONTROL ADMINISTRATOR</span>
              <span style={styles.dbSyncPill}>PostgreSQL RLS Active</span>
              <span style={styles.storagePill}>Local Storage Engine</span>
            </div>
            <h1 style={styles.title}>Manajemen Pengguna & Storage SnapBox</h1>
            <p style={styles.subtitle}>
              Kelola role pengguna, audit sesi photobooth, dan awasi kapasitas penyimpanan backend.
            </p>
          </div>

          <button style={styles.refreshBtn} onClick={loadData} disabled={loading}>
            <span>🔄</span>
            <span>{loading ? 'Memuat...' : 'Segarkan Data'}</span>
          </button>
        </div>

        {/* Feedback Alert */}
        {feedback.message && (
          <div
            style={{
              ...styles.alertBox,
              backgroundColor: feedback.type === 'success' ? '#F0FDF4' : '#FEF2F2',
              borderColor: feedback.type === 'success' ? '#BBF7D0' : '#FEE2E2',
              color: feedback.type === 'success' ? '#166534' : '#991B1B',
            }}
          >
            <span>{feedback.type === 'success' ? '✅' : '⚠️'}</span>
            <span style={{ fontSize: 14, fontWeight: 500 }}>{feedback.message}</span>
          </div>
        )}

        {/* Stats Grid - Phase 4 Extended */}
        <div style={styles.statsGrid}>
          {/* Card 1: Users */}
          <div style={styles.statCard('#7C3AED')}>
            <div style={styles.statIconBox('#7C3AED')}>👥</div>
            <div>
              <div style={styles.statValue}>{stats?.total_accounts ?? users.length}</div>
              <div style={styles.statLabel}>Total Akun Terdaftar</div>
            </div>
          </div>

          {/* Card 2: Photobooth Sessions */}
          <div style={styles.statCard('#2563EB')}>
            <div style={styles.statIconBox('#2563EB')}>🎞️</div>
            <div>
              <div style={styles.statValue}>{stats?.total_sessions ?? sessions.length}</div>
              <div style={styles.statLabel}>Total Sesi Photobooth</div>
            </div>
          </div>

          {/* Card 3: Photos stored */}
          <div style={styles.statCard('#059669')}>
            <div style={styles.statIconBox('#059669')}>📸</div>
            <div>
              <div style={styles.statValue}>{stats?.total_photos ?? 0}</div>
              <div style={styles.statLabel}>Total File Foto</div>
            </div>
          </div>

          {/* Card 4: Photo Strips */}
          <div style={styles.statCard('#EC4899')}>
            <div style={styles.statIconBox('#EC4899')}>🖨️</div>
            <div>
              <div style={styles.statValue}>{stats?.total_strips ?? 0}</div>
              <div style={styles.statLabel}>Hasil Photo Strip</div>
            </div>
          </div>

          {/* Card 5: Local Storage Used */}
          <div style={styles.statCard('#D97706')}>
            <div style={styles.statIconBox('#D97706')}>💾</div>
            <div>
              <div style={styles.statValue}>{formatBytes(stats?.storage_bytes ?? 0)}</div>
              <div style={styles.statLabel}>Storage Terpakai ({stats?.storage_files ?? 0} file)</div>
            </div>
          </div>

          {/* Card 6: Admins & Regular Breakdown */}
          <div style={styles.statCard('#8B5CF6')}>
            <div style={styles.statIconBox('#8B5CF6')}>🛡️</div>
            <div>
              <div style={styles.statValue}>
                {stats?.admin_count ?? 1} / {stats?.user_count ?? 0}
              </div>
              <div style={styles.statLabel}>Admin / Member</div>
            </div>
          </div>
        </div>

        {/* Tab Switcher */}
        <div style={styles.tabBar}>
          <button
            style={{
              ...styles.tabBtn,
              ...(activeTab === 'users' ? styles.tabBtnActive : {}),
            }}
            onClick={() => {
              setActiveTab('users');
              setSearchTerm('');
            }}
          >
            <span>👥</span>
            <span>Daftar Akun & Hak Akses ({users.length})</span>
          </button>
          <button
            style={{
              ...styles.tabBtn,
              ...(activeTab === 'sessions' ? styles.tabBtnActive : {}),
            }}
            onClick={() => {
              setActiveTab('sessions');
              setSearchTerm('');
            }}
          >
            <span>📸</span>
            <span>Audit Sesi Photobooth & File Storage ({sessions.length})</span>
          </button>
        </div>

        {/* Tab 1: Users Table */}
        {activeTab === 'users' && (
          <div style={styles.tableCard}>
            <div style={styles.tableHeader}>
              <div>
                <h2 style={styles.tableTitle}>Daftar Akun Pengguna</h2>
                <p style={styles.tableSubtitle}>
                  Kelola role akun pengguna yang terdaftar di database PostgreSQL Supabase
                </p>
              </div>

              {/* Search Input */}
              <div style={styles.searchWrap}>
                <span style={styles.searchIcon}>🔍</span>
                <input
                  type="text"
                  placeholder="Cari nama atau email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={styles.searchInput}
                />
              </div>
            </div>

            {loading ? (
              <div style={styles.loadingBox}>
                <div style={styles.spinner}></div>
                <span>Memuat data pengguna dari database...</span>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div style={styles.emptyBox}>
                <span>📭</span>
                <span>Tidak ada pengguna yang sesuai dengan pencarian.</span>
              </div>
            ) : (
              <div style={styles.tableResponsive}>
                <table style={styles.table}>
                  <thead>
                    <tr style={styles.thRow}>
                      <th style={styles.th}>Pengguna</th>
                      <th style={styles.th}>Email</th>
                      <th style={styles.th}>Role Saat Ini</th>
                      <th style={styles.th}>Tanggal Terdaftar</th>
                      <th style={{ ...styles.th, textAlign: 'right' }}>Aksi Role</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) => {
                      const isSelf = u.id === user.id;
                      const isAdminUser = u.role === 'admin';
                      const isUpdating = updatingId === u.id;

                      return (
                        <tr key={u.id} style={styles.tr}>
                          {/* Name & Avatar */}
                          <td style={styles.td}>
                            <div style={styles.userCell}>
                              <div style={styles.tableAvatar(isAdminUser)}>
                                {(u.full_name || u.email || 'U')[0].toUpperCase()}
                              </div>
                              <div>
                                <div style={styles.userNameText}>
                                  {u.full_name || 'Tanpa Nama'}
                                  {isSelf && <span style={styles.selfBadge}>Anda</span>}
                                </div>
                                <div style={styles.userSubtext}>ID: {u.id.slice(0, 8)}...</div>
                              </div>
                            </div>
                          </td>

                          {/* Email */}
                          <td style={styles.td}>
                            <span style={styles.emailText}>{u.email}</span>
                          </td>

                          {/* Role Badge */}
                          <td style={styles.td}>
                            <span style={styles.roleBadge(isAdminUser)}>
                              {isAdminUser ? '🛡️ ADMIN' : '👤 USER'}
                            </span>
                          </td>

                          {/* Date */}
                          <td style={styles.td}>
                            <span style={styles.dateText}>
                              {u.created_at
                                ? new Date(u.created_at).toLocaleDateString('id-ID', {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric',
                                  })
                                : '-'}
                            </span>
                          </td>

                          {/* Action Button */}
                          <td style={{ ...styles.td, textAlign: 'right' }}>
                            {isSelf ? (
                              <span style={styles.lockedActionText}>Akun Aktif (Terkunci)</span>
                            ) : (
                              <button
                                style={{
                                  ...styles.actionBtn(isAdminUser),
                                  opacity: isUpdating ? 0.6 : 1,
                                  cursor: isUpdating ? 'not-allowed' : 'pointer',
                                }}
                                onClick={() => handleToggleRole(u)}
                                disabled={isUpdating}
                              >
                                {isUpdating
                                  ? 'Memproses...'
                                  : isAdminUser
                                  ? 'Ubah ke User ↓'
                                  : 'Jadikan Admin ↑'}
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Photobooth Sessions Table */}
        {activeTab === 'sessions' && (
          <div style={styles.tableCard}>
            <div style={styles.tableHeader}>
              <div>
                <h2 style={styles.tableTitle}>Audit Sesi Pemotretan & File</h2>
                <p style={styles.tableSubtitle}>
                  Daftar seluruh sesi photobooth dan file yang tersimpan di Docker persistent volume
                </p>
              </div>

              {/* Search Input */}
              <div style={styles.searchWrap}>
                <span style={styles.searchIcon}>🔍</span>
                <input
                  type="text"
                  placeholder="Cari kode, sesi, atau email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={styles.searchInput}
                />
              </div>
            </div>

            {loading ? (
              <div style={styles.loadingBox}>
                <div style={styles.spinner}></div>
                <span>Memuat daftar sesi pemotretan...</span>
              </div>
            ) : filteredSessions.length === 0 ? (
              <div style={styles.emptyBox}>
                <span>🎞️</span>
                <span>Belum ada sesi photobooth yang tersimpan di sistem.</span>
              </div>
            ) : (
              <div style={styles.tableResponsive}>
                <table style={styles.table}>
                  <thead>
                    <tr style={styles.thRow}>
                      <th style={styles.th}>Kode Sesi</th>
                      <th style={styles.th}>Nama Sesi</th>
                      <th style={styles.th}>Pemilik Akun</th>
                      <th style={styles.th}>Template Frame</th>
                      <th style={styles.th}>Foto</th>
                      <th style={styles.th}>Photo Strip</th>
                      <th style={styles.th}>Tanggal Sesi</th>
                      <th style={{ ...styles.th, textAlign: 'right' }}>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSessions.map((s) => (
                      <tr key={s.id} style={styles.tr}>
                        {/* Session Code */}
                        <td style={styles.td}>
                          <span style={styles.sessionCodePill}>{s.session_code || '-'}</span>
                        </td>

                        {/* Session Name */}
                        <td style={styles.td}>
                          <span style={{ fontWeight: 600, color: '#111827' }}>
                            {s.session_name || 'Sesi Photobooth'}
                          </span>
                        </td>

                        {/* Owner Email & Name */}
                        <td style={styles.td}>
                          <div>
                            <div style={{ fontWeight: 600, color: '#374151', fontSize: 13 }}>
                              {s.user_name || 'Tanpa Nama'}
                            </div>
                            <div style={{ color: '#6B7280', fontSize: 12 }}>{s.user_email}</div>
                          </div>
                        </td>

                        {/* Template */}
                        <td style={styles.td}>
                          <span style={styles.templatePill}>
                            {s.template_name === 'classic_white'
                              ? 'Classic White'
                              : s.template_name === 'neon_party'
                              ? 'Neon Party'
                              : s.template_name === 'pastel_dream'
                              ? 'Pastel Dream'
                              : s.template_name || 'Default'}
                          </span>
                        </td>

                        {/* Photo Count */}
                        <td style={styles.td}>
                          <span style={{ fontSize: 13, fontWeight: 600, color: '#4B5563' }}>
                            {s.photo_count || 4} foto
                          </span>
                        </td>

                        {/* Strip Status */}
                        <td style={styles.td}>
                          <span
                            style={{
                              fontSize: 12,
                              fontWeight: 600,
                              color: s.has_strip ? '#059669' : '#9CA3AF',
                              backgroundColor: s.has_strip ? '#D1FAE5' : '#F3F4F6',
                              padding: '2px 8px',
                              borderRadius: 12,
                            }}
                          >
                            {s.has_strip ? `PNG (${s.download_count}x unduh)` : 'Belum Ada'}
                          </span>
                        </td>

                        {/* Created At */}
                        <td style={styles.td}>
                          <span style={styles.dateText}>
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
                        <td style={{ ...styles.td, textAlign: 'right' }}>
                          <button
                            style={styles.inspectBtn}
                            onClick={() => handleInspectSession(s.id)}
                          >
                            <span>👁️</span>
                            <span>Detail</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Modal: Admin Session Detail Inspection */}
        {inspectSessionId && (
          <div style={styles.modalOverlay} onClick={handleCloseInspect}>
            <div style={styles.modalCard} onClick={(e) => e.stopPropagation()}>
              <div style={styles.modalHeader}>
                <div>
                  <h3 style={styles.modalTitle}>Detail File Sesi Photobooth</h3>
                  <p style={styles.modalSubtitle}>ID Sesi: {inspectSessionId}</p>
                </div>
                <button style={styles.modalCloseBtn} onClick={handleCloseInspect}>
                  ✕
                </button>
              </div>

              {loadingDetail ? (
                <div style={{ padding: 40, textAlign: 'center' }}>
                  <div style={styles.spinner}></div>
                  <p style={{ marginTop: 12, color: '#6B7280' }}>Memuat metadata file...</p>
                </div>
              ) : sessionDetail ? (
                <div style={styles.modalBody}>
                  {/* Info Row */}
                  <div style={styles.modalInfoGrid}>
                    <div style={styles.modalInfoItem}>
                      <span style={styles.infoLabel}>Nama Sesi</span>
                      <span style={styles.infoVal}>
                        {sessionDetail.session?.session_name || '-'}
                      </span>
                    </div>
                    <div style={styles.modalInfoItem}>
                      <span style={styles.infoLabel}>Kode Sesi</span>
                      <span style={styles.infoVal}>
                        {sessionDetail.session?.session_code || '-'}
                      </span>
                    </div>
                    <div style={styles.modalInfoItem}>
                      <span style={styles.infoLabel}>Pemilik Akun</span>
                      <span style={styles.infoVal}>
                        {sessionDetail.user?.full_name || sessionDetail.user?.email || '-'}
                      </span>
                    </div>
                    <div style={styles.modalInfoItem}>
                      <span style={styles.infoLabel}>Template & Warna</span>
                      <span style={styles.infoVal}>
                        {sessionDetail.session?.template_name || 'Standard'} (
                        {sessionDetail.session?.background_color || '#FFF'})
                      </span>
                    </div>
                  </div>

                  {/* Strip Preview if available */}
                  {sessionDetail.strip && (
                    <div style={{ marginTop: 20 }}>
                      <h4 style={{ margin: '0 0 10px', fontSize: 14, fontWeight: 700 }}>
                        File Photo Strip Final (PNG)
                      </h4>
                      <div style={styles.adminStripCard}>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 13, color: '#111827' }}>
                            {sessionDetail.strip.filename}
                          </div>
                          <div style={{ fontSize: 12, color: '#6B7280' }}>
                            Ukuran: {formatBytes(sessionDetail.strip.file_size_bytes)} | Unduhan:{' '}
                            {sessionDetail.strip.download_count}x
                          </div>
                        </div>
                        <a
                          href={`${API_BASE_URL}/api/photos/strips/${sessionDetail.strip.id}/download?token=${token}&download=1`}
                          target="_blank"
                          rel="noreferrer"
                          style={styles.adminDownloadBtn}
                        >
                          ⬇️ Unduh Strip PNG
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Photos List */}
                  <div style={{ marginTop: 24 }}>
                    <h4 style={{ margin: '0 0 10px', fontSize: 14, fontWeight: 700 }}>
                      File Foto Tersimpan ({sessionDetail.photos_count || 0} file)
                    </h4>
                    <div style={styles.adminPhotosList}>
                      {(sessionDetail.photos || []).map((p) => (
                        <div key={p.id} style={styles.adminPhotoRow}>
                          <div>
                            <span
                              style={{
                                fontSize: 11,
                                fontWeight: 700,
                                color: p.photo_type === 'edited' ? '#EC4899' : '#7C3AED',
                                backgroundColor:
                                  p.photo_type === 'edited' ? '#FCE7F3' : '#F5F3FF',
                                padding: '2px 8px',
                                borderRadius: 6,
                                marginRight: 8,
                              }}
                            >
                              {p.photo_type ? p.photo_type.toUpperCase() : 'PHOTO'}
                            </span>
                            <span style={{ fontSize: 13, color: '#374151', fontWeight: 500 }}>
                              {p.file_name}
                            </span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <span style={{ fontSize: 12, color: '#6B7280' }}>
                              {formatBytes(p.file_size)}
                            </span>
                            <a
                              href={`${API_BASE_URL}/api/photos/${p.id}/download?token=${token}&download=1`}
                              target="_blank"
                              rel="noreferrer"
                              style={styles.adminSmallBtn}
                            >
                              ⬇️ File
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}

              <div style={styles.modalFooter}>
                <button style={styles.modalCloseActionBtn} onClick={handleCloseInspect}>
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

const styles = {
  page: {
    minHeight: 'calc(100vh - 70px)',
    backgroundColor: '#FAFAFC',
    padding: '36px 20px',
  },
  container: {
    maxWidth: 1140,
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    gap: 24,
  },
  headerCard: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #EDE9FE',
    borderRadius: 20,
    padding: '28px 32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    boxShadow: '0 8px 30px rgba(124, 58, 237, 0.05)',
  },
  adminBadgeRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  adminTag: {
    fontSize: 11,
    fontWeight: 800,
    letterSpacing: 0.8,
    color: '#BE185D',
    backgroundColor: '#FCE7F3',
    padding: '3px 12px',
    borderRadius: 20,
  },
  dbSyncPill: {
    fontSize: 11,
    fontWeight: 600,
    color: '#059669',
    backgroundColor: '#D1FAE5',
    padding: '3px 10px',
    borderRadius: 20,
  },
  storagePill: {
    fontSize: 11,
    fontWeight: 600,
    color: '#2563EB',
    backgroundColor: '#EFF6FF',
    padding: '3px 10px',
    borderRadius: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: 800,
    color: '#111827',
    margin: '0 0 6px',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    margin: 0,
  },
  refreshBtn: {
    backgroundColor: '#F5F3FF',
    color: '#7C3AED',
    border: '1px solid #DDD6FE',
    borderRadius: 10,
    padding: '10px 18px',
    fontSize: 13,
    fontWeight: 700,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  alertBox: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '12px 18px',
    borderRadius: 12,
    border: '1px solid',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: 18,
  },
  statCard: (color) => ({
    backgroundColor: '#FFFFFF',
    border: '1px solid #EDE9FE',
    borderRadius: 16,
    padding: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    boxShadow: '0 4px 14px rgba(0,0,0,0.02)',
  }),
  statIconBox: (color) => ({
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: `${color}15`,
    color: color,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 22,
  }),
  statValue: {
    fontSize: 22,
    fontWeight: 800,
    color: '#111827',
    lineHeight: 1.1,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: 500,
    marginTop: 4,
  },
  tabBar: {
    display: 'flex',
    gap: 12,
    borderBottom: '2px solid #E5E7EB',
    paddingBottom: 2,
  },
  tabBtn: {
    backgroundColor: 'transparent',
    border: 'none',
    borderBottom: '3px solid transparent',
    padding: '10px 16px',
    fontSize: 14,
    fontWeight: 600,
    color: '#6B7280',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    marginBottom: -2,
    transition: 'all 0.15s ease',
  },
  tabBtnActive: {
    color: '#7C3AED',
    borderBottomColor: '#7C3AED',
  },
  tableCard: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #EDE9FE',
    borderRadius: 18,
    padding: '26px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
  },
  tableHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    flexWrap: 'wrap',
    gap: 16,
  },
  tableTitle: {
    fontSize: 18,
    fontWeight: 800,
    color: '#111827',
    margin: '0 0 4px',
  },
  tableSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    margin: 0,
  },
  searchWrap: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    border: '1px solid #E5E7EB',
    borderRadius: 10,
    padding: '8px 14px',
    width: 280,
  },
  searchIcon: {
    fontSize: 14,
    marginRight: 8,
  },
  searchInput: {
    border: 'none',
    backgroundColor: 'transparent',
    outline: 'none',
    fontSize: 13,
    color: '#111827',
    width: '100%',
  },
  tableResponsive: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  thRow: {
    borderBottom: '1px solid #EDE9FE',
  },
  th: {
    textAlign: 'left',
    padding: '12px 14px',
    fontSize: 12,
    fontWeight: 700,
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  tr: {
    borderBottom: '1px solid #F3F4F6',
  },
  td: {
    padding: '14px',
    fontSize: 14,
    verticalAlign: 'middle',
  },
  userCell: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  tableAvatar: (isAdmin) => ({
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: isAdmin ? '#FCE7F3' : '#F5F3FF',
    color: isAdmin ? '#EC4899' : '#7C3AED',
    fontWeight: 800,
    fontSize: 14,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  }),
  userNameText: {
    fontWeight: 600,
    color: '#111827',
    display: 'flex',
    alignItems: 'center',
    gap: 6,
  },
  selfBadge: {
    fontSize: 10,
    fontWeight: 700,
    color: '#059669',
    backgroundColor: '#D1FAE5',
    padding: '2px 6px',
    borderRadius: 4,
  },
  userSubtext: {
    fontSize: 11,
    color: '#9CA3AF',
    fontFamily: 'monospace',
  },
  emailText: {
    color: '#4B5563',
    fontFamily: 'monospace',
    fontSize: 13,
  },
  roleBadge: (isAdmin) => ({
    fontSize: 11,
    fontWeight: 800,
    padding: '4px 10px',
    borderRadius: 20,
    backgroundColor: isAdmin ? '#FCE7F3' : '#F3F4F6',
    color: isAdmin ? '#BE185D' : '#4B5563',
    letterSpacing: 0.5,
  }),
  dateText: {
    color: '#6B7280',
    fontSize: 13,
  },
  lockedActionText: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: 500,
    fontStyle: 'italic',
  },
  actionBtn: (isAdmin) => ({
    padding: '7px 14px',
    borderRadius: 8,
    border: 'none',
    fontSize: 12,
    fontWeight: 700,
    backgroundColor: isAdmin ? '#FEF2F2' : '#F5F3FF',
    color: isAdmin ? '#DC2626' : '#7C3AED',
    transition: 'all 0.15s ease',
  }),
  sessionCodePill: {
    fontFamily: 'monospace',
    fontWeight: 700,
    color: '#7C3AED',
    backgroundColor: '#F5F3FF',
    padding: '3px 8px',
    borderRadius: 6,
    fontSize: 12,
  },
  templatePill: {
    fontSize: 12,
    fontWeight: 600,
    color: '#374151',
    backgroundColor: '#F3F4F6',
    padding: '3px 8px',
    borderRadius: 6,
  },
  inspectBtn: {
    backgroundColor: '#F3F4F6',
    border: '1px solid #E5E7EB',
    color: '#374151',
    borderRadius: 8,
    padding: '6px 12px',
    fontSize: 12,
    fontWeight: 600,
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
  },
  loadingBox: {
    padding: '48px 0',
    textAlign: 'center',
    color: '#6B7280',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 12,
  },
  emptyBox: {
    padding: '48px 0',
    textAlign: 'center',
    color: '#9CA3AF',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 8,
    fontSize: 15,
  },
  spinner: {
    width: 28,
    height: 28,
    border: '3px solid #EDE9FE',
    borderTopColor: '#7C3AED',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    maxWidth: 680,
    width: '100%',
    maxHeight: '90vh',
    overflowY: 'auto',
    boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
  },
  modalHeader: {
    padding: '20px 24px',
    borderBottom: '1px solid #EDE9FE',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    margin: 0,
    fontSize: 18,
    fontWeight: 800,
    color: '#111827',
  },
  modalSubtitle: {
    margin: '4px 0 0',
    fontSize: 12,
    color: '#6B7280',
    fontFamily: 'monospace',
  },
  modalCloseBtn: {
    background: 'none',
    border: 'none',
    fontSize: 18,
    cursor: 'pointer',
    color: '#9CA3AF',
  },
  modalBody: {
    padding: '24px',
  },
  modalInfoGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: 14,
    backgroundColor: '#F9FAFB',
    padding: 16,
    borderRadius: 12,
    border: '1px solid #F3F4F6',
  },
  modalInfoItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
  },
  infoLabel: {
    fontSize: 11,
    color: '#6B7280',
    textTransform: 'uppercase',
    fontWeight: 600,
  },
  infoVal: {
    fontSize: 13,
    fontWeight: 700,
    color: '#111827',
  },
  adminStripCard: {
    backgroundColor: '#F5F3FF',
    border: '1px solid #DDD6FE',
    borderRadius: 12,
    padding: '12px 16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  adminDownloadBtn: {
    backgroundColor: '#7C3AED',
    color: '#FFF',
    padding: '8px 14px',
    borderRadius: 8,
    fontSize: 12,
    fontWeight: 700,
    textDecoration: 'none',
  },
  adminPhotosList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  adminPhotoRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 14px',
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    border: '1px solid #E5E7EB',
  },
  adminSmallBtn: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #D1D5DB',
    color: '#374151',
    padding: '4px 10px',
    borderRadius: 6,
    fontSize: 11,
    fontWeight: 600,
    textDecoration: 'none',
  },
  modalFooter: {
    padding: '16px 24px',
    borderTop: '1px solid #EDE9FE',
    display: 'flex',
    justifyContent: 'flex-end',
  },
  modalCloseActionBtn: {
    backgroundColor: '#F3F4F6',
    border: 'none',
    padding: '8px 18px',
    borderRadius: 8,
    fontSize: 13,
    fontWeight: 600,
    color: '#374151',
    cursor: 'pointer',
  },
};
