import { useState, useEffect, useRef, useCallback } from 'react';
import { processImageToDataUrl } from '../../utils/dipAlgorithms';
import Icon from '../Icon';

const DEFAULT_FILTER = {
  brightness: 0,
  contrast: 0,
  grayscale: false,
  threshold: null,
  histogramEq: false,
  sobel: false,
};

const PREVIEW_MAX_WIDTH = 480;
const SLIDER_DEBOUNCE_MS = 45;

function createPreviewImage(fullImg) {
  const naturalW = fullImg.naturalWidth || fullImg.width;
  const naturalH = fullImg.naturalHeight || fullImg.height;
  if (!naturalW || naturalW <= PREVIEW_MAX_WIDTH) {
    return Promise.resolve(fullImg);
  }

  const targetW = PREVIEW_MAX_WIDTH;
  const targetH = Math.max(1, Math.round((naturalH * targetW) / naturalW));
  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(fullImg, 0, 0, targetW, targetH);

  return new Promise((resolve) => {
    const previewImg = new Image();
    previewImg.onload = () => resolve(previewImg);
    previewImg.onerror = () => resolve(fullImg);
    previewImg.src = canvas.toDataURL('image/jpeg', 0.92);
  });
}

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

  // Processed image data URLs for preview display
  const [processedPhotos, setProcessedPhotos] = useState(() => [...originalPhotos]);

  // Full-resolution image cache (used for lossless export on continue)
  const imgCacheRef = useRef([]);
  // Downscaled preview image cache (max width 480px for responsive real-time slider updates)
  const previewImgCacheRef = useRef([]);
  // Latest filter state mirror to prevent stale closures in debounced callbacks and export
  const filtersRef = useRef(filters);
  // Active debounce timer for real-time slider updates
  const previewTimerRef = useRef(null);

  const cancelPendingPreview = useCallback(() => {
    if (previewTimerRef.current !== null) {
      clearTimeout(previewTimerRef.current);
      previewTimerRef.current = null;
    }
  }, []);

  // Reprocess a single photo preview using downscaled cache
  const reprocessSinglePreview = useCallback((index, currentFilters) => {
    const img = previewImgCacheRef.current[index] || imgCacheRef.current[index];
    if (!img) return;

    const dataUrl = processImageToDataUrl(img, currentFilters[index] || DEFAULT_FILTER);
    setProcessedPhotos((prev) => {
      const next = [...prev];
      next[index] = dataUrl;
      return next;
    });
  }, []);

  // Reprocess all 4 photo previews using downscaled cache
  const reprocessAllPreview = useCallback((images, currentFilters) => {
    const updated = images.map((img, idx) =>
      processImageToDataUrl(img, currentFilters[idx] || DEFAULT_FILTER)
    );
    setProcessedPhotos(updated);
  }, []);

  // Preload original photos into full-res and downscaled preview Image caches
  useEffect(() => {
    let isMounted = true;
    const promises = originalPhotos.map((src) => {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.src = src;
      });
    });

    Promise.all(promises)
      .then(async (loadedImages) => {
        if (!isMounted) return;
        imgCacheRef.current = loadedImages;
        const previewImages = await Promise.all(loadedImages.map(createPreviewImage));
        if (!isMounted) return;
        previewImgCacheRef.current = previewImages;
        // Initial render of preview photos
        reprocessAllPreview(previewImages, filtersRef.current);
      });

    return () => {
      isMounted = false;
      cancelPendingPreview();
    };
  }, [originalPhotos, reprocessAllPreview, cancelPendingPreview]);

  // Update filter for currently selected photo
  const updateCurrentFilter = (patch, { debounce = false } = {}) => {
    const next = [...filtersRef.current];
    next[selectedIndex] = { ...(next[selectedIndex] || DEFAULT_FILTER), ...patch };
    filtersRef.current = next;
    setFilters(next);

    cancelPendingPreview();

    if (debounce) {
      const targetIndex = selectedIndex;
      previewTimerRef.current = setTimeout(() => {
        previewTimerRef.current = null;
        reprocessSinglePreview(targetIndex, filtersRef.current);
      }, SLIDER_DEBOUNCE_MS);
    } else {
      reprocessSinglePreview(selectedIndex, next);
    }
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
    cancelPendingPreview();
    const resetFilters = originalPhotos.map(() => ({ ...DEFAULT_FILTER }));
    filtersRef.current = resetFilters;
    setFilters(resetFilters);
    const previewImages = previewImgCacheRef.current.length > 0
      ? previewImgCacheRef.current
      : imgCacheRef.current;
    if (previewImages.length > 0) {
      reprocessAllPreview(previewImages, resetFilters);
    }
  };

  // Apply current photo's settings to all 4 photos
  const handleApplyToAll = () => {
    cancelPendingPreview();
    const currentSettings = filtersRef.current[selectedIndex] || DEFAULT_FILTER;
    const newFilters = originalPhotos.map(() => ({ ...currentSettings }));
    filtersRef.current = newFilters;
    setFilters(newFilters);
    const previewImages = previewImgCacheRef.current.length > 0
      ? previewImgCacheRef.current
      : imgCacheRef.current;
    if (previewImages.length > 0) {
      reprocessAllPreview(previewImages, newFilters);
    }
  };

  // Export all 4 photos at full original resolution before entering PhotoStripComposer
  const handleContinueToStrip = () => {
    cancelPendingPreview();
    if (imgCacheRef.current.length > 0) {
      const fullResPhotos = imgCacheRef.current.map((img, idx) =>
        processImageToDataUrl(img, filtersRef.current[idx] || DEFAULT_FILTER)
      );
      onContinueToStrip(fullResPhotos);
    } else {
      onContinueToStrip(processedPhotos);
    }
  };

  const currentSettings = filters[selectedIndex] || DEFAULT_FILTER;
  const currentProcessedPhoto = processedPhotos[selectedIndex] || originalPhotos[selectedIndex];

  const isNormalActive =
    !currentSettings.grayscale &&
    currentSettings.threshold === null &&
    !currentSettings.histogramEq &&
    !currentSettings.sobel &&
    currentSettings.brightness === 0 &&
    currentSettings.contrast === 0;

  const isGrayscaleActive =
    currentSettings.grayscale &&
    currentSettings.threshold === null &&
    !currentSettings.sobel;

  const isThresholdActive = currentSettings.threshold !== null;
  const isHistogramEqActive = currentSettings.histogramEq;
  const isSobelActive = currentSettings.sobel;
  const isVividActive = currentSettings.brightness === 15 && currentSettings.contrast === 25;

  return (
    <div style={{ width: '100%', maxWidth: 1040, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Title Header */}
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ fontSize: 26, fontWeight: 600, color: 'var(--ink)', margin: '0 0 6px', letterSpacing: '-0.02em' }}>
          Edit foto
        </h2>
        <p style={{ fontSize: 14, color: 'var(--muted)', margin: 0, lineHeight: 1.5 }}>
          Terapkan filter dan sesuaikan pencahayaan pada setiap foto.
        </p>
      </div>

      {/* Main Studio Workspace */}
      <div className="sb-workspace-grid">
        {/* Left Column: Photo Preview & Selector Tabs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Main Selected Photo Canvas Preview */}
          <div className="sb-preview-area" style={{ position: 'relative', width: '100%', padding: 16, overflow: 'hidden' }}>
            <img
              src={currentProcessedPhoto}
              alt={`Foto Terpilih ${selectedIndex + 1}`}
              style={{
                width: '100%',
                maxHeight: 440,
                objectFit: 'contain',
                borderRadius: 'var(--r-img)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: 14,
                left: 14,
                backgroundColor: 'rgba(18, 17, 19, 0.75)',
                color: '#FFFFFF',
                padding: '4px 12px',
                borderRadius: 'var(--r-pill)',
                fontSize: 12,
                fontWeight: 500,
                border: '1px solid rgba(255, 255, 255, 0.15)',
                backdropFilter: 'blur(4px)',
              }}
            >
              Foto #{selectedIndex + 1}
            </div>
          </div>

          {/* 4 Photo Selection Thumbnails */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
            {processedPhotos.map((photo, idx) => (
              <div
                key={idx}
                onClick={() => setSelectedIndex(idx)}
                style={{
                  position: 'relative',
                  aspectRatio: '4 / 3',
                  borderRadius: 'var(--r-input)',
                  overflow: 'hidden',
                  border: selectedIndex === idx ? '2px solid var(--accent)' : '1px solid var(--line)',
                  backgroundColor: 'var(--surface)',
                  cursor: 'pointer',
                  transition: 'border-color var(--transition)',
                }}
              >
                <img
                  src={photo}
                  alt={`Thumb ${idx + 1}`}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <span
                  style={{
                    position: 'absolute',
                    bottom: 4,
                    right: 4,
                    backgroundColor: 'rgba(18, 17, 19, 0.75)',
                    color: '#FFFFFF',
                    fontSize: 11,
                    fontWeight: 500,
                    padding: '1px 6px',
                    borderRadius: 4,
                  }}
                >
                  #{idx + 1}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: DIP Filter Controls */}
        <div className="sb-control-panel">
          {/* Section 1: Presets */}
          <div className="sb-control-section">
            <h3 className="sb-control-section-title">Preset filter</h3>
            <div className="sb-preset-grid">
              <button
                type="button"
                className={`sb-filter-chip ${isNormalActive ? 'active' : ''}`}
                onClick={() => applyPreset('normal')}
              >
                Normal
              </button>
              <button
                type="button"
                className={`sb-filter-chip ${isGrayscaleActive ? 'active' : ''}`}
                onClick={() => applyPreset('grayscale')}
              >
                Grayscale
              </button>
              <button
                type="button"
                className={`sb-filter-chip ${isThresholdActive ? 'active' : ''}`}
                onClick={() => applyPreset('threshold')}
              >
                Thresholding
              </button>
              <button
                type="button"
                className={`sb-filter-chip ${isHistogramEqActive ? 'active' : ''}`}
                onClick={() => applyPreset('histogramEq')}
              >
                Histogram EQ
              </button>
              <button
                type="button"
                className={`sb-filter-chip ${isSobelActive ? 'active' : ''}`}
                onClick={() => applyPreset('sobel')}
              >
                Sobel Edge
              </button>
              <button
                type="button"
                className={`sb-filter-chip ${isVividActive ? 'active' : ''}`}
                onClick={() => applyPreset('vivid')}
              >
                Vivid Boost
              </button>
            </div>
          </div>

          {/* Section 2: Sliders & Parameter Tuning */}
          <div className="sb-control-section">
            <h3 className="sb-control-section-title">Pengaturan piksel</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Brightness Slider */}
              <div className="sb-slider-wrap">
                <div className="sb-slider-header">
                  <label className="sb-slider-label">Kecerahan (Brightness)</label>
                  <span className="sb-slider-val">
                    {currentSettings.brightness > 0 ? `+${currentSettings.brightness}` : currentSettings.brightness}
                  </span>
                </div>
                <input
                  type="range"
                  min="-100"
                  max="100"
                  value={currentSettings.brightness}
                  onChange={(e) =>
                    updateCurrentFilter({ brightness: parseInt(e.target.value, 10) }, { debounce: true })
                  }
                  className="sb-range-input"
                />
              </div>

              {/* Contrast Slider */}
              <div className="sb-slider-wrap">
                <div className="sb-slider-header">
                  <label className="sb-slider-label">Kontras (Contrast)</label>
                  <span className="sb-slider-val">
                    {currentSettings.contrast > 0 ? `+${currentSettings.contrast}` : currentSettings.contrast}
                  </span>
                </div>
                <input
                  type="range"
                  min="-100"
                  max="100"
                  value={currentSettings.contrast}
                  onChange={(e) =>
                    updateCurrentFilter({ contrast: parseInt(e.target.value, 10) }, { debounce: true })
                  }
                  className="sb-range-input"
                />
              </div>

              {/* Threshold Slider (only if thresholding is active) */}
              {currentSettings.threshold !== null && (
                <div className="sb-slider-wrap">
                  <div className="sb-slider-header">
                    <label className="sb-slider-label">Nilai Ambang (Threshold)</label>
                    <span className="sb-slider-val">{currentSettings.threshold}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="255"
                    value={currentSettings.threshold}
                    onChange={(e) =>
                      updateCurrentFilter({ threshold: parseInt(e.target.value, 10) }, { debounce: true })
                    }
                    className="sb-range-input"
                  />
                  <button
                    type="button"
                    onClick={() => updateCurrentFilter({ threshold: null })}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--danger)',
                      fontSize: 12,
                      fontWeight: 500,
                      cursor: 'pointer',
                      padding: 0,
                      marginTop: 4,
                      textAlign: 'left',
                    }}
                  >
                    Matikan efek thresholding
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Section 3: Multi-photo Batch Tools */}
          <div className="sb-control-section">
            <h3 className="sb-control-section-title">Alat batch</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <button
                type="button"
                className="sb-btn-secondary"
                onClick={handleResetCurrent}
                title="Kembalikan foto yang sedang aktif ke versi original"
              >
                Reset foto ini
              </button>
              <button
                type="button"
                className="sb-btn-secondary"
                onClick={handleResetAll}
                title="Kembalikan seluruh 4 foto ke versi original"
              >
                Reset semua
              </button>
              <button
                type="button"
                className="sb-btn-secondary"
                onClick={handleApplyToAll}
                title="Salin efek foto ini ke seluruh 4 foto"
                style={{ gridColumn: '1 / -1' }}
              >
                Terapkan ke semua foto
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Actions Bar */}
      <div className="sb-actions-bar">
        <button type="button" className="sb-btn-secondary" onClick={onBack}>
          Kembali
        </button>

        <button
          type="button"
          className="sb-btn-primary"
          onClick={handleContinueToStrip}
        >
          <span>Lanjut ke susun strip</span>
          <Icon name="arrow-right" size={16} />
        </button>
      </div>
    </div>
  );
}
