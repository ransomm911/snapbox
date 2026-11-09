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
 * Master Pipeline Processor
 * Applies all active settings in proper DIP sequence from original image.
 * Sequence:
 *   1. Brightness & Contrast
 *   2. Histogram Equalization (if enabled)
 *   3. Grayscale (if enabled)
 *   4. Thresholding (if enabled)
 *   5. Sobel Edge Detection (if enabled)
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

  // 3. Grayscale
  if (grayscale) {
    applyGrayscale(imageData);
  }

  // 4. Thresholding
  if (threshold !== null && threshold !== undefined) {
    applyThreshold(imageData, threshold);
  }

  // 5. Sobel Edge Detection
  if (sobel) {
    applySobelEdgeDetection(imageData);
  }

  // Put modified pixels back to canvas
  ctx.putImageData(imageData, 0, 0);

  return canvas.toDataURL('image/jpeg', 0.95);
}

