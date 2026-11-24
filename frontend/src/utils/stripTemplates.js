/**
 * SnapBox — Curated Artistic Photo Strip Templates (9 Canvas 2D Renderers)
 * Every template maps its `backendTemplate` strictly to one of the 3 official
 * backend enum values ('classic_vertical' | 'modern_grid' | 'vintage_film').
 */

export const ALLOWED_BACKEND_TEMPLATES = ['classic_vertical', 'modern_grid', 'vintage_film'];

export const FRAME_CATEGORIES = [
  { id: 'all', label: 'Semua' },
  { id: 'editorial', label: 'Editorial & Film' },
  { id: 'shapes', label: 'Bentuk Unik' },
  { id: 'retro', label: 'Mood & Retro' },
];

/**
 * Compute contrast-aware ink/border/accent palette from a hex background color.
 */
function getThemePalette(bgColor = '#FFFFFF') {
  const hex = String(bgColor).replace('#', '');
  let r = 255;
  let g = 255;
  let b = 255;
  if (hex.length === 6) {
    r = parseInt(hex.slice(0, 2), 16) || 0;
    g = parseInt(hex.slice(2, 4), 16) || 0;
    b = parseInt(hex.slice(4, 6), 16) || 0;
  }
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  const isDarkBg = lum < 128;

  return {
    isDarkBg,
    textColor: isDarkBg ? '#F4F0E8' : '#141312',
    subtextColor: isDarkBg ? '#A8A096' : '#665F58',
    borderColor: isDarkBg ? '#332F2A' : '#D8D0C2',
    strongRule: isDarkBg ? '#E5DFD5' : '#141312',
    accentColor: isDarkBg ? '#F05A36' : '#E04826',
    amberColor: '#F59E0B',
    paperCard: '#FDFBF7',
  };
}

/**
 * Trace a closed geometric path for clipping and optional border stroking.
 * Supports: 'rect' | 'roundedRect' | 'ellipse' | 'arch'
 */
function traceClipShape(ctx, x, y, w, h, shape = 'roundedRect', radius = 12) {
  ctx.beginPath();
  if (shape === 'ellipse') {
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  } else if (shape === 'arch') {
    const r = Math.min(w / 2, h * 0.52);
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + r);
    ctx.arc(x + w / 2, y + r, r, Math.PI, 0, false);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
  } else if (shape === 'rect' || radius <= 0) {
    ctx.rect(x, y, w, h);
  } else {
    ctx.roundRect(x, y, w, h, radius);
  }
}

/**
 * Draw an image aspect-ratio-preserved (center-cropped) inside any clip shape.
 */
