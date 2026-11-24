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
  creativeEffect: 'none',
};

const PREVIEW_MAX_WIDTH = 480;
const THUMB_MAX_WIDTH = 144;
const SLIDER_DEBOUNCE_MS = 45;

const DIP_PRESETS = [
  // Group 1 — Dasar DIP (6 wajib)
  { id: 'normal', label: 'Normal', group: 'basic', settings: { ...DEFAULT_FILTER } },
  { id: 'grayscale', label: 'Grayscale', group: 'basic', settings: { ...DEFAULT_FILTER, grayscale: true } },
  { id: 'threshold', label: 'Thresholding', group: 'basic', settings: { ...DEFAULT_FILTER, threshold: 128 } },
  { id: 'histogramEq', label: 'Histogram EQ', group: 'basic', settings: { ...DEFAULT_FILTER, histogramEq: true } },
  { id: 'sobel', label: 'Sobel Edge', group: 'basic', settings: { ...DEFAULT_FILTER, sobel: true } },
  { id: 'vivid', label: 'Vivid Boost', group: 'basic', settings: { ...DEFAULT_FILTER, brightness: 15, contrast: 25 } },
  // Group 2 — Kreatif DIP (6 baru)
  { id: 'sepia', label: 'Sepia Film', group: 'creative', settings: { ...DEFAULT_FILTER, creativeEffect: 'sepia' } },
  { id: 'duotone', label: 'Duotone', group: 'creative', settings: { ...DEFAULT_FILTER, creativeEffect: 'duotone' } },
  { id: 'halftone', label: 'Halftone', group: 'creative', settings: { ...DEFAULT_FILTER, creativeEffect: 'halftone' } },
  { id: 'pixelate', label: 'Pixelate', group: 'creative', settings: { ...DEFAULT_FILTER, creativeEffect: 'pixelate' } },
  { id: 'ink_sketch', label: 'Ink Sketch', group: 'creative', settings: { ...DEFAULT_FILTER, creativeEffect: 'ink_sketch' } },
  { id: 'film_grain', label: 'Film Grain', group: 'creative', settings: { ...DEFAULT_FILTER, creativeEffect: 'film_grain' } },
];

const BASIC_PRESETS = DIP_PRESETS.filter((p) => p.group === 'basic');
const CREATIVE_PRESETS = DIP_PRESETS.filter((p) => p.group === 'creative');
const CREATIVE_PRESET_IDS = new Set(CREATIVE_PRESETS.map((p) => p.id));

function isPresetActive(presetId, s) {
  const effect = s.creativeEffect || 'none';
  if (CREATIVE_PRESET_IDS.has(presetId)) {
    return effect === presetId;
  }
  if (presetId === 'sobel') {
    return Boolean(s.sobel);
  }
  if (presetId === 'threshold') {
    return s.threshold !== null && s.threshold !== undefined;
  }
  if (presetId === 'histogramEq') {
    return Boolean(s.histogramEq) && effect === 'none' && !s.grayscale && s.threshold === null && !s.sobel;
  }
  if (presetId === 'grayscale') {
    return Boolean(s.grayscale) && s.threshold === null && !s.sobel && effect === 'none';
  }
  if (presetId === 'vivid') {
    return (
      !s.grayscale &&
      s.threshold === null &&
      !s.histogramEq &&
      !s.sobel &&
      effect === 'none' &&
      s.brightness === 15 &&
      s.contrast === 25
    );
  }
  return (
    !s.grayscale &&
    s.threshold === null &&
    !s.histogramEq &&
    !s.sobel &&
    effect === 'none' &&
    s.brightness === 0 &&
    s.contrast === 0
  );
}

