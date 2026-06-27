export interface SpeedCalibration {
  factor: number;
  offset: number;
}

export const DEFAULT_SPEED_CALIBRATION: SpeedCalibration = {
  factor: 1,
  offset: 0,
};

/** Kecepatan tampilan/penyimpanan setelah kalibrasi (km/h). */
export function applySpeedCalibration(
  rawSpeed: number,
  calibration: SpeedCalibration = DEFAULT_SPEED_CALIBRATION
): number {
  const { factor, offset } = calibration;
  const calibrated = rawSpeed * factor + offset;
  return Math.max(0, Math.round(calibrated * 100) / 100);
}

/**
 * Satu titik referensi: alat baca `rawSpeed`, kecepatan nyata `actualSpeed`.
 * Contoh: alat 72 km/h, GPS 80 km/h → factor = 80/72 ≈ 1.111
 */
export function calculateSinglePointCalibration(
  rawSpeed: number,
  actualSpeed: number
): SpeedCalibration {
  if (rawSpeed <= 0) {
    throw new Error("Kecepatan terbaca alat harus lebih dari 0");
  }
  if (actualSpeed < 0) {
    throw new Error("Kecepatan referensi tidak boleh negatif");
  }

  return {
    factor: actualSpeed / rawSpeed,
    offset: 0,
  };
}

/**
 * Dua titik referensi → regresi linear: actual = factor * raw + offset
 */
export function calculateTwoPointCalibration(
  raw1: number,
  actual1: number,
  raw2: number,
  actual2: number
): SpeedCalibration {
  if (raw1 <= 0 || raw2 <= 0) {
    throw new Error("Kecepatan terbaca alat harus lebih dari 0");
  }
  if (Math.abs(raw2 - raw1) < 0.001) {
    throw new Error("Dua titik referensi harus berbeda");
  }

  const factor = (actual2 - actual1) / (raw2 - raw1);
  const offset = actual1 - raw1 * factor;

  return { factor, offset };
}

export function normalizeCalibration(
  factor?: number | null,
  offset?: number | null
): SpeedCalibration {
  const safeFactor =
    factor != null && Number.isFinite(Number(factor)) ? Number(factor) : 1;
  const safeOffset =
    offset != null && Number.isFinite(Number(offset)) ? Number(offset) : 0;

  return {
    factor: safeFactor,
    offset: safeOffset,
  };
}

export function getDeviceCalibration(device: {
  speedCalFactor?: number | null;
  speedCalOffset?: number | null;
}): SpeedCalibration {
  return normalizeCalibration(device.speedCalFactor, device.speedCalOffset);
}
