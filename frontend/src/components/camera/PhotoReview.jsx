import { useState } from 'react';
import Icon from '../Icon';

export default function PhotoReview({
  photos = [],
  onRetake,
  onContinue,
}) {
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [isContinuing, setIsContinuing] = useState(false);

  const handleRetakeClick = () => {
    if (window.confirm('Apakah Anda yakin ingin mengulang sesi foto ini? Seluruh 4 foto saat ini akan dihapus.')) {
      onRetake();
    }
  };

  const handleContinueClick = () => {
    setIsContinuing(true);
    if (onContinue) {
      onContinue(photos);
    }
  };

  return (
    <div className="sb-review-container">
      {/* Title Header */}
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ fontSize: 26, fontWeight: 600, color: 'var(--ink)', margin: '0 0 6px', letterSpacing: '-0.02em' }}>
          Hasil foto
        </h2>
        <p style={{ fontSize: 14, color: 'var(--muted)', margin: 0, lineHeight: 1.5 }}>
          Periksa hasil pose Anda di bawah ini sebelum melanjutkan ke tahap berikutnya.
        </p>
      </div>

      {/* Grid of Photos */}
      <div className="sb-review-grid">
        {photos.map((photoUrl, index) => (
          <div
            key={index}
            className="sb-review-card"
            onClick={() => setSelectedPhoto({ url: photoUrl, index })}
          >
            <div className="sb-review-imgwrap">
              <img
                src={photoUrl}
                alt={`Pose ${index + 1}`}
                className="sb-review-img"
              />
              <div className="sb-review-badge">
                Foto {index + 1}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Action Buttons (Always Pill, No '→') */}
      <div className="sb-review-actions">
        <button
          type="button"
          className="sb-btn-secondary"
          onClick={handleRetakeClick}
          disabled={isContinuing}
        >
          <Icon name="refresh" size={16} />
          <span>Ambil ulang sesi</span>
        </button>

        <button
          type="button"
          className="sb-btn-primary"
          onClick={handleContinueClick}
          disabled={isContinuing}
        >
          <span>Lanjutkan ke editor</span>
          <Icon name="arrow-right" size={16} />
        </button>
      </div>

      {/* Single Photo Enlarged Modal */}
      {selectedPhoto && (
        <div className="sb-modal-overlay" onClick={() => setSelectedPhoto(null)}>
          <div className="sb-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="sb-modal-header">
              <span className="sb-modal-title">Foto {selectedPhoto.index + 1}</span>
              <button
                type="button"
                className="sb-modal-close"
                onClick={() => setSelectedPhoto(null)}
                aria-label="Tutup"
              >
                <Icon name="x" size={18} />
              </button>
            </div>
            <img
              src={selectedPhoto.url}
              alt={`Pose Detail ${selectedPhoto.index + 1}`}
              className="sb-modal-img"
            />
            <div className="sb-modal-footer">
              <a
                href={selectedPhoto.url}
                download={`SnapBox_Pose_${selectedPhoto.index + 1}.jpg`}
                className="sb-btn-secondary"
                style={{ height: 36, padding: '0 16px', fontSize: 13, textDecoration: 'none' }}
              >
                Unduh foto ini
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
