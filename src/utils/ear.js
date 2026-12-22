/**
 * Calculates 2D Euclidean distance between two MediaPipe landmarks.
 */
function distance(p1, p2) {
  const dx = p1.x - p2.x;
  const dy = p1.y - p2.y;
  return Math.hypot(dx, dy);
}

/**
 * Computes Eye Aspect Ratio (EAR) for 6 ordered eye landmarks [P1..P6].
 * Returns null if landmarks are missing or horizontal width is zero.
 */
export function calculateEAR(landmarks, indices) {
  if (!landmarks || !indices || indices.length !== 6) return null;

  const [p1, p2, p3, p4, p5, p6] = indices.map((i) => landmarks[i]);
  if (!p1 || !p2 || !p3 || !p4 || !p5 || !p6) return null;

  const vertical1 = distance(p2, p6);
  const vertical2 = distance(p3, p5);
  const horizontal = distance(p1, p4);

  if (horizontal < 0.0001) return null; // Avoid division by zero

  return (vertical1 + vertical2) / (2 * horizontal);
}

/**
 * Simple Moving Average smoother to reduce landmark jitter.
 */
export class MovingAverage {
  constructor(windowSize = 3) {
    this.windowSize = windowSize;
    this.values = [];
  }

  add(value) {
    if (typeof value !== "number" || Number.isNaN(value)) return null;
    this.values.push(value);
    if (this.values.length > this.windowSize) {
      this.values.shift();
    }
    const sum = this.values.reduce((acc, v) => acc + v, 0);
    return sum / this.values.length;
  }

  reset() {
    this.values = [];
  }
}

/**
 * Estimates basic head orientation using nose tip (1) and eye outer corners (33, 263).
 * Clearly labeled as an estimate, not precise gaze tracking.
 */
export function estimateHeadOrientation(landmarks) {
  if (!landmarks) return "Not Detected";

  const leftOuter = landmarks[33];
  const rightOuter = landmarks[263];
  const noseTip = landmarks[1];

  if (!leftOuter || !rightOuter || !noseTip) return "Uncertain";

  // Roll / tilt check from vertical difference between eye corners
  const dy = rightOuter.y - leftOuter.y;
  const dx = rightOuter.x - leftOuter.x;
  const rollAngleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

  if (Math.abs(rollAngleDeg) > 15) {
    return "Head Tilted";
  }

  // Horizontal yaw estimate from nose position relative to eye midpoint
  const eyeMidX = (leftOuter.x + rightOuter.x) / 2;
  const eyeWidth = Math.abs(rightOuter.x - leftOuter.x);
  if (eyeWidth < 0.01) return "Uncertain";

  const yawOffset = (noseTip.x - eyeMidX) / eyeWidth;

  if (yawOffset > 0.18) return "Turned Right";
  if (yawOffset < -0.18) return "Turned Left";

  return "Looking Forward";
}