function drawFittedImage(
  ctx,
  img,
  x,
  y,
  destW,
  destH,
  {
    shape = 'roundedRect',
    radius = 0,
    strokeColor = null,
    lineWidth = 2,
    scanlines = false,
  } = {}
) {
  const imgW = img.naturalWidth || img.width || destW;
  const imgH = img.naturalHeight || img.height || destH;
  const srcRatio = imgW / imgH;
  const destRatio = destW / destH;

  let sX = 0;
  let sY = 0;
  let sW = imgW;
  let sH = imgH;

  if (srcRatio > destRatio) {
    sW = imgH * destRatio;
    sX = (imgW - sW) / 2;
  } else {
    sH = imgW / destRatio;
    sY = (imgH - sH) / 2;
  }

  ctx.save();
  traceClipShape(ctx, x, y, destW, destH, shape, radius);
  ctx.clip();
  ctx.drawImage(img, sX, sY, sW, sH, x, y, destW, destH);

  if (scanlines) {
    ctx.fillStyle = 'rgba(10, 9, 10, 0.10)';
    for (let sy = y; sy < y + destH; sy += 6) {
      ctx.fillRect(x, sy, destW, 2);
    }
  }
  ctx.restore();

  if (strokeColor && lineWidth > 0) {
    ctx.save();
    traceClipShape(ctx, x, y, destW, destH, shape, radius);
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * Crisp 4-point sparkle star drawn in pure Canvas 2D vectors.
 */
function drawSparkleVector(ctx, cx, cy, size, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  const inner = size * 0.28;
  ctx.moveTo(cx, cy - size);
  ctx.quadraticCurveTo(cx + inner * 0.4, cy - inner * 0.4, cx + size, cy);
  ctx.quadraticCurveTo(cx + inner * 0.4, cy + inner * 0.4, cx, cy + size);
  ctx.quadraticCurveTo(cx - inner * 0.4, cy + inner * 0.4, cx - size, cy);
  ctx.quadraticCurveTo(cx - inner * 0.4, cy - inner * 0.4, cx, cy - size);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Crisp heart drawn in pure Canvas 2D vectors.
 */
function drawHeartVector(ctx, cx, cy, size, color) {
  ctx.save();
  ctx.fillStyle = color;
  const s = size * 0.95;
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.85);
  ctx.bezierCurveTo(cx - s * 1.3, cy + s * 0.1, cx - s * 1.15, cy - s * 0.95, cx, cy - s * 0.35);
  ctx.bezierCurveTo(cx + s * 1.15, cy - s * 0.95, cx + s * 1.3, cy + s * 0.1, cx, cy + s * 0.85);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawOrnament(ctx, decoration, x, y, size, isDarkBg) {
  if (decoration === 'sparkles') {
    drawSparkleVector(ctx, x, y, size, isDarkBg ? '#FDE047' : '#D97706');
  } else if (decoration === 'hearts') {
    drawHeartVector(ctx, x, y, size * 0.88, isDarkBg ? '#FB7185' : '#E11D48');
  }
}

function drawOrnamentPair(ctx, decoration, leftX, rightX, y, size, isDarkBg) {
  if (!decoration || decoration === 'none') return;
  drawOrnament(ctx, decoration, leftX, y, size, isDarkBg);
  drawOrnament(ctx, decoration, rightX, y, size, isDarkBg);
}

function drawOrnamentRow(ctx, decoration, centerX, y, gap, size, isDarkBg) {
  if (!decoration || decoration === 'none') return;
  drawOrnament(ctx, decoration, centerX - gap, y, size, isDarkBg);
  drawOrnament(ctx, decoration, centerX, y, size, isDarkBg);
  drawOrnament(ctx, decoration, centerX + gap, y, size, isDarkBg);
}

function drawRegistrationMark(ctx, cx, cy, r, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.moveTo(cx - r * 1.6, cy);
  ctx.lineTo(cx + r * 1.6, cy);
  ctx.moveTo(cx, cy - r * 1.6);
  ctx.lineTo(cx, cy + r * 1.6);
  ctx.stroke();
  ctx.restore();
}

function drawCornerViewfinder(ctx, x, y, w, h, len, color, lineWidth = 2.5) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  // Top-left
  ctx.moveTo(x, y + len);
  ctx.lineTo(x, y);
  ctx.lineTo(x + len, y);
  // Top-right
  ctx.moveTo(x + w - len, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + len);
  // Bottom-left
  ctx.moveTo(x, y + h - len);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x + len, y + h);
  // Bottom-right
  ctx.moveTo(x + w - len, y + h);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x + w, y + h - len);
  ctx.stroke();
  ctx.restore();
}

/* ─── Individual Frame Renderers ─────────────────────────────────────────── */

function renderClassicVertical(ctx, imgs, { bgColor, caption, showDate, dateText, decoration }) {
  const W = 640;
  const H = 2050;
  const p = getThemePalette(bgColor);

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = p.borderColor;
  ctx.lineWidth = 6;
  ctx.strokeRect(12, 12, W - 24, H - 24);

  ctx.strokeStyle = p.borderColor;
  ctx.lineWidth = 1;
  ctx.strokeRect(22, 22, W - 44, H - 44);

  const title = caption || 'SnapBox Studio';
  ctx.fillStyle = p.textColor;
  ctx.font = '600 24px "Instrument Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, W / 2, 66);

  drawOrnamentPair(ctx, decoration, 76, W - 76, 58, 11, p.isDarkBg);

  const photoW = 540;
  const photoH = 405;
  const startX = 50;
  let startY = 98;
  const spacing = 34;

  for (let i = 0; i < 4; i++) {
    drawFittedImage(ctx, imgs[i], startX, startY, photoW, photoH, {
      shape: 'roundedRect',
      radius: 10,
      strokeColor: p.borderColor,
      lineWidth: 2,
    });
    startY += photoH + spacing;
  }

  if (showDate && dateText) {
    ctx.fillStyle = p.subtextColor;
    ctx.font = '600 15px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(dateText.toUpperCase(), W / 2, H - 62);
  }

  ctx.fillStyle = p.textColor;
  ctx.font = 'italic 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('snapbox', W / 2, H - 30);

  return { width: W, height: H };
}

