import { useState, useEffect, useRef, useCallback } from 'react';
import Icon from '../Icon';

const TEMPLATES = [
  { id: 'classic_vertical', name: 'Klasik Vertikal', desc: 'Strip 4 foto memanjang khas photobooth', icon: 'layout' },
  { id: 'modern_grid', name: 'Grid 2x2 Card', desc: 'Kartu kolase modern 2 kolom x 2 baris', icon: 'grid' },
  { id: 'vintage_film', name: 'Vintage Film Strip', desc: 'Strip retro dengan lubang klise film & polaroid footer', icon: 'camera' },
];

const BG_PRESETS = [
  { name: 'Putih Bersih', value: '#FFFFFF', textDark: true },
  { name: 'Hitam Elegan', value: '#18181B', textDark: false },
  { name: 'Pastel Ungu', value: '#EDE9FE', textDark: true },
  { name: 'Soft Pink', value: '#FCE7F3', textDark: true },
  { name: 'Cream Estetik', value: '#FAF5EE', textDark: true },
  { name: 'Mint Segar', value: '#D1FAE5', textDark: true },
];

const DECORATIONS = [
  { id: 'none', label: 'Polos', icon: null },
  { id: 'sparkles', label: 'Bintang & Kilau', icon: 'sparkle' },
  { id: 'hearts', label: 'Hati & Cinta', icon: 'heart' },
];

