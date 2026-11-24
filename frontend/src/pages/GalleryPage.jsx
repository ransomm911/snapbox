import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL, fetchUserSessions, fetchSessionDetail, deleteUserSession } from '../services/auth';
import Icon from '../components/Icon';

/**
 * Component to securely load authenticated photos into Blob URLs
 * Uses Authorization header, displays real human photos, and cleans up Blob URLs on unmount.
 */
function AuthenticatedImage({
  src,
  token,
  alt = 'Foto Photobooth',
  className = '',
  style = {},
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
        className={`sb-gallery-img-placeholder ${className}`}
        style={style}
      >
        <div className="sb-spinner" />
      </div>
    );
  }

  if (error || !blobUrl) {
    return (
      <div
        className={`sb-gallery-img-placeholder sb-gallery-img-error ${className}`}
        style={style}
      >
        <Icon name="image" size={28} style={{ color: 'var(--muted)' }} />
      </div>
    );
  }

  return <img src={blobUrl} alt={alt} className={className} style={style} {...props} />;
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
    <div className="sb-gallery-page">
      <div className="sb-gallery-container">
        {/* Page Header */}
        <div className="sb-gallery-header">
          <div>
            <h1 className="sb-gallery-title">Galeri</h1>
            <p className="sb-gallery-subtitle">
              Semua sesi foto yang sudah disimpan.
              {sessions.length > 0 && (
                <span className="sb-gallery-count"> {sessions.length} strip tersimpan.</span>
              )}
            </p>
          </div>
          <div className="sb-gallery-header-actions">
            <button
              type="button"
              className="sb-btn-secondary"
              onClick={loadSessions}
              disabled={loading}
              title="Muat ulang galeri"
            >
              <Icon name="refresh" size={16} />
              <span>Muat ulang</span>
            </button>
            <button
              type="button"
              className="sb-btn-primary"
              onClick={() => navigate('/camera')}
            >
              <Icon name="camera" size={16} />
              <span>Sesi foto baru</span>
            </button>
          </div>
        </div>

        {/* Feedback */}
        {feedback.message && (
          <div className={`sb-gallery-feedback ${feedback.type === 'error' ? 'error' : 'success'}`}>
            <Icon name={feedback.type === 'error' ? 'alert' : 'check'} size={16} />
            <span>{feedback.message}</span>
          </div>
        )}

        {/* Error */}
        {errorMsg && (
          <div className="sb-gallery-feedback error">
            <Icon name="alert" size={16} />
            <span>{errorMsg} Coba muat ulang halaman.</span>
          </div>
        )}

        {/* Gallery Content */}
        {loading ? (
          <div className="sb-gallery-loading">
            <div className="sb-spinner" />
            <span>Memuat galeri...</span>
          </div>
        ) : sessions.length === 0 ? (
          /* Empty State */
          <div className="sb-gallery-empty">
            <Icon name="film" size={40} style={{ color: 'var(--muted)' }} />
            <h3 className="sb-gallery-empty-title">Belum ada foto tersimpan</h3>
            <p className="sb-gallery-empty-desc">
              Simpan sesi photobooth pertama Anda untuk melihatnya di sini.
            </p>
            <button
              type="button"
              className="sb-btn-primary"
              onClick={() => navigate('/camera')}
            >
              <Icon name="camera" size={16} />
              <span>Mulai sesi foto</span>
            </button>
          </div>
        ) : (
          /* Sessions Grid */
          <div className="sb-gallery-grid">
            {sessions.map((sess) => {
              const isDeleting = deletingId === sess.id;
              const formattedDate = sess.created_at
                ? new Date(sess.created_at).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })
                : '-';

              const templateLabel =
                sess.template_name === 'modern_grid'
                  ? 'Grid 2x2'
                  : sess.template_name === 'vintage_film'
                  ? 'Vintage Film'
                  : 'Klasik Vertikal';

              return (
                <div key={sess.id} className="sb-gallery-card">
                  {/* Thumbnail */}
                  <button
                    type="button"
                    className="sb-gallery-thumb-btn"
                    onClick={() => handleOpenDetail(sess.id)}
                    title="Buka detail sesi"
                  >
                    {sess.strip ? (
                      <span className="sb-gallery-thumb-stage">
                        <AuthenticatedImage
                          src={sess.strip.download_url}
                          token={token}
                          alt={sess.session_name}
                          className="sb-gallery-thumb-img"
                        />
                      </span>
                    ) : (
                      <div className="sb-gallery-thumb-empty">
                        <Icon name="film" size={32} style={{ color: 'var(--muted)' }} />
                      </div>
                    )}
                    <span className="sb-gallery-template-pill">{templateLabel}</span>
                  </button>

                  {/* Card Info */}
                  <div className="sb-gallery-card-info">
                    <div className="sb-gallery-card-name" title={sess.session_name}>
                      {sess.session_name}
                    </div>
                    <div className="sb-gallery-card-meta">
                      <span>{formattedDate}</span>
                      <span className="sb-gallery-card-code">{sess.session_code}</span>
                    </div>
                    <div className="sb-gallery-card-actions">
                      <button
                        type="button"
                        className="sb-gallery-action-btn"
                        onClick={() => handleOpenDetail(sess.id)}
                      >
                        <Icon name="eye" size={14} />
                        <span>Detail</span>
                      </button>

                      {sess.strip && (
                        <button
                          type="button"
                          className="sb-gallery-action-btn"
                          onClick={(e) =>
                            handleDownloadFile(
                              sess.strip.download_url,
                              `SnapBox_${sess.session_code}.png`,
                              e
                            )
                          }
                          title="Unduh photo strip (PNG)"
                        >
                          <Icon name="download" size={14} />
                          <span>Unduh</span>
                        </button>
                      )}

                      <button
                        type="button"
                        className="sb-gallery-action-btn sb-gallery-delete-btn"
                        onClick={(e) => handleDeleteSession(sess, e)}
                        disabled={isDeleting}
                        title="Hapus sesi dari galeri"
                      >
                        {isDeleting ? (
                          <div className="sb-spinner" style={{ width: 12, height: 12, borderWidth: 2 }} />
                        ) : (
                          <Icon name="trash" size={14} />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Detail Modal */}
        {selectedSessionId && (
          <div className="sb-modal-overlay" onClick={handleCloseDetail}>
            <div className="sb-gallery-modal" onClick={(e) => e.stopPropagation()}>
              {/* Modal Header */}
              <div className="sb-modal-header">
                <div>
                  <span className="sb-modal-title">
                    {sessionDetail?.session_name || 'Detail sesi'}
                  </span>
                  {sessionDetail?.session_code && (
                    <span className="sb-gallery-modal-code">{sessionDetail.session_code}</span>
                  )}
                </div>
                <button
                  type="button"
                  className="sb-modal-close"
                  onClick={handleCloseDetail}
                  aria-label="Tutup"
                >
                  <Icon name="x" size={18} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="sb-gallery-modal-body">
                {loadingDetail ? (
                  <div className="sb-gallery-loading">
                    <div className="sb-spinner" />
                    <span>Memuat detail foto...</span>
                  </div>
                ) : !sessionDetail ? (
                  <div className="sb-gallery-feedback error">
                    <Icon name="alert" size={16} />
                    <span>Gagal memuat detail sesi.</span>
                  </div>
                ) : (
                  <div className="sb-gallery-detail-layout">
                    {/* Left: Strip */}
                    <div className="sb-gallery-strip-col">
                      <p className="sb-gallery-section-label">Photo strip</p>
                      {sessionDetail.strip ? (
                        <>
                          <div className="sb-gallery-strip-wrap">
                            <AuthenticatedImage
                              src={sessionDetail.strip.download_url}
                              token={token}
                              alt="Photo Strip Final"
                              className="sb-gallery-strip-img"
                            />
                          </div>
                          <button
                            type="button"
                            className="sb-btn-secondary"
                            style={{ width: '100%' }}
                            onClick={() =>
                              handleDownloadFile(
                                sessionDetail.strip.download_url,
                                `SnapBox_Strip_${sessionDetail.session_code}.png`
                              )
                            }
                          >
                            <Icon name="download" size={16} />
                            <span>Unduh photo strip</span>
                          </button>
                        </>
                      ) : (
                        <p style={{ color: 'var(--muted)', fontSize: 13 }}>Strip tidak ditemukan.</p>
                      )}
                    </div>

                    {/* Right: Individual Photos */}
                    <div className="sb-gallery-photos-col">
                      <div className="sb-gallery-photos-header">
                        <p className="sb-gallery-section-label">
                          Foto individual ({sessionDetail.photos.length})
                        </p>
                        {/* Filter Chips */}
                        <div className="sb-chip-grid">
                          <button
                            type="button"
                            className={`sb-filter-chip ${photoFilter === 'all' ? 'active' : ''}`}
                            onClick={() => setPhotoFilter('all')}
                          >
                            Semua ({sessionDetail.photos.length})
                          </button>
                          <button
                            type="button"
                            className={`sb-filter-chip ${photoFilter === 'edited' ? 'active' : ''}`}
                            onClick={() => setPhotoFilter('edited')}
                          >
                            Hasil edit ({editedCount})
                          </button>
                          <button
                            type="button"
                            className={`sb-filter-chip ${photoFilter === 'original' ? 'active' : ''}`}
                            onClick={() => setPhotoFilter('original')}
                          >
                            Foto asli ({originalCount})
                          </button>
                        </div>
                      </div>

                      <div className="sb-gallery-photos-grid">
                        {modalPhotos.map((p, idx) => (
                          <div key={p.id} className="sb-gallery-photo-item">
                            <AuthenticatedImage
                              src={p.download_url}
                              token={token}
                              alt={`Pose ${p.sequence_number || idx + 1}`}
                              className="sb-gallery-photo-img"
                            />
                            <div className="sb-gallery-photo-meta">
                              <span className="sb-gallery-photo-type">
                                {p.photo_type === 'edited' ? 'Edit' : 'Asli'} #{p.sequence_number || idx + 1}
                              </span>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                {p.file_size && (
                                  <span style={{ fontSize: 11, color: 'var(--muted)' }}>
                                    {Math.round(p.file_size / 1024)} KB
                                  </span>
                                )}
                                <button
                                  type="button"
                                  className="sb-gallery-mini-dl"
                                  onClick={() =>
                                    handleDownloadFile(
                                      p.download_url,
                                      `Photo_${p.photo_type}_#${p.sequence_number || idx + 1}.jpg`
                                    )
                                  }
                                  title="Unduh foto ini"
                                >
                                  <Icon name="download" size={12} />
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
              <div className="sb-modal-footer">
                {sessionDetail && (
                  <button
                    type="button"
                    className="sb-gallery-modal-del-btn"
                    onClick={() => handleDeleteSession(sessionDetail)}
                  >
                    <Icon name="trash" size={14} />
                    <span>Hapus sesi ini</span>
                  </button>
                )}
                <button type="button" className="sb-btn-secondary" onClick={handleCloseDetail}>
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