function renderVintageFilm(ctx, imgs, { bgColor, caption, showDate, dateText, decoration }) {
  const W = 680;
  const H = 2120;
  const p = getThemePalette(bgColor);

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, W, H);

  // Sprocket holes on left and right tracks
  const marginFilmW = 44;
  const holeW = 18;
  const holeH = 14;
  const holeGap = 32;

  ctx.fillStyle = p.isDarkBg ? '#27272A' : '#E4E4E7';
  for (let y = 30; y < H - 40; y += holeH + holeGap) {
    ctx.beginPath();
    ctx.roundRect((marginFilmW - holeW) / 2, y, holeW, holeH, 4);
    ctx.fill();

    ctx.beginPath();
    ctx.roundRect(W - marginFilmW + (marginFilmW - holeW) / 2, y, holeW, holeH, 4);
    ctx.fill();
  }

  ctx.fillStyle = p.textColor;
  ctx.font = 'bold 21px "JetBrains Mono", "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(caption || 'snapbox', W / 2, 55);

  // Header Decorations safely inside sprocket margins (x = 92, W - 92)
  drawOrnamentPair(ctx, decoration, 92, W - 92, 49, 10, p.isDarkBg);

  const photoW = 540;
  const photoH = 405;
  const startX = 70;
  let startY = 82;
  const spacing = 36;

  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = p.isDarkBg ? '#09090B' : '#F4F4F5';
    ctx.fillRect(startX - 8, startY - 8, photoW + 16, photoH + 16);

    drawFittedImage(ctx, imgs[i], startX, startY, photoW, photoH, {
      shape: 'roundedRect',
      radius: 4,
      strokeColor: p.borderColor,
      lineWidth: 2,
    });

    // Edge film index code
    ctx.fillStyle = p.accentColor;
    ctx.font = 'bold 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`0${i + 1}A`, startX + 8, startY + photoH - 10);

    startY += photoH + spacing;
  }

  // Polaroid Bottom Note
  const polaroidY = startY + 20;
  ctx.fillStyle = p.isDarkBg ? '#18181B' : '#FFFFFF';
  ctx.fillRect(startX - 8, polaroidY, photoW + 16, 120);
  ctx.strokeStyle = p.borderColor;
  ctx.lineWidth = 2;
  ctx.strokeRect(startX - 8, polaroidY, photoW + 16, 120);

  ctx.fillStyle = p.textColor;
  ctx.font = 'italic bold 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(caption || 'SnapBox Studio', W / 2, polaroidY + 50);

  // Polaroid Footer Decorations safely inside frame margins (x = 96, W - 96)
  drawOrnamentPair(ctx, decoration, 96, W - 96, polaroidY + 44, 10, p.isDarkBg);

  if (showDate && dateText) {
    ctx.fillStyle = p.subtextColor;
    ctx.font = '15px "JetBrains Mono", "Courier New", monospace';
    ctx.fillText(dateText, W / 2, polaroidY + 84);
  }

  return { width: W, height: H };
}

function renderModernGrid(ctx, imgs, { bgColor, caption, showDate, dateText, decoration }) {
  const W = 1100;
  const H = 1380;
  const p = getThemePalette(bgColor);

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = p.borderColor;
  ctx.lineWidth = 10;
  ctx.strokeRect(16, 16, W - 32, H - 32);

  ctx.lineWidth = 1.5;
  ctx.strokeRect(30, 30, W - 60, H - 60);

  ctx.fillStyle = p.textColor;
  ctx.font = '600 36px "Instrument Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(caption || 'SnapBox Studio', W / 2, 88);

  drawOrnamentRow(ctx, decoration, W / 2, 126, 46, 12, p.isDarkBg);

  const marginX = 64;
  const marginY = 162;
  const cellW = 456;
  const cellH = 342;
  const gapX = 60;
  const gapY = 42;

  const positions = [
    { x: marginX, y: marginY },
    { x: marginX + cellW + gapX, y: marginY },
    { x: marginX, y: marginY + cellH + gapY },
    { x: marginX + cellW + gapX, y: marginY + cellH + gapY },
  ];

  for (let i = 0; i < 4; i++) {
    drawFittedImage(ctx, imgs[i], positions[i].x, positions[i].y, cellW, cellH, {
      shape: 'roundedRect',
      radius: 14,
      strokeColor: p.borderColor,
      lineWidth: 2,
    });
  }

  const ruleY = marginY + cellH * 2 + gapY + 42;
  ctx.strokeStyle = p.borderColor;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(marginX, ruleY);
  ctx.lineTo(W - marginX, ruleY);
  ctx.stroke();

  const footerY = ruleY + 48;
  if (showDate && dateText) {
    ctx.fillStyle = p.subtextColor;
    ctx.font = '600 18px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`• ${dateText} •`, W / 2, footerY);
  }

  ctx.fillStyle = p.textColor;
  ctx.font = 'italic 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('snapbox', W / 2, footerY + 38);

  return { width: W, height: H };
}