function createScaledImage(fullImg, maxWidth, quality = 0.92) {
  const naturalW = fullImg.naturalWidth || fullImg.width;
  const naturalH = fullImg.naturalHeight || fullImg.height;
  if (!naturalW || naturalW <= maxWidth) {
    return Promise.resolve(fullImg);
  }

  const targetW = maxWidth;
  const targetH = Math.max(1, Math.round((naturalH * targetW) / naturalW));
  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(fullImg, 0, 0, targetW, targetH);

  return new Promise((resolve) => {
    const scaledImg = new Image();
    scaledImg.onload = () => resolve(scaledImg);
    scaledImg.onerror = () => resolve(fullImg);
    scaledImg.src = canvas.toDataURL('image/jpeg', quality);
  });
}

function formatSigned(val) {
  return val > 0 ? `+${val}` : `${val}`;
}

export default function PhotoEditor({
  originalPhotos = [],
  onBack,
  onContinueToStrip,
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isComparingOriginal, setIsComparingOriginal] = useState(false);

  // Settings for each of the 4 photos
  const [filters, setFilters] = useState(() =>
    originalPhotos.map(() => ({ ...DEFAULT_FILTER }))
  );

  // Processed image data URLs for preview display
  const [processedPhotos, setProcessedPhotos] = useState(() => [...originalPhotos]);
  // Live 12 preset thumbnails (<= 144px) for the currently selected photo
  const [activePresetThumbs, setActivePresetThumbs] = useState({});

  // Full-resolution image cache (used exclusively for lossless 1280x720 export on continue)
  const imgCacheRef = useRef([]);
  // Downscaled preview image cache (max width 480px for responsive real-time slider updates)
  const previewImgCacheRef = useRef([]);
  // Downscaled thumbnail image cache (max width 144px for instant 12-preset thumbnail strip)
  const thumbImgCacheRef = useRef([]);
  // Per-photo cached 12 preset thumbnail dataURLs keyed by photo index
  const presetThumbsCacheRef = useRef({});
  // Latest selectedIndex mirror for async preload callback
  const selectedIndexRef = useRef(0);
  // Latest filter state mirror to prevent stale closures in debounced callbacks and export
  const filtersRef = useRef(filters);
  // Active debounce timer for real-time slider updates
  const previewTimerRef = useRef(null);

  selectedIndexRef.current = selectedIndex;

  const cancelPendingPreview = useCallback(() => {
    if (previewTimerRef.current !== null) {
      clearTimeout(previewTimerRef.current);
      previewTimerRef.current = null;
    }
  }, []);

  const getOrBuildThumbsForIndex = useCallback((index) => {
    if (presetThumbsCacheRef.current[index]) {
      return presetThumbsCacheRef.current[index];
    }
    const thumbImg = thumbImgCacheRef.current[index];
    if (!thumbImg) return null;

    const generated = {};
    for (const preset of DIP_PRESETS) {
      generated[preset.id] = processImageToDataUrl(thumbImg, preset.settings);
    }
    presetThumbsCacheRef.current[index] = generated;
    return generated;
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

  // Preload original photos into full-res, 480px preview, and 144px thumbnail Image caches
  useEffect(() => {
    let isMounted = true;
    presetThumbsCacheRef.current = {};

    const promises = originalPhotos.map((src) => {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(img);
        img.src = src;
      });
    });

    Promise.all(promises)
      .then(async (loadedImages) => {
        if (!isMounted) return;
        imgCacheRef.current = loadedImages;

        const [previewImages, thumbImages] = await Promise.all([
          Promise.all(loadedImages.map((img) => createScaledImage(img, PREVIEW_MAX_WIDTH, 0.92))),
          Promise.all(loadedImages.map((img) => createScaledImage(img, THUMB_MAX_WIDTH, 0.88))),
        ]);

        if (!isMounted) return;
        previewImgCacheRef.current = previewImages;
        thumbImgCacheRef.current = thumbImages;

        // Initial render of preview photos and active photo's 12 live thumbnails
        reprocessAllPreview(previewImages, filtersRef.current);
        const initialThumbs = getOrBuildThumbsForIndex(selectedIndexRef.current);
        if (initialThumbs) {
          setActivePresetThumbs(initialThumbs);
        }
      });

    return () => {
      isMounted = false;
      cancelPendingPreview();
    };
  }, [originalPhotos, reprocessAllPreview, getOrBuildThumbsForIndex, cancelPendingPreview]);

  // Switch cached 12 thumbnails when selected pose changes (never recomputes on slider drag)
  useEffect(() => {
    setIsComparingOriginal(false);
    const thumbs = getOrBuildThumbsForIndex(selectedIndex);
    if (thumbs) {
      setActivePresetThumbs(thumbs);
    }
  }, [selectedIndex, getOrBuildThumbsForIndex]);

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

  // Preset Filters Handler
  const applyPreset = (preset) => {
    updateCurrentFilter({ ...preset.settings });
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
    const previewImages =
      previewImgCacheRef.current.length > 0 ? previewImgCacheRef.current : imgCacheRef.current;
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
    const previewImages =
      previewImgCacheRef.current.length > 0 ? previewImgCacheRef.current : imgCacheRef.current;
    if (previewImages.length > 0) {
      reprocessAllPreview(previewImages, newFilters);
    }
  };

  // Export all 4 photos at full original resolution before entering PhotoStripComposer (BUG-10)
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

  const stopCompare = () => setIsComparingOriginal(false);
  const handleCompareKeyDown = (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      setIsComparingOriginal(true);
    }
  };
  const handleCompareKeyUp = (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      setIsComparingOriginal(false);
    }
  };

  const currentSettings = filters[selectedIndex] || DEFAULT_FILTER;
  const currentOriginalPhoto = originalPhotos[selectedIndex];
  const currentProcessedPhoto = processedPhotos[selectedIndex] || currentOriginalPhoto;
  const displayPreviewPhoto = isComparingOriginal ? currentOriginalPhoto : currentProcessedPhoto;
  const activePreset = DIP_PRESETS.find((p) => isPresetActive(p.id, currentSettings));
  const activePresetLabel = activePreset ? activePreset.label.toUpperCase() : 'KUSTOM';

  const renderPresetGrid = (presets) => (
    <div className="sb-dip-thumb-grid">
      {presets.map((preset) => {
        const isActive = isPresetActive(preset.id, currentSettings);
        const thumbSrc = activePresetThumbs[preset.id] || currentOriginalPhoto;

        return (
          <button
            key={preset.id}
            type="button"
            className={`sb-dip-thumb-card ${isActive ? 'active' : ''}`}
            data-preset-id={preset.id}
            aria-pressed={isActive}
            onClick={() => applyPreset(preset)}
          >
            <div className="sb-dip-thumb-media">
              <img
                src={thumbSrc}
                alt={`Preview ${preset.label}`}
                className="sb-dip-thumb-img"
              />
            </div>
            <span className="sb-dip-thumb-label">{preset.label}</span>
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="sb-editor-shell">
      {/* Editorial Title Header */}
      <div className="sb-cam-header">
        <h2 className="sb-cam-title">
          Edit <em className="sb-serif-italic">foto.</em>
        </h2>
        <p className="sb-cam-desc">
          Pilih salah satu dari 12 efek foto studio dan sesuaikan pencahayaan tiap pose.
        </p>
      </div>

      {/* Main DIP Pixel Lab Workspace */}
      <div className="sb-editor-grid">
        {/* Left Column: Photo Preview, Hold-to-Compare & Pose Selector */}
        <div className="sb-editor-stage-col">
          <div className="sb-editor-preview-card">
            <div className="sb-editor-preview-frame">
              <img
                src={displayPreviewPhoto}
                alt={`Foto Terpilih ${selectedIndex + 1}`}
                className="sb-editor-main-img"
              />

              <span className="sb-cam-hud-badge sb-editor-photo-badge">
                FOTO #0{selectedIndex + 1}
              </span>

              {isComparingOriginal && (
                <span className="sb-editor-asli-badge" role="status">
                  ASLI · ORIGINAL
                </span>
              )}
            </div>

            <div className="sb-editor-preview-toolbar">
              <span className="sb-mono-label sb-editor-spec-readout">
                {activePresetLabel} · BRI {formatSigned(currentSettings.brightness)} · CTR{' '}
                {formatSigned(currentSettings.contrast)}
              </span>

              <button
                type="button"
                className={`sb-hold-compare-btn ${isComparingOriginal ? 'is-holding' : ''}`}
                aria-pressed={isComparingOriginal}
                onPointerDown={(e) => {
                  e.preventDefault();
                  setIsComparingOriginal(true);
                }}
                onPointerUp={stopCompare}
                onPointerLeave={stopCompare}
                onPointerCancel={stopCompare}
                onBlur={stopCompare}
                onContextMenu={(e) => e.preventDefault()}
                onKeyDown={handleCompareKeyDown}
                onKeyUp={handleCompareKeyUp}
              >
                <Icon name="eye" size={15} />
                <span>Tahan untuk lihat asli</span>
              </button>
            </div>
          </div>

          {/* 4 Pose Selection Thumbnails */}
          <div className="sb-editor-pose-grid">
            {processedPhotos.map((photo, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className={`sb-editor-pose-slot ${selectedIndex === idx ? 'is-selected' : ''}`}
                aria-pressed={selectedIndex === idx}
              >
                <img
                  src={photo}
                  alt={`Thumb ${idx + 1}`}
                  className="sb-editor-pose-img"
                />
                <span className="sb-editor-pose-num">#{idx + 1}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right Column: DIP Pixel Lab Controls */}
        <div className="sb-control-panel sb-dip-lab-panel">
          {/* Section 1: 12 Live Photo Thumbnail Presets */}
          <div className="sb-control-section">
            <div className="sb-dip-lab-head">
              <h3 className="sb-control-section-title">Preset filter</h3>
              <span className="sb-mono-label sb-dip-lab-badge">12 EFEK FOTO</span>
            </div>

            <div className="sb-dip-group">
              <span className="sb-mono-label sb-dip-group-label">01 · KLASIK &amp; STUDIO</span>
              {renderPresetGrid(BASIC_PRESETS)}
            </div>

            <div className="sb-dip-group">
              <span className="sb-mono-label sb-dip-group-label">02 · KREATIF &amp; FILM</span>
              {renderPresetGrid(CREATIVE_PRESETS)}
            </div>
          </div>

          {/* Section 2: Sliders & Parameter Tuning */}
          <div className="sb-control-section">
            <h3 className="sb-control-section-title">Pengaturan piksel</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Brightness Slider */}
              <div className="sb-slider-wrap">
                <div className="sb-slider-header">
                  <label className="sb-slider-label" htmlFor="sb-brightness-range">
                    Kecerahan (Brightness)
                  </label>
                  <span className="sb-slider-val">
                    {formatSigned(currentSettings.brightness)}
                  </span>
                </div>
                <input
                  id="sb-brightness-range"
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
                  <label className="sb-slider-label" htmlFor="sb-contrast-range">
                    Kontras (Contrast)
                  </label>
                  <span className="sb-slider-val">
                    {formatSigned(currentSettings.contrast)}
                  </span>
                </div>
                <input
                  id="sb-contrast-range"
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
                    <label className="sb-slider-label" htmlFor="sb-threshold-range">
                      Nilai Ambang (Threshold)
                    </label>
                    <span className="sb-slider-val">{currentSettings.threshold}</span>
                  </div>
                  <input
                    id="sb-threshold-range"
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
            <div className="sb-batch-grid">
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
                className="sb-btn-secondary sb-batch-apply-all"
                onClick={handleApplyToAll}
                title="Salin efek foto ini ke seluruh 4 foto"
              >
                Terapkan ke semua foto
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Actions Bar */}
      <div className="sb-actions-bar sb-editor-actions">
        <button type="button" className="sb-btn-secondary" onClick={onBack}>
          Kembali
        </button>

        <button
          type="button"
          className="sb-btn-primary sb-btn-vermilion"
          onClick={handleContinueToStrip}
        >
          <span>Lanjut ke susun strip</span>
          <Icon name="arrow-right" size={16} />
        </button>
      </div>
    </div>
  );
}
