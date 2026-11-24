import { useState, useEffect, useRef, useCallback } from 'react';
import {
  STRIP_TEMPLATES,
  FRAME_CATEGORIES,
  getTemplateById,
  renderStripToCanvas,
} from '../../utils/stripTemplates';
import Icon from '../Icon';

const BG_PRESETS = [
  { name: 'Putih Bersih', value: '#FFFFFF' },
  { name: 'Cream Estetik', value: '#FAF5EE' },
  { name: 'Hitam Elegan', value: '#18181B' },
  { name: 'Pastel Ungu', value: '#EDE9FE' },
  { name: 'Soft Pink', value: '#FCE7F3' },
  { name: 'Mint Segar', value: '#D1FAE5' },
];

const DECORATIONS = [
  { id: 'none', label: 'Polos', icon: null },
  { id: 'sparkles', label: 'Bintang & Kilau', icon: 'sparkle' },
  { id: 'hearts', label: 'Hati & Cinta', icon: 'heart' },
];

function FrameThumbSvg({ frameId }) {
  const common = {
    viewBox: '0 0 64 56',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
    className: 'sb-composer-frame-svg',
    'aria-hidden': 'true',
  };

  switch (frameId) {
    case 'classic_vertical':
      return (
        <svg {...common}>
          <rect x="20" y="3" width="24" height="50" rx="2" fill="#FDFBF7" stroke="#D8D0C2" strokeWidth="1.2" />
          <rect x="23" y="9" width="18" height="8" rx="1" fill="#3A3530" />
          <rect x="23" y="19" width="18" height="8" rx="1" fill="#5F574F" />
          <rect x="23" y="29" width="18" height="8" rx="1" fill="#3A3530" />
          <rect x="23" y="39" width="18" height="8" rx="1" fill="#5F574F" />
        </svg>
      );
    case 'vintage_film':
      return (
        <svg {...common}>
          <rect x="19" y="3" width="26" height="50" rx="2" fill="#171513" stroke="#332F2A" strokeWidth="1.2" />
          <rect x="21" y="7" width="2" height="3" rx="0.5" fill="#524C44" />
          <rect x="21" y="15" width="2" height="3" rx="0.5" fill="#524C44" />
          <rect x="21" y="23" width="2" height="3" rx="0.5" fill="#524C44" />
          <rect x="21" y="31" width="2" height="3" rx="0.5" fill="#524C44" />
          <rect x="41" y="7" width="2" height="3" rx="0.5" fill="#524C44" />
          <rect x="41" y="15" width="2" height="3" rx="0.5" fill="#524C44" />
          <rect x="41" y="23" width="2" height="3" rx="0.5" fill="#524C44" />
          <rect x="41" y="31" width="2" height="3" rx="0.5" fill="#524C44" />
          <rect x="25" y="7" width="14" height="7" rx="0.8" fill="#8C624A" />
          <rect x="25" y="16" width="14" height="7" rx="0.8" fill="#6F5041" />
          <rect x="25" y="25" width="14" height="7" rx="0.8" fill="#8C624A" />
          <rect x="25" y="34" width="14" height="7" rx="0.8" fill="#6F5041" />
          <rect x="24" y="43" width="16" height="7" rx="1" fill="#FDFBF7" />
        </svg>
      );
    case 'modern_grid':
      return (
        <svg {...common}>
          <rect x="11" y="5" width="42" height="46" rx="2.5" fill="#FDFBF7" stroke="#D8D0C2" strokeWidth="1.2" />
          <rect x="15" y="12" width="15" height="13" rx="1.5" fill="#3A3530" />
          <rect x="34" y="12" width="15" height="13" rx="1.5" fill="#665F58" />
          <rect x="15" y="28" width="15" height="13" rx="1.5" fill="#665F58" />
          <rect x="34" y="28" width="15" height="13" rx="1.5" fill="#3A3530" />
          <line x1="22" y1="45" x2="42" y2="45" stroke="#B8AFA3" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'oval_archive':
      return (
        <svg {...common}>
          <rect x="20" y="3" width="24" height="50" rx="2" fill="#FAF5EE" stroke="#D8D0C2" strokeWidth="1.2" />
          <ellipse cx="32" cy="13" rx="8.5" ry="4.2" fill="#4A433C" stroke="#B8AFA3" strokeWidth="0.9" />
          <ellipse cx="32" cy="23" rx="8.5" ry="4.2" fill="#6E6459" stroke="#B8AFA3" strokeWidth="0.9" />
          <ellipse cx="32" cy="33" rx="8.5" ry="4.2" fill="#4A433C" stroke="#B8AFA3" strokeWidth="0.9" />
          <ellipse cx="32" cy="43" rx="8.5" ry="4.2" fill="#6E6459" stroke="#B8AFA3" strokeWidth="0.9" />
        </svg>
      );
    case 'arch_studio':
      return (
        <svg {...common}>
          <rect x="11" y="5" width="42" height="46" rx="2.5" fill="#FAF5EE" stroke="#D8D0C2" strokeWidth="1.2" />
          <path d="M16 25V17a7 7 0 0 1 14 0v8H16Z" fill="#4A433C" stroke="#B8AFA3" strokeWidth="0.8" />
          <path d="M34 25V17a7 7 0 0 1 14 0v8H34Z" fill="#6E6459" stroke="#B8AFA3" strokeWidth="0.8" />
          <path d="M16 44V36a7 7 0 0 1 14 0v8H16Z" fill="#6E6459" stroke="#B8AFA3" strokeWidth="0.8" />
          <path d="M34 44V36a7 7 0 0 1 14 0v8H34Z" fill="#4A433C" stroke="#B8AFA3" strokeWidth="0.8" />
        </svg>
      );
    case 'polaroid_scatter':
      return (
        <svg {...common}>
          <rect x="9" y="4" width="46" height="48" rx="3" fill="#25221E" stroke="#3A3530" strokeWidth="1" />
          <g transform="rotate(-7 22 18)">
            <rect x="13" y="8" width="18" height="20" rx="1" fill="#FDFBF7" stroke="#D8D0C2" strokeWidth="0.8" />
            <rect x="15" y="10" width="14" height="12" fill="#524C44" />
          </g>
          <g transform="rotate(6 42 19)">
            <rect x="33" y="9" width="18" height="20" rx="1" fill="#FDFBF7" stroke="#D8D0C2" strokeWidth="0.8" />
            <rect x="35" y="11" width="14" height="12" fill="#786F66" />
          </g>
          <g transform="rotate(5 22 38)">
            <rect x="13" y="28" width="18" height="20" rx="1" fill="#FDFBF7" stroke="#D8D0C2" strokeWidth="0.8" />
            <rect x="15" y="30" width="14" height="12" fill="#786F66" />
          </g>
          <g transform="rotate(-6 42 37)">
            <rect x="33" y="27" width="18" height="20" rx="1" fill="#FDFBF7" stroke="#D8D0C2" strokeWidth="0.8" />
            <rect x="35" y="29" width="14" height="12" fill="#524C44" />
          </g>
        </svg>
      );
    case 'indie_zine':
      return (
        <svg {...common}>
          <rect x="11" y="5" width="42" height="46" rx="1.5" fill="#FDFBF7" stroke="#141312" strokeWidth="1.4" />
          <rect x="14" y="8" width="36" height="4" fill="#141312" />
          <rect x="16" y="16" width="14" height="12" fill="#E04826" />
          <rect x="15" y="15" width="14" height="12" fill="#3A3530" stroke="#141312" strokeWidth="1" />
          <rect x="35" y="16" width="14" height="12" fill="#E04826" />
          <rect x="34" y="15" width="14" height="12" fill="#5F574F" stroke="#141312" strokeWidth="1" />
          <rect x="16" y="32" width="14" height="12" fill="#E04826" />
          <rect x="15" y="31" width="14" height="12" fill="#5F574F" stroke="#141312" strokeWidth="1" />
          <rect x="35" y="32" width="14" height="12" fill="#E04826" />
          <rect x="34" y="31" width="14" height="12" fill="#3A3530" stroke="#141312" strokeWidth="1" />
        </svg>
      );
    case 'now_playing':
      return (
        <svg {...common}>
          <rect x="19" y="3" width="26" height="50" rx="2.5" fill="#FDFBF7" stroke="#D8D0C2" strokeWidth="1.2" />
          <rect x="22" y="6" width="20" height="7" rx="1" fill="#4A433C" />
          <rect x="22" y="15" width="20" height="7" rx="1" fill="#6E6459" />
          <rect x="22" y="24" width="20" height="7" rx="1" fill="#4A433C" />
          <rect x="22" y="33" width="20" height="7" rx="1" fill="#6E6459" />
          <line x1="23" y1="43.5" x2="41" y2="43.5" stroke="#D8D0C2" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="23" y1="43.5" x2="31" y2="43.5" stroke="#F05A36" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="32" cy="48.5" r="2.2" fill="#141312" />
        </svg>
      );
    case 'pocket_crt':
    default:
      return (
        <svg {...common}>
          <rect x="9" y="6" width="46" height="44" rx="5" fill="#171513" stroke="#443E37" strokeWidth="1.4" />
          <circle cx="15" cy="11" r="1.6" fill="#F05A36" />
          <line x1="19" y1="11" x2="35" y2="11" stroke="#9E968C" strokeWidth="1.3" strokeLinecap="round" />
          <rect x="14" y="15" width="16" height="13" rx="1.5" fill="#332F2A" stroke="#665F58" strokeWidth="0.9" />
          <rect x="34" y="15" width="16" height="13" rx="1.5" fill="#443E37" stroke="#665F58" strokeWidth="0.9" />
          <rect x="14" y="31" width="16" height="13" rx="1.5" fill="#443E37" stroke="#665F58" strokeWidth="0.9" />
          <rect x="34" y="31" width="16" height="13" rx="1.5" fill="#332F2A" stroke="#F59E0B" strokeWidth="0.9" />
        </svg>
      );
  }
}

export default function PhotoStripComposer({
  photos = [],
  onBack,
  onContinueToPreview,
}) {
  const [template, setTemplate] = useState('classic_vertical');
  const [activeCategory, setActiveCategory] = useState('all');
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [caption, setCaption] = useState('SnapBox Studio');
  const [showDate, setShowDate] = useState(true);
  const [dateText, setDateText] = useState(() => {
    return new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  });
  const [decoration, setDecoration] = useState('sparkles');

  const canvasRef = useRef(null);
  const [stripDataUrl, setStripDataUrl] = useState('');
  const [isComposing, setIsComposing] = useState(true);

  const loadedImgsRef = useRef([]);

  const drawStrip = useCallback(() => {
    const canvas = canvasRef.current;
    const imgs = loadedImgsRef.current;
    if (!canvas || imgs.length < 4) return;

    setIsComposing(true);
    const dataUrl = renderStripToCanvas(canvas, imgs, {
      template,
      bgColor,
      caption,
      showDate,
      dateText,
      decoration,
    });
    setStripDataUrl(dataUrl);
    setIsComposing(false);
  }, [template, bgColor, caption, showDate, dateText, decoration]);

  useEffect(() => {
    let isMounted = true;
    const promises = photos.map((src) => {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(img);
        img.src = src;
      });
    });

    Promise.all(promises).then((imgs) => {
      if (isMounted) {
        loadedImgsRef.current = imgs;
        drawStrip();
      }
    });

    return () => {
      isMounted = false;
    };
  }, [photos, drawStrip]);

  const activeTemplateObj = getTemplateById(template);
  const filteredTemplates =
    activeCategory === 'all'
      ? STRIP_TEMPLATES
      : STRIP_TEMPLATES.filter((t) => t.category === activeCategory);

  const isPortraitStrip = activeTemplateObj.height > activeTemplateObj.width * 1.6;

  return (
    <div className="sb-composer-shell">
      {/* Editorial Title Header */}
      <div className="sb-cam-header">
        <h2 className="sb-cam-title">
          Susun <em className="sb-serif-italic">photo strip.</em>
        </h2>
        <p className="sb-cam-desc">
          Pilih 1 dari 9 frame artistik kurasi, atur warna latar, dan tambahkan catatan kenangan.
        </p>
      </div>

      {/* Main Composer Workspace */}
      <div className="sb-workspace-grid">
        {/* Left Column: Live Canvas Preview */}
        <div className="sb-composer-stage-col">
          <div className="sb-preview-area sb-composer-preview-box">
            <canvas
              ref={canvasRef}
              className="sb-composer-canvas"
              style={{
                maxWidth: '100%',
                height: 'auto',
                maxHeight: isPortraitStrip ? 620 : 540,
                objectFit: 'contain',
              }}
            />
            {isComposing && (
              <div className="sb-composer-loading-overlay">
                <div className="sb-spinner" />
                <span>Memperbarui desain...</span>
              </div>
            )}
          </div>
          <div className="sb-composer-spec-note">
            <span className="sb-mono-label">
              {activeTemplateObj.name.toUpperCase()} · {activeTemplateObj.width}×{activeTemplateObj.height} PX
            </span>
          </div>
        </div>

        {/* Right Column: 9-Frame Catalog & Customization Controls */}
        <div className="sb-control-panel sb-composer-panel">
          {/* 1. Curated 9-Frame Catalog + Category Filter */}
          <div className="sb-control-section">
            <div className="sb-dip-lab-head">
              <h3 className="sb-control-section-title">Pilihan frame</h3>
              <span className="sb-mono-label sb-dip-lab-badge">9 FRAME KURASI</span>
            </div>

            <div className="sb-frame-cat-bar" role="tablist" aria-label="Kategori frame">
              {FRAME_CATEGORIES.map((cat) => {
                const count =
                  cat.id === 'all'
                    ? STRIP_TEMPLATES.length
                    : STRIP_TEMPLATES.filter((t) => t.category === cat.id).length;
                const isActive = activeCategory === cat.id;

                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    data-cat={cat.id}
                    className={`sb-frame-cat-pill ${isActive ? 'active' : ''}`}
                    onClick={() => setActiveCategory(cat.id)}
                  >
                    {cat.id === 'all' ? `${cat.label} (${count})` : cat.label}
                  </button>
                );
              })}
            </div>

            <div className="sb-composer-frame-grid">
              {filteredTemplates.map((tmpl) => {
                const isSelected = template === tmpl.id;
                return (
                  <button
                    key={tmpl.id}
                    type="button"
                    data-frame-id={tmpl.id}
                    aria-pressed={isSelected}
                    className={`sb-composer-frame-card ${isSelected ? 'selected' : ''}`}
                    onClick={() => setTemplate(tmpl.id)}
                    title={tmpl.desc}
                  >
                    <div className="sb-composer-frame-thumb">
                      <FrameThumbSvg frameId={tmpl.id} />
                    </div>
                    <span className="sb-composer-frame-name">{tmpl.name}</span>
                  </button>
                );
              })}
            </div>

            <p className="sb-composer-frame-desc">{activeTemplateObj.desc}</p>
          </div>

          {/* 2. Background Color Picker */}
          <div className="sb-control-section">
            <h3 className="sb-control-section-title">Warna latar</h3>
            <div className="sb-swatch-grid">
              {BG_PRESETS.map((swatch) => (
                <button
                  key={swatch.value}
                  type="button"
                  className={`sb-swatch-circle ${bgColor === swatch.value ? 'selected' : ''}`}
                  style={{ backgroundColor: swatch.value }}
                  onClick={() => setBgColor(swatch.value)}
                  title={swatch.name}
                  aria-label={swatch.name}
                />
              ))}
            </div>
          </div>

          {/* 3. Text & Caption Tuning */}
          <div className="sb-control-section">
            <h3 className="sb-control-section-title">Teks dan tanggal</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label htmlFor="sb-strip-caption" style={{ fontSize: 13, fontWeight: 500, color: 'var(--muted)' }}>
                  Judul atau teks strip:
                </label>
                <input
                  id="sb-strip-caption"
                  type="text"
                  maxLength={40}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="SnapBox Studio"
                  className="sb-input"
                  style={{ height: 44, padding: '0 14px' }}
                />
              </div>

              <label className="sb-checkbox-label">
                <input
                  type="checkbox"
                  checked={showDate}
                  onChange={(e) => setShowDate(e.target.checked)}
                  className="sb-checkbox-input"
                />
                <span>Tampilkan tanggal</span>
              </label>

              {showDate && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <label htmlFor="sb-strip-date" style={{ fontSize: 13, fontWeight: 500, color: 'var(--muted)' }}>
                    Format tanggal:
                  </label>
                  <input
                    id="sb-strip-date"
                    type="text"
                    value={dateText}
                    onChange={(e) => setDateText(e.target.value)}
                    placeholder="24 Nov 2026"
                    className="sb-input"
                    style={{ height: 44, padding: '0 14px' }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* 4. Simple Decoration (Always 1 Row 3 Columns) */}
          <div className="sb-control-section">
            <h3 className="sb-control-section-title">Hiasan strip</h3>
            <div className="sb-decor-options-grid">
              {DECORATIONS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  data-decor-id={d.id}
                  className={`sb-filter-chip ${decoration === d.id ? 'active' : ''}`}
                  onClick={() => setDecoration(d.id)}
                >
                  {d.icon && <Icon name={d.icon} size={13} />}
                  <span>{d.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Actions Bar */}
      <div className="sb-actions-bar sb-composer-actions">
        <button type="button" className="sb-btn-secondary" onClick={onBack}>
          Kembali
        </button>

        <button
          type="button"
          className="sb-btn-primary sb-btn-vermilion"
          onClick={() =>
            onContinueToPreview(stripDataUrl, {
              template: activeTemplateObj.backendTemplate,
              frameId: activeTemplateObj.id,
              frameLabel: activeTemplateObj.name,
              bgColor,
              caption,
            })
          }
          disabled={!stripDataUrl}
        >
          <span>Lanjut ke pratinjau</span>
          <Icon name="arrow-right" size={16} />
        </button>
      </div>
    </div>
  );
}