function renderOvalArchive(ctx, imgs, { bgColor, caption, showDate, dateText, decoration }) {
  const W = 660;
  const H = 2100;
  const p = getThemePalette(bgColor);

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, W, H);

  // Archival double frame
  ctx.strokeStyle = p.borderColor;
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, W - 40, H - 40);
  ctx.lineWidth = 1;
  ctx.strokeRect(28, 28, W - 56, H - 56);

  // Corner sparkles/ornaments
  drawSparkleVector(ctx, 48, 48, 8, p.accentColor);
  drawSparkleVector(ctx, W - 48, 48, 8, p.accentColor);
  drawSparkleVector(ctx, 48, H - 48, 8, p.accentColor);
  drawSparkleVector(ctx, W - 48, H - 48, 8, p.accentColor);

  ctx.fillStyle = p.textColor;
  ctx.font = 'italic 28px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(caption || 'SnapBox Studio', W / 2, 74);
  drawOrnamentPair(ctx, decoration, 96, W - 96, 66, 10, p.isDarkBg);

  const ovalW = 496;
  const ovalH = 380;
  const startX = (W - ovalW) / 2;
  let startY = 110;
  const spacing = 40;

  for (let i = 0; i < 4; i++) {
    // Outer concentric cameo ring
    ctx.save();
    traceClipShape(ctx, startX - 7, startY - 7, ovalW + 14, ovalH + 14, 'ellipse');
    ctx.strokeStyle = p.borderColor;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    drawFittedImage(ctx, imgs[i], startX, startY, ovalW, ovalH, {
      shape: 'ellipse',
      strokeColor: p.strongRule,
      lineWidth: 2,
    });

    // Side cameo dots
    ctx.fillStyle = p.accentColor;
    ctx.beginPath();
    ctx.arc(startX - 24, startY + ovalH / 2, 3, 0, Math.PI * 2);
    ctx.arc(startX + ovalW + 24, startY + ovalH / 2, 3, 0, Math.PI * 2);
    ctx.fill();

    startY += ovalH + spacing;
  }

  const footBase = H - 92;
  ctx.fillStyle = p.subtextColor;
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('OVAL ARCHIVE · 4 CAMEO FRAMES', W / 2, footBase);

  if (showDate && dateText) {
    ctx.fillStyle = p.textColor;
    ctx.font = 'italic 20px Georgia, serif';
    ctx.fillText(dateText, W / 2, footBase + 34);
  }

  return { width: W, height: H };
}

function renderArchStudio(ctx, imgs, { bgColor, caption, showDate, dateText, decoration }) {
  const W = 1100;
  const H = 1480;
  const p = getThemePalette(bgColor);

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = p.borderColor;
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, W - 48, H - 48);

  // Museum catalog header
  ctx.fillStyle = p.accentColor;
  ctx.font = '600 14px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('ARCH · NO.04  //  EXHIBITION PRINT', W / 2, 66);

  ctx.fillStyle = p.textColor;
  ctx.font = 'italic 38px Georgia, serif';
  ctx.fillText(caption || 'SnapBox Studio', W / 2, 112);
  drawOrnamentPair(ctx, decoration, 140, W - 140, 102, 12, p.isDarkBg);

  const cellW = 430;
  const cellH = 472;
  const marginX = 86;
  const marginY = 160;
  const gapX = 68;
  const gapY = 74;
  const numerals = ['PLATE I', 'PLATE II', 'PLATE III', 'PLATE IV'];

  const positions = [
    { x: marginX, y: marginY },
    { x: marginX + cellW + gapX, y: marginY },
    { x: marginX, y: marginY + cellH + gapY },
    { x: marginX + cellW + gapX, y: marginY + cellH + gapY },
  ];

  for (let i = 0; i < 4; i++) {
    const { x, y } = positions[i];
    // Outer museum mat arch hairline
    ctx.save();
    traceClipShape(ctx, x - 7, y - 7, cellW + 14, cellH + 14, 'arch');
    ctx.strokeStyle = p.borderColor;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    drawFittedImage(ctx, imgs[i], x, y, cellW, cellH, {
      shape: 'arch',
      strokeColor: p.strongRule,
      lineWidth: 2,
    });

    ctx.fillStyle = p.subtextColor;
    ctx.font = '600 13px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(numerals[i], x + cellW / 2, y + cellH + 28);
  }

  const footerY = H - 86;
  ctx.strokeStyle = p.borderColor;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(marginX, footerY - 34);
  ctx.lineTo(W - marginX, footerY - 34);
  ctx.stroke();

  if (showDate && dateText) {
    ctx.fillStyle = p.textColor;
    ctx.font = '600 16px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(dateText.toUpperCase(), W / 2, footerY);
  }

  ctx.fillStyle = p.subtextColor;
  ctx.font = '500 13px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('SNAPBOX MUSEUM ARCHIVE', W / 2, footerY + 28);

  return { width: W, height: H };
}

