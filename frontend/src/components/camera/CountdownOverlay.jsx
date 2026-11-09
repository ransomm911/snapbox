import Icon from '../Icon';

export default function CountdownOverlay({
  countdown,
  currentPhotoIndex,
  totalPhotos,
  isIntermission,
}) {
  return (
    <div className="sb-countdown-overlay">
      {/* Top Header Pill */}
      <div className="sb-countdown-pill">
        <Icon name="timer" size={15} />
        <span>Foto {currentPhotoIndex + 1} dari {totalPhotos}</span>
      </div>

      {/* Main Countdown Display */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
        {isIntermission ? (
          <div key="intermission" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 22, fontWeight: 600, color: '#FFFFFF', letterSpacing: '-0.02em', marginBottom: 4 }}>
              Pose berikutnya
            </div>
            <div style={{ fontSize: 14, color: 'rgba(255, 255, 255, 0.75)' }}>
              Bersiap untuk foto ke-{currentPhotoIndex + 1}…
            </div>
          </div>
        ) : (
          <div key={countdown} style={{ textAlign: 'center' }}>
            <div className="sb-countdown-num">
              {countdown > 0 ? countdown : 'Snap'}
            </div>
            <div className="sb-countdown-hint">
              {countdown > 0 ? 'Tersenyum ke kamera' : 'Mengambil foto…'}
            </div>
          </div>
        )}
      </div>

      {/* Progress Dots */}
      <div className="sb-countdown-progress">
        {Array.from({ length: totalPhotos }).map((_, idx) => {
          let dotClass = 'sb-countdown-dot';
          if (idx < currentPhotoIndex) {
            dotClass += ' captured';
          } else if (idx === currentPhotoIndex) {
            dotClass += ' active';
          }
          return <div key={idx} className={dotClass} />;
        })}
      </div>
    </div>
  );
}
