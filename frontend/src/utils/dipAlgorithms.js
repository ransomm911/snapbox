/**
 * SnapBox — Digital Image Processing (DIP) Algorithms
 * Pure pixel-level canvas image manipulation functions.
 * Operates directly on ImageData pixel arrays (RGBA buffer).
 */

/**
 * Clamp value between min and max
 */
export function clamp(val, min = 0, max = 255) {
  return Math.max(min, Math.min(max, Math.round(val)));
}

/**
 * Grayscale Conversion
 * Uses standard ITU-R BT.601 luminance weights: Y = 0.299R + 0.587G + 0.114B
 * @param {ImageData} imageData 
 */
export function applyGrayscale(imageData) {
  const data = imageData.data;
  const len = data.length;
  for (let i = 0; i < len; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const gray = 0.299 * r + 0.587 * g + 0.114 * b;
    data[i] = gray;
    data[i + 1] = gray;
    data[i + 2] = gray;
  }
  return imageData;
}

/**
 * Thresholding (Binarization)
 * Converts pixels to 0 (black) or 255 (white) based on threshold value (0-255).
 * @param {ImageData} imageData 
 * @param {number} threshold - Threshold cut-off value (default: 128)
 */
export function applyThreshold(imageData, threshold = 128) {
  const data = imageData.data;
  const len = data.length;
  const t = clamp(threshold, 0, 255);

  for (let i = 0; i < len; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const gray = 0.299 * r + 0.587 * g + 0.114 * b;
    const val = gray >= t ? 255 : 0;
    data[i] = val;
    data[i + 1] = val;
    data[i + 2] = val;
  }
  return imageData;
}

/**
 * Brightness Adjustment
 * Adds/subtracts intensity offset [-100, 100] to RGB channels.
 * @param {ImageData} imageData 
 * @param {number} brightness - Offset between -100 and 100
 */
export function applyBrightness(imageData, brightness = 0) {
  if (brightness === 0) return imageData;
  const data = imageData.data;
  const len = data.length;
  const b = brightness;

  for (let i = 0; i < len; i += 4) {
    data[i] = clamp(data[i] + b);
    data[i + 1] = clamp(data[i + 1] + b);
    data[i + 2] = clamp(data[i + 2] + b);
  }
  return imageData;
}

/**
 * Contrast Adjustment
 * Uses standard contrast scaling formula:
 * Factor F = 259 * (C + 255) / (255 * (259 - C))
 * P' = F * (P - 128) + 128
 * @param {ImageData} imageData 
 * @param {number} contrast - Contrast value between -100 and 100
 */
export function applyContrast(imageData, contrast = 0) {
  if (contrast === 0) return imageData;
  const data = imageData.data;
  const len = data.length;
  const factor = (259 * (contrast + 255)) / (255 * (259 - contrast));

  for (let i = 0; i < len; i += 4) {
    data[i] = clamp(factor * (data[i] - 128) + 128);
    data[i + 1] = clamp(factor * (data[i + 1] - 128) + 128);
    data[i + 2] = clamp(factor * (data[i + 2] - 128) + 128);
  }
  return imageData;
}

/**
 * Histogram Equalization
 * Stretches contrast evenly using Cumulative Distribution Function (CDF).
 * Equalizes luminance channel while preserving color ratios.
 * @param {ImageData} imageData 
 */