function renderPolaroidScatter(ctx, imgs, { bgColor, caption, showDate, dateText, decoration }) {
  const W = 1160;
  const H = 1460;
  const p = getThemePalette(bgColor);

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = p.textColor;
  ctx.font = '600 34px "Instrument Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(caption || 'SnapBox Studio', W / 2, 82);
  drawOrnamentRow(ctx, decoration, W / 2, 118, 46, 11, p.isDarkBg);

  const cardW = 432;
  const cardH = 472;
  const innerPad = 18;
  const photoW = cardW - innerPad * 2;
  const photoH = 354;

  const cards = [
    { cx: 336, cy: 404, deg: -3.0, note: 'FRAME #01' },
    { cx: 824, cy: 412, deg: 2.5, note: 'FRAME #02' },
    { cx: 342, cy: 966, deg: 2.0, note: 'FRAME #03' },
    { cx: 818, cy: 960, deg: -2.5, note: 'FRAME #04' },
  ];

  for (let i = 0; i < 4; i++) {
    const c = cards[i];
    ctx.save();
    ctx.translate(c.cx, c.cy);
    ctx.rotate((c.deg * Math.PI) / 180);

    // Polaroid card drop shadow
    ctx.shadowColor = p.isDarkBg ? 'rgba(0, 0, 0, 0.55)' : 'rgba(20, 19, 18, 0.22)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 10;

    ctx.fillStyle = '#FDFBF7';
    ctx.beginPath();
    ctx.roundRect(-cardW / 2, -cardH / 2, cardW, cardH, 6);
    ctx.fill();

    // Clear shadow before border & image
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    ctx.strokeStyle = '#D8D0C2';
    ctx.lineWidth = 2;
    ctx.stroke();

    drawFittedImage(ctx, imgs[i], -cardW / 2 + innerPad, -cardH / 2 + innerPad, photoW, photoH, {
      shape: 'rect',
      strokeColor: '#E4DCCE',
      lineWidth: 1.5,
    });

    ctx.fillStyle = '#665F58';
    ctx.font = '600 13px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(c.note, -cardW / 2 + innerPad + 2, cardH / 2 - 34);

    ctx.fillStyle = '#141312';
    ctx.font = 'italic 20px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('snapbox', cardW / 2 - innerPad - 2, cardH / 2 - 32);

    ctx.restore();
  }

  const footerY = H - 78;
  if (showDate && dateText) {
    ctx.fillStyle = p.subtextColor;
    ctx.font = '600 16px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(dateText.toUpperCase(), W / 2, footerY);
  }

  ctx.fillStyle = p.accentColor;
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('POLAROID SCATTER EDITION', W / 2, footerY + 28);

  return { width: W, height: H };
}

function renderIndieZine(ctx, imgs, { bgColor, caption, showDate, dateText, decoration }) {
  const W = 1120;
  const H = 1440;
  const p = getThemePalette(bgColor);

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, W, H);

  // Corner print registration marks
  drawRegistrationMark(ctx, 42, 42, 10, p.strongRule);
  drawRegistrationMark(ctx, W - 42, 42, 10, p.strongRule);
  drawRegistrationMark(ctx, 42, H - 42, 10, p.strongRule);
  drawRegistrationMark(ctx, W - 42, H - 42, 10, p.strongRule);

  // Zine Masthead
  ctx.fillStyle = p.accentColor;
  ctx.font = 'bold 14px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('SNAPBOX ZINE // ISSUE 04', 76, 74);

  ctx.fillStyle = p.subtextColor;
  ctx.textAlign = 'right';
  ctx.fillText('ANALOG PRINT EDITION', W - 76, 74);

  ctx.strokeStyle = p.strongRule;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(76, 90);
  ctx.lineTo(W - 76, 90);
  ctx.stroke();

  ctx.fillStyle = p.textColor;
  ctx.font = 'bold 42px "Instrument Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText((caption || 'SNAPBOX STUDIO').toUpperCase(), W / 2, 142);
  drawOrnamentPair(ctx, decoration, 106, W - 106, 128, 12, p.isDarkBg);

  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(76, 166);
  ctx.lineTo(W - 76, 166);
  ctx.stroke();

  const marginX = 76;
  const marginY = 204;
  const cellW = 452;
  const cellH = 340;
  const gapX = 64;
  const gapY = 58;

  const positions = [
    { x: marginX, y: marginY },
    { x: marginX + cellW + gapX, y: marginY },
    { x: marginX, y: marginY + cellH + gapY },
    { x: marginX + cellW + gapX, y: marginY + cellH + gapY },
  ];

  for (let i = 0; i < 4; i++) {
    const { x, y } = positions[i];
    // Brutalist print drop block
    ctx.fillStyle = p.strongRule;
    ctx.fillRect(x + 8, y + 8, cellW, cellH);

    drawFittedImage(ctx, imgs[i], x, y, cellW, cellH, {
      shape: 'rect',
      strokeColor: p.strongRule,
      lineWidth: 3,
    });

    // Stamp tag
    ctx.fillStyle = p.accentColor;
    ctx.fillRect(x + 12, y + 12, 48, 24);
    ctx.fillStyle = '#FDFBF7';
    ctx.font = 'bold 13px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`[0${i + 1}]`, x + 36, y + 29);
  }

  // Zine Colophon Footer
  const footRuleY = H - 140;
  ctx.strokeStyle = p.strongRule;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(76, footRuleY);
  ctx.lineTo(W - 76, footRuleY);
  ctx.stroke();

  ctx.fillStyle = p.textColor;
  ctx.font = '600 15px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('PRESS: SNAPBOX DIP LAB', 76, footRuleY + 40);

  if (showDate && dateText) {
    ctx.textAlign = 'right';
    ctx.fillText(dateText.toUpperCase(), W - 76, footRuleY + 40);
  }

  ctx.fillStyle = p.subtextColor;
  ctx.font = '500 12px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('FOUR FRAMES · PRINTED DIRECT FROM SENSOR', W / 2, H - 54);

  return { width: W, height: H };
}