export default function PhotoStripComposer({
  photos = [],
  onBack,
  onContinueToPreview,
}) {
  const [template, setTemplate] = useState('classic_vertical');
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

  // Preloaded image elements
  const loadedImgsRef = useRef([]);

  // Load photos into HTMLImageElements
  useEffect(() => {
    let isMounted = true;
    const promises = photos.map((src) => {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photos]);

  // Redraw strip whenever parameters change
  const drawStrip = useCallback(() => {
    const canvas = canvasRef.current;
    const imgs = loadedImgsRef.current;
    if (!canvas || imgs.length < 4) return;

    setIsComposing(true);
    const ctx = canvas.getContext('2d');

    const isDarkBg = bgColor === '#18181B';
    const textColor = isDarkBg ? '#F4F4F5' : '#18181B';
    const subtextColor = isDarkBg ? '#A1A1AA' : '#71717A';
    const borderColor = isDarkBg ? '#27272A' : '#E4E4E7';

    // Helper: Draw image keeping 4:3 aspect ratio centered in destination rect
    const drawFittedImage = (img, x, y, destW, destH, radius = 0) => {
      ctx.save();
      if (radius > 0) {
        ctx.beginPath();
        ctx.roundRect(x, y, destW, destH, radius);
        ctx.clip();
      }

      // Calculate source crop to preserve aspect ratio without stretching
      const srcRatio = img.width / img.height;
      const destRatio = destW / destH;
      let sX = 0, sY = 0, sW = img.width, sH = img.height;

      if (srcRatio > destRatio) {
        sW = img.height * destRatio;
        sX = (img.width - sW) / 2;
      } else {
        sH = img.width / destRatio;
        sY = (img.height - sH) / 2;
      }

      ctx.drawImage(img, sX, sY, sW, sH, x, y, destW, destH);
      ctx.restore();

      // Border outline
      if (radius > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(x, y, destW, destH, radius);
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
    };

    // ─── TEMPLATE 1: CLASSIC VERTICAL ──────────────────────────────────────────
    if (template === 'classic_vertical') {
      const W = 640;
      const H = 2050;
      canvas.width = W;
      canvas.height = H;

      // Background
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, W, H);

      // Outer border
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 8;
      ctx.strokeRect(10, 10, W - 20, H - 20);

      // Header Branding
      ctx.fillStyle = textColor;
      ctx.font = 'bold 24px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(caption || 'SnapBox Studio', W / 2, 60);

      if (decoration === 'sparkles') {
        ctx.font = '18px sans-serif';
        ctx.fillText('✨', W / 2 - 130, 58);
        ctx.fillText('✨', W / 2 + 130, 58);
      } else if (decoration === 'hearts') {
        ctx.font = '18px sans-serif';
        ctx.fillText('💖', W / 2 - 130, 58);
        ctx.fillText('💖', W / 2 + 130, 58);
      }

      // 4 Photos Stacked Vertically
      const photoW = 540;
      const photoH = 405; // 4:3 ratio
      const startX = 50;
      let startY = 90;
      const spacing = 36;

      for (let i = 0; i < 4; i++) {
        drawFittedImage(imgs[i], startX, startY, photoW, photoH, 12);
        startY += photoH + spacing;
      }

      // Footer
      if (showDate && dateText) {
        ctx.fillStyle = subtextColor;
        ctx.font = '600 16px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(dateText, W / 2, H - 55);
      }

      ctx.fillStyle = isDarkBg ? '#B8B2B5' : '#6A6266';
      ctx.font = 'bold 15px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('snapbox', W / 2, H - 30);
    }

    // ─── TEMPLATE 2: MODERN GRID (2x2 CARD) ──────────────────────────────────
    else if (template === 'modern_grid') {
      const W = 1100;
      const H = 1380;
      canvas.width = W;
      canvas.height = H;

      // Background
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, W, H);

      // Decorative Frame
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 12;
      ctx.strokeRect(16, 16, W - 32, H - 32);

      // Header
      ctx.fillStyle = textColor;
      ctx.font = 'bold 36px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(caption || 'SnapBox Studio', W / 2, 85);

      if (decoration === 'sparkles') {
        ctx.font = '24px sans-serif';
        ctx.fillText('✨  ✨  ✨', W / 2, 125);
      } else if (decoration === 'hearts') {
        ctx.font = '24px sans-serif';
        ctx.fillText('💖  💖  💖', W / 2, 125);
      }

      // 2x2 Grid Layout
      const marginX = 60;
      const marginY = 155;
      const cellW = 460;
      const cellH = 345;
      const gapX = 60;
      const gapY = 40;

      const positions = [
        { x: marginX, y: marginY },
        { x: marginX + cellW + gapX, y: marginY },
        { x: marginX, y: marginY + cellH + gapY },
        { x: marginX + cellW + gapX, y: marginY + cellH + gapY },
      ];

      for (let i = 0; i < 4; i++) {
        drawFittedImage(imgs[i], positions[i].x, positions[i].y, cellW, cellH, 16);
      }

      // Footer
      const footerY = marginY + (cellH * 2) + gapY + 80;
      if (showDate && dateText) {
        ctx.fillStyle = subtextColor;
        ctx.font = '600 20px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`• ${dateText} •`, W / 2, footerY);
      }

      ctx.fillStyle = isDarkBg ? '#B8B2B5' : '#6A6266';
      ctx.font = 'bold 18px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('snapbox', W / 2, footerY + 32);
    }

    // ─── TEMPLATE 3: VINTAGE FILM STRIP ───────────────────────────────────────
    else if (template === 'vintage_film') {
      const W = 680;
      const H = 2120;
      canvas.width = W;
      canvas.height = H;

      // Vintage Strip Body
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, W, H);

      // Film Sprocket Margins on Left and Right
      const marginFilmW = 44;
      const holeW = 18;
      const holeH = 14;
      const holeGap = 32;

      ctx.fillStyle = isDarkBg ? '#27272A' : '#E4E4E7';
      for (let y = 30; y < H - 40; y += holeH + holeGap) {
        // Left Sprocket Hole
        ctx.beginPath();
        ctx.roundRect((marginFilmW - holeW) / 2, y, holeW, holeH, 4);
        ctx.fill();

        // Right Sprocket Hole
        ctx.beginPath();
        ctx.roundRect(W - marginFilmW + (marginFilmW - holeW) / 2, y, holeW, holeH, 4);
        ctx.fill();
      }

      // Header Film Notch
      ctx.fillStyle = textColor;
      ctx.font = 'bold 22px "Courier New", Courier, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(caption || 'snapbox', W / 2, 55);

      // Header Decorations (safely inside sprocket margins: x >= 50 and x <= W - 50)
      if (decoration === 'sparkles' || decoration === 'hearts') {
        const decorSymbol = decoration === 'sparkles' ? '✨' : '💖';
        ctx.fillStyle = decoration === 'sparkles'
          ? (isDarkBg ? '#FDE047' : '#D97706')
          : (isDarkBg ? '#FB7185' : '#E11D48');
        ctx.font = '18px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(decorSymbol, 92, 54);
        ctx.fillText(decorSymbol, W - 92, 54);
      }

      // 4 Photos
      const photoW = 540;
      const photoH = 405;
      const startX = 70;
      let startY = 80;
      const spacing = 36;

      for (let i = 0; i < 4; i++) {
        // Dark retro film frame behind photo
        ctx.fillStyle = isDarkBg ? '#09090B' : '#F4F4F5';
        ctx.fillRect(startX - 8, startY - 8, photoW + 16, photoH + 16);

        drawFittedImage(imgs[i], startX, startY, photoW, photoH, 4);
        startY += photoH + spacing;
      }

      // Polaroid Bottom Note
      const polaroidY = startY + 20;
      ctx.fillStyle = isDarkBg ? '#18181B' : '#FFFFFF';
      ctx.fillRect(startX - 8, polaroidY, photoW + 16, 120);
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 2;
      ctx.strokeRect(startX - 8, polaroidY, photoW + 16, 120);

      ctx.fillStyle = textColor;
      ctx.font = 'italic bold 22px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(caption, W / 2, polaroidY + 50);

      // Polaroid Footer Decorations (safely inside polaroid frame & sprocket margins)
      if (decoration === 'sparkles' || decoration === 'hearts') {
        const decorSymbol = decoration === 'sparkles' ? '✨' : '💖';
        ctx.fillStyle = decoration === 'sparkles'
          ? (isDarkBg ? '#FDE047' : '#D97706')
          : (isDarkBg ? '#FB7185' : '#E11D48');
        ctx.font = '18px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(decorSymbol, 96, polaroidY + 50);
        ctx.fillText(decorSymbol, W - 96, polaroidY + 50);
      }

      if (showDate && dateText) {
        ctx.fillStyle = subtextColor;
        ctx.font = '15px "Courier New", monospace';
        ctx.fillText(dateText, W / 2, polaroidY + 84);
      }
    }

    // Save dataURL of generated strip
    const dataUrl = canvas.toDataURL('image/png');
    setStripDataUrl(dataUrl);
    setIsComposing(false);
  }, [template, bgColor, caption, showDate, dateText, decoration]);

  // Trigger draw on parameter change
  useEffect(() => {
    drawStrip();
  }, [drawStrip]);

  return (
    <div style={{ width: '100%', maxWidth: 1040, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Title Header */}
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ fontSize: 26, fontWeight: 600, color: 'var(--ink)', margin: '0 0 6px', letterSpacing: '-0.02em' }}>
          Susun photo strip
        </h2>
        <p style={{ fontSize: 14, color: 'var(--muted)', margin: 0, lineHeight: 1.5 }}>
          Pilih template tata letak, warna latar, dan tambahkan teks kenangan.
        </p>
      </div>

      {/* Main Composer Workspace */}
      <div className="sb-workspace-grid">
        {/* Left Column: Live Canvas Preview */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="sb-preview-area" style={{ position: 'relative', width: '100%', padding: 20 }}>
            {/* Real Canvas element */}
            <canvas
              ref={canvasRef}
              style={{
                maxWidth: '100%',
                height: 'auto',
                maxHeight: template === 'modern_grid' ? 540 : 620,
                objectFit: 'contain',
                borderRadius: 'var(--r-img)',
                border: '1px solid var(--line)',
              }}
            />
            {isComposing && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundColor: 'rgba(10, 9, 10, 0.75)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 12,
                  color: 'var(--ink)',
                  fontSize: 13,
                  fontWeight: 500,
                  borderRadius: 'var(--r-card)',
                }}
              >
                <div className="sb-spinner" />
                <span>Memperbarui desain...</span>
              </div>
            )}
          </div>
          <p style={{ fontSize: 12, color: 'var(--muted)', textAlign: 'center', margin: 0 }}>
            Pratinjau diperbarui secara langsung saat Anda mengubah pengaturan.
          </p>
        </div>

        {/* Right Column: Customization Controls */}
        <div className="sb-control-panel">
          {/* 1. Template Selector */}
          <div className="sb-control-section">
            <h3 className="sb-control-section-title">Pilihan template</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {TEMPLATES.map((tmpl) => (
                <div
                  key={tmpl.id}
                  className={`sb-template-option ${template === tmpl.id ? 'selected' : ''}`}
                  onClick={() => setTemplate(tmpl.id)}
                >
                  <Icon name={tmpl.icon} size={20} style={{ color: template === tmpl.id ? 'var(--accent)' : 'var(--muted)' }} />
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)' }}>{tmpl.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{tmpl.desc}</div>
                  </div>
                </div>
              ))}
            </div>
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
                <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--muted)' }}>
                  Judul atau teks strip:
                </label>
                <input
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
                  <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--muted)' }}>
                    Format tanggal:
                  </label>
                  <input
                    type="text"
                    value={dateText}
                    onChange={(e) => setDateText(e.target.value)}
                    placeholder="9 Nov 2026"
                    className="sb-input"
                    style={{ height: 44, padding: '0 14px' }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* 4. Simple Decoration */}
          <div className="sb-control-section">
            <h3 className="sb-control-section-title">Hiasan strip</h3>
            <div className="sb-chip-grid">
              {DECORATIONS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  className={`sb-filter-chip ${decoration === d.id ? 'active' : ''}`}
                  onClick={() => setDecoration(d.id)}
                  style={{ gap: 6 }}
                >
                  {d.icon && <Icon name={d.icon} size={14} />}
                  <span>{d.label}</span>
                </button>
              ))}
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
          onClick={() => onContinueToPreview(stripDataUrl, { template, bgColor, caption })}
          disabled={!stripDataUrl}
        >
          <span>Lanjut ke pratinjau</span>
          <Icon name="arrow-right" size={16} />
        </button>
      </div>
    </div>
  );
}
