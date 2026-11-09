import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchUserSessions, fetchSessionDetail, deleteUserSession } from '../services/auth';

const API_BASE_URL = 'http://localhost:3001';

/**
 * Component to securely load authenticated photos into Blob URLs
 * Uses Authorization header, displays real human photos, and cleans up Blob URLs on unmount.
 */
function AuthenticatedImage({
  src,
  token,
  alt = 'Foto Photobooth',
  style = {},
  fallbackIcon = '📷',
  ...props
}) {
  const [blobUrl, setBlobUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!src || !token) {
      setLoading(false);
      return;
    }

    let isMounted = true;
    let objectUrl = null;

    setLoading(true);
    setError(false);

    const fullUrl = src.startsWith('http') ? src : `${API_BASE_URL}${src}`;

    fetch(fullUrl, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.blob();
      })
      .then((blob) => {
        if (!isMounted) return;
        objectUrl = URL.createObjectURL(blob);
        setBlobUrl(objectUrl);
        setLoading(false);
      })
      .catch((err) => {
        if (!isMounted) return;
        console.warn('Gagal memuat gambar terautentikasi:', err.message);
        setError(true);
        setLoading(false);
      });

    return () => {
      isMounted = false;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [src, token]);

  if (loading) {
    return (
      <div
        style={{
          ...style,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#1E293B',
        }}
      >
        <div style={styles.imageSpinner} />
      </div>
    );
  }

  if (error || !blobUrl) {
    return (
      <div
        style={{
          ...style,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#F3F4F6',
          color: '#9CA3AF',
        }}
      >
        <span style={{ fontSize: 28 }}>{fallbackIcon}</span>
      </div>
    );
  }

  return <img src={blobUrl} alt={alt} style={style} {...props} />;
}