function renderNowPlaying(ctx, imgs, { bgColor, caption, showDate, dateText, decoration }) {
  const W = 660;
  const H = 2160;
  const p = getThemePalette(bgColor);

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = p.borderColor;
  ctx.lineWidth = 2;
  ctx.strokeRect(16, 16, W - 32, H - 32);

  // Top Deck Label
  ctx.fillStyle = p.accentColor;
  ctx.beginPath();
  ctx.arc(62, 54, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = p.subtextColor;
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('NOW PLAYING · STUDIO SESSION', 76, 59);

  ctx.textAlign = 'right';
  ctx.fillText('STEREO', W - 60, 59);

  const photoW = 540;
  const photoH = 390;
  const startX = 60;
  let startY = 86;
  const spacing = 28;

  for (let i = 0; i < 4; i++) {
    drawFittedImage(ctx, imgs[i], startX, startY, photoW, photoH, {
      shape: 'roundedRect',
      radius: 12,
      strokeColor: p.borderColor,
      lineWidth: 2,
    });
    startY += photoH + spacing;
  }

  // Minimalist Music Player Deck
  const deckY = startY + 26;
  ctx.fillStyle = p.isDarkBg ? '#25221E' : '#F4F0E8';
  ctx.strokeStyle = p.borderColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(startX, deckY, photoW, 330, 16);
  ctx.fill();
  ctx.stroke();

  // Track Title & Subtitle
  ctx.fillStyle = p.textColor;
  ctx.font = '600 28px "Instrument Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(caption || 'SnapBox Studio', startX + 28, deckY + 58);

  const subLine = showDate && dateText ? `${dateText} · SnapBox Mix` : 'SnapBox Studio Session';
  ctx.fillStyle = p.subtextColor;
  ctx.font = '500 15px "JetBrains Mono", monospace';
  ctx.fillText(subLine, startX + 28, deckY + 88);

  // Favorite / Decoration indicator on right of track header
  if (decoration && decoration !== 'none') {
    drawOrnament(ctx, decoration, startX + photoW - 38, deckY + 62, 13, p.isDarkBg);
  } else {
    drawHeartVector(ctx, startX + photoW - 38, deckY + 62, 11, p.accentColor);
  }

  // Scrubber Progress Bar
  const barX = startX + 28;
  const barW = photoW - 56;
  const barY = deckY + 142;
  const progressRatio = 0.38;

  ctx.fillStyle = p.borderColor;
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, 6, 3);
  ctx.fill();

  ctx.fillStyle = p.accentColor;
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW * progressRatio, 6, 3);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(barX + barW * progressRatio, barY + 3, 9, 0, Math.PI * 2);
  ctx.fill();

  // Timestamps
  ctx.fillStyle = p.subtextColor;
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('01:24', barX, barY + 30);
  ctx.textAlign = 'right';
  ctx.fillText('03:45', barX + barW, barY + 30);

  // Transport Controls (Previous, Pause Button, Next) in pure Canvas 2D vectors
  const ctrlY = deckY + 242;
  const cx = W / 2;

  // Previous icon
  ctx.fillStyle = p.textColor;
  ctx.fillRect(cx - 104, ctrlY - 12, 4, 24);
  ctx.beginPath();
  ctx.moveTo(cx - 100, ctrlY);
  ctx.lineTo(cx - 80, ctrlY - 12);
  ctx.lineTo(cx - 80, ctrlY + 12);
  ctx.closePath();
  ctx.fill();

  // Center Play/Pause Disc
  ctx.fillStyle = p.textColor;
  ctx.beginPath();
  ctx.arc(cx, ctrlY, 32, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = p.isDarkBg ? '#141311' : '#FDFBF7';
  ctx.fillRect(cx - 9, ctrlY - 12, 6, 24);
  ctx.fillRect(cx + 3, ctrlY - 12, 6, 24);

  // Next icon
  ctx.fillStyle = p.textColor;
  ctx.fillRect(cx + 100, ctrlY - 12, 4, 24);
  ctx.beginPath();
  ctx.moveTo(cx + 100, ctrlY);
  ctx.lineTo(cx + 80, ctrlY - 12);
  ctx.lineTo(cx + 80, ctrlY + 12);
  ctx.closePath();
  ctx.fill();

  return { width: W, height: H };
}