export function applyHistogramEqualization(imageData) {
  const data = imageData.data;
  const numPixels = data.length / 4;

  // 1. Calculate luminance histogram (256 bins)
  const hist = new Uint32Array(256);
  const lum = new Uint8Array(numPixels);

  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    const y = clamp(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
    lum[p] = y;
    hist[y]++;
  }

  // 2. Compute CDF (Cumulative Distribution Function)
  const cdf = new Uint32Array(256);
  cdf[0] = hist[0];
  for (let i = 1; i < 256; i++) {
    cdf[i] = cdf[i - 1] + hist[i];
  }

  // 3. Find minimum non-zero CDF value
  let cdfMin = 0;
  for (let i = 0; i < 256; i++) {
    if (cdf[i] > 0) {
      cdfMin = cdf[i];
      break;
    }
  }

  // 4. Build equalization lookup table (LUT)
  const lut = new Uint8Array(256);
  const denom = numPixels - cdfMin;
  if (denom > 0) {
    for (let i = 0; i < 256; i++) {
      lut[i] = clamp(Math.round(((cdf[i] - cdfMin) / denom) * 255));
    }
  } else {
    for (let i = 0; i < 256; i++) lut[i] = i;
  }

  // 5. Apply equalized luminance back to pixels
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    const origY = lum[p];
    const newY = lut[origY];

    if (origY === 0) {
      data[i] = newY;
      data[i + 1] = newY;
      data[i + 2] = newY;
    } else {
      const ratio = newY / origY;
      data[i] = clamp(data[i] * ratio);
      data[i + 1] = clamp(data[i + 1] * ratio);
      data[i + 2] = clamp(data[i + 2] * ratio);
    }
  }

  return imageData;
}

/**
 * Sobel Edge Detection
 * Computes gradient approximation using 3x3 kernels for horizontal (Gx) and vertical (Gy).
 * Gx = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]
 * Gy = [[-1, -2, -1], [ 0,  0,  0], [ 1,  2,  1]]
 * Magnitude G = sqrt(Gx^2 + Gy^2)
 * @param {ImageData} imageData 
 */
export function applySobelEdgeDetection(imageData) {
  const width = imageData.width;
  const height = imageData.height;
  const data = imageData.data;

  // Convert input to a single-channel grayscale buffer for faster convolution
  const gray = new Uint8Array(width * height);
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    gray[p] = clamp(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
  }

  const output = new Uint8Array(width * height);

  // Apply 3x3 Sobel kernels
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;

      // 3x3 Neighborhood
      const p00 = gray[idx - width - 1];
      const p01 = gray[idx - width];
      const p02 = gray[idx - width + 1];

      const p10 = gray[idx - 1];
      const p12 = gray[idx + 1];

      const p20 = gray[idx + width - 1];
      const p21 = gray[idx + width];
      const p22 = gray[idx + width + 1];

      // Horizontal gradient Gx
      const gx = -p00 + p02 - 2 * p10 + 2 * p12 - p20 + p22;

      // Vertical gradient Gy
      const gy = -p00 - 2 * p01 - p02 + p20 + 2 * p21 + p22;

      // Gradient magnitude
      const mag = Math.sqrt(gx * gx + gy * gy);
      output[idx] = clamp(mag);
    }
  }

  // Write edge map back to RGBA
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    const val = output[p];
    data[i] = val;
    data[i + 1] = val;
    data[i + 2] = val;
  }

  return imageData;
}

/**
 * Linearly interpolate between two RGB triplets [r, g, b].
 */
function lerpRgb(c1, c2, t) {
  return [
    clamp(c1[0] + (c2[0] - c1[0]) * t),
    clamp(c1[1] + (c2[1] - c1[1]) * t),
    clamp(c1[2] + (c2[2] - c1[2]) * t),
  ];
}

/**
 * Apply warm highlight shoulder roll-off and lifted darkroom matte black/ceiling.
 */
function mapWarmAnalogChannel(val, lift, ceil) {
  const shouldered = val > 200 ? 200 + (val - 200) * 0.38 : val;
  const normalized = Math.min(255, Math.max(0, shouldered)) / 255;
  return clamp(lift + normalized * (ceil - lift));
}

/**
 * Sepia Film (Warm Analog Matrix + Highlight Roll-Off + Matte Lift)
 * @param {ImageData} imageData
 */
