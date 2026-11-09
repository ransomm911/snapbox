import { useState, useEffect, useRef, useCallback } from 'react';

const TEMPLATES = [
  { id: 'classic_vertical', name: 'Klasik Vertikal', desc: 'Strip 4 foto memanjang khas photobooth', icon: '🎞️' },
  { id: 'modern_grid', name: 'Grid 2x2 Card', desc: 'Kartu kolase modern 2 kolom x 2 baris', icon: '🎴' },
  { id: 'vintage_film', name: 'Vintage Film Strip', desc: 'Strip retro dengan lubang klise film & polaroid footer', icon: '📸' },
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
  { id: 'none', label: 'Polos (Minimalis)', icon: '⚪' },
  { id: 'sparkles', label: 'Bintang & Kilau (✨)', icon: '✨' },
  { id: 'hearts', label: 'Hati & Cinta (💖)', icon: '💖' },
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

      ctx.fillStyle = isDarkBg ? '#EC4899' : '#7C3AED';
      ctx.font = 'bold 15px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SNAPBOX DIGITAL PHOTOBOOTH', W / 2, H - 30);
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

      ctx.fillStyle = isDarkBg ? '#EC4899' : '#7C3AED';
      ctx.font = 'bold 18px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SNAPBOX MEMORIES COLLECTION', W / 2, footerY + 32);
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
      ctx.fillText(`🎞️ ${caption || 'SNAPBOX FILM'} 🎞️`, W / 2, 55);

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
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.badgeRow}>
          <span style={styles.badge}>🎞️ Tahap 3: Photo Strip Composer</span>
          <span style={styles.subBadge}>High-Resolution Canvas</span>
        </div>
        <h2 style={styles.title}>Desain Photo Strip Anda</h2>
        <p style={styles.subtitle}>
          Pilih template tata letak photobooth, atur warna latar, dan tambahkan teks kenangan Anda.
        </p>
      </div>

      {/* Main Composer Workspace */}
      <div style={styles.workspace}>
        {/* Left Column: Live Canvas Preview */}
        <div style={styles.previewColumn}>
          <div style={styles.canvasContainer}>
            {/* Real Canvas element */}
            <canvas
              ref={canvasRef}
              style={{
                ...styles.canvas,
                maxHeight: template === 'modern_grid' ? 560 : 660,
              }}
            />
            {isComposing && (
              <div style={styles.loadingOverlay}>
                <div style={styles.spinner} />
                <span>Memperbarui Desain...</span>
              </div>
            )}
          </div>
          <div style={styles.canvasNote}>
            <span>🔍 Preview interaktif diperbarui secara langsung saat Anda mengubah pengaturan.</span>
          </div>
        </div>

        {/* Right Column: Customization Controls */}
        <div style={styles.controlsColumn}>
          {/* 1. Template Selector */}
          <div style={styles.controlCard}>
            <div style={styles.cardHeader}>
              <span style={{ fontSize: 16 }}>📐</span>
              <h3 style={styles.cardTitle}>Pilihan Template Tata Letak</h3>
            </div>
            <div style={styles.templateList}>
              {TEMPLATES.map((tmpl) => (
                <div
                  key={tmpl.id}
                  style={{
                    ...styles.templateCard,
                    ...(template === tmpl.id ? styles.templateCardActive : {}),
                  }}
                  onClick={() => setTemplate(tmpl.id)}
                >
                  <span style={{ fontSize: 24 }}>{tmpl.icon}</span>
                  <div>
                    <div style={styles.tmplName}>{tmpl.name}</div>
                    <div style={styles.tmplDesc}>{tmpl.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 2. Background Color Picker */}
          <div style={styles.controlCard}>
            <div style={styles.cardHeader}>
              <span style={{ fontSize: 16 }}>🎨</span>
              <h3 style={styles.cardTitle}>Warna Latar Belakang (Background)</h3>
            </div>
            <div style={styles.swatchesGrid}>
              {BG_PRESETS.map((swatch) => (
                <div
                  key={swatch.value}
                  style={{
                    ...styles.swatchItem,
                    backgroundColor: swatch.value,
                    border: bgColor === swatch.value ? '2.5px solid #7C3AED' : '1px solid #D1D5DB',
                  }}
                  onClick={() => setBgColor(swatch.value)}
                  title={swatch.name}
                >
                  {bgColor === swatch.value && (
                    <span style={{ fontSize: 14, color: swatch.textDark ? '#7C3AED' : '#FFFFFF' }}>
                      ✓
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 3. Text & Caption Tuning */}
          <div style={styles.controlCard}>
            <div style={styles.cardHeader}>
              <span style={{ fontSize: 16 }}>✏️</span>
              <h3 style={styles.cardTitle}>Teks & Tanggal Kenangan</h3>
            </div>
            <div style={styles.inputsList}>
              <div style={styles.fieldGroup}>
                <label style={styles.fieldLabel}>Judul / Caption Strip:</label>
                <input
                  type="text"
                  maxLength={40}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="misal: SnapBox Studio / Best Friends"
                  style={styles.textInput}
                />
              </div>

              <div style={styles.checkboxRow}>
                <label style={styles.checkboxLabel}>
                  <input
                    type="checkbox"
                    checked={showDate}
                    onChange={(e) => setShowDate(e.target.checked)}
                    style={{ accentColor: '#7C3AED', width: 16, height: 16 }}
                  />
                  <span>Tampilkan Tanggal Pengambilan</span>
                </label>
              </div>

              {showDate && (
                <div style={styles.fieldGroup}>
                  <label style={styles.fieldLabel}>Format Tanggal:</label>
                  <input
                    type="text"
                    value={dateText}
                    onChange={(e) => setDateText(e.target.value)}
                    placeholder="9 Nov 2026"
                    style={styles.textInput}
                  />
                </div>
              )}
            </div>
          </div>

          {/* 4. Simple Decoration */}
          <div style={styles.controlCard}>
            <div style={styles.cardHeader}>
              <span style={{ fontSize: 16 }}>✨</span>
              <h3 style={styles.cardTitle}>Hiasan / Dekorasi Strip</h3>
            </div>
            <div style={styles.decoGrid}>
              {DECORATIONS.map((d) => (
                <button
                  key={d.id}
                  style={{
                    ...styles.decoBtn,
                    ...(decoration === d.id ? styles.decoBtnActive : {}),
                  }}
                  onClick={() => setDecoration(d.id)}
                >
                  <span>{d.icon}</span>
                  <span>{d.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Actions */}
      <div style={styles.bottomBar}>
        <button style={styles.backBtn} onClick={onBack}>
          <span>← Kembali ke Editor Foto</span>
        </button>

        <button
          style={styles.continueBtn}
          onClick={() => onContinueToPreview(stripDataUrl, { template, bgColor, caption })}
          disabled={!stripDataUrl}
        >
          <span>Lihat Preview Final & Unduh</span>
          <span>✨ →</span>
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
    gridTemplateColumns: '1fr 1.15fr',
    gap: 24,
    alignItems: 'start',
  },
  previewColumn: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 12,
  },
  canvasContainer: {
    position: 'relative',
    backgroundColor: '#0F172A',
    border: '2px solid #EDE9FE',
    borderRadius: 20,
    padding: 16,
    boxShadow: '0 12px 30px rgba(124, 58, 237, 0.12)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  canvas: {
    maxWidth: '100%',
    height: 'auto',
    objectFit: 'contain',
    borderRadius: 8,
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.3)',
  },
  loadingOverlay: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    color: '#FFFFFF',
    fontSize: 13,
    borderRadius: 20,
  },
  spinner: {
    width: 24,
    height: 24,
    border: '3px solid rgba(255, 255, 255, 0.3)',
    borderTopColor: '#EC4899',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
  canvasNote: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  controlsColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  controlCard: {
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
  templateList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
  },
  templateCard: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    padding: '12px 16px',
    borderRadius: 12,
    border: '1.5px solid #E5E7EB',
    backgroundColor: '#F9FAFB',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  templateCardActive: {
    borderColor: '#7C3AED',
    backgroundColor: '#F5F3FF',
    boxShadow: '0 2px 10px rgba(124, 58, 237, 0.12)',
  },
  tmplName: {
    fontSize: 14,
    fontWeight: 700,
    color: '#111827',
  },
  tmplDesc: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  swatchesGrid: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    flexWrap: 'wrap',
  },
  swatchItem: {
    width: 44,
    height: 44,
    borderRadius: '50%',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'transform 0.15s ease',
    boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
  },
  inputsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  fieldGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: 600,
    color: '#374151',
  },
  textInput: {
    padding: '10px 14px',
    borderRadius: 8,
    border: '1px solid #D1D5DB',
    fontSize: 13,
    color: '#1F2937',
    outline: 'none',
  },
  checkboxRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontSize: 13,
    color: '#374151',
    fontWeight: 500,
    cursor: 'pointer',
  },
  decoGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: 8,
  },
  decoBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '10px 14px',
    borderRadius: 10,
    border: '1px solid #E5E7EB',
    backgroundColor: '#F9FAFB',
    color: '#374151',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
  },
  decoBtnActive: {
    backgroundColor: '#F5F3FF',
    borderColor: '#7C3AED',
    color: '#7C3AED',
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