function renderPocketCrt(ctx, imgs, { bgColor, caption, showDate, dateText, decoration }) {
  const W = 1140;
  const H = 1440;

  // Outer studio mat
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, W, H);

  // Dark CRT / Pocket Camera Bezel
  const bezelPad = 24;
  ctx.fillStyle = '#171513';
  ctx.beginPath();
  ctx.roundRect(bezelPad, bezelPad, W - bezelPad * 2, H - bezelPad * 2, 28);
  ctx.fill();

  ctx.strokeStyle = '#332F2A';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Inner LCD screen recess
  ctx.strokeStyle = '#2A2622';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(46, 46, W - 92, H - 92, 18);
  ctx.stroke();

  // Top Camera HUD Bar
  ctx.fillStyle = '#F05A36';
  ctx.beginPath();
  ctx.arc(86, 88, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#F4F0E8';
  ctx.font = 'bold 18px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('REC  ·  ISO 400  ·  F/2.8  ·  1/125S', 106, 94);

  // Vector Battery Indicator on top right
  const batX = W - 124;
  const batY = 77;
  ctx.strokeStyle = '#F4F0E8';
  ctx.lineWidth = 2;
  ctx.strokeRect(batX, batY, 36, 18);
  ctx.fillStyle = '#F4F0E8';
  ctx.fillRect(batX + 36, batY + 5, 4, 8);
  ctx.fillStyle = '#10B981';
  ctx.fillRect(batX + 4, batY + 4, 24, 10);

  // 2x2 Monitor Viewfinder Grid with CRT scanlines + brackets
  const marginX = 76;
  const marginY = 136;
  const cellW = 466;
  const cellH = 350;
  const gapX = 56;
  const gapY = 48;

  const positions = [
    { x: marginX, y: marginY },
    { x: marginX + cellW + gapX, y: marginY },
    { x: marginX, y: marginY + cellH + gapY },
    { x: marginX + cellW + gapX, y: marginY + cellH + gapY },
  ];

  for (let i = 0; i < 4; i++) {
    const { x, y } = positions[i];
    drawFittedImage(ctx, imgs[i], x, y, cellW, cellH, {
      shape: 'roundedRect',
      radius: 10,
      strokeColor: '#332F2A',
      lineWidth: 2,
      scanlines: true,
    });
    drawCornerViewfinder(ctx, x + 12, y + 12, cellW - 24, cellH - 24, 16, 'rgba(244, 240, 232, 0.75)', 2);
  }

  // Retro digital date stamp on Photo #4
  if (showDate && dateText) {
    const last = positions[3];
    ctx.fillStyle = 'rgba(20, 19, 17, 0.68)';
    ctx.beginPath();
    ctx.roundRect(last.x + cellW - 210, last.y + cellH - 46, 192, 30, 4);
    ctx.fill();

    ctx.fillStyle = '#F59E0B';
    ctx.font = 'bold 16px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(dateText.toUpperCase(), last.x + cellW - 26, last.y + cellH - 25);
  }

  // Bottom Bezel Caption
  const footY = H - 104;
  ctx.fillStyle = '#F4F0E8';
  ctx.font = '600 30px "Instrument Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(caption || 'SnapBox Studio', W / 2, footY);

  drawOrnamentPair(ctx, decoration, 130, W - 130, footY - 8, 12, true);

  ctx.fillStyle = '#9E968C';
  ctx.font = '500 13px "JetBrains Mono", monospace';
  ctx.fillText('POCKET DIGITAL · CRT VIEWFINDER', W / 2, footY + 32);

  return { width: W, height: H };
}