export function applySepiaFilm(imageData) {
  const data = imageData.data;
  const len = data.length;

  for (let i = 0; i < len; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    const tr = 0.393 * r + 0.769 * g + 0.189 * b;
    const tg = 0.349 * r + 0.686 * g + 0.168 * b;
    const tb = 0.272 * r + 0.534 * g + 0.131 * b;

    data[i] = mapWarmAnalogChannel(tr, 14, 248);
    data[i + 1] = mapWarmAnalogChannel(tg, 11, 240);
    data[i + 2] = mapWarmAnalogChannel(tb, 9, 224);
  }

  return imageData;
}

/**
 * Duotone Editorial
 * Maps ITU-R BT.601 luminance across 3 archival stops:
 *   #1A1715 (deep charcoal) -> #D94B2B (vermilion) -> #F5EAD8 (warm cream)
 * @param {ImageData} imageData
 */
export function applyDuotone(imageData) {
  const data = imageData.data;
  const len = data.length;
  const shadow = [26, 23, 21];
  const midtone = [217, 75, 43];
  const highlight = [245, 234, 216];

  for (let i = 0; i < len; i += 4) {
    const lum = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
    const t = Math.max(0, Math.min(1, lum));
    const [rOut, gOut, bOut] =
      t < 0.5 ? lerpRgb(shadow, midtone, t * 2) : lerpRgb(midtone, highlight, (t - 0.5) * 2);

    data[i] = rOut;
    data[i + 1] = gOut;
    data[i + 2] = bOut;
  }

  return imageData;
}

/**
 * Halftone Print (Circular Dot Screening)
 * Normalizes cellSize proportionally to image width so dot density matches across
 * 144px thumbnails, 480px previews, and 1280px exports.
 * @param {ImageData} imageData
 */
export function applyHalftone(imageData) {
  const { width, height, data } = imageData;
  const cellSize = Math.max(3, Math.round(width / 80));
  const paper = [244, 240, 232];
  const ink = [24, 22, 20];
  const aa = 0.6;

  for (let cy0 = 0; cy0 < height; cy0 += cellSize) {
    const yEnd = Math.min(height, cy0 + cellSize);
    const centerY = (cy0 + yEnd) * 0.5;

    for (let cx0 = 0; cx0 < width; cx0 += cellSize) {
      const xEnd = Math.min(width, cx0 + cellSize);
      const centerX = (cx0 + xEnd) * 0.5;

      let lumSum = 0;
      let count = 0;
      for (let y = cy0; y < yEnd; y++) {
        const rowOffset = y * width;
        for (let x = cx0; x < xEnd; x++) {
          const idx = (rowOffset + x) * 4;
          lumSum += 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
          count++;
        }
      }

      const avgLum = count > 0 ? lumSum / count : 255;
      const darkness = Math.max(0, Math.min(1, 1 - avgLum / 255));
      const radius = Math.sqrt(darkness) * (cellSize * 0.68);

      for (let y = cy0; y < yEnd; y++) {
        const rowOffset = y * width;
        for (let x = cx0; x < xEnd; x++) {
          const dist = Math.hypot(x + 0.5 - centerX, y + 0.5 - centerY);
          const cov =
            radius <= 0.05
              ? 0
              : Math.max(0, Math.min(1, (radius + aa * 0.5 - dist) / aa));
          const [rOut, gOut, bOut] = lerpRgb(paper, ink, cov);
          const idx = (rowOffset + x) * 4;
          data[idx] = rOut;
          data[idx + 1] = gOut;
          data[idx + 2] = bOut;
        }
      }
    }
  }

  return imageData;
}

/**
 * Pixelate (Box-Averaged Spatial Downsampling)
 * Normalizes blockSize proportionally to image width for cross-resolution consistency.
 * @param {ImageData} imageData
 */
