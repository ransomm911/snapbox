import { useState, useEffect, useRef, useCallback } from 'react';
import { processImageToDataUrl } from '../../utils/dipAlgorithms';

const DEFAULT_FILTER = {
  brightness: 0,
  contrast: 0,
  grayscale: false,
  threshold: null,
  histogramEq: false,
  sobel: false,
};

export default function PhotoEditor({
  originalPhotos = [],
  onBack,
  onContinueToStrip,
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Settings for each of the 4 photos
  const [filters, setFilters] = useState(() =>
    originalPhotos.map(() => ({ ...DEFAULT_FILTER }))
  );

  // Processed image data URLs for each photo
  const [processedPhotos, setProcessedPhotos] = useState(() => [...originalPhotos]);

  // Image objects cache for fast real-time canvas processing
  const imgCacheRef = useRef([]);

  // Preload original photos into Image objects
  useEffect(() => {
    let isMounted = true;
    const promises = originalPhotos.map((src) => {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.src = src;
      });
    });

    Promise.all(promises).then((loadedImages) => {
      if (isMounted) {
        imgCacheRef.current = loadedImages;
        // Initial render of processed photos
        reprocessAll(loadedImages, filters);
      }
    });

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [originalPhotos]);

  // Reprocess a single photo given its index and settings
  const reprocessSingle = useCallback((index, currentFilters) => {
    const img = imgCacheRef.current[index];
    if (!img) return;

    const dataUrl = processImageToDataUrl(img, currentFilters[index]);
    setProcessedPhotos((prev) => {
      const next = [...prev];
      next[index] = dataUrl;
      return next;
    });
  }, []);

  // Reprocess all 4 photos
  const reprocessAll = (images, currentFilters) => {
    const updated = images.map((img, idx) => {
      return processImageToDataUrl(img, currentFilters[idx]);
    });
    setProcessedPhotos(updated);
  };

  // Update filter for currently selected photo
  const updateCurrentFilter = (patch) => {
    setFilters((prev) => {
      const next = [...prev];
      next[selectedIndex] = { ...next[selectedIndex], ...patch };
      // Process immediately
      reprocessSingle(selectedIndex, next);
      return next;
    });
  };

  // Preset Filters Handlers
  const applyPreset = (presetName) => {
    let newFilter = { ...DEFAULT_FILTER };

    switch (presetName) {
      case 'grayscale':
        newFilter.grayscale = true;
        break;
      case 'threshold':
        newFilter.threshold = 128;
        break;
      case 'histogramEq':
        newFilter.histogramEq = true;
        break;
      case 'sobel':
        newFilter.sobel = true;
        break;
      case 'vivid':
        newFilter.brightness = 15;
        newFilter.contrast = 25;
        break;
      case 'normal':
      default:
        newFilter = { ...DEFAULT_FILTER };
        break;
    }

    updateCurrentFilter(newFilter);
  };

  // Reset current photo filter
  const handleResetCurrent = () => {
    updateCurrentFilter({ ...DEFAULT_FILTER });
  };

  // Reset all 4 photos filters
  const handleResetAll = () => {
    const resetFilters = originalPhotos.map(() => ({ ...DEFAULT_FILTER }));
    setFilters(resetFilters);
    if (imgCacheRef.current.length > 0) {
      reprocessAll(imgCacheRef.current, resetFilters);
    }
  };

  // Apply current photo's settings to all 4 photos
  const handleApplyToAll = () => {
    const currentSettings = filters[selectedIndex];
    const newFilters = originalPhotos.map(() => ({ ...currentSettings }));
    setFilters(newFilters);
    if (imgCacheRef.current.length > 0) {
      reprocessAll(imgCacheRef.current, newFilters);
    }
  };

  const currentSettings = filters[selectedIndex] || DEFAULT_FILTER;
  const currentProcessedPhoto = processedPhotos[selectedIndex] || originalPhotos[selectedIndex];

  return (
    <div style={styles.container}>
      {/* Top Header */}
      <div style={styles.header}>
        <div style={styles.badgeRow}>
          <span style={styles.badge}>🎨 Tahap 2: Editor Foto DIP</span>
          <span style={styles.subBadge}>Canvas Pixel Manipulation</span>
        </div>
        <h2 style={styles.title}>Editor & Filter Citra Digital</h2>
        <p style={styles.subtitle}>
          Terapkan algoritma Digital Image Processing (Grayscale, Thresholding, Histogram Equalization, Sobel) pada setiap foto.
        </p>
      </div>

      {/* Main Studio Workspace */}
      <div style={styles.workspace}>
        {/* Left Column: Photo Preview & Selector Tabs */}
        <div style={styles.previewColumn}>
          {/* Main Selected Photo Canvas Preview */}
          <div style={styles.mainCanvasWrap}>
            <img
              src={currentProcessedPhoto}
              alt={`Foto Terpilih ${selectedIndex + 1}`}
              style={styles.mainCanvasImage}
            />
            <div style={styles.photoTag}>
              <span>Foto #{selectedIndex + 1}</span>
            </div>
          </div>

          {/* 4 Photo Selection Thumbnails */}
          <div style={styles.thumbnailsRow}>
            {processedPhotos.map((photo, idx) => (
              <div
                key={idx}
                style={{
                  ...styles.thumbCard,
                  ...(selectedIndex === idx ? styles.thumbCardActive : {}),
                }}
                onClick={() => setSelectedIndex(idx)}
              >
                <img
                  src={photo}
                  alt={`Thumb ${idx + 1}`}
                  style={styles.thumbImage}
                />
                <span style={styles.thumbLabel}>#{idx + 1}</span>
              </div>
            ))}
          </div>

          {/* Quick Helper Banner */}
          <div style={styles.helperBanner}>
            <span>💡 </span>
            <span>
              Tip: Gunakan tombol <strong>"Terapkan ke Semua"</strong> untuk memberikan gaya seragam pada seluruh strip foto.
            </span>
          </div>
        </div>

        {/* Right Column: DIP Filter Controls */}
        <div style={styles.controlsColumn}>
          {/* Card: Quick Presets */}
          <div style={styles.toolCard}>
            <div style={styles.cardHeader}>
              <span style={{ fontSize: 16 }}>✨</span>
              <h3 style={styles.cardTitle}>Preset Algoritma DIP</h3>
            </div>
            <div style={styles.presetsGrid}>
              <button
                style={{
                  ...styles.presetBtn,
                  ...(!currentSettings.grayscale &&
                  currentSettings.threshold === null &&
                  !currentSettings.histogramEq &&
                  !currentSettings.sobel &&
                  currentSettings.brightness === 0 &&
                  currentSettings.contrast === 0
                    ? styles.presetBtnActive
                    : {}),
                }}
                onClick={() => applyPreset('normal')}
              >
                <span>🔄 Normal</span>
              </button>

              <button
                style={{
                  ...styles.presetBtn,
                  ...(currentSettings.grayscale && currentSettings.threshold === null && !currentSettings.sobel
                    ? styles.presetBtnActive
                    : {}),
                }}
                onClick={() => applyPreset('grayscale')}
              >
                <span>⚫ Grayscale</span>
              </button>

              <button
                style={{
                  ...styles.presetBtn,
                  ...(currentSettings.threshold !== null ? styles.presetBtnActive : {}),
                }}
                onClick={() => applyPreset('threshold')}
              >
                <span>🌓 Thresholding</span>
              </button>

              <button
                style={{
                  ...styles.presetBtn,
                  ...(currentSettings.histogramEq ? styles.presetBtnActive : {}),
                }}
                onClick={() => applyPreset('histogramEq')}
              >
                <span>📊 Histogram EQ</span>
              </button>

              <button
                style={{
                  ...styles.presetBtn,
                  ...(currentSettings.sobel ? styles.presetBtnActive : {}),
                }}
                onClick={() => applyPreset('sobel')}
              >
                <span>✏️ Sobel Edge</span>
              </button>

              <button
                style={{
                  ...styles.presetBtn,
                  ...(currentSettings.brightness === 15 && currentSettings.contrast === 25
                    ? styles.presetBtnActive
                    : {}),
                }}
                onClick={() => applyPreset('vivid')}
              >
                <span>🌟 Vivid Boost</span>
              </button>
            </div>
          </div>

          {/* Card: Sliders & Parameter Tuning */}
          <div style={styles.toolCard}>
            <div style={styles.cardHeader}>
              <span style={{ fontSize: 16 }}>🎚️</span>
              <h3 style={styles.cardTitle}>Pengaturan Parameter Pixel</h3>
            </div>

            <div style={styles.slidersList}>
              {/* Brightness Slider */}
              <div style={styles.sliderItem}>
                <div style={styles.sliderHeader}>
                  <label style={styles.sliderLabel}>Kecerahan (Brightness)</label>
                  <span style={styles.sliderVal}>{currentSettings.brightness > 0 ? `+${currentSettings.brightness}` : currentSettings.brightness}</span>
                </div>
                <input
                  type="range"
                  min="-100"
                  max="100"
                  value={currentSettings.brightness}
                  onChange={(e) => updateCurrentFilter({ brightness: parseInt(e.target.value, 10) })}
                  style={styles.rangeInput}
                />
              </div>

              {/* Contrast Slider */}
              <div style={styles.sliderItem}>
                <div style={styles.sliderHeader}>
                  <label style={styles.sliderLabel}>Kontras (Contrast)</label>
                  <span style={styles.sliderVal}>{currentSettings.contrast > 0 ? `+${currentSettings.contrast}` : currentSettings.contrast}</span>
                </div>
                <input
                  type="range"
                  min="-100"
                  max="100"
                  value={currentSettings.contrast}
                  onChange={(e) => updateCurrentFilter({ contrast: parseInt(e.target.value, 10) })}
                  style={styles.rangeInput}
                />
              </div>

              {/* Threshold Slider (only if thresholding is active) */}
              {currentSettings.threshold !== null && (
                <div style={styles.sliderItem}>
                  <div style={styles.sliderHeader}>
                    <label style={styles.sliderLabel}>Nilai Ambang (Threshold)</label>
                    <span style={styles.sliderVal}>{currentSettings.threshold}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="255"
                    value={currentSettings.threshold}
                    onChange={(e) => updateCurrentFilter({ threshold: parseInt(e.target.value, 10) })}
                    style={styles.rangeInput}
                  />
                  <div style={styles.thresholdToggleRow}>
                    <button
                      style={styles.removeThresholdBtn}
                      onClick={() => updateCurrentFilter({ threshold: null })}
                    >
                      Matikan Efek Thresholding ✕
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Card: Multi-photo Batch Tools */}
          <div style={styles.toolCard}>
            <div style={styles.batchActions}>
              <button
                style={styles.secondaryActionBtn}
                onClick={handleResetCurrent}
                title="Kembalikan foto yang sedang aktif ke versi original"
              >
                <span>↺ Reset Foto Ini</span>
              </button>
              <button
                style={styles.secondaryActionBtn}
                onClick={handleResetAll}
                title="Kembalikan seluruh 4 foto ke versi original"
              >
                <span>🔄 Reset Semua</span>
              </button>
              <button
                style={styles.copyActionBtn}
                onClick={handleApplyToAll}
                title="Salin efek foto ini ke seluruh 4 foto"
              >
                <span>📋 Terapkan ke Semua Foto</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Global Action Buttons */}
      <div style={styles.bottomBar}>
        <button style={styles.backBtn} onClick={onBack}>
          <span>← Kembali ke Tinjauan</span>
        </button>

        <button
          style={styles.continueBtn}
          onClick={() => onContinueToStrip(processedPhotos)}
        >
          <span>Lanjut ke Desain Photo Strip</span>
          <span>🎞️ →</span>
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: {
    width: '100%',
    maxWidth: 1040,
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    gap: 22,
    animation: 'fadeIn 0.3s ease',
  },
  header: {
    textAlign: 'center',
  },
  badgeRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 8,
  },
  badge: {
    fontSize: 12,
    fontWeight: 700,
    color: '#7C3AED',
    backgroundColor: '#F3E8FF',
    padding: '4px 14px',
    borderRadius: 20,
  },
  subBadge: {
    fontSize: 12,
    fontWeight: 600,
    color: '#059669',
    backgroundColor: '#D1FAE5',
    padding: '4px 12px',
    borderRadius: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 800,
    color: '#111827',
    margin: '0 0 6px',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    margin: 0,
    maxWidth: 580,
    marginLeft: 'auto',
    marginRight: 'auto',
    lineHeight: 1.5,
  },
  workspace: {
    display: 'grid',
    gridTemplateColumns: '1.25fr 1fr',
    gap: 24,
    alignItems: 'start',
  },
  previewColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  mainCanvasWrap: {
    position: 'relative',
    width: '100%',
    aspectRatio: '4 / 3',
    backgroundColor: '#0F172A',
    borderRadius: 20,
    overflow: 'hidden',
    boxShadow: '0 12px 30px rgba(124, 58, 237, 0.12)',
    border: '2px solid #EDE9FE',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainCanvasImage: {
    width: '100%',
    height: '100%',
    objectFit: 'contain',
  },
  photoTag: {
    position: 'absolute',
    top: 14,
    left: 14,
    backgroundColor: 'rgba(124, 58, 237, 0.85)',
    color: '#FFFFFF',
    padding: '4px 14px',
    borderRadius: 20,
    fontSize: 12,
    fontWeight: 700,
    backdropFilter: 'blur(4px)',
  },
  thumbnailsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: 12,
  },
  thumbCard: {
    position: 'relative',
    aspectRatio: '4 / 3',
    borderRadius: 12,
    overflow: 'hidden',
    border: '2px solid #EDE9FE',
    backgroundColor: '#FFFFFF',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  thumbCardActive: {
    borderColor: '#7C3AED',
    boxShadow: '0 0 0 3px rgba(124, 58, 237, 0.25)',
    transform: 'scale(1.03)',
  },
  thumbImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  thumbLabel: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 700,
    padding: '1px 6px',
    borderRadius: 8,
  },
  helperBanner: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    border: '1px solid #EDE9FE',
    borderRadius: 12,
    padding: '10px 14px',
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 1.4,
  },
  controlsColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  toolCard: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #EDE9FE',
    borderRadius: 18,
    padding: '20px',
    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.02)',
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: 700,
    color: '#111827',
    margin: 0,
  },
  presetsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: 10,
  },
  presetBtn: {
    backgroundColor: '#F9FAFB',
    border: '1px solid #E5E7EB',
    borderRadius: 10,
    padding: '10px 12px',
    fontSize: 13,
    fontWeight: 600,
    color: '#374151',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    transition: 'all 0.15s ease',
  },
  presetBtnActive: {
    backgroundColor: '#F5F3FF',
    borderColor: '#7C3AED',
    color: '#7C3AED',
    fontWeight: 700,
  },
  slidersList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  sliderItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  sliderHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sliderLabel: {
    fontSize: 13,
    fontWeight: 600,
    color: '#374151',
  },
  sliderVal: {
    fontSize: 12,
    fontWeight: 700,
    color: '#7C3AED',
    backgroundColor: '#F3E8FF',
    padding: '2px 8px',
    borderRadius: 8,
  },
  rangeInput: {
    width: '100%',
    accentColor: '#7C3AED',
    cursor: 'pointer',
  },
  thresholdToggleRow: {
    display: 'flex',
    justifyContent: 'flex-end',
    marginTop: 4,
  },
  removeThresholdBtn: {
    background: 'none',
    border: 'none',
    color: '#EF4444',
    fontSize: 11,
    fontWeight: 600,
    cursor: 'pointer',
    padding: 0,
  },
  batchActions: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 10,
  },
  secondaryActionBtn: {
    backgroundColor: '#F9FAFB',
    border: '1px solid #E5E7EB',
    borderRadius: 10,
    padding: '9px 12px',
    fontSize: 12,
    fontWeight: 600,
    color: '#4B5563',
    cursor: 'pointer',
    textAlign: 'center',
  },
  copyActionBtn: {
    gridColumn: '1 / -1',
    backgroundColor: '#F5F3FF',
    border: '1px solid #DDD6FE',
    borderRadius: 10,
    padding: '10px 14px',
    fontSize: 13,
    fontWeight: 700,
    color: '#7C3AED',
    cursor: 'pointer',
    textAlign: 'center',
  },
  bottomBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTop: '1px solid #EDE9FE',
    flexWrap: 'wrap',
    gap: 12,
  },
  backBtn: {
    backgroundColor: '#FFFFFF',
    border: '1.5px solid #E5E7EB',
    color: '#4B5563',
    padding: '12px 20px',
    borderRadius: 12,
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
  },
  continueBtn: {
    background: 'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)',
    color: '#FFFFFF',
    border: 'none',
    padding: '13px 28px',
    borderRadius: 12,
    fontSize: 15,
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 4px 18px rgba(124, 58, 237, 0.35)',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
};