/* ─── Curated 9-Frame Catalog ────────────────────────────────────────────── */

export const STRIP_TEMPLATES = [
  {
    id: 'classic_vertical',
    name: 'Klasik Editorial',
    category: 'editorial',
    categoryLabel: 'Editorial & Film',
    desc: 'Strip 4 foto vertikal rapi dengan bingkai editorial bersih.',
    backendTemplate: 'classic_vertical',
    width: 640,
    height: 2050,
    render: renderClassicVertical,
  },
  {
    id: 'vintage_film',
    name: '35mm Film Negative',
    category: 'editorial',
    categoryLabel: 'Editorial & Film',
    desc: 'Strip klise film 35mm dengan sprocket kiri-kanan & polaroid footer.',
    backendTemplate: 'vintage_film',
    width: 680,
    height: 2120,
    render: renderVintageFilm,
  },
  {
    id: 'modern_grid',
    name: 'Grid 2x2 Editorial',
    category: 'editorial',
    categoryLabel: 'Editorial & Film',
    desc: 'Kolase 2x2 modern seimbang dengan garis arsip & tanggal.',
    backendTemplate: 'modern_grid',
    width: 1100,
    height: 1380,
    render: renderModernGrid,
  },
  {
    id: 'oval_archive',
    name: 'Oval Archive',
    category: 'shapes',
    categoryLabel: 'Bentuk Unik',
    desc: 'Potongan cameo oval klasik dengan garis ganda & ornamen arsip.',
    backendTemplate: 'classic_vertical',
    width: 660,
    height: 2100,
    render: renderOvalArchive,
  },
  {
    id: 'arch_studio',
    name: 'Arch Museum',
    category: 'shapes',
    categoryLabel: 'Bentuk Unik',
    desc: 'Kolase 2x2 berkubah lengkung ala pelat pameran museum.',
    backendTemplate: 'modern_grid',
    width: 1100,
    height: 1480,
    render: renderArchStudio,
  },
  {
    id: 'polaroid_scatter',
    name: 'Polaroid Scatter',
    category: 'shapes',
    categoryLabel: 'Bentuk Unik',
    desc: 'Empat lembar cetakan polaroid miring acak dengan bayangan realistis.',
    backendTemplate: 'modern_grid',
    width: 1160,
    height: 1460,
    render: renderPolaroidScatter,
  },
  {
    id: 'indie_zine',
    name: 'Indie Zine',
    category: 'retro',
    categoryLabel: 'Mood & Retro',
    desc: 'Tata letak majalah cetak indie dengan masthead & tanda registrasi.',
    backendTemplate: 'modern_grid',
    width: 1120,
    height: 1440,
    render: renderIndieZine,
  },
  {
    id: 'now_playing',
    name: 'Now Playing',
    category: 'retro',
    categoryLabel: 'Mood & Retro',
    desc: 'Strip vertikal lengkap dengan pemutar musik, bar progres & kontrol.',
    backendTemplate: 'classic_vertical',
    width: 660,
    height: 2160,
    render: renderNowPlaying,
  },
  {
    id: 'pocket_crt',
    name: 'Pocket Cam / CRT',
    category: 'retro',
    categoryLabel: 'Mood & Retro',
    desc: 'Bezel monitor kamera retro dengan HUD ISO, scanlines & cap tanggal.',
    backendTemplate: 'modern_grid',
    width: 1140,
    height: 1440,
    render: renderPocketCrt,
  },
];

export function getTemplateById(templateId) {
  return STRIP_TEMPLATES.find((t) => t.id === templateId) || STRIP_TEMPLATES[0];
}

export function resolveBackendTemplate(templateIdOrEnum) {
  const matched = STRIP_TEMPLATES.find((t) => t.id === templateIdOrEnum);
  if (matched) return matched.backendTemplate;
  if (ALLOWED_BACKEND_TEMPLATES.includes(templateIdOrEnum)) {
    return templateIdOrEnum;
  }
  return 'classic_vertical';
}

/**
 * Render the chosen template onto a target HTMLCanvasElement and return dataURL.
 */
export function renderStripToCanvas(canvas, imgs, options) {
  if (!canvas || !Array.isArray(imgs) || imgs.length < 4) return '';
  const tmpl = getTemplateById(options?.template);
  canvas.width = tmpl.width;
  canvas.height = tmpl.height;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  tmpl.render(ctx, imgs, options);
  return canvas.toDataURL('image/png');
}