export function applyPixelate(imageData) {
  const { width, height, data } = imageData;
  const blockSize = Math.max(3, Math.round(width / 64));

  for (let by = 0; by < height; by += blockSize) {
    const yEnd = Math.min(height, by + blockSize);
    for (let bx = 0; bx < width; bx += blockSize) {
      const xEnd = Math.min(width, bx + blockSize);

      let sumR = 0;
      let sumG = 0;
      let sumB = 0;
      let count = 0;

      for (let y = by; y < yEnd; y++) {
        const rowOffset = y * width;
        for (let x = bx; x < xEnd; x++) {
          const idx = (rowOffset + x) * 4;
          sumR += data[idx];
          sumG += data[idx + 1];
          sumB += data[idx + 2];
          count++;
        }
      }

      if (count === 0) continue;
      const avgR = clamp(sumR / count);
      const avgG = clamp(sumG / count);
      const avgB = clamp(sumB / count);

      for (let y = by; y < yEnd; y++) {
        const rowOffset = y * width;
        for (let x = bx; x < xEnd; x++) {
          const idx = (rowOffset + x) * 4;
          data[idx] = avgR;
          data[idx + 1] = avgG;
          data[idx + 2] = avgB;
        }
      }
    }
  }

  return imageData;
}

/**
 * Ink Sketch (Denoised Inverted Sobel Line Art on Warm Paper #F8F4EC)
 * @param {ImageData} imageData
 */
export function applyInkSketch(imageData) {
  const { width, height, data } = imageData;
  const totalPixels = width * height;

  const gray = new Float32Array(totalPixels);
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    gray[p] = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
  }

  // 3x3 Gaussian blur pass to suppress high-frequency sensor grain before edge extraction
  const blurred = new Float32Array(totalPixels);
  blurred.set(gray);
  for (let y = 1; y < height - 1; y++) {
    const row = y * width;
    for (let x = 1; x < width - 1; x++) {
      const idx = row + x;
      blurred[idx] =
        (gray[idx - width - 1] +
          2 * gray[idx - width] +
          gray[idx - width + 1] +
          2 * gray[idx - 1] +
          4 * gray[idx] +
          2 * gray[idx + 1] +
          gray[idx + width - 1] +
          2 * gray[idx + width] +
          gray[idx + width + 1]) /
        16;
    }
  }

  const paper = [248, 244, 236];
  const ink = [24, 21, 18];

  for (let y = 0; y < height; y++) {
    const row = y * width;
    const isBorderY = y === 0 || y === height - 1;
    for (let x = 0; x < width; x++) {
      const idx = row + x;
      let edgeStrength = 0;

      if (!isBorderY && x > 0 && x < width - 1) {
        const p00 = blurred[idx - width - 1];
        const p01 = blurred[idx - width];
        const p02 = blurred[idx - width + 1];
        const p10 = blurred[idx - 1];
        const p12 = blurred[idx + 1];
        const p20 = blurred[idx + width - 1];
        const p21 = blurred[idx + width];
        const p22 = blurred[idx + width + 1];

        const gx = -p00 + p02 - 2 * p10 + 2 * p12 - p20 + p22;
        const gy = -p00 - 2 * p01 - p02 + p20 + 2 * p21 + p22;
        const mag = Math.hypot(gx, gy);
        edgeStrength = mag <= 18 ? 0 : Math.min(1, Math.pow((mag - 18) / 115, 0.85));
      }

      const shadowWash = blurred[idx] < 46 ? ((46 - blurred[idx]) / 46) * 0.22 : 0;
      const inkWeight = Math.min(1, Math.max(edgeStrength, shadowWash));
      const [rOut, gOut, bOut] = lerpRgb(paper, ink, inkWeight);

      const pIdx = idx * 4;
      data[pIdx] = rOut;
      data[pIdx + 1] = gOut;
      data[pIdx + 2] = bOut;
    }
  }

  return imageData;
}