export default function GalleryPage({ navigate }) {
  const { token } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  // Detail Modal State
  const [selectedSessionId, setSelectedSessionId] = useState(null);
  const [sessionDetail, setSessionDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [photoFilter, setPhotoFilter] = useState('all'); // 'all' | 'edited' | 'original'

  // Load user sessions
  const loadSessions = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setErrorMsg('');

    try {
      const data = await fetchUserSessions(token);
      setSessions(data || []);
    } catch (err) {
      setErrorMsg(err.message || 'Gagal memuat galeri foto Anda.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  // Open Session Detail Modal
  const handleOpenDetail = async (sessionId) => {
    setSelectedSessionId(sessionId);
    setLoadingDetail(true);
    setSessionDetail(null);
    setPhotoFilter('all');

    try {
      const detail = await fetchSessionDetail(token, sessionId);
      setSessionDetail(detail);
    } catch (err) {
      alert(`Gagal memuat detail sesi: ${err.message}`);
      setSelectedSessionId(null);
    } finally {
      setLoadingDetail(false);
    }
  };

  // Close Detail Modal
  const handleCloseDetail = () => {
    setSelectedSessionId(null);
    setSessionDetail(null);
  };

  // Delete Session
  const handleDeleteSession = async (session, e) => {
    if (e) e.stopPropagation();

    const confirmed = window.confirm(
      `Apakah Anda yakin ingin menghapus "${session.session_name || 'Sesi ini'}"? Seluruh foto asli, foto hasil edit, dan photo strip pada server akan dihapus secara permanen.`
    );
    if (!confirmed) return;

    setDeletingId(session.id);
    setFeedback({ type: '', message: '' });

    try {
      await deleteUserSession(token, session.id);
      setFeedback({
        type: 'success',
        message: 'Sesi photobooth dan seluruh file terkait berhasil dihapus.',
      });
      if (selectedSessionId === session.id) {
        handleCloseDetail();
      }
      await loadSessions();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'Gagal menghapus sesi.',
      });
    } finally {
      setDeletingId(null);
    }
  };

  // Download strip or individual photo helper via authenticated blob
  const handleDownloadFile = async (downloadUrl, filename = 'SnapBox_Photo.png', e) => {
    if (e) e.stopPropagation();
    try {
      const urlWithParam = downloadUrl.includes('?')
        ? `${downloadUrl}&download=1`
        : `${downloadUrl}?download=1`;
      const fullUrl = `${API_BASE_URL}${urlWithParam}`;

      const res = await fetch(fullUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Gagal mengunduh file dari server.');
      const blob = await res.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      alert(`Gagal mengunduh file: ${err.message}`);
    }
  };

  // Filter individual photos for the modal
  const modalPhotos = useMemo(() => {
    if (!sessionDetail || !sessionDetail.photos) return [];
    if (photoFilter === 'edited') {
      return sessionDetail.photos.filter((p) => p.photo_type === 'edited');
    }
    if (photoFilter === 'original') {
      return sessionDetail.photos.filter((p) => p.photo_type === 'original');
    }
    return sessionDetail.photos;
  }, [sessionDetail, photoFilter]);

  const editedCount = useMemo(() => {
    if (!sessionDetail?.photos) return 0;
    return sessionDetail.photos.filter((p) => p.photo_type === 'edited').length;
  }, [sessionDetail]);

  const originalCount = useMemo(() => {
    if (!sessionDetail?.photos) return 0;
    return sessionDetail.photos.filter((p) => p.photo_type === 'original').length;
  }, [sessionDetail]);

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        {/* Top Header Card */}
        <div style={styles.headerCard}>
          <div>
            <div style={styles.badgeRow}>
              <span style={styles.galleryTag}>🖼️ GALERI SNAPBOX</span>
              <span style={styles.storageTypePill}>💾 Docker Local Storage</span>
            </div>
            <h1 style={styles.title}>Koleksi Sesi Photobooth Saya</h1>
            <p style={styles.subtitle}>
              Lihat seluruh hasil jepretan kamera asli, efek manipulasi citra digital, dan cetak ulang photo strip berkualitas tinggi.
            </p>
          </div>

          <div style={styles.headerActions}>
            <button style={styles.newBoothBtn} onClick={() => navigate('/camera')}>
              <span>📸</span>
              <span>Sesi Foto Baru</span>
            </button>
            <button style={styles.refreshBtn} onClick={loadSessions} disabled={loading} title="Segarkan Galeri">
              <span>🔄</span>
            </button>
          </div>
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

        {/* Error Alert */}
        {errorMsg && (
          <div style={styles.errorBox}>
            <span>⚠️</span>
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Gallery Content */}
        {loading ? (
          <div style={styles.loadingBox}>
            <div style={styles.spinner} />
            <span>Memuat koleksi galeri foto dari penyimpanan lokal...</span>
          </div>
        ) : sessions.length === 0 ? (
          /* Empty State */
          <div style={styles.emptyCard}>
            <div style={{ fontSize: 60, marginBottom: 12 }}>📷</div>
            <h3 style={styles.emptyTitle}>Belum Ada Foto Tersimpan</h3>
            <p style={styles.emptySubtitle}>
              Anda belum menyimpan sesi photobooth apa pun. Ambil foto pertama Anda di studio sekarang!
            </p>
            <button style={styles.emptyActionBtn} onClick={() => navigate('/camera')}>
              <span>📸 Masuk ke Studio Photobooth Sekarang</span>
              <span>→</span>
            </button>
          </div>
        ) : (
          /* Sessions Grid */
          <div style={styles.grid}>
            {sessions.map((sess) => {
              const isDeleting = deletingId === sess.id;
              const formattedDate = sess.created_at
                ? new Date(sess.created_at).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })
                : '-';

              return (
                <div key={sess.id} style={styles.sessionCard}>
                  {/* Thumbnail Banner with Authenticated Blob Image */}
                  <div
                    style={styles.cardThumbnailWrap}
                    onClick={() => handleOpenDetail(sess.id)}
                    title="Klik untuk membuka detail sesi"
                  >
                    {sess.strip ? (
                      <AuthenticatedImage
                        src={sess.strip.download_url}
                        token={token}
                        alt={sess.session_name}
                        style={styles.cardThumbnail}
                        fallbackIcon="🎞️"
                      />
                    ) : (
                      <div style={styles.thumbPlaceholder}>
                        <span style={{ fontSize: 32 }}>🎞️</span>
                      </div>
                    )}
                    <div style={styles.templatePill}>
                      {sess.template_name === 'modern_grid'
                        ? 'Grid 2x2'
                        : sess.template_name === 'vintage_film'
                        ? 'Vintage Film'
                        : 'Klasik Vertikal'}
                    </div>
                  </div>

                  {/* Card Body */}
                  <div style={styles.cardBody}>
                    <div style={styles.cardHeaderRow}>
                      <h3 style={styles.cardSessionName} title={sess.session_name}>
                        {sess.session_name}
                      </h3>
                      <span style={styles.codeBadge}>{sess.session_code}</span>
                    </div>

                    <div style={styles.cardMetaRow}>
                      <span style={styles.dateLabel}>📅 {formattedDate}</span>
                      <span style={styles.photoCountLabel}>🎞️ {sess.photo_count || 4} Foto</span>
                    </div>

                    {/* Action Buttons */}
                    <div style={styles.cardActions}>
                      <button
                        style={styles.detailBtn}
                        onClick={() => handleOpenDetail(sess.id)}
                      >
                        <span>🔍 Detail</span>
                      </button>

                      {sess.strip && (
                        <button
                          style={styles.dlBtn}
                          onClick={(e) =>
                            handleDownloadFile(
                              sess.strip.download_url,
                              `SnapBox_${sess.session_code}.png`,
                              e
                            )
                          }
                          title="Unduh Photo Strip (PNG)"
                        >
                          <span>💾 Unduh</span>
                        </button>
                      )}

                      <button
                        style={{
                          ...styles.deleteBtn,
                          opacity: isDeleting ? 0.5 : 1,
                        }}
                        onClick={(e) => handleDeleteSession(sess, e)}
                        disabled={isDeleting}
                        title="Hapus sesi dari galeri"
                      >
                        {isDeleting ? '...' : '🗑️'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ─── Detail Modal ─── */}
        {selectedSessionId && (
          <div style={styles.modalOverlay} onClick={handleCloseDetail}>
            <div style={styles.modalCard} onClick={(e) => e.stopPropagation()}>
              {/* Modal Header */}
              <div style={styles.modalHeader}>
                <div>
                  <div style={styles.modalBadgeRow}>
                    <span style={styles.modalBadge}>SESI PHOTOBOOTH</span>
                    <span style={styles.modalCodeBadge}>
                      {sessionDetail?.session_code || '...'}
                    </span>
                  </div>
                  <h3 style={styles.modalTitle}>
                    {sessionDetail?.session_name || 'Detail Sesi Photobooth'}
                  </h3>
                </div>
                <button
                  style={styles.modalCloseBtn}
                  onClick={handleCloseDetail}
                  title="Tutup"
                >
                  ✕
                </button>
              </div>

              {/* Modal Content */}
              <div style={styles.modalBody}>
                {loadingDetail ? (
                  <div style={styles.modalLoading}>
                    <div style={styles.spinner} />
                    <span>Memuat detail foto dari server...</span>
                  </div>
                ) : !sessionDetail ? (
                  <div style={styles.errorBox}>
                    <span>Gagal memuat detail sesi.</span>
                  </div>
                ) : (
                  <div style={styles.detailLayout}>
                    {/* Left: Strip Display with Authenticated Image */}
                    <div style={styles.modalStripSection}>
                      <div style={styles.sectionHeading}>Hasil Photo Strip:</div>
                      {sessionDetail.strip ? (
                        <div style={styles.modalStripWrap}>
                          <AuthenticatedImage
                            src={sessionDetail.strip.download_url}
                            token={token}
                            alt="Photo Strip Final"
                            style={styles.modalStripImg}
                            fallbackIcon="🎞️"
                          />
                          <button
                            style={styles.modalStripDlBtn}
                            onClick={() =>
                              handleDownloadFile(
                                sessionDetail.strip.download_url,
                                `SnapBox_Strip_${sessionDetail.session_code}.png`
                              )
                            }
                          >
                            <span>💾 Unduh Photo Strip (PNG)</span>
                          </button>
                        </div>
                      ) : (
                        <div style={styles.emptyStripMsg}>Strip foto tidak ditemukan.</div>
                      )}
                    </div>

                    {/* Right: Individual Frames Grid (Original & Edited) */}
                    <div style={styles.modalPhotosSection}>
                      <div style={styles.modalPhotosHeader}>
                        <div style={styles.sectionHeading}>
                          Foto-Foto Individual ({sessionDetail.photos.length} frame):
                        </div>

                        {/* Filter Tabs between Edit & Original */}
                        <div style={styles.photoFilterTabs}>
                          <button
                            style={{
                              ...styles.filterTabBtn,
                              ...(photoFilter === 'all' ? styles.filterTabActive : {}),
                            }}
                            onClick={() => setPhotoFilter('all')}
                          >
                            Semua ({sessionDetail.photos.length})
                          </button>
                          <button
                            style={{
                              ...styles.filterTabBtn,
                              ...(photoFilter === 'edited' ? styles.filterTabActive : {}),
                            }}
                            onClick={() => setPhotoFilter('edited')}
                          >
                            🎨 Hasil Edit ({editedCount})
                          </button>
                          <button
                            style={{
                              ...styles.filterTabBtn,
                              ...(photoFilter === 'original' ? styles.filterTabActive : {}),
                            }}
                            onClick={() => setPhotoFilter('original')}
                          >
                            📷 Foto Asli ({originalCount})
                          </button>
                        </div>
                      </div>

                      <div style={styles.photosGrid}>
                        {modalPhotos.map((p, idx) => (
                          <div key={p.id} style={styles.photoItemCard}>
                            <AuthenticatedImage
                              src={p.download_url}
                              token={token}
                              alt={`Pose ${p.sequence_number || idx + 1}`}
                              style={styles.photoItemImg}
                              fallbackIcon="📷"
                            />
                            <div style={styles.photoItemMeta}>
                              <span
                                style={
                                  p.photo_type === 'edited'
                                    ? styles.photoItemTypeEdited
                                    : styles.photoItemType
                                }
                              >
                                {p.photo_type === 'edited' ? '🎨 EDIT' : '📷 ASLI'} #{p.sequence_number || idx + 1}
                              </span>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                <span style={styles.photoItemSize}>
                                  {p.file_size ? `${Math.round(p.file_size / 1024)} KB` : ''}
                                </span>
                                <button
                                  style={styles.miniDlBtn}
                                  onClick={() =>
                                    handleDownloadFile(
                                      p.download_url,
                                      `Photo_${p.photo_type}_#${p.sequence_number || idx + 1}.jpg`
                                    )
                                  }
                                  title="Unduh frame foto ini"
                                >
                                  ⬇️
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div style={styles.modalFooter}>
                {sessionDetail && (
                  <button
                    style={styles.modalDelBtn}
                    onClick={() => handleDeleteSession(sessionDetail)}
                  >
                    <span>🗑️ Hapus Sesi Ini</span>
                  </button>
                )}
                <button style={styles.modalBackBtn} onClick={handleCloseDetail}>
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
    gap: 22,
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
    flexWrap: 'wrap',
    gap: 16,
  },
  badgeRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  galleryTag: {
    fontSize: 11,
    fontWeight: 800,
    letterSpacing: 0.8,
    color: '#7C3AED',
    backgroundColor: '#F5F3FF',
    padding: '3px 12px',
    borderRadius: 20,
  },
  storageTypePill: {
    fontSize: 11,
    fontWeight: 600,
    color: '#059669',
    backgroundColor: '#D1FAE5',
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
    maxWidth: 620,
    lineHeight: 1.5,
  },
  headerActions: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  newBoothBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    background: 'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)',
    color: '#FFFFFF',
    border: 'none',
    padding: '11px 22px',
    borderRadius: 12,
    fontSize: 14,
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 4px 14px rgba(124, 58, 237, 0.25)',
  },
  refreshBtn: {
    backgroundColor: '#F5F3FF',
    color: '#7C3AED',
    border: '1px solid #DDD6FE',
    borderRadius: 10,
    padding: '10px 14px',
    fontSize: 14,
    fontWeight: 700,
    cursor: 'pointer',
  },
  alertBox: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '12px 18px',
    borderRadius: 12,
    border: '1px solid',
  },
  errorBox: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FEF2F2',
    border: '1px solid #FEE2E2',
    color: '#991B1B',
    padding: '12px 18px',
    borderRadius: 12,
    fontSize: 13,
  },
  loadingBox: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    padding: '80px 20px',
    color: '#6B7280',
    fontSize: 14,
  },
  spinner: {
    width: 28,
    height: 28,
    border: '3px solid #EDE9FE',
    borderTopColor: '#7C3AED',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
  imageSpinner: {
    width: 24,
    height: 24,
    border: '3px solid rgba(255,255,255,0.2)',
    borderTopColor: '#EC4899',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #EDE9FE',
    borderRadius: 24,
    padding: '50px 30px',
    textAlign: 'center',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.02)',
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: 800,
    color: '#111827',
    margin: '0 0 8px',
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#6B7280',
    margin: '0 0 24px',
    maxWidth: 420,
    marginLeft: 'auto',
    marginRight: 'auto',
    lineHeight: 1.5,
  },
  emptyActionBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    background: 'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)',
    color: '#FFFFFF',
    border: 'none',
    padding: '12px 26px',
    borderRadius: 12,
    fontSize: 14,
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 4px 14px rgba(124, 58, 237, 0.3)',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: 22,
  },
  sessionCard: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #EDE9FE',
    borderRadius: 18,
    overflow: 'hidden',
    boxShadow: '0 4px 20px rgba(124, 58, 237, 0.05)',
    display: 'flex',
    flexDirection: 'column',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
  },
  cardThumbnailWrap: {
    position: 'relative',
    height: 220,
    backgroundColor: '#0F172A',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    overflow: 'hidden',
  },
  cardThumbnail: {
    width: '100%',
    height: '100%',
    objectFit: 'contain',
  },
  thumbPlaceholder: {
    color: '#CBD5E1',
  },
  templatePill: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    color: '#EDE9FE',
    fontSize: 10,
    fontWeight: 700,
    padding: '3px 8px',
    borderRadius: 10,
    backdropFilter: 'blur(4px)',
  },
  cardBody: {
    padding: '16px 18px',
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    flex: 1,
    justifyContent: 'space-between',
  },
  cardHeaderRow: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardSessionName: {
    margin: 0,
    fontSize: 15,
    fontWeight: 700,
    color: '#111827',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    maxWidth: 180,
  },
  codeBadge: {
    fontFamily: 'monospace',
    fontSize: 11,
    fontWeight: 700,
    color: '#7C3AED',
    backgroundColor: '#F5F3FF',
    padding: '3px 8px',
    borderRadius: 6,
    border: '1px solid #DDD6FE',
  },
  cardMetaRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    fontSize: 12,
    color: '#6B7280',
  },
  dateLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
  },
  photoCountLabel: {
    fontWeight: 600,
    color: '#4B5563',
  },
  cardActions: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    paddingTop: 10,
    borderTop: '1px solid #F3F4F6',
  },
  detailBtn: {
    flex: 1,
    backgroundColor: '#F5F3FF',
    color: '#7C3AED',
    border: '1px solid #DDD6FE',
    borderRadius: 8,
    padding: '8px 12px',
    fontSize: 12,
    fontWeight: 700,
    cursor: 'pointer',
    textAlign: 'center',
  },
  dlBtn: {
    backgroundColor: '#EC4899',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: 8,
    padding: '8px 12px',
    fontSize: 12,
    fontWeight: 700,
    cursor: 'pointer',
  },
  deleteBtn: {
    backgroundColor: '#FFF1F2',
    color: '#E11D48',
    border: '1px solid #FFE4E6',
    borderRadius: 8,
    padding: '8px 10px',
    fontSize: 12,
    cursor: 'pointer',
  },

  // Modal Styles
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    padding: 16,
    animation: 'fadeIn 0.2s ease',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    maxWidth: 960,
    width: '100%',
    maxHeight: '90vh',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    boxShadow: '0 25px 50px rgba(0, 0, 0, 0.25)',
  },
  modalHeader: {
    padding: '20px 28px',
    borderBottom: '1px solid #EDE9FE',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalBadgeRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  modalBadge: {
    fontSize: 10,
    fontWeight: 800,
    letterSpacing: 0.6,
    color: '#7C3AED',
    backgroundColor: '#F5F3FF',
    padding: '2px 8px',
    borderRadius: 10,
  },
  modalCodeBadge: {
    fontFamily: 'monospace',
    fontSize: 11,
    fontWeight: 700,
    color: '#EC4899',
  },
  modalTitle: {
    margin: 0,
    fontSize: 20,
    fontWeight: 800,
    color: '#111827',
  },
  modalCloseBtn: {
    backgroundColor: '#F3F4F6',
    border: 'none',
    width: 36,
    height: 36,
    borderRadius: 18,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 16,
    color: '#6B7280',
    cursor: 'pointer',
  },
  modalBody: {
    padding: '24px 28px',
    overflowY: 'auto',
    flex: 1,
  },
  modalLoading: {
    padding: '60px 0',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 12,
    color: '#6B7280',
  },
  detailLayout: {
    display: 'grid',
    gridTemplateColumns: 'minmax(280px, 340px) 1fr',
    gap: 28,
  },
  modalStripSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  sectionHeading: {
    fontSize: 14,
    fontWeight: 700,
    color: '#111827',
  },
  modalStripWrap: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    padding: 14,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 12,
    boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.4)',
  },
  modalStripImg: {
    maxHeight: '48vh',
    maxWidth: '100%',
    objectFit: 'contain',
    borderRadius: 6,
  },
  modalStripDlBtn: {
    width: '100%',
    backgroundColor: '#7C3AED',
    color: '#FFFFFF',
    border: 'none',
    padding: '10px 16px',
    borderRadius: 10,
    fontSize: 13,
    fontWeight: 700,
    cursor: 'pointer',
    textAlign: 'center',
    boxShadow: '0 4px 12px rgba(124, 58, 237, 0.3)',
  },
  emptyStripMsg: {
    padding: 30,
    textAlign: 'center',
    color: '#9CA3AF',
  },
  modalPhotosSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
  },
  modalPhotosHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
  },
  photoFilterTabs: {
    display: 'flex',
    gap: 6,
    backgroundColor: '#F3F4F6',
    padding: 4,
    borderRadius: 10,
  },
  filterTabBtn: {
    backgroundColor: 'transparent',
    border: 'none',
    padding: '4px 10px',
    borderRadius: 6,
    fontSize: 11,
    fontWeight: 600,
    color: '#6B7280',
    cursor: 'pointer',
  },
  filterTabActive: {
    backgroundColor: '#FFFFFF',
    color: '#7C3AED',
    boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
  },
  photosGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
    gap: 12,
  },
  photoItemCard: {
    backgroundColor: '#F9FAFB',
    border: '1px solid #E5E7EB',
    borderRadius: 14,
    overflow: 'hidden',
    boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
  },
  photoItemImg: {
    width: '100%',
    aspectRatio: '4 / 3',
    objectFit: 'cover',
    backgroundColor: '#0F172A',
  },
  photoItemMeta: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '8px 10px',
    fontSize: 11,
  },
  photoItemType: {
    fontWeight: 700,
    color: '#7C3AED',
    fontSize: 11,
  },
  photoItemTypeEdited: {
    fontWeight: 700,
    color: '#EC4899',
    fontSize: 11,
  },
  photoItemSize: {
    color: '#6B7280',
    fontSize: 10,
  },
  miniDlBtn: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #D1D5DB',
    borderRadius: 6,
    padding: '2px 6px',
    fontSize: 10,
    cursor: 'pointer',
  },
  modalFooter: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 28px',
    borderTop: '1px solid #EDE9FE',
    backgroundColor: '#FAFAFC',
  },
  modalDelBtn: {
    backgroundColor: '#FFF1F2',
    color: '#E11D48',
    border: '1px solid #FFE4E6',
    padding: '9px 18px',
    borderRadius: 10,
    fontSize: 13,
    fontWeight: 700,
    cursor: 'pointer',
  },
  modalBackBtn: {
    backgroundColor: '#E5E7EB',
    color: '#374151',
    border: 'none',
    padding: '9px 22px',
    borderRadius: 10,
    fontSize: 13,
    fontWeight: 700,
    cursor: 'pointer',
  },
};