/**
 * Film Grain (Deterministic Coordinate Hash Grain + Subtle 35mm S-Contrast)
 * Uses pure integer bit-mixing without Math.random so previews and exports stay flicker-free.
 * @param {ImageData} imageData
 * @param {number} intensity
 */
export function applyFilmGrain(imageData, intensity = 24) {
  const { width, height, data } = imageData;

  const sLut = new Uint8Array(256);
  for (let i = 0; i < 256; i++) {
    const t = i / 255;
    sLut[i] = clamp((t - 0.055 * Math.sin(2 * Math.PI * t)) * 255);
  }

  for (let y = 0; y < height; y++) {
    const row = y * width;
    for (let x = 0; x < width; x++) {
      let h = (Math.imul(x + 1, 374761393) + Math.imul(y + 1, 668265263)) | 0;
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      h = (h ^ (h >>> 16)) >>> 0;
      const noise = (h & 0xffff) / 65535 + ((h >>> 16) & 0xffff) / 65535 - 1;

      const idx = (row + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      const yn = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      const midWeight = 0.55 + 0.45 * (1 - Math.abs(yn * 2 - 1));
      const delta = noise * intensity * midWeight;

      data[idx] = clamp(sLut[r] + delta);
      data[idx + 1] = clamp(sLut[g] + delta);
      data[idx + 2] = clamp(sLut[b] + delta);
    }
  }

  return imageData;
}

const CREATIVE_EFFECT_MAP = {
  sepia: applySepiaFilm,
  duotone: applyDuotone,
  halftone: applyHalftone,
  pixelate: applyPixelate,
  ink_sketch: applyInkSketch,
  film_grain: applyFilmGrain,
};

/**
 * Master Pipeline Processor
 * Applies all active settings in proper DIP sequence from original image.
 * Sequence:
 *   1. Brightness & Contrast
 *   2. Histogram Equalization (if enabled)
 *   3. Creative Pixel Effect (if creativeEffect !== 'none')
 *   4. Grayscale (if enabled)
 *   5. Thresholding (if enabled)
 *   6. Sobel Edge Detection (if enabled)
 * 
 * @param {HTMLImageElement|HTMLCanvasElement} sourceImage - The pristine original image source
 * @param {object} settings - Active filter parameters
 * @returns {string} Processed image as dataURL
 */
export function processImageToDataUrl(sourceImage, settings = {}) {
  const {
    brightness = 0,
    contrast = 0,
    grayscale = false,
    threshold = null,
    histogramEq = false,
    sobel = false,
    creativeEffect = 'none',
  } = settings;

  const width = sourceImage.naturalWidth || sourceImage.width || 800;
  const height = sourceImage.naturalHeight || sourceImage.height || 600;

  // Create isolated offscreen canvas
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Draw clean source image
  ctx.drawImage(sourceImage, 0, 0, width, height);

  // Extract raw pixel data
  let imageData = ctx.getImageData(0, 0, width, height);

  // 1. Brightness & Contrast
  if (brightness !== 0) {
    applyBrightness(imageData, brightness);
  }
  if (contrast !== 0) {
    applyContrast(imageData, contrast);
  }

  // 2. Histogram Equalization
  if (histogramEq) {
    applyHistogramEqualization(imageData);
  }

  // 3. Creative Pixel Effect
  const creativeFn = creativeEffect && creativeEffect !== 'none' ? CREATIVE_EFFECT_MAP[creativeEffect] : null;
  if (creativeFn) {
    creativeFn(imageData);
  }

  // 4. Grayscale
  if (grayscale) {
    applyGrayscale(imageData);
  }

  // 5. Thresholding
  if (threshold !== null && threshold !== undefined) {
    applyThreshold(imageData, threshold);
  }

  // 6. Sobel Edge Detection
  if (sobel) {
    applySobelEdgeDetection(imageData);
  }

  // Put modified pixels back to canvas
  ctx.putImageData(imageData, 0, 0);

  return canvas.toDataURL('image/jpeg', 0.95);
}